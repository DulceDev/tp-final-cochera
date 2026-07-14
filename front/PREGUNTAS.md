# Preguntas - Frontend

## Componentes y estructura

### 1- Como decidiste que separar en componentes y que dejar en una pagina? Que criterio usaste?

El criterio fue la **reutilizacion** y la **responsabilidad**. Una *pagina* representa una vista completa asociada a una ruta (ej: `SpotsPage`, `SessionsPage`) y orquesta la carga de datos y las acciones. Un *componente* es una pieza de UI reutilizable y sin logica de negocio (ej: `Table`, `Button`, `StatusBadge`). Si algo se repetia en varias vistas o era puramente presentacional, lo extraje a `components/`. Si era especifico de una vista y coordinaba datos, quedaba como página.

### 2- Tenes componentes que se reutilizan en mas de una vista? Cuales y por que?

Sí:
**`Table`**: usado en spots, vehiculos, abonos y sesiones. Recibe una definicion de columnas (`{ key, label, render? }`) y las filas, con `render` opcional para celdas no triviales (badges, botones). Evita duplicar la estructura de tabla en cada vista.
**`StatusBadge`**: muestra los enums de estado (ACTIVE, BLOCKED, COMPLETED, etc.) con color segun el valor. Aparece en casi todas las tablas.
**`Button`**: boton con variantes (primary, danger, secondary) y soporte de `disabled`.
**`Loading`** y **`ErrorMessage`**: estados de carga y error, presentes en todas las paginas que consumen la API.

Ademas, aunque no es un componente visual, `services/api.js` centraliza el consumo de la API y se reutiliza en todas las paginas.

## Estado y hooks

### 3- Donde guardas el estado de las listas? En cada pagina o en un nivel superior? Por que?

En **cada pagina**, con `useState`. Cada pagina es dueña de sus propios datos (spots, vehículos, etc.) y los carga cuando se monta. No use un estado global (Context o similar) porque las vistas no comparten datos entre si: cada una consume su propio recurso y no necesita que otra conozca su estado. Un estado global agregaria complejidad sin beneficio para este alcance.

### 4- Si el usuario navega a otra pagina y vuelve, se vuelve a hacer el fetch? Por que elegiste ese comportamiento?

Si, se vuelve a hacer. Cada pagina carga sus datos en un `useEffect(() => { ... }, [])`, que se ejecuta cada vez que el componente se monta. Al navegar con React Router, la pagina anterior se desmonta y la nueva se monta, disparando el fetch. Elegi este comportamiento porque garantiza **datos siempre frescos**: si el usuario hizo cambios en otra vista (ej: registro un ingreso), al volver ve el estado actualizado sin necesidad de refrescar manualmente. El costo (una request extra) es minimo para esta aplicacion.

### 5- Como manejas el estado de carga (loading) y de error?

Con dos estados por pagina: `loading` (booleano) y `error` (string). El patron en cada carga es: `setLoading(true)` al empezar, `setError("")` para limpiar errores previos, el `await` a la API dentro de un `try`, `setError(err.message)` en el `catch`, y `setLoading(false)` en el `finally`. Mientras `loading` es true se muestra el componente `<Loading />`; si hay `error`, se muestra `<ErrorMessage />`. Asi el usuario siempre tiene feedback del estado de la request.

## Formularios

### 6- En `SessionFormPage`, como mostras la diferencia entre "ingreso por abono" y "ticket ocasional"?

Tras un check-in exitoso, guardo la sesion devuelta por la API en un estado `result` y muestro un cuadro de exito. La respuesta incluye la relacion `subscription`: si viene no-null, muestro "(abonado)"; si es null, "(ocasional)". Tambien muestro el numero de espacio asignado (`result.spot.number`), que es lo que el operario del portón necesita saber. La distincion se **deriva de la respuesta del backend**, que es quien decide el tipo de sesion.

### 7- Cuando el usuario ingresa una patente que no existe todavia, como mostras los campos adicionales?

Con un checkbox "Es un vehiculo nuevo" que controla un estado `showNewVehicleFields`. Cuando esta marcado, se renderizan condicionalmente los campos de dueño y tipo (`{showNewVehicleFields && (<>...</>)}`). Al enviar, solo agrego `ownerName` y `type` al body si el checkbox está activo. Si el usuario no lo marca pero la patente es nueva, el backend responde con un error claro que se muestra en pantalla, asi que el sistema queda protegido de todos modos.

### 8- En `SubscriptionsPage`, como poblas los selects de vehiculo y espacio? Que mostras mientras cargan?

Al montar la pagina cargo tres listas en paralelo con `Promise.all`: abonos, vehiculos y espacios. Los selects se pueblan con datos **filtrados**: el de vehiculos muestra solo los `ACTIVE` (un bloqueado no puede tener abono), y el de espacios muestra solo los `AVAILABLE` que no esten ya reservados por un abono ACTIVE (cruzo los espacios con los abonos activos para calcular cuales están libres). Estos datos derivados se recalculan en cada render a partir del estado, sin estado adicional. Mientras las tres listas cargan, la pagina muestra el componente `<Loading />`, de modo que los selects nunca se ven a medio poblar: o está el loading, o están las opciones completas. El filtrado en el front es para mejorar la experiencia (no ofrecer opciones que fallarian); el backend valida igualmente todas las reglas.

### 9- Que feedback le das al usuario si el check-in falla? Como mostras el error de la API?

El modulo `services/api.js` convierte las respuestas de error del backend (que vienen como `{ message }` con status 4xx) en excepciones (`throw new Error(data.message)`). En la pagina, el `catch` captura ese error y hace `setError(err.message)`, que se muestra en el componente `<ErrorMessage />` en rojo. Asi, un vehiculo bloqueado o una cochera llena muestran el mensaje exacto que devolvio el backend (ej: "El vehiculo AB123CD está BLOCKED").

### 10- Que pasa si el usuario hace doble click en el boton de submit del check-in? Lo prevenis?

Sí. Uso un estado `submitting` que se pone en `true` al iniciar la request y vuelve a `false` en el `finally`. Mientras está en `true`, el botón se deshabilita (`disabled={submitting}`) y cambia su texto a "Registrando...". Como el componente `Button` respeta la prop `disabled`, un segundo click no dispara otra request.

## Comunicación con la API y Ruteo

### 11- Como manejas los errores HTTP? Diferencias entre 400 y 500?

El wrapper `request()` en `services/api.js` revisa `response.ok`: si es false, lanza una excepcion con el mensaje del backend. No diferencio explicitamente por codigo en el front, porque el backend ya envia un `message` descriptivo apropiado para cada caso (validación, conflicto, error interno), y el front muestra ese mensaje directamente. De esta forma, tanto un 400 ("dato invalido") como un 500 ("error interno") llegan al usuario con un texto entendible, sin que el front tenga que interpretar el código. El status queda disponible en la respuesta si se necesitara un manejo diferenciado.

### 12- Despues de registrar un egreso desde `SessionsPage`, como actualizas la lista?

Vuelvo a hacer **fetch** de toda la lista (`loadSessions()` despues del `checkOut`). Elegi re-fetchear en lugar de actualizar el estado local por simplicidad y consistencia: garantiza que la tabla refleje exactamente lo que hay en la base (incluido el `amountDue` calculado y el `exitTime` que asigna el backend), sin riesgo de que el estado local quede desincronizado. Es el mismo patron "hacer accion -> recargar" que uso en todas las paginas.

### 13- Como decidiste la estructura de rutas? Por que esas URLs?

Cada recurso o vista principal tiene su ruta, con nombres descriptivos y coherentes con el dominio: `/` (ingreso de porton, la accion mas frecuente), `/sessions`, `/spots`, `/vehicles`, `/subscriptions`, `/rates`, `/report`. Puse el check-in en la raiz porque es la operacion central y de uso mas habitual. Las rutas son planas (sin anidamiento) porque las vistas son independientes entre si. La navegacion entre ellas se hace desde el `Navbar` con `NavLink`.

### 14- Que pasa si el usuario accede a una ruta que no existe? Lo manejaste?

Si. Hay una ruta catch-all (`<Route path="*" element={<NotFoundPage />} />`) al final del `<Routes>`, que matchea cualquier URL no reconocida y muestra una pagina 404 con un enlace para volver al inicio. Al ir ultima, solo se activa si ninguna ruta especifica coincidio.