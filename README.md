# Backend - Sistema de Cochera

Aplicacion fullstack para gestionar el ingreso, egreso y factruacion de vehiculos en una cochera. Permite administrar espacios, vehiculos, tarifas, abonos mensuales y sesiones de estacionamiento (ocasionales y abonadas), con un reporte de ocupacion.

## Tecnologias

**Backend** Node.js - Expres - TypeORM - PostgreSQL - TypeScript

## Requisitos previos

- Node.js 18+
- PostgreSQL 14+

## Instalacion

### 1- Base de datos

Crear la base en PostgreSQL:

``` sql
CREATE DATABASE cochera_db;
```

### 2- Instalar dependencias

``` bash
cd back
npm install
```

### 3- Configurar las variables de entorno

Crear un archivo `.env` en `back/` con las credenciales de tu PostgreSQL:

``` env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=cochera_db
PORT=3000
```
### 4- Ejecutar las migraciones

``` bash
npm run migration:run
```
### 5- Carar datos de prueba

``` bash
npm run seed # idempotente
```

### 2- Levantar el servidor

``` bash
npm start
```

La API queda disponible en `http://localhost:3000`.

## Script del backend

`npm run migration:generate -- src/migrations/<Nombre>` -> Genera una migracion a partir de cambios en las entidades.
`npm run migration:run` -> Ejecuta las migraciones pendientes
`npm run migration:revert` -> Revierte la ultima migración

## Datos de prueba (seed)

El seed carga: 3 tarifas (1 por tipo de vehiculo), 5 espacios (uno fuera de servicio), 4 vehiculo (uno bloqueado), 1 abono activo y 4 sesiones de ejemplo (ocasionales y abonadas). Es idempotente: se puede ejecutar varias veces sin duplicar datos.

## Arquitectura

El backend sigue una arquitectura en capas:

**Controllers**: reciben las requests HTTP y devuelven las respuestas con su código de estado.
**Services**: contienen la lógica de negocio y las validaciones.
**Repositories**: acceso a datos mediante TypeORM.

## Estructura
```
src/
├── config/ # Datasource de TypeORM
├── controllers/ # Controladores HTTP
├── entities/ # Entidades TypeORM
├── repositories/ # Capa de acceso a datos
├── routes/ # Definicion de rutas
├── seeds/ # Script de datos de prueba - seed.ts
├── services/ # logica de negocio
├── utils/ # Funciones auxiliares
└── index.ts # Punto de entrada
```

# Frontend

## Tecnologías

**Frontend:** React · Vite · React Router

## Instalacion

```bash
cd front
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

> **Nota** Asegurate de tener el backend levantado antes de usar la aplicacion o las vistas mostraran errores de conexion.

## Vistas principales

**Ingreso**: formulario de check-in de portón (registra el ingreso de un vehículo).
**Sesiones**: registro de entradas y salidas, con acción de egreso.
**Espacios**: listado y alta de espacios.
**Vehículos**: listado y alta de vehículos.
**Abonos**: listado, alta y corte anticipado de abonos.
**Tarifas**: ver y editar las tarifas por tipo de vehículo.
**Reporte**: reporte de ocupación y recaudación del día.

## Estructura de carpetas

```
src/
├── components/   # Componentes reutilizables
├── pages/        # Vistas/paginas de la app
├── services/     # Cliente de la API (fetch)
├── App.jsx       # Rutas principales
├── index.css     # Estilos de la app
└── main.jsx      # Punto de entrada
```