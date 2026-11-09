# Fisherman

- [Fisherman](#proxecto-fin-de-ciclo)
  - [Taboleiro do proyecto](#taboleiro-do-proyecto)
  - [Descrición](#descrición)
  - [Instalación / Posta en marcha](#instalación--posta-en-marcha)
  - [Uso](#uso)
  - [Sobre o autor](#sobre-o-autor)
  - [Licenza](#licenza)
  - [Índice](#índice)
  - [Guía de contribución](#guía-de-contribución)
  - [Links](#links)



## Taboleiro do proyecto

> *EN DESARROLLO*

## Descrición

Fisherman es una aplicación web diseñada para la comunidad de pescadores aficionados de Galicia. Permite a los usuarios registrar y gestionar sus propios puntos de pesca en un mapa personal, consultar información en tiempo real sobre mareas, condiciones meteorológicas y vedas vigentes en cada zona, y registrar las capturas obtenidas en cada salida.

El proyecto está desarrollado con backend en Laravel (PHP) con PostgreSQL y PostGIS para la gestión geográfica, pasarelas de pago con Stripe para cuentas Premium e integraciones con las APIs de AEMET OpenData y Puertos del Estado, todo ello complementado en el frontend con React conectado mediante Inertia.js, estilos en Tailwind CSS y mapas interactivos con Leaflet.

## Instalación / Posta en marcha

### 0. Requisitos Previos

Antes de comenzar, asegúrate de tener instaladas las siguientes herramientas en tu sistema:
*   **Git** (para el control de versiones).
*   **Laravel Herd** (entorno recomendado que ya incluye PHP, Nginx y Composer).
*   **Node.js y npm** (para compilar los assets de React y Tailwind).
*   **PostgreSQL con la extensión PostGIS** (necesaria para el manejo de los datos geográficos de los puntos de pesca).

---


### 1. Instalar dependencias del Backend 

Antes de nada descarga el proyecto y accede a la carpeta de fisherman con `cd fisherman`.

Utiliza Composer (incluido en Laravel Herd) para instalar todas las dependencias de Laravel:

```bash
composer install
```

### 2. Instalar dependencias del Frontend 

Instala los paquetes de JavaScript, incluyendo React, Inertia, Tailwind CSS, Leaflet y Lucide-React:

```bash
npm install
```

### 3. Configurar las Variables de Entorno

Duplica el archivo de ejemplo para crear tu configuración local:

```bash
cp .env.example .env
```

Genera la clave de seguridad de la aplicación Laravel:

```bash
php artisan key:generate
```

### 4. Configurar la Base de Datos y Correo

Abre el archivo `.env` recién creado en tu editor de código y configura la conexión a tu base de datos PostgreSQL con soporte PostGIS:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=nombre_de_tu_bd_fisherman
DB_USERNAME=tu_usuario_postgres
DB_PASSWORD=tu_contraseña_postgres
```

*Nota: Asegúrate de habilitar la extensión PostGIS en tu base de datos PostgreSQL antes de ejecutar las migraciones.*

Configura también [Mailtrap](https://mailtrap.io/):

```env
MAIL_MAILER=smtp
MAIL_HOST=sandbox.smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=tu_usuario_mailtrap
MAIL_PASSWORD=tu_contraseña_mailtrap
```

### 5. Ejecutar las Migraciones

Una vez conectada la base de datos, crea las tablas necesarias (usuarios, puntos, capturas, negocios, etc.):

```bash
php artisan migrate
```

### 6. Compilar y Levantar

Para compilar Tailwind CSS, React y habilitar el Hot-Module Replacement, inicia Vite:

```bash
npm run dev
```

### 7. Acceder a la Aplicación

Si estás utilizando **Laravel Herd**, tu proyecto ya estará siendo servido automáticamente con un dominio local seguro. Abre tu navegador y visita:

```text
http://fisherman.test
```
*(Si no usas Herd, puedes levantar el servidor de PHP de Laravel en otra pestaña de la terminal con el comando `php artisan serve` y acceder a `http://localhost:8000`).*

## Uso

Como usar a app:

* Crea a túa conta como pescador ou como negocio.
* Marca os teus puntos tocando o mapa: gárdaos co seu nome, tipo, zona, notas e fotografías.
* Consulta as mareas e o tempo do punto que elixas antes de saír.
* Rexistra cada captura: especie, peso, tamaño, data e foto, e revisa o teu histórico.
* Atopa tendas de pesca e negocios náuticos directamente no mapa, con horario, teléfono e ruta para chegar.

## Sobre o autor

Desarrollado por Matías Pérez-Bustelo, el desarrollo del proyecto es full-stack con PHP/Laravel y tecnologías de frontend como React y Tailwind CSS. Este proyecto tiene la finalidad de crear una única aplicación donde se pueda consultar todo antes de pescar y guardar información para los usuarios de pesca. También una plataforma para que las tiendas relacionadas se promocionen.

## Licenza

Este proxecto distribúese baixo a GNU Free Documentation License, versión 1.3 (GFDL-1.3).

Permítese copiar, distribuír e modificar este traballo segundo os termos da GNU Free Documentation License, versión 1.3.

O texto completo da licenza está no ficheiro [LICENSE](/LICENSE.md) da raíz do repositorio.

As librarías e ferramentas de terceiros (Laravel, React, Inertia.js, Tailwind CSS, Leaflet) manteñen as súas propias licenzas.

## Índice

1. [Anteproyecto](doc/1_Anteproxecto.md)
2. [Análise](doc/2_Analise.md)
3. [Deseño](doc/3_Deseño.md)
4. [Codificación e probas](doc/4_Codificacion_e_probas.md)
5. [Implantación](doc/5_Implantación.md)
6. [Referencias](doc/6_Referencias.md)
7. [Incidencias](doc/7_Incidencias.md)
8. [Proyecto](fisherman/)

## Guía de contribución

* Novas funcionalidades: 
   * Avisos de veda por zona, notificacións.
   * Estatísticas de capturas.
   * Integración app móbil.

* Corrección e optimización do código.
* Novos idiomas na interface.

## Links
 [Referencias](doc/6_Referencias.md)

>
