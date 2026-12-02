# Fisherman

- [Fisherman](#fisherman)
  - [Tablero del proyecto](#tablero-del-proyecto)
  - [Descripción](#descripción)
  - [Instalación y puesta en marcha](#instalación-y-puesta-en-marcha)
    - [1. Entorno de desarrollo (código fuente en `fisherman/`)](#1-entorno-de-desarrollo-código-fuente-en-fisherman)
    - [2. Preparación y compilación para producción](#2-preparación-y-compilación-para-producción)
    - [3. Despliegue en producción con el proyecto ya compilado (`fisherman-produccion.zip`)](#3-despliegue-en-producción-con-el-proyecto-ya-compilado-fisherman-produccionzip)
  - [Uso](#uso)
  - [Sobre el autor](#sobre-el-autor)
  - [Licencia](#licencia)
  - [Índice](#índice)
  - [Guía de contribución](#guía-de-contribución)
  - [Enlaces](#enlaces)

## Tablero del proyecto

> *EN DESARROLLO*

## Descripción

Fisherman es una aplicación web diseñada para la comunidad de pescadores aficionados de Galicia. Permite a los usuarios registrar y gestionar sus propios puntos de pesca en un mapa personal, consultar información en tiempo real sobre mareas, condiciones meteorológicas y oleaje en cada zona, y registrar las capturas obtenidas en cada salida.

El proyecto está desarrollado con backend en Laravel (PHP) con PostgreSQL y PostGIS para la gestión geográfica, pasarela de pago con Stripe para cuentas Premium e integraciones con AEMET OpenData, el Instituto Hidrográfico de la Marina (IHM) y Open-Meteo Marine, complementado en el frontend con React conectado mediante Inertia.js, estilos en Tailwind CSS y mapas interactivos con Leaflet.

## Instalación y puesta en marcha

El repositorio incluye el **código fuente** en la carpeta [`fisherman/`](fisherman/) para trabajar en desarrollo, y el **paquete ya compilado** (`fisherman-produccion.zip`) en la sección de *Releases* de GitHub, listo para desplegar en producción sin necesidad de instalar Node.js ni npm en el servidor.

### 1. Entorno de desarrollo (código fuente en `fisherman/`)

#### Requisitos previos

- **Git** (control de versiones).
- **PHP 8.3 o superior** con las extensiones `pdo_pgsql`, `mbstring`, `xml`, `curl`, `zip`, `intl` y `bcmath`, y **Composer**.
- **Laravel Herd** (opcional, recomendado en Windows al incluir PHP, Nginx y Composer).
- **Node.js y npm** (para instalar y compilar en caliente React, Inertia y Tailwind CSS con Vite).
- **PostgreSQL con la extensión PostGIS** (por ejemplo mediante Docker Desktop).

#### Pasos en desarrollo

1. **Clonar el repositorio y acceder al proyecto:**

   ```bash
   git clone https://github.com/matipebu/2026-2027_Proxecto_Perez-Bustelo-Matias.git
   cd 2026-2027_Proxecto_Perez-Bustelo-Matias/fisherman
   ```

2. **Instalar dependencias de backend y frontend:**

   ```bash
   composer install
   npm install
   ```

3. **Levantar PostgreSQL con PostGIS** (por ejemplo con Docker):

   ```bash
   docker run -d --name fisherman-db -p 5432:5432 -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=fisherman -v fisherman-data:/var/lib/postgresql/data postgis/postgis:16-3.4
   ```

4. **Configurar las variables de entorno:**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

   Edita el archivo `.env` con los datos de tu base de datos, correo (por ejemplo Mailtrap) y la clave gratuita de AEMET OpenData (`AEMET_API_KEY`):

   ```env
   DB_CONNECTION=pgsql
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=fisherman
   DB_USERNAME=postgres
   DB_PASSWORD=secret
   ```

5. **Ejecutar migraciones, datos de prueba y enlace de almacenamiento:**

   ```bash
   php artisan migrate:fresh --seed
   php artisan storage:link
   ```

6. **Compilar assets en caliente y arrancar el servidor local:**

   ```bash
   npm run dev
   ```

   Si no utilizas Laravel Herd, abre otra terminal y arranca el servidor de PHP:

   ```bash
   php artisan serve
   ```

   Accede desde el navegador a `http://localhost:8000` (o `http://fisherman.test` con Laravel Herd).

---

### 2. Preparación y compilación para producción

Antes de subir la aplicación a un servidor de producción, se compila el frontend en una máquina de desarrollo o CI para no tener que instalar Node.js ni npm en el servidor destino:

1. **Instalar dependencias PHP de producción (sin paquetes de desarrollo):**

   ```bash
   cd fisherman
   composer install --no-dev --optimize-autoloader
   ```

2. **Compilar React, Inertia y Tailwind CSS en un bundle estático:**

   ```bash
   npm ci
   npm run build
   ```

   Este comando genera los archivos finales minificados dentro de `fisherman/public/build/` (incluido `manifest.json`).

3. **Empaquetar para producción:**
   - Elimina archivos exclusivos de desarrollo (`public/hot`, `node_modules/`, `.env` local y `tests/`).
   - Comprime el proyecto resultante (incluyendo `public/build/` y `vendor/`) en `fisherman-produccion.zip` y súbelo como *Release* en GitHub.
   - *(También puedes generar el paquete automáticamente desde la raíz del repositorio ejecutando `./preparar-produccion.ps1` en Windows).*

---

### 3. Despliegue en producción con el proyecto ya compilado (`fisherman-produccion.zip`)

Con el paquete `fisherman-produccion.zip` disponible en la sección *Releases* de GitHub, **no es necesario instalar Node.js, ni npm, ni compilar React o Tailwind CSS en el servidor**.

#### Requisitos en el servidor de producción

- **Servidor web** (Nginx o Apache).
- **PHP 8.3 o superior** (PHP-FPM) con las extensiones `pdo_pgsql`, `mbstring`, `xml`, `curl`, `zip`, `intl` y `bcmath`.
- **PostgreSQL 16 con la extensión PostGIS** activada.

#### Pasos de despliegue con el proyecto compilado

1. **Descargar y descomprimir `fisherman-produccion.zip`** en el directorio del servidor (por ejemplo `/var/www/fisherman`). Este paquete ya incluye `public/build/` y `vendor/`.
2. **Crear la base de datos PostgreSQL con la extensión PostGIS:**

   ```sql
   CREATE USER fisherman WITH PASSWORD 'CONTRASENA_SEGURA';
   CREATE DATABASE fisherman OWNER fisherman;
   \c fisherman
   CREATE EXTENSION postgis;
   ```

3. **Configurar el archivo `.env` de producción:**

   ```bash
   cp .env.example .env
   ```

   Ajusta `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://tudominio.com`, la conexión a PostgreSQL, correo y las claves externas (`AEMET_API_KEY`, Stripe).

4. **Inicializar la clave, las tablas y el enlace de almacenamiento:**

   ```bash
   php artisan key:generate --force
   php artisan migrate --force
   php artisan storage:link
   ```

5. **Cachear configuración, rutas y vistas para mejorar el rendimiento:**

   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

6. **Configurar el servidor web** (Nginx/Apache) apuntando el *DocumentRoot* a la carpeta `public/` y activar HTTPS mediante Certbot.

## Uso

Cómo usar la aplicación:

- Crea tu cuenta como pescador o como negocio.
- Marca tus puntos tocando el mapa: guárdalos con su nombre, tipo, zona y notas.
- Consulta las mareas, la gráfica de alturas, el tiempo y el oleaje del punto que elijas antes de salir.
- Registra cada captura (especie, peso, tamaño, fecha y fotografía) y revisa tu histórico.
- Encuentra tiendas de pesca y negocios náuticos directamente en el mapa, con horario, teléfono y ruta para llegar.

## Sobre el autor

Desarrollado por Matías Pérez-Bustelo, es un proyecto *full-stack* con PHP/Laravel en el backend y React, Inertia.js y Tailwind CSS en el frontend. La finalidad de este trabajo es ofrecer en una única aplicación toda la información útil antes de salir a pescar (puntos propios, mareas, tiempo y oleaje), junto con un espacio para que los negocios locales del sector puedan promocionarse.

## Licencia

Este proyecto se distribuye bajo la GNU Free Documentation License, versión 1.3 (GFDL-1.3).

Se permite copiar, distribuir y modificar este trabajo según los términos de la GNU Free Documentation License, versión 1.3.

El texto completo de la licencia está en el archivo [LICENSE](LICENSE.md) de la raíz del repositorio.

Las librerías y herramientas de terceros (Laravel, React, Inertia.js, Tailwind CSS, Leaflet) mantienen sus propias licencias.

## Índice

1. [Anteproyecto](doc/1_Anteproxecto.md)
2. [Análisis](doc/2_Analise.md)
3. [Diseño](doc/3_Deseño.md)
4. [Codificación y pruebas](doc/4_Codificacion_e_probas.md)
5. [Implantación](doc/5_Implantación.md)
6. [Referencias](doc/6_Referencias.md)
7. [Incidencias](doc/7_Incidencias.md)
8. [Proyecto (código fuente)](fisherman/)

## Guía de contribución

- Nuevas funcionalidades:
  - Avisos de veda por zona y notificaciones.
  - Estadísticas avanzadas de capturas.
  - Integración con aplicación móvil.
- Corrección y optimización del código.
- Nuevos idiomas en la interfaz.

## Enlaces

- [Referencias](doc/6_Referencias.md)
