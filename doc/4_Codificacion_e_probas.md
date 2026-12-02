# FASE DE CODIFICACIÓN Y PRUEBAS

- [FASE DE CODIFICACIÓN Y PRUEBAS](#fase-de-codificación-y-pruebas)
  - [1- Codificación](#1--codificación)
  - [2- Prototipos](#2--prototipos)
  - [3- Innovación](#3--innovación)
  - [4- Pruebas](#4--pruebas)
    - [4.1 Pruebas Realizadas](#41-pruebas-realizadas)
    - [4.2 Problemas Encontrados y Soluciones](#42-problemas-encontrados-y-soluciones)

> Este documento explica cómo se debe realizar la fase de codificación y pruebas.

## 1- Codificación

- [**Ir al proyecto**](../fisherman/)

## 2- Prototipos

> - [Figma](https://www.figma.com/).

## 3- Innovación

- **Inertia.js:** permite crear una aplicación web con React usando las rutas y controladores de Laravel, sin necesidad de una API REST independiente.

- **Eloquent ORM:** representa cada tabla como una clase PHP y las relaciones como métodos, evitando escribir SQL a mano.

- **Laravel Herd:** entorno de desarrollo local que instala PHP, Nginx y Composer sin configuración manual.

- **PostGIS:** extensión de PostgreSQL para datos geográficos, que permite la detección automática de la zona de cada punto de pesca.

- **Vite:** compila React y Tailwind y recarga el navegador al guardar cada cambio.

- **Tailwind CSS:** framework de CSS de utilidades que permite dar estilo directamente desde las clases de cada elemento.

- **Leaflet:** biblioteca de código abierto para mostrar los puntos, las zonas y los anuncios en un mapa interactivo.

## 4- Pruebas

### 4.1 Pruebas Realizadas

**Pruebas de Interfaz (UI/UX):** Verificación de la adaptabilidad en móviles, tablets y escritorio, prestando especial atención a la convivencia del mapa interactivo con la barra lateral y los menús.

**Pruebas de Enrutamiento:** Comprobación de la navegación usando React e Inertia, validando las redirecciones tras el inicio de sesión y la protección de rutas.

**Pruebas de Componentes:** Testeo de la librería Leaflet/OpenStreetMap para asegurar la correcta carga del mapa, renderizado de pines y funcionamiento de los controles de zoom personalizados.

### 4.2 Problemas Encontrados y Soluciones

- **Problema:** Desbordamiento del mapa y aparición de un scroll global no deseado.
  - **Solución:** Se implementó un layout estricto con CSS Flexbox para contener la altura.
- **Problema:** El mapa no ocupaba todo el ancho de la pantalla en ordenadores.
  - **Solución:** Se separó la vista del mapa del layout genérico por defecto. Se creó un `MapaLayout` específico libre de márgenes.
- **Problema:** Errores de redirección en el backend al iniciar sesión.
  - **Solución:** Se ajustaron los nombres de las rutas en `web.php` para asegurar que el método `redirect()->route()` apuntase al alias correcto de Inertia (`mapa`) y no al antiguo (`dashboard`).
- **Problema:** Los marcadores por defecto de Leaflet rompían la estética de la aplicación.
  - **Solución:** Se sustituyeron por marcadores SVG personalizados creados para cada tipo de punto (pesca, negocio y selección activa).

[**<-Anterior**](../README.md)
