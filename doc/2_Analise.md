# Requerimientos do sistema

- [Requerimientos do sistema](#requerimientos-do-sistema)
  - [1- Descrición Xeral](#1--descrición-xeral)
  - [2- Funcionalidades](#2--funcionalidades)
  - [3- Tipos de usuarios](#3--tipos-de-usuarios)
  - [4- Contorno operacional](#4--contorno-operacional)
  - [5- Normativa](#5--normativa)
  - [6- Melloras futuras](#6--melloras-futuras)

> *EXPLICACION*: Este documento describe os requirimentos para "Fisherman" especificando que funcionalidade ofrecerá e de que xeito.

## 1- Descrición Xeral

Fisherman é unha aplicación web deseñada para a comunidade de pescadores afeccionados de Galicia. Permite aos usuarios rexistrar e xestionar os seus propios puntos de pesca nun mapa persoal, consultar información en tempo real sobre mareas, condicións meteorolóxicas e vedas vixentes en cada zona, e rexistrar as capturas obtidas en cada saída.

## 2- Funcionalidades

| Acción                                    |  Datos de Entrada                                                  | Descrición                                                          |
|-------------------------------------------|--------------------------------------------------------------------|---------------------------------------------------------------------|
| Rexistro de usuario                       | Nome, email, contrasinal                                           | Dar de alta un novo usuario na base de datos                        |
| Inicio de sesión                          | Email, contrasinal                                                 | Validar as credenciais e iniciar sesión na aplicación               |
| Xestión de puntos de pesca                | Nome, coordenadas, notas, fotografías                              | Dar de alta, modificar ou eliminar puntos de pesca na base de datos |
| Consulta de mareas e tempo                | Coordenadas do punto seleccionados                                 | Mostrar a previsión meteorolóxica e as mareas dun punto             |
| Dar de alta unha captura na base de datos | Punto, especie, peso/tamaño, fotografía, data                      | Dar de alta unha captura na base de datos                           |
| Contratación da subscrición Premium       | Dar de alta a subscrición de pago do usuario                       | Dar de alta a subscrición de pago do usuario                        |
| Cancelación da subscrición Premium        | Confirmación de cancelación                                        | Dar de baixa a subscrición de pago do usuario                       |
| Contratación de publicidade xeolocalizada | Datos do negocio, coordenadas, tipo de paquete, datos de pagamento | Dar de alta un anuncio no mapa                                      |
| Presentación do mapa                      | Petición ao abrir a sección de mapa                                | Mostrar os puntos de pesca e os anuncios por medio da páxina web    |

## 3- Tipos de usuarios

- **Usuario anónimo**, que terá acceso ao rexistro e ao inicio de sesión. Poderá acceder tamén a información xeral da páxina.
- **Usuario rexistrado (pescador)**, que poderá xestionar os seus puntos de pesca, consultar mareas e tempo, recibir avisos de vedas e rexistrar as súas capturas, ademais de contratar ou cancelar a subscrición Premium.
- **Usuario Premium**, que ademais do acceso anterior, poderá utilizar as funcionalidades avanzadas da aplicación sen publicidade.
- **Administrador**, que poderá supervisar usuarios, contas Premium e anuncios contratados.

## 4- Contorno operacional

Para poder operar con Fisherman, o usuario final necesita:

- **Un navegador web actualizado**, xa que a aplicación é 100% web e non require instalación.
- **Conexión a internet**, necesaria para consultar en tempo real os datos de mareas, meteoroloxía e vedas, así como para xestionar os puntos de pesca e as capturas.

## 5- Normativa

O proxecto Fisherman, ao tratarse dun sistema de información que xestiona datos persoais dos usuarios (nome, email, localización dos puntos de pesca, datos de pagamento), debe cumprir a seguinte normativa vixente:

- **Ley Orgánica 3/2018, de 5 de decembro, de Protección de Datos Persoais e garantía dos dereitos dixitais (LOPDGDD)**
- **Regulamento Xeral de Protección de Datos (RXPD/GDPR), Regulamento (UE) 2016/679**
- **Ley 34/2002, de 11 de xullo, de Servizos da Sociedade da Información e de Comercio Electrónico (LSSI-CE)**
- **Normativa PCI DSS**: aínda que Fisherman non xestiona directamente os datos das tarxetas de pagamento (delegados na pasarela Stripe)

O responsable do tratamento das normativas é Matías Pérez Bustelo, con domicilio en Galicia/España e o correo:<a href="mailto:contacto@fishermanapp.com">contacto@fishermanapp.com</a>. A localización das normativas vaise encontrar no pé de páxina accesible dende todas as páxinas da web, nas que se incluirán enlaces a Aviso Legal, Política de Privacidade e Política de Cookies.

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
>**Correo electrónico de contacto:** contacto@fishermanapp.gal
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
>Datos meteorológicos y de mareas: Fisherman utiliza APIs de terceros (como AEMET o Puertos del Estado) para ofrecer previsiones. El titular no se hace responsable de las posibles inexactitudes, errores o caídas en los datos suministrados por estas fuentes externas.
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
El responsable del tratamiento de sus datos es Matías Pérez Bustelo (NIF: 111111111M), con domicilio en Galicia, España, y correo electrónico de contacto: contacto@fishermanapp.gal.
>
>**2. Datos que recogemos y Finalidad del tratamiento****
En Fisherman recogemos los datos estrictamente necesarios para ofrecer nuestro servicio:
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
Los datos personales se mantendrán mientras su cuenta de usuario siga activa. Si solicita la baja, sus datos se bloquearán y se conservarán únicamente durante el tiempo exigido por la legislación fiscal y tributaria aplicable.
>
>**5. Destinatarios de los datos**
Sus datos no se venderán ni cederán a terceros para fines comerciales. Únicamente se compartirán con proveedores estrictamente necesarios para el funcionamiento de la web. En concreto, los datos de pago y facturación se gestionan de forma segura a través de la pasarela Stripe, que cumple con la normativa europea y los estándares de seguridad PCI DSS.
>
>**6. Derechos del Usuario**
Como usuario, tiene derecho a acceder a sus datos, rectificarlos, solicitar su supresión (derecho al olvido), limitar su tratamiento, oponerse al mismo y solicitar la portabilidad de los datos.
Puede ejercer estos derechos enviando un correo electrónico a contacto@fishermanapp.gal, adjuntando una copia de su DNI o documento equivalente. Asimismo, le informamos de que tiene derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD) si considera que sus derechos han sido vulnerados.


>**Política de Cookies:**
>**1.¿Qué son las cookies?**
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
>Puedes permitir, bloquear o eliminar las cookies instaladas en tu equipo mediante la configuración de las opciones >de tu navegador (Chrome, Firefox, Safari, Edge, etc.). Ten en cuenta que si bloqueas las cookies técnicas, no >podrás iniciar sesión ni utilizar tu mapa personal de pesca.

## 6- Melloras futuras

**App móbil integrada**: aínda que xa existe unha app móbil desenvolvida de forma independente, unha mellora futura sería integrala completamente co mesmo backend Laravel a través dunha API con Sanctum, unificando datos e funcionalidades entre web e móbil en tempo real.

**Compoñente social/comunitario**: recuperar e ampliar a parte de rede social (xa presente na app móbil), permitindo aos usuarios da web compartir capturas, seguir a outros pescadores e comentar publicacións.

**Notificacións push**: avisar automaticamente ao usuario cando cambien as condicións meteorolóxicas dun punto gardado, ou cando entre en vigor unha nova veda nunha das súas zonas habituais.

**Automatización da xestión de vedas**: implementar un scraper que revise periodicamente as novas publicacións do DOG relacionadas con vedas, notificando ao administrador para a súa revisión e alta no sistema.

[**<-Anterior**](../README.md)
