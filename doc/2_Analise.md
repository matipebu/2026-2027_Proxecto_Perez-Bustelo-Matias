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

- **Usuario anónimo**, que terá acceso ao rexistro e ao inicio de sesión, sen poder utilizar ningunha outra funcionalidade da plataforma.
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

## 6- Melloras futuras

**App móbil integrada**: aínda que xa existe unha app móbil desenvolvida de forma independente, unha mellora futura sería integrala completamente co mesmo backend Laravel a través dunha API con Sanctum, unificando datos e funcionalidades entre web e móbil en tempo real.

**Compoñente social/comunitario**: recuperar e ampliar a parte de rede social (xa presente na app móbil), permitindo aos usuarios da web compartir capturas, seguir a outros pescadores e comentar publicacións.

**Notificacións push**: avisar automaticamente ao usuario cando cambien as condicións meteorolóxicas dun punto gardado, ou cando entre en vigor unha nova veda nunha das súas zonas habituais.

**Automatización da xestión de vedas**: implementar un scraper que revise periodicamente as novas publicacións do DOG relacionadas con vedas, notificando ao administrador para a súa revisión e alta no sistema.

[**<-Anterior**](../README.md)
