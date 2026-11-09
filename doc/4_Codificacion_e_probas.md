# FASE DE CODIFICACIÓN E PROBAS

- [FASE DE CODIFICACIÓN E PROBAS](#fase-de-codificación-e-probas)
  - [1- Codificación](#1--codificación)
  - [2- Prototipos](#2--prototipos)
  - [3- Innovación](#3--innovación)
  - [4- Probas](#4--probas)
    - [4.1 Probas Realizadas](#41-probas-realizadas)
    - [4.2 Problemas Atopados e Solucións](#42-problemas-atopados-e-solucións)

> Este documento explica como se debe realizar a fase de codificación e probas.

## 1- Codificación

- [**Ir ao proxecto**](../fisherman/)

## 2- Prototipos

> - [Figma](https://www.figma.com/).

## 3- Innovación

- **Inertia.js:** permite crear unha aplicación web con React usando as rutas e controladores de Laravel, sen necesidade dunha API REST independente.

- **Eloquent ORM:** representa cada táboa como unha clase PHP e as relacións como métodos, evitando escribir SQL a man.

- **Laravel Herd:** contorno de desenvolvemento local que instala PHP, Nginx e Composer sen configuración manual.

- **PostGIS:** extensión de PostgreSQL para datos xeográficos, que prepara a detección automática da zona de cada punto de pesca.

- **Vite:** compila React e Tailwind e recarga o navegador ao gardar cada cambio.

- **Tailwind CSS:** framework de CSS de utilidades que permite dar estilo directamente desde as clases de cada elemento.

- **Leaflet:** biblioteca de código aberto para mostrar os puntos, as zonas e os anuncios nun mapa interactivo.

## 4- Probas

### 4.1 Probas Realizadas

**Probas de Interface (UI/UX):** Verificación da adaptabilidade en móbiles, tablets e escritorio, prestando especial atención á convivencia do mapa interactivo coa barra lateral e os menús.

**Probas de Enrutamento:** Comprobación da navegación usando React e Inertia, validando as redireccións tras o inicio de sesión e a protección de rutas.

**Probas de Compoñentes:** Testeo da libraría Leaflet/OpenStreetMap para asegurar a correcta carga do mapa, renderizado de pines e funcionamento dos controis de zoom personalizados.

### 4.2 Problemas Atopados e Solucións

-   **Problema:** Desbordamento do mapa e aparición dun scroll global non desexado.
    *   **Solución:** Implementouse un layout estrito con CSS Flexbox para conter a altura.
-   **Problema:** O mapa non ocupaba todo o ancho da pantalla en ordenadores.
    *   **Solución:** Separouse a vista do mapa do layout xenérico por defecto. Creouse un `MapaLayout` específico e liberado de marxes.
-   **Problema:** Erros de redirección no backend ao iniciar sesión.
    *   **Solución:** Axustáronse os nomes das rutas en `web.php` para asegurar que o método `redirect()->route()` apuntase ao alias correcto de Inertia (`mapa`) e non ao antigo (`dashboard`).
-   **Problema:** Os marcadores por defecto de Leaflet rompían a estética da aplicación.
    *   **Solución:** Substituíronse por marcadores dinámicos usando `L.DivIcon`, o que permitiu inxectar SVGs personalizados e estilizalos directamente con clases de Tailwind CSS.

[**<-Anterior**](../README.md)