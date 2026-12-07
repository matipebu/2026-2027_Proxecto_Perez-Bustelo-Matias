# FASE DE IMPLANTACIÓN

- [FASE DE IMPLANTACIÓN](#fase-de-implantación)
  - [1- Manual técnico](#1--manual-técnico)
    - [1.1- Instalación y puesta en marcha](#11--instalación-y-puesta-en-marcha)
      - [1.1.1- Entorno de desarrollo (código fuente)](#111--entorno-de-desarrollo-código-fuente)
      - [1.1.2- Preparación y compilación para producción](#112--preparación-y-compilación-para-producción)
      - [1.1.3- Despliegue en producción con el proyecto ya compilado](#113--despliegue-en-producción-con-el-proyecto-ya-compilado)
    - [1.2- Administración del sistema](#12--administración-del-sistema)
  - [2- Manual de usuario](#2--manual-de-usuario)
  - [3- Mejoras futuras](#3--mejoras-futuras)

## 1- Manual técnico

### 1.1- Instalación y puesta en marcha

El proyecto se entrega separado en dos formatos:

- **Código fuente (`fisherman/`):** contiene todo el código PHP/Laravel y React/Tailwind sin compilar, pensado para el desarrollo local.
- **Paquete compilado para producción (`fisherman-produccion.zip` en las *Releases* de GitHub):** contiene la aplicación lista para desplegar con los assets del frontend ya compilados en `public/build/` y las dependencias de producción en `vendor/`, sin necesidad de instalar Node.js ni npm en el servidor final.

#### Requerimientos

| | Desarrollo (equipo local) | Servidor de producción (ya compilado) |
|---|---|---|
| **Hardware** | 8 GB de RAM y 10 GB libres en disco (recomendado por la base de datos en Docker). Virtualización activada en la BIOS | VPS con 1 vCPU, 4 GB de RAM y 50 GB de disco (por ejemplo, Hostinger KVM 1) |

#### Software necesario

| Software | Versión | Desarrollo | Producción (compilado) | Para qué se usa |
|---|---|---|---|---|
| PHP | 8.3 o superior | Sí | Sí | Backend Laravel. Extensiones: `pdo_pgsql`, `mbstring`, `xml`, `curl`, `zip`, `intl`, `bcmath` |
| Composer | 2.x | Sí | Opcional (si `vendor/` ya va en el ZIP) | Dependencias PHP de Laravel |
| Node.js y npm | Node 22 LTS o superior | Sí | **No** | Compilación de React, Inertia y Tailwind CSS con Vite |
| Git | Cualquiera | Sí | No | Descargar el código fuente |
| Docker / PostgreSQL + PostGIS | PostgreSQL 16 + PostGIS 3.4 | Sí | Sí | Base de datos relacional y geográfica |
| Servidor web | Laravel Herd / Nginx / Apache | Herd o `php artisan serve` | Nginx / Apache + PHP-FPM | Servir la aplicación web |

**Servicios externos:** Stripe (pagos, en modo de pruebas), AEMET OpenData (tiempo, con una clave gratuita `AEMET_API_KEY` en `.env`), Open-Meteo / Open-Meteo Marine (respaldo meteorológico y datos de oleaje), el Instituto Hidrográfico de la Marina - IHM (mareas oficiales) y las teselas de OpenStreetMap para el mapa. No requieren instalación adicional en el servidor.

---

#### 1.1.1- Entorno de desarrollo (código fuente)

1. **Descargar el código fuente:**

   ```bash
   git clone https://github.com/matipebu/2026-2027_Proxecto_Perez-Bustelo-Matias.git
   cd 2026-2027_Proxecto_Perez-Bustelo-Matias/fisherman
   ```

2. **Instalar las dependencias de PHP y JavaScript:**

   ```bash
   composer install
   npm install
   ```

3. **Crear la base de datos en Docker** (Docker debe estar abierto):

   ```bash
   docker run -d --name fisherman-db -p 5432:5432 -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=fisherman -v fisherman-data:/var/lib/postgresql/data postgis/postgis:16-3.4
   ```

   Si el puerto `5432` ya lo usa otro PostgreSQL del equipo, cambia `-p 5432:5432` por `-p 5434:5432` y pon `DB_PORT=5434` en el paso siguiente.

4. **Configurar el archivo `.env`:**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

   *(En Windows CMD sin Git Bash se puede usar `copy .env.example .env`)*.

   Edita el bloque de la base de datos y añade las claves necesarias (como `AEMET_API_KEY`):

   ```env
   DB_CONNECTION=pgsql
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=fisherman
   DB_USERNAME=postgres
   DB_PASSWORD=secret
   ```

5. **Crear las tablas y cargar los datos de prueba:**

   ```bash
   php artisan migrate:fresh --seed
   php artisan storage:link
   ```

6. **Arrancar la aplicación en modo desarrollo:**

   ```bash
   npm run dev
   ```

   Si **no** usas Laravel Herd, abre una segunda terminal y arranca el servidor de Laravel:

   ```bash
   php artisan serve
   ```

   Abre `http://localhost:8000` (o `http://fisherman.test` si usas Herd).

##### Carga inicial de datos

El comando `php artisan migrate:fresh --seed` crea las tablas (`users`, `zonas`, `puntos_de_pesca`, `capturas`, `suscripciones` y `anuncios`) y ejecuta los seeders: `UsuarioSeeder`, `ZonaSeeder`, `PescaSeeder` y `AnuncioSeeder`. Se cargan usuarios de cada tipo, puntos de pesca con capturas, las zonas geográficas (rías y ensenadas) y dos anuncios de ejemplo. No hay datos previos en otros formatos que migrar.

> `migrate:fresh` **borra todas las tablas** antes de crearlas. Se usa solo en desarrollo.

##### Usuarios de prueba

La contraseña de todos los usuarios de prueba es `password`.

| Correo | Rol |
|---|---|
| `admin@fisherman.test` | Administrador |
| `pescador@fisherman.test` | Pescador (plan gratuito) |
| `premium@fisherman.test` | Pescador con suscripción anual activa |
| `anzol@fisherman.test` | Negocio |
| `nautica@fisherman.test` | Negocio |

---

#### 1.1.2- Preparación y compilación para producción

Para poder desplegar la aplicación en un servidor sin instalar Node.js ni npm, es necesario generar previamente los archivos compilados desde un equipo de desarrollo:

1. **Instalar únicamente las dependencias PHP necesarias en producción:**

   ```bash
   cd fisherman
   composer install --no-dev --optimize-autoloader
   ```

2. **Instalar dependencias JS y compilar el frontend (React, Inertia y Tailwind CSS):**

   ```bash
   npm ci
   npm run build
   ```

   Vite compilará todos los componentes de React y hojas de estilo de Tailwind CSS en archivos estáticos minificados dentro de la carpeta `fisherman/public/build/` (junto con su `manifest.json`).

3. **Limpiar archivos temporales y empaquetar:**
   - Asegurarse de que **no** existe `public/hot` (solo se usa cuando está activo `npm run dev`).
   - Excluir `node_modules/`, `.env` local, `tests/` y archivos de caché local.
   - Comprimir el resultado en **`fisherman-produccion.zip`** (disponible en la sección *Releases* de GitHub). Este procedimiento se puede automatizar ejecutando `./preparar-produccion.ps1` desde la raíz del repositorio.

---

#### 1.1.3- Despliegue en producción con el proyecto ya compilado

Cuando ya se dispone del archivo **`fisherman-produccion.zip`** compilado, **no es necesario instalar Node.js, ni npm, ni ejecutar `npm run build` en el servidor**. Los pasos para ponerlo en marcha en producción son:

1. **Preparar el servidor:**
  - Instalar **Nginx** (o Apache), **PHP-FPM** (PHP `>= 8.4.1`) con las extensiones indicadas y **PostgreSQL + PostGIS** (`postgresql-16-postgis-3`).
2. **Subir y descomprimir el paquete compilado:**
  - Copiar `fisherman-produccion.zip` al servidor y descomprimirlo en la ruta de destino (por ejemplo `/var/www/fisherman`), comprobando que ya contiene `public/build/` y `vendor/` y asignando permisos de escritura en `storage/` y `bootstrap/cache/` al usuario del servidor web (`www-data`).
3. **Crear la base de datos, el usuario y activar PostGIS:**

   ```bash
   sudo -u postgres psql -c "CREATE USER fisherman WITH PASSWORD 'CONTRASENA_SEGURA';"
   sudo -u postgres psql -c "CREATE DATABASE fisherman OWNER fisherman;"
   sudo -u postgres psql -d fisherman -c "CREATE EXTENSION postgis;"
   ```

4. **Configurar el `.env` de producción:**

   ```bash
   cp .env.example .env
   ```

   Definir `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://tudominio.com`, los datos de PostgreSQL/PostGIS, correo SMTP, Stripe y `AEMET_API_KEY`.

5. **Inicializar la aplicación y optimizar las cachés de Laravel:**

   ```bash
   php artisan key:generate --force
   php artisan migrate --force
   php artisan db:seed --force
   php artisan storage:link
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

6. **Configurar Nginx y HTTPS:**
   - Configurar el bloque del servidor apuntando la raíz (`root`) a la carpeta `/var/www/fisherman/public` y activar HTTPS con **Certbot**.

#### 1.1.4- Despliegue en entorno local con Docker Compose 

Si no se dispone de un servidor Linux, se puede levantar el proyecto compilado en local mediante **Docker Compose** usando este archivo `docker-compose.yml` de ejemplo:

1. **Crear el archivo `docker-compose.yml` en la carpeta del proyecto descomprimido:**

   ```yaml
   services:
     db:
       image: postgis/postgis:16-3.4
       environment:
         POSTGRES_DB: fisherman
         POSTGRES_USER: fisherman
         POSTGRES_PASSWORD: CONTRASENA_SEGURA
       ports:
         - "5432:5432"
       volumes:
         - pgdata:/var/lib/postgresql/data

     app:
       image: serversideup/php:8.4-fpm-nginx
       ports:
         - "8080:8080"
       volumes:
         - ./:/var/www/html
       environment:
         NGINX_WEBROOT: /var/www/html/public
       depends_on:
         - db

   volumes:
     pgdata:
   ```

2. **Configurar el `.env` local:**

   ```bash
   cp .env.example .env
   ```

   Definir `APP_URL=http://localhost:8080`, `DB_CONNECTION=pgsql`, `DB_HOST=db`, `DB_PORT=5432`, `DB_DATABASE=fisherman`, `DB_USERNAME=fisherman`, `DB_PASSWORD=CONTRASENA_SEGURA` y el resto de claves (`MAIL_*`, Stripe y `AEMET_API_KEY`).

3. **Levantar los contenedores, inicializar la aplicación y optimizar las cachés:**

   ```bash
   docker compose up -d --pull always
   docker compose exec app php artisan key:generate --force
   docker compose exec app php artisan migrate --force
   docker compose exec app php artisan db:seed --force
   docker compose exec app php artisan storage:link
   docker compose exec app php artisan config:cache
   docker compose exec app php artisan route:cache
   docker compose exec app php artisan view:cache
   ```

4. **Acceder a la aplicación:**
   - Abrir `http://localhost:8080` en el navegador.

### 1.2- Administración del sistema

#### Copias de seguridad de la base de datos

Toda la información crítica (usuarios, puntos de pesca con coordenadas PostGIS, capturas, suscripciones y anuncios) reside en PostgreSQL. Se debe programar una tarea automática mediante `cron` en el servidor para generar volcados diarios con la utilidad `pg_dump`:

```bash
# Ejemplo de tarea cron diaria a las 03:00 AM (guarda los últimos 7 días)
0 3 * * * pg_dump -U fisherman -F c fisherman > /var/backups/fisherman/db_$(date +\%Y\%m\%d).dump && find /var/backups/fisherman/ -type f -name "*.dump" -mtime +7 -delete
```

Para restaurar una copia en caso de pérdida de datos:

```bash
pg_restore -U fisherman -d fisherman --clean /var/backups/fisherman/db_FECHA.dump
```

#### Copias de seguridad del sistema y archivos multimedia

1. **Fotografías de los usuarios y negocios:** almacenadas en `storage/app/public/`. Se debe realizar una copia incremental semanal de esta carpeta para evitar perder las imágenes de las capturas o fichas de tiendas.
2. **Configuración y certificados:** mantener una copia segura del archivo `.env` de producción y de la configuración del servidor web Nginx (`/etc/nginx/sites-available/`).

#### Gestión de usuarios y roles

La aplicación gestiona tres perfiles principales (`pescador`, `negocio` y `administrador`). Las tareas administrativas habituales incluyen:

- **Control de altas y bajas:** supervisión de cuentas de negocios que solicitan publicar anuncios en el mapa y revisión de posibles cuentas inactivas o fraudulentas desde el panel de administración.
- **Gestión de suscripciones:** el estado de los planes *Premium* se gestiona en la tabla `suscripciones` (sincronizada con Stripe y supervisable desde el panel de administración).
- **Restablecimiento de contraseñas:** los usuarios pueden recuperar el acceso mediante el flujo automático de correo electrónico configurado en Laravel Fortify.

#### Gestión de la seguridad

- **Cifrado de comunicaciones:** todo el tráfico HTTP se redirige obligatoriamente a HTTPS mediante certificados SSL/TLS, renovados de forma automática por el servicio `certbot.timer`.
- **Protección de credenciales y claves API:** las claves privadas de Stripe, el token de AEMET OpenData y las credenciales de PostgreSQL se mantienen fuera del control de versiones en el archivo `.env` con permisos restringidos (`chmod 600 .env`).
- **Actualizaciones de mantenimiento:** aplicación periódica de parches de seguridad en el sistema operativo (`apt update && apt upgrade`) y revisión de vulnerabilidades en las dependencias mediante `composer audit`.
- **Cortafuegos (Firewall):** mantener abiertos únicamente los puertos necesarios en el servidor (`22` para SSH con clave pública, `80` HTTP y `443` HTTPS), bloqueando el acceso externo directo al puerto `5432` de PostgreSQL.

#### Gestión de incidencias

Las incidencias se clasifican en dos niveles según su origen:

1. **Incidencias de sistema e infraestructura:**
   - *Detección:* monitorización del espacio en disco (`df -h`), uso de memoria y registros de acceso de Nginx (`/var/log/nginx/error.log`) para detectar intentos de acceso no autorizado o saturación del servidor.
   - *Actuación:* en caso de caída de un servicio externo (como la API de AEMET, el IHM o Open-Meteo), la aplicación gestiona el error sin interrumpir la navegación por el mapa, usando el respaldo automático o mostrando un aviso temporal hasta que el servicio recupere la conexión.
2. **Fallos en el software (aplicación):**
   - *Detección:* revisión periódica del registro de errores de Laravel situado en `storage/logs/laravel.log` (con el modo `APP_DEBUG=false` activo en producción para no exponer trazas internas a los usuarios).
   - *Actuación:* reproducción del fallo en el entorno de desarrollo local, corrección del código, compilación de un nuevo paquete de producción (`npm run build`) y actualización controlada en el servidor.

## 2- Manual de usuario

La aplicación dispone de mecanismos de ayuda integrados en la propia interfaz (textos descriptivos, validaciones en los formularios, mensajes de confirmación y avisos contextuales), no siendo necesario un manual de usuario como tal ni formación previa para su uso.

## 3- Mejoras futuras

### 3.1- Funcionalidades sociales y comunidad

- **Compartir puntos y capturas de forma selectiva:** permitir que un pescador pueda mantener sus puntos privados por defecto, pero tenga la opción de compartir un punto o una captura concreta con amigos o hacerla pública en la comunidad.
- **Estadísticas e historial avanzado del pescador:** incorporar un panel de análisis personal con gráficas sobre las especies más capturadas, mejores épocas del año, relación entre las capturas y el estado de las mareas o el viento, y registros históricos de peso y tamaño.
- **Competiciones y retos locales:** crear clasificaciones amigables o eventos temporales por rías o especies (por ejemplo, captura y suelta), fomentando la participación activa de los usuarios.

### 3.2- Mejoras técnicas y de experiencia de usuario (UX)

- **Modo sin conexión (PWA - Progressive Web App):** muchas zonas de pesca en la costa o en embarcación tienen poca o nula cobertura móvil. Implementar *Service Workers* y almacenamiento local permitiría consultar puntos guardados, tablas de mareas descargadas previamente y registrar nuevas capturas *offline*, sincronizándose automáticamente con el servidor al recuperar la conexión.
- **Notificaciones inteligentes de condiciones óptimas:** envío de alertas *push* o por correo electrónico a los usuarios *Premium* cuando en uno de sus puntos favoritos se den las condiciones meteorológicas y de marea ideales configuradas por ellos (por ejemplo, pleamar al amanecer con viento flojo).
- **Reconocimiento automático de especies mediante IA:** integrar un modelo de visión artificial al subir la fotografía de una captura para sugerir automáticamente la especie de pez y facilitar la cumplimentación del formulario.
- **Aplicación móvil nativa:** desarrollar versiones nativas para Android e iOS (mediante Capacitor o React Native reutilizando la API de Laravel) para mejorar el acceso al GPS en segundo plano y a la cámara del dispositivo.

### 3.3- Evolución del modelo de negocio

- **Sistema de reservas y cupones para negocios:** ampliar la ficha de las tiendas y empresas de alquiler de embarcaciones para que los usuarios puedan reservar cebo vivo con antelación o descargar cupones de descuento exclusivos para usuarios *Premium*.
- **Panel de métricas para anunciantes:** ofrecer a los negocios con plan *Básico* o *Destacado* estadísticas detalladas sobre cuántos pescadores visualizaron su ficha en el mapa, pulsaron en *«Cómo llegar»* o visitaron su página web.
- **Integración con más fuentes meteorológicas y batimétricas:** incorporar capas cartográficas náuticas con curvas de profundidad (batimetría) y predicciones de oleaje y corrientes marinas de mayor resolución.

[**<-Anterior**](../README.md)
