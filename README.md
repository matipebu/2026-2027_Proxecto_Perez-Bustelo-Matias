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

Para poner en marcha el entorno de desarrollo local, asegúrate de tener instalado **PHP** una herramienta como **Laravel Herd** y **Docker**. Sigue estos sencillos pasos desde la carpeta `fisherman`:

1. Instala las dependencias de PHP:
   ```bash
   composer install --ignore-platform-req=php
   ```
2. Instala las dependencias de Node.js:
   ```bash
   npm install
   ```
3. Configura el archivo de entorno y genera la clave de seguridad:
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
4. Configura tu base de datos (SQLite o contenedor Docker) y ejecuta las migraciones:
   ```bash
   php artisan migrate
   ```
5. Arranca el servidor de desarrollo de frontend (Vite+):
   ```bash
   npm run dev
   ```
6. Vincula el proyecto en Laravel Herd o accede a través de tu servidor local configurado en `http://fisherman.test`.


## Uso

> *EXPLICACIÓN*: É este apartado describe brevemente como se usará a aplicación Web do proxecto. Describe o uso da interface web *só o uso** (a modo de sumario) *dos aspectos máis relevantes do seu funcionamento** (máxima brevidade, coma se fose un anuncio reclamo ou comercial).
>

## Sobre o autor

Desarrollado por Matías Pérez-Bustelo, el desarrollo del proyecto es full-stack con PHP/Laravel y tecnologías de frontend como React y Tailwind CSS. Este proyecto tiene la finalidad de crear una única aplicación donde se pueda consultar todo antes de pescar y guardar información para los usuarios de pesca. También una plataforma para que las tiendas relacionadas se promocionen.

## Licenza

> *EXPLICACIÓN*: É requisito INDISPENSABLE o licenciar explicitamente o proxecto software. Recoméndase licenciar con GNU Free Documentation License Version 1.3*. Crear un ficheiro `LICENSE` na raiz do repo, co teu ficheiro de licenza. Lembra que se empregas unha licenza de software libre estás a autorizar a derivación da túa obra baixo a mesma licenza que elixas, podendo dar continuidade, p. e. outro alumno, para continuar o teu proxecto noutro curso.

## Índice

> *EXPLICACIÓN*: Simplemente indexa ordenadamente todo o tey proxecto.

1. [Anteproyecto](doc/1_Anteproxecto.md)
2. [Análise](doc/2_Analise.md)
3. [Deseño](doc/3_Deseño.md)
4. [Codificación e probas](doc/4_Codificacion_e_probas.md)
5. [Implantación](doc/5_Implantación.md)
6. [Referencias](doc/6_Referencias.md)
7. [Incidencias](doc/7_Incidencias.md)
8. [Proyecto](fisherman/)

## Guía de contribución

> EXPLICACIÓN*: Tratándose dun proxecto de software libre, é moi importante que expoñas como se pode contribuír co teu proxecto. Algúns exemplos disto son realizar novas funcionalidades, corrección e/o optimización do código, realización de tests automatizados, novas interfaces de integración, desenvolvemento de plugins etc. Se o máis conciso que poidas.

## Links

> EXPLICACIÓN*: Ligazóns externas e descipciones destas ligazóns que creas conveniente indicar aquí. Xeralmente xa van estar integrados coa túa documentación, pero se requires realizar unha listaxe deles, leste é o lugar.
>
