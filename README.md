# Fisherman

- [Fisherman](#fisherman)
  - [Taboleiro do proxecto](#taboleiro-do-proxecto)
  - [Descrición](#descrición)
  - [Instalación e posta en marcha](#instalación-e-posta-en-marcha)
    - [1. Entorno de desenvolvemento (código fonte en `fisherman/`)](#1-entorno-de-desenvolvemento-código-fonte-en-fisherman)
    - [2. Preparación e compilación para produción](#2-preparación-e-compilación-para-produción)
    - [3. Despregue en produción co proxecto xa compilado (`fisherman-produccion.zip`)](#3-despregue-en-produción-co-proxecto-xa-compilado-fisherman-produccionzip)
  - [Uso](#uso)
  - [Sobre o autor](#sobre-o-autor)
  - [Licenza](#licenza)
  - [Índice](#índice)
  - [Guía de contribución](#guía-de-contribución)
  - [Ligazóns](#ligazóns)

## Taboleiro do proxecto

> *EN DESENVOLVEMENTO*

## Descrición

Fisherman é unha aplicación web deseñada para a comunidade de pescadores afeccionados de Galicia. Permite aos usuarios rexistrar e xestionar os seus propios puntos de pesca nun mapa persoal, consultar información en tempo real sobre mareas, condicións meteorolóxicas e oleaxe en cada zona, e rexistrar as capturas obtidas en cada saída.

O proxecto está desenvolvido cun backend en Laravel (PHP) con PostgreSQL e PostGIS para a xestión xeográfica, pasarela de pagamento con Stripe para contas Premium e integracións con AEMET OpenData, o Instituto Hidrográfico da Marina (IHM) e Open-Meteo Marine, complementado no frontend con React conectado mediante Inertia.js, estilos en Tailwind CSS e mapas interactivos con Leaflet.

## Instalación e posta en marcha

O repositorio inclúe o **código fonte** no cartafol [`fisherman/`](fisherman/) para traballar en desenvolvemento, e o **paquete xa compilado** (`fisherman-produccion.zip`) na sección de *Releases* de GitHub, listo para despregar en produción sen necesidade de instalar Node.js nin npm no servidor.

### 1. Entorno de desenvolvemento (código fonte en `fisherman/`)

#### Requisitos previos

- **Git** (control de versións).
- **PHP 8.3 ou superior** coas extensións `pdo_pgsql`, `mbstring`, `xml`, `curl`, `zip`, `intl` e `bcmath`, e **Composer**.
- **Laravel Herd** (opcional, recomendado en Windows ao incluír PHP, Nginx e Composer).
- **Node.js e npm** (para instalar e compilar en quente React, Inertia e Tailwind CSS con Vite).
- **PostgreSQL coa extensión PostGIS** (por exemplo mediante Docker Desktop).

#### Pasos en desenvolvemento

1. **Clonar o repositorio e acceder ao proxecto:**

   ```bash
   git clone https://github.com/matipebu/2026-2027_Proxecto_Perez-Bustelo-Matias.git
   cd 2026-2027_Proxecto_Perez-Bustelo-Matias/fisherman
   ```

2. **Instalar dependencias de backend e frontend:**

   ```bash
   composer install
   npm install
   ```

3. **Levantar PostgreSQL con PostGIS** (por exemplo con Docker):

   ```bash
   docker run -d --name fisherman-db -p 5432:5432 -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=fisherman -v fisherman-data:/var/lib/postgresql/data postgis/postgis:16-3.4
   ```

4. **Configurar as variables de contorno:**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

   Edita o ficheiro `.env` cos datos da túa base de datos, correo (por exemplo Mailtrap) e a clave gratuíta de AEMET OpenData (`AEMET_API_KEY`):

   ```env
   DB_CONNECTION=pgsql
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=fisherman
   DB_USERNAME=postgres
   DB_PASSWORD=secret
   ```

5. **Executar migracións, datos de proba e ligazón de almacenamento:**

   ```bash
   php artisan migrate:fresh --seed
   php artisan storage:link
   ```

6. **Compilar assets en quente e arrancar o servidor local:**

   ```bash
   npm run dev
   ```

   Se non empregas Laravel Herd, abre outra terminal e arranca o servidor de PHP:

   ```bash
   php artisan serve
   ```

   Accede dende o navegador a `http://localhost:8000` (ou `http://fisherman.test` con Laravel Herd).

---

### 2. Preparación e compilación para produción

Antes de subir a aplicación a un servidor de produción, compílase o frontend nunha máquina de desenvolvemento ou CI para non ter que instalar Node.js nin npm no servidor destino:

1. **Instalar dependencias PHP de produción (sen paquetes de desenvolvemento):**

   ```bash
   cd fisherman
   composer install --no-dev --optimize-autoloader
   ```

2. **Compilar React, Inertia e Tailwind CSS nun bundle estático:**

   ```bash
   npm ci
   npm run build
   ```

   Este comando xera os ficheiros finais minificados dentro de `fisherman/public/build/` (incluído `manifest.json`).

3. **Empaquetar para produción:**
   - Elimina ficheiros exclusivos de desenvolvemento (`public/hot`, `node_modules/`, `.env` local e `tests/`).
   - Comprime o proxecto resultante (incluíndo `public/build/` e `vendor/`) en `fisherman-produccion.zip` e súbeo como *Release* en GitHub.
   - *(Tamén podes xerar o paquete automaticamente dende a raíz do repositorio executando `./preparar-produccion.ps1` en Windows).*

---

### 3. Despregue en produción co proxecto xa compilado (`fisherman-produccion.zip`)

Co paquete `fisherman-produccion.zip` dispoñible na sección *Releases* de GitHub, **non é necesario instalar Node.js, nin npm, nin compilar React ou Tailwind CSS no servidor**.

#### Requisitos no servidor de produción

- **Servidor web** (Nginx ou Apache).
- **PHP 8.3 ou superior** (PHP-FPM) coas extensións `pdo_pgsql`, `mbstring`, `xml`, `curl`, `zip`, `intl` e `bcmath`.
- **PostgreSQL 16 coa extensión PostGIS** activada.

#### Pasos de despregue co proxecto compilado

1. **Descargar e descomprimir `fisherman-produccion.zip`** no directorio do servidor (por exemplo `/var/www/fisherman`). Este paquete xa inclúe `public/build/` e `vendor/`.
2. **Crear a base de datos PostgreSQL coa extensión PostGIS:**

   ```sql
   CREATE USER fisherman WITH PASSWORD 'CONTRASINAL_FORTE';
   CREATE DATABASE fisherman OWNER fisherman;
   \c fisherman
   CREATE EXTENSION postgis;
   ```

3. **Configurar o ficheiro `.env` de produción:**

   ```bash
   cp .env.example .env
   ```

   Axusta `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://teudominio.com`, a conexión a PostgreSQL, correo e as claves externas (`AEMET_API_KEY`, Stripe).

4. **Inicializar a clave, as táboas e os permisos:**

   ```bash
   php artisan key:generate --force
   php artisan migrate --force
   php artisan storage:link
   ```

5. **Cachear configuración, rutas e vistas para mellorar o rendemento:**

   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

6. **Configurar o servidor web** (Nginx/Apache) apuntando o *DocumentRoot* ao cartafol `public/` e activar HTTPS mediante Certbot.

## Uso

Como usar a aplicación:

- Crea a túa conta como pescador ou como negocio.
- Marca os teus puntos tocando o mapa: gárdaos co seu nome, tipo, zona e notas.
- Consulta as mareas, a gráfica de alturas, o tempo e o oleaxe do punto que elixas antes de saír.
- Rexistra cada captura (especie, peso, tamaño, data e fotografía) e revisa o teu historial.
- Atopa tendas de pesca e negocios náuticos directamente no mapa, con horario, teléfono e ruta para chegar.

## Sobre o autor

Desenvolvido por Matías Pérez-Bustelo, é un proxecto *full-stack* con PHP/Laravel no backend e React, Inertia.js e Tailwind CSS no frontend. A finalidade deste traballo é ofrecer nunha única aplicación toda a información útil antes de saír a pescar (puntos propios, mareas, tempo e oleaxe), xunto cun espazo para que os negocios locais do sector poidan promocionarse.

## Licenza

Este proxecto distribúese baixo a GNU Free Documentation License, versión 1.3 (GFDL-1.3).

Permítese copiar, distribuír e modificar este traballo segundo os termos da GNU Free Documentation License, versión 1.3.

O texto completo da licenza está no ficheiro [LICENSE](LICENSE.md) da raíz do repositorio.

As librarías e ferramentas de terceiros (Laravel, React, Inertia.js, Tailwind CSS, Leaflet) manteñen as súas propias licenzas.

## Índice

1. [Anteproxecto](doc/1_Anteproxecto.md)
2. [Análise](doc/2_Analise.md)
3. [Deseño](doc/3_Deseño.md)
4. [Codificación e probas](doc/4_Codificacion_e_probas.md)
5. [Implantación](doc/5_Implantación.md)
6. [Referencias](doc/6_Referencias.md)
7. [Incidencias](doc/7_Incidencias.md)
8. [Proxecto (código fonte)](fisherman/)

## Guía de contribución

- Novas funcionalidades:
  - Avisos de veda por zona e notificacións.
  - Estatísticas avanzadas de capturas.
  - Integración con aplicación móbil.
- Corrección e optimización do código.
- Novos idiomas na interface.

## Ligazóns

- [Referencias](doc/6_Referencias.md)
