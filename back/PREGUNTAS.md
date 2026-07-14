# Preguntas - Backend

## Arquitectura y capas

### 1- Que responsabilidad tiene cada capa (Controller, Service, Repository)? Que ocurre si pones logica de negocio en el Controller?

**Controller**: recibe la request HTTP, extrae los datos del `body`/`params`, llama al service y traduce el resultado a una respuesta HTTP con su codigo de estado. No conoce reglas de negocio. Ej: `spot.controller.ts` solo hace `req.body` -> `spotService.create(...)` -> `res.status(201).json(...)`.
**Service**: contiene la lógica de negocio y las validaciones de dominio. Ej: en `subscription.service.ts` se verifica que el vehiculo no este BLOCKED, que el espacio no este OUT_OF_SERVICE ni reservado.
**Repository**: acceso a datos. En este proyecto es el repositorio de TypeORM (`AppDataSource.getRepository(...)`), que aisla las consultas a la base.

Si se pone logica de negocio en el Controller, se pierde la separacion de responsabilidades: la logica queda acoplada a HTTP (difícil de reutilizar o testear sin un request), se duplica cuando un mismo flujo se necesita desde otro lado, y el Controller se vuelve difícil de mantener. Por eso toda la logica vive en los Services y el Controller queda como una capa fina.

### 2- Por que el abono mensual se modelo como una entidad `Subscription` separada de `ParkingSession`, en lugar de un solo registro que abarque todo el mes? Que problema resuelve esa separacion?

Porque representan cosas distintas: `Subscription` es el **derecho** a un espacio reservado por un mes (un contrato), mientras que `ParkingSession` es cada **visita fisica** concreta (un ingreso y su egreso). Un abonado entra y sale muchas veces durante el mes, y el sistema debe registrar cada una de esas entradas/salidas.

Si fuera un solo registro mensual, no se podría llevar el registro de entradas y salidas del abonado (cuántas veces entró, a qué hora, etc.), que es justamente lo que la cochera necesita. La separación permite que un abono (`Subscription`) tenga muchas visitas (`ParkingSession`) asociadas, cada una con su `entryTime` y `exitTime`, todas con `amountDue = 0` porque ya se cobró por adelantado en el abono.

## Codigos HTTP y manejo de errores

### 3- ¿Qué código HTTP devolvés cuando se intenta iniciar una sesión para un vehículo con status BLOCKED? ¿Por qué ese y no un 404?

Devuelvo **409 Conflict** (en `session.service.ts`, al detectar `vehicle.status === VehicleStatus.BLOCKED`). No es un 404 porque el vehículo **sí existe** — se encontro en la base. El problema no es que el recurso no exista, sino que su estado actual entra en conflicto con la operación solicitada. 409 comunica exactamente eso: "el recurso existe pero su estado impide la acción".

### 4- Que diferencia hay entre un 400 (Bad Request) y un 409 (Conflict)? Da un ejemplo concreto de cada uno en esta aplicacion.

**400**: la request esta mal formada o le faltan datos / son invalidos. Es un error de **entrada**. Ej: `POST /sessions` sin `licensePlate`, o `POST /spots` con un `number` negativo.
**409**: la request es valida en forma, pero choca con el **estado actual** del sistema o una regla de negocio. Ej: dar de alta un abono sobre un espacio ya reservado por otro abono ACTIVE, o hacer check-in de un vehículo que ya tiene una sesion activa.

En resumen: 400 es "escribiste mal el pedido"; 409 es "el pedido esta bien pero no se puede hacer ahora por el estado de los datos".

### 5- Si el cliente hace `POST /sessions` sin `licensePlate`, que codigo devolves y que mensaje?

**400** con el mensaje `"El campo 'licensePlate' es requerido"`. La validacion esta al inicio de `checkIn()` en `session.service.ts`, antes de tocar la base.

### 6- Como manejas los errores inesperados (por ejemplo, la base de datos se cae)? Expones el stack trace al cliente?

Los errores controlados se lanzan como objetos `{ status, message }` desde los services, y el controller los usa para armar la respuesta. Para errores inesperados (que no tienen `status`), el controller usa el fallback `error.status || 500` y `error.message || "Error interno"`. Se devuelve un **500** con un mensaje generico. No se expone el stack trace al cliente: el stack solo queda del lado del servidor. Exponerlo seria un riesgo de seguridad (revela estructura interna, rutas, versiones).

## Validaciones y reglas de negocio

### 7- Donde validas que no haya mas de una sesion ACTIVE simultanea para el mismo spot? En el Controller, en el Service o en la entidad? Por que ahi?

En el **Service** (`session.service.ts`), dentro del check-in: antes de crear la sesion de abonado consulto si ya existe una `ParkingSession` con `status: ACTIVE` sobre ese spot. Va en el Service porque es una regla de negocio que requiere consultar el estado de la base (no es una validación de formato que pueda ir en el Controller, ni una restricción estructural simple que pueda expresar la entidad). El Service es la capa que conoce el dominio y tiene acceso a los repositorios para hacer esa verificación.

### 8- Explica paso a paso la logica del check-in.

Dado un `licensePlate` (en `checkIn()` de `session.service.ts`, todo dentro de una transaccion):
1) Se normaliza la patente (`trim().toUpperCase()`) y se busca el vehiculo; si no existe, se crea (requiere `ownerName` y `type`).
2) Se verifica que no este BLOCKED (si lo esta, 409).
3) Se verifica que no tenga ya una sesion ACTIVE (si la tiene 409).
4) Se busca un abono ACTIVE del vehiculo y se comprueba que esté **vigente** (`startDate <= ahora <= endDate`).
5) **Si tiene abono vigente**: se usa el espacio reservado por el abono, se crea la sesion asociada a la `Subscription`.
6) **Si no**: se busca el primer espacio AVAILABLE que no este reservado por ningun abono ACTIVE ni ocupado por una sesion ACTIVE. Si no hay, 409 ("cochera llena"). Si hay, se crea una sesion ocasional (`subscription: null`).

### 9- Un espacio reservado por un abono ACTIVE, puede asignarse a un auto ocasional mientras el abonado no está fisicamente estacionado? Donde impedis eso?

No. Lo impido en la asignación automática del check-in ocasional (`session.service.ts`): al armar la lista de espacios candidatos, excluyo los IDs de espacios reservados por abonos ACTIVE, **independientemente de si hay o no una sesión física activa en ese espacio**. Asi el espacio queda bloqueado para ocasionales durante todo el periodo del abono.

### 10- `ParkingSpot` no tiene un campo "reservado". Como resolviste que un espacio con abono ACTIVE no se asigne a un ocasional? Mostra la lógica concreta.

En vez de un flag en `ParkingSpot`, calculo la exclusión dinamicamente al momento del check-in. La reserva es un dato **derivado** del estado de los abonos, no un campo duplicado. La lógica en `session.service.ts`:

``` typescript
// IDs de spots reservados por abonos ACTIVE
const reservedSpotIds = (
  await manager.find(Subscription, {
    where: { status: SubscriptionStatus.ACTIVE },
    relations: { spot: true },
  })
).map((s) => s.spot.id);

// IDs de spots con una sesion ACTIVE encima
const busySpotIds = (
  await manager.find(ParkingSession, {
    where: { status: ParkingSessionStatus.ACTIVE },
    relations: { spot: true },
  })
).map((s) => s.spot.id);

const excludedIds = [...new Set([...reservedSpotIds, ...busySpotIds])];

// Primer AVAILABLE que no este excluido ordenado por numero
const candidates = await manager.find(ParkingSpot, {
  where: { status: ParkingSpotStatus.AVAILABLE },
  order: { number: "ASC" },
});
const freeSpot = candidates.find((c) => !excludedIds.includes(c.id));
```

La ventaja de calcularlo así es que no hay estado duplicado que mantener sincronizado: cuando el abono pasa a COMPLETED, deja de aparecer en `reservedSpotIds` automaticamente, sin tener que actualizar ningún flag en el spot.

### 11- Que pasa si dos autos intentan ocupar el ultimo espacio disponible al mismo tiempo? Como prevenis esa condicion de carrera?

El check-in completo se ejecuta dentro de una **transacción** (`AppDataSource.transaction(...)` en `session.service.ts`). La transaccion agrupa la busqueda del espacio libre y la creacion de la sesion en una unidad atomica: o se completan todas las operaciones (commit) o ninguna (rollback si algo falla). Esto evita que queden datos a medias. Como mejora adicional para concurrencia real se podrian usar bloqueos pesimistas (`SELECT ... FOR UPDATE`) sobre los espacios candidatos, pero para el alcance de este TP la transaccion cubre la atomicidad de la operacion.

### 12- Como calculas `amountDue` en el checkout? Como cambia si la sesion esta asociada a una `Subscription`?

En `checkOut()` de `session.service.ts` de forma atomica:
**Si la sesión tiene `subscription`**: `amountDue = 0`, porque ya se cobro por adelantado al dar de alta el abono.
**Si es ocasional**: se obtiene la tarifa vigente según el tipo del vehiculo, se calculan las horas transcurridas (`Math.ceil` de la diferencia entre `exitTime` y `entryTime` en horas, redondeando hacia arriba) y `amountDue = horas × hourlyRate`. Se usa `Number(rate.hourlyRate)` porque TypeORM devuelve los `decimal` como string.

## ORM y base de datos

### 13- Que relaciones definiste entre `ParkingSession` y `ParkingSpot`, `Vehicle` y `Subscription`? Por que la relacion con `Subscription` es nullable?

Las tres son `@ManyToOne` (muchas sesiones pueden apuntar al mismo vehiculo, espacio o abono). Las relaciones con `Vehicle` y `ParkingSpot` son `nullable: false` porque toda sesion pertenece siempre a un vehiculo y ocupa siempre un espacio. La relación con `Subscription` es **nullable** porque una sesion puede ser ocasional (sin abono) - en ese caso `subscription_id` es null. Esa nulabilidad es justamente lo que distingue una sesion ocasional de una de abonado.

### 14- Que es `synchronize: true` en TypeORM y por que no se recomienda en produccion?

`synchronize: true` hace que TypeORM ajuste automaticamente el esquema de la base para que coincida con las entidades cada vez que arranca la app. No se recomienda en producción porque puede **eliminar o alterar columnas/tablas con datos reales** sin control ni registro de los cambios. En este proyecto esta en `false` (en `data-source.ts`) y todo el esquema se gestiona mediante migraciones versionadas, que son explicitas, revisables y reversibles.

### 15- Que pasa si ejecutas `migration:run` dos veces seguidas?

La segunda vez no hace nada. TypeORM mantiene una tabla `migrations` donde registra las migraciones ya ejecutadas. Al correr `migration:run`, compara las migraciones del código contra esa tabla y solo ejecuta las pendientes. Si ya estan todas aplicadas, informa que no hay migraciones nuevas y no vuelve a correrlas.

## Seed

### 16- Como lograste que el seed sea idempotente?

Con **verificación previa** antes de cada inserción (en `seed.ts`). Para cada entidad busco por su campo natural único (`vehicleType` en rates, `number` en spots, `licensePlate` en vehicles); si ya existe, no la vuelvo a crear. Para el abono verifico si ya hay uno ACTIVE para ese vehiculo, y para las sesiones uso un `count()` (si ya hay sesiones, no recreo el bloque). Asi, ejecutar `npm run seed` varias veces no duplica datos. No use `upsert` porque la verificacion previa es mas explicita y suficiente para este caso.

### 17- Por que es importante no dejar una sesion abierta para el vehiculo abonado en el seed? Que reglas quedarian dificiles de probar?

Porque si el vehículo abonado quedara con una sesión ACTIVE, no se podrian probar limpiamente varias reglas desde el estado inicial:
**Una sola sesión ACTIVE por vehiculo**: un nuevo check-in del abonado seria rechazado, cuando lo que se quiere demostrar es que puede entrar.
**Corte anticipado del abono**: requiere que no haya sesion ACTIVE bajo el abono; con una abierta, el corte fallaria siempre y no se podria probar el caso exitoso.

Dejando ambas sesiones del abonado como COMPLETED, el estado inicial permite probar tanto un nuevo ingreso del abonado como el corte de su abono, que son los flujos centrales del dominio.