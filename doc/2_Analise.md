# Requerimientos del sistema

- [Requerimientos del sistema](#requerimientos-del-sistema)
  - [1- Descripción General](#1--descripción-general)
  - [2- Funcionalidades](#2--funcionalidades)
  - [3- Tipos de usuarios](#3--tipos-de-usuarios)
  - [4- Entorno operacional](#4--entorno-operacional)
  - [5- Normativa](#5--normativa)
  - [6- Mejoras futuras](#6--mejoras-futuras)

## 1- Descripción General

Fisherman es una aplicación web diseñada para la comunidad de pescadores aficionados de Galicia. Permite a los usuarios registrar y gestionar sus propios puntos de pesca en un mapa personal, consultar información en tiempo real sobre mareas, condiciones meteorológicas y oleaje en cada zona, y registrar las capturas obtenidas en cada salida.

## 2- Funcionalidades

| Acción | Datos de Entrada | Descripción |
|---|---|---|
| Registro de usuario | Nombre, email, contraseña | Dar de alta un nuevo usuario en la base de datos |
| Inicio de sesión | Email, contraseña | Validar las credenciales e iniciar sesión en la aplicación |
| Gestión de puntos de pesca | Nombre, coordenadas, notas, tipo | Dar de alta, modificar o eliminar puntos de pesca en la base de datos |
| Consulta de mareas y tiempo | Coordenadas del punto seleccionado | Mostrar la previsión meteorológica, oleaje y mareas de un punto |
| Dar de alta una captura en la base de datos | Punto, especie, peso/tamaño, fotografía, fecha | Dar de alta una captura en la base de datos |
| Contratación de la suscripción Premium | Dar de alta la suscripción de pago del usuario | Dar de alta la suscripción de pago del usuario |
| Cancelación de la suscripción Premium | Confirmación de cancelación | Dar de baja la suscripción de pago del usuario |
| Contratación de publicidad geolocalizada | Datos del negocio, coordenadas, tipo de paquete, datos de pago | Dar de alta un anuncio en el mapa |
| Presentación del mapa | Petición al abrir la sección de mapa | Mostrar los puntos de pesca y los anuncios por medio de la página web |

## 3- Tipos de usuarios

- **Usuario anónimo**, que tendrá acceso al registro y al inicio de sesión. Podrá acceder también a la información general de la página.
- **Usuario registrado (pescador)**, que podrá gestionar sus puntos de pesca, consultar mareas y tiempo y registrar sus capturas, además de contratar o cancelar la suscripción Premium.
- **Usuario Premium**, que además del acceso anterior, podrá utilizar las funcionalidades avanzadas de la aplicación (puntos ilimitados y previsión a 7 días).
- **Negocio**, que podrá gestionar sus anuncios geolocalizados en el mapa y consultar su paquete contratado.
- **Administrador**, que podrá supervisar usuarios, zonas, suscripciones Premium y anuncios contratados.

## 4- Entorno operacional

Para poder operar con Fisherman, el usuario final necesita:

- **Un navegador web actualizado**, ya que la aplicación es 100% web y no requiere instalación.
- **Conexión a internet**, necesaria para consultar en tiempo real los datos de mareas, meteorología y oleaje, así como para gestionar los puntos de pesca y las capturas.

## 5- Normativa

El proyecto Fisherman, al tratarse de un sistema de información que gestiona datos personales de los usuarios (nombre, email, localización de los puntos de pesca, datos de pago), debe cumplir la siguiente normativa vigente:

- **Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD)**
- **Reglamento General de Protección de Datos (RGPD), Reglamento (UE) 2016/679**
- **Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE)**
- **Normativa PCI DSS**: cumplida delegando el tratamiento directo de las tarjetas de pago en la pasarela Stripe.

El responsable del tratamiento es Matías Pérez Bustelo, con domicilio en Galicia/España y correo electrónico: <a href="mailto:contacto@fishermanapp.com">contacto@fishermanapp.com</a>. Los textos legales son accesibles desde el pie de página de todas las vistas de la web, donde se incluyen los enlaces a Aviso Legal, Política de Privacidad y Política de Cookies.

>**Aviso Legal:**
>**1. Información general**
>
>En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y Comercio Electrónico (LSSI-CE), se informa a los usuarios de que el titular de la aplicación web "Fisherman" (en adelante, la plataforma) es:
>
>**Titular:** Matías Pérez Bustelo
>
>**NIF/DNI:** 111111111M
>
>**Domicilio:** Galicia, España
>
>**Correo electrónico de contacto:** contacto@fishermanapp.com
>
>---
>
>**2. Objeto y ámbito de aplicación**
>
>El presente Aviso Legal establece las condiciones generales de uso que regulan el acceso, navegación y utilización de la plataforma Fisherman por parte de cualquier usuario (registrado o anónimo). El acceso a la web implica la aceptación expresa y sin reservas de todas las disposiciones incluidas en este Aviso Legal.
>
>---
>
>**3. Condiciones de uso de la plataforma**
>
>El usuario se compromete a utilizar la aplicación web, sus servicios y contenidos de forma lícita, de acuerdo con la legislación vigente, la buena fe y el orden público. Queda terminantemente prohibido el uso de la plataforma con fines ilícitos, lesivos para el titular o terceros, o que puedan dañar o impedir el normal funcionamiento de la web.
>
>---
>
>**4. Propiedad Intelectual e Industrial**
>
>Todos los derechos de propiedad intelectual e industrial sobre el diseño web, logotipos, código fuente (incluyendo React, Laravel, etc.), textos y elementos gráficos de Fisherman son titularidad exclusiva de Matías Pérez Bustelo. Queda expresamente prohibida la reproducción, distribución, comunicación pública y transformación de dichos elementos sin la autorización previa y por escrito del titular.
>
>---
>
>**5. Exclusión de garantías y responsabilidad**
>
>Datos meteorológicos y de mareas: Fisherman utiliza APIs de terceros (como AEMET, IHM u Open-Meteo) para ofrecer previsiones. El titular no se hace responsable de las posibles inexactitudes, errores o caídas en los datos suministrados por estas fuentes externas.
>
>Uso de la aplicación: El titular no se hace responsable de los daños o perjuicios de cualquier naturaleza que pudieran derivarse del uso incorrecto de la aplicación por parte de los usuarios, ni de posibles caídas del servicio técnico o del hosting.
>
>---
>
>**6. Legislación aplicable y jurisdicción**
>
>Para la resolución de todas las controversias o cuestiones relacionadas con la presente aplicación web o de las actividades en ella desarrolladas, será de aplicación la legislación española, a la que se someten expresamente las partes, siendo competentes para la resolución de todos los conflictos derivados o relacionados con su uso los Juzgados y Tribunales competentes de Galicia.

>**Política de Privacidad:**
>
>**1. Responsable del Tratamiento**
>El responsable del tratamiento de sus datos es Matías Pérez Bustelo (NIF: 111111111M), con domicilio en Galicia, España, y correo electrónico de contacto: contacto@fishermanapp.com.
>
>**2. Datos que recogemos y Finalidad del tratamiento**
>En Fisherman recogemos los datos estrictamente necesarios para ofrecer nuestro servicio:
>
>Datos de cuenta (nombre, email): Para gestionar su registro, inicio de sesión, y envío de notificaciones operativas.
>
>Datos de uso y localización (coordenadas de puntos de pesca, capturas): Para ofrecer la funcionalidad principal del mapa personal y conectar dicha ubicación con las previsiones meteorológicas y de mareas.
>
>Datos de facturación: Para procesar los pagos de las suscripciones Premium y los servicios de publicidad para negocios.
>
>**3. Base legal para el tratamiento**
>El tratamiento de sus datos se legitima mediante el consentimiento expreso otorgado al marcar la casilla de aceptación en el registro, y en la ejecución del contrato de servicios cuando contrata una suscripción o utiliza las funciones de la app.
>
>**4. Conservación de los datos**
>Los datos personales se mantendrán mientras su cuenta de usuario siga activa. Si solicita la baja, sus datos se bloquearán y se conservarán únicamente durante el tiempo exigido por la legislación fiscal y tributaria aplicable.
>
>**5. Destinatarios de los datos**
>Sus datos no se venderán ni cederán a terceros para fines comerciales. Únicamente se compartirán con proveedores estrictamente necesarios para el funcionamiento de la web. En concreto, los datos de pago y facturación se gestionan de forma segura a través de la pasarela Stripe, que cumple con la normativa europea y los estándares de seguridad PCI DSS.
>
>**6. Derechos del Usuario**
>Como usuario, tiene derecho a acceder a sus datos, rectificarlos, solicitar su supresión (derecho al olvido), limitar su tratamiento, oponerse al mismo y solicitar la portabilidad de los datos.
>Puede ejercer estos derechos enviando un correo electrónico a contacto@fishermanapp.com, adjuntando una copia de su DNI o documento equivalente. Asimismo, le informamos de que tiene derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD) si considera que sus derechos han sido vulnerados.

>**Política de Cookies:**
>**1. ¿Qué son las cookies?**
>
>Una cookie es un pequeño archivo de texto que se almacena en tu navegador (ordenador, móvil o tablet) cuando visitas nuestra aplicación web. Su finalidad es recordar tus acciones y preferencias para mejorar tu experiencia de usuario.
>
>**2. ¿Qué tipo de cookies utilizamos?**
>
>En Fisherman utilizamos las siguientes cookies:
>
>Cookies técnicas y de sesión (Estrictamente necesarias): Son esenciales para el correcto funcionamiento de la plataforma. Permiten, por ejemplo, mantener la sesión de usuario abierta mientras navegas por el mapa, gestionar tu cuenta y garantizar la seguridad de la plataforma. Sin ellas, las funcionalidades principales de la app web no funcionarían.
>
>Cookies de terceros: Nuestra pasarela de pago (Stripe) puede instalar cookies técnicas y de seguridad estrictamente necesarias para prevenir fraudes y procesar el cobro de la suscripción Premium de forma segura.
>
>Al tratarse de cookies estrictamente necesarias para la prestación del servicio solicitado (inicio de sesión y funcionamiento básico de la app), no requieren del consentimiento expreso del usuario según la LSSI-CE, aunque se informa de su existencia por transparencia.
>
>**3. Gestión y eliminación de cookies:**
>
>Puedes permitir, bloquear o eliminar las cookies instaladas en tu equipo mediante la configuración de las opciones de tu navegador (Chrome, Firefox, Safari, Edge, etc.). Ten en cuenta que si bloqueas las cookies técnicas, no podrás iniciar sesión ni utilizar tu mapa personal de pesca.

## 6- Mejoras futuras

- **App móvil integrada:** aunque ya existe una app móvil desarrollada de forma independiente, una mejora futura sería integrarla completamente con el mismo backend Laravel a través de una API con Sanctum, unificando datos y funcionalidades entre web y móvil en tiempo real.
- **Componente social/comunitario:** recuperar y ampliar la parte de red social (ya presente en la app móvil), permitiendo a los usuarios de la web compartir capturas, seguir a otros pescadores y comentar publicaciones.
- **Notificaciones push:** avisar automáticamente al usuario cuando cambien las condiciones meteorológicas de un punto guardado, o cuando entre en vigor una nueva veda en una de sus zonas habituales.
- **Automatización de la gestión de vedas:** implementar un scraper que revise periodicamente las nuevas publicaciones del DOG relacionadas con vedas, notificando al administrador para su revisión y alta en el sistema.

[**<-Anterior**](../README.md)
