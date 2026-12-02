# FASE DE IMPLANTACIÓN

- [FASE DE IMPLANTACIÓN](#fase-de-implantación)
  - [1- Manual técnico](#1--manual-técnico)
    - [1.1- Instalación e posta en marcha](#11--instalación-e-posta-en-marcha)
      - [1.1.1- Entorno de desenvolvemento (código fonte)](#111--entorno-de-desenvolvemento-código-fonte)
      - [1.1.2- Preparación e compilación para produción](#112--preparación-e-compilación-para-produción)
      - [1.1.3- Despregue en produción co proxecto xa compilado](#113--despregue-en-produción-co-proxecto-xa-compilado)
    - [1.2- Administración do sistema](#12--administración-do-sistema)
  - [2- Manual de usuario](#2--manual-de-usuario)
  - [3- Melloras futuras](#3--melloras-futuras)

## 1- Manual técnico

### 1.1- Instalación e posta en marcha

O proxecto entrégase separado en dous formatos:

- **Código fonte (`fisherman/`):** contén todo o código PHP/Laravel e React/Tailwind sen compilar, pensado para o desenvolvemento local.
- **Paquete compilado para produción (`fisherman-produccion.zip` nas *Releases* de GitHub):** contén a aplicación lista para despregar cos assets do frontend xa compilados en `public/build/` e as dependencias de produción en `vendor/`, sen necesidade de instalar Node.js nin npm no servidor final.

#### Requirimentos

| | Desenvolvemento (equipo local) | Servidor de produción (xa compilado) |
|---|---|---|
| **Hardware** | 8 GB de RAM e 10 GB libres en disco (recomendado pola base de datos en Docker). Virtualización activada na BIOS | VPS con 1 vCPU, 4 GB de RAM e 50 GB de disco (por exemplo, Hostinger KVM 1) |

#### Software necesario

| Software | Versión | Desenvolvemento | Produción (compilado) | Para que se usa |
|---|---|---|---|---|
| PHP | 8.3 ou superior | Si | Si | Backend Laravel. Extensións: `pdo_pgsql`, `mbstring`, `xml`, `curl`, `zip`, `intl`, `bcmath` |
| Composer | 2.x | Si | Opcional (se `vendor/` xa vai no ZIP) | Dependencias PHP de Laravel |
| Node.js e npm | Node 22 LTS ou superior | Si | **Non** | Compilación de React, Inertia e Tailwind CSS con Vite |
| Git | Calquera | Si | Non | Descargar o código fonte |
| Docker / PostgreSQL + PostGIS | PostgreSQL 16 + PostGIS 3.4 | Si | Si | Base de datos relacional e xeográfica |
| Servidor web | Laravel Herd / Nginx / Apache | Herd ou `php artisan serve` | Nginx / Apache + PHP-FPM | Servir a aplicación web |

**Servizos externos:** Stripe (pagamentos, en modo de probas), AEMET OpenData (tempo, cunha clave gratuíta `AEMET_API_KEY` en `.env`), Open-Meteo / Open-Meteo Marine (respaldo meteorolóxico e datos de oleaxe), o Instituto Hidrográfico da Marina - IHM (mareas oficiais) e as teselas de OpenStreetMap para o mapa. Non requiren instalación adicional no servidor.

---

#### 1.1.1- Entorno de desenvolvemento (código fonte)

1. **Descargar o código fonte:**

   ```bash
   git clone https://github.com/matipebu/2026-2027_Proxecto_Perez-Bustelo-Matias.git
   cd 2026-2027_Proxecto_Perez-Bustelo-Matias/fisherman
   ```

2. **Instalar as dependencias de PHP e JavaScript:**

   ```bash
   composer install
   npm install
   ```

3. **Crear a base de datos en Docker** (Docker debe estar aberto):

   ```bash
   docker run -d --name fisherman-db -p 5432:5432 -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=fisherman -v fisherman-data:/var/lib/postgresql/data postgis/postgis:16-3.4
   ```

   Se o porto `5432` xa o usa outro PostgreSQL do equipo, cambia `-p 5432:5432` por `-p 5434:5432` e pon `DB_PORT=5434` no paso seguinte.

4. **Configurar o ficheiro `.env`:**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

   *(En Windows CMD sen Git Bash pódese usar `copy .env.example .env`)*.

   Edita o bloque da base de datos e engade as claves necesarias (como `AEMET_API_KEY`):

   ```env
   DB_CONNECTION=pgsql
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=fisherman
   DB_USERNAME=postgres
   DB_PASSWORD=secret
   ```

5. **Crear as táboas e cargar os datos de proba:**

   ```bash
   php artisan migrate:fresh --seed
   php artisan storage:link
   ```

6. **Arrancar a aplicación en modo desenvolvemento:**

   ```bash
   npm run dev
   ```

   Se **non** usas Laravel Herd, abre unha segunda terminal e arranca o servidor de Laravel:

   ```bash
   php artisan serve
   ```

   Abre `http://localhost:8000` (ou `http://fisherman.test` se usas Herd).

##### Carga inicial de datos

O comando `php artisan migrate:fresh --seed` crea as táboas (`users`, `zonas`, `puntos_de_pesca`, `capturas`, `suscripciones` e `anuncios`) e executa os seeders: `UsuarioSeeder`, `ZonaSeeder`, `PescaSeeder` e `AnuncioSeeder`. Cárganse usuarios de cada tipo, puntos de pesca con capturas, as zonas xeográficas (rías e enseadas) e dous anuncios de exemplo. Non hai datos previos noutros formatos que migrar.

> `migrate:fresh` **borra todas as táboas** antes de crealas. Úsase só en desenvolvemento.

##### Usuarios de proba

O contrasinal de todos os usuarios de proba é `password`.

| Correo | Rol |
|---|---|
| `admin@fisherman.test` | Administrador |
| `pescador@fisherman.test` | Pescador (plan gratuíto) |
| `premium@fisherman.test` | Pescador con subscrición anual activa |
| `anzol@fisherman.test` | Negocio |
| `nautica@fisherman.test` | Negocio |

---

#### 1.1.2- Preparación e compilación para produción

Para poder despregar a aplicación nun servidor sen instalar Node.js nin npm, cómpre xerar previamente os ficheiros compilados dende un equipo de desenvolvemento:

1. **Instalar unicamente as dependencias PHP necesarias en produción:**

   ```bash
   cd fisherman
   composer install --no-dev --optimize-autoloader
   ```

2. **Instalar dependencias JS e compilar o frontend (React, Inertia e Tailwind CSS):**

   ```bash
   npm ci
   npm run build
   ```

   Vite compilará todos os compoñentes de React e follas de estilo de Tailwind CSS en ficheiros estáticos minificados dentro do cartafol `fisherman/public/build/` (xunto co seu `manifest.json`).

3. **Limpar ficheiros temporais e empaquetar:**
   - Asegurarse de que **non** existe `public/hot` (só se usa cando está activo `npm run dev`).
   - Excluír `node_modules/`, `.env` local, `tests/` e ficheiros de caché local.
   - Comprimir o resultado en **`fisherman-produccion.zip`** (dispoñible na sección *Releases* de GitHub). Este procedemento pódese automatizar executando `./preparar-produccion.ps1` dende a raíz do repositorio.

---

#### 1.1.3- Despregue en produción co proxecto xa compilado

Cando xa se dispón do arquivo **`fisherman-produccion.zip`** compilado, **non é necesario instalar Node.js, nin npm, nin executar `npm run build` no servidor**. Os pasos para poñelo en marcha en produción son:

1. **Preparar o servidor:**
   - Instalar **Nginx** (ou Apache), **PHP-FPM** coas extensións indicadas e **PostgreSQL + PostGIS** (`postgresql-16-postgis-3`).
2. **Subir e descomprimir o paquete compilado:**
   - Copiar `fisherman-produccion.zip` ao servidor e descomprimilo na ruta de destino (por exemplo `/var/www/fisherman`), comprobando que xa contén `public/build/` e `vendor/` e asignando permisos de escritura en `storage/` e `bootstrap/cache/` ao usuario do servidor web (`www-data`).
3. **Crear a base de datos, o usuario e activar PostGIS:**

   ```bash
   sudo -u postgres psql -c "CREATE USER fisherman WITH PASSWORD 'CONTRASINAL_FORTE';"
   sudo -u postgres psql -c "CREATE DATABASE fisherman OWNER fisherman;"
   sudo -u postgres psql -d fisherman -c "CREATE EXTENSION postgis;"
   ```

4. **Configurar o `.env` de produción:**

   ```bash
   cp .env.example .env
   ```

   Definir `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://teudominio.com`, os datos de PostgreSQL/PostGIS, correo SMTP, Stripe e `AEMET_API_KEY`.

5. **Inicializar a aplicación e optimizar as cachés de Laravel:**

   ```bash
   php artisan key:generate --force
   php artisan migrate --force
   php artisan storage:link
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

6. **Configurar Nginx e HTTPS:**
   - Configurar o bloque do servidor apuntando a raíz (`root`) ao cartafol `/var/www/fisherman/public` e activar HTTPS con **Certbot**.

### 1.2- Administración do sistema

#### Copias de seguridade da base de datos

Toda a información crítica (usuarios, puntos de pesca con coordenadas PostGIS, capturas, subscricións e anuncios) reside en PostgreSQL. Débese programar unha tarefa automática mediante `cron` no servidor para xerar volcados diarios coa utilidade `pg_dump`:

```bash
# Exemplo de tarefa cron diaria ás 03:00 AM (garda os últimos 7 días)
0 3 * * * pg_dump -U fisherman -F c fisherman > /var/backups/fisherman/db_$(date +\%Y\%m\%d).dump && find /var/backups/fisherman/ -type f -name "*.dump" -mtime +7 -delete
```

Para restaurar unha copia en caso de perda de datos:

```bash
pg_restore -U fisherman -d fisherman --clean /var/backups/fisherman/db_DATA.dump
```

#### Copias de seguridade do sistema e ficheiros multimedia

1. **Fotografías dos usuarios e negocios:** almacenadas en `storage/app/public/`. Débese realizar unha copia incremental semanal deste cartafol para evitar perder as imaxes das capturas ou fichas de tendas.
2. **Configuración e certificados:** manter unha copia segura do ficheiro `.env` de produción e da configuración do servidor web Nginx (`/etc/nginx/sites-available/`).

#### Xestión de usuarios e roles

A aplicación xestiona tres perfís principais (`pescador`, `negocio` e `administrador`). As tarefas administrativas habituais inclúen:

- **Control de altas e baixas:** supervisión de contas de negocios que solicitan publicar anuncios no mapa e revisión de posibles contas inactivas ou fraudulentas dende o panel de administración.
- **Xestión de subscricións:** o estado dos plans *Premium* xestiónase na táboa `suscripciones` (sincronizada con Stripe e supervisable dende o panel de administración).
- **Restablecemento de contrasinais:** os usuarios poden recuperar o acceso mediante o fluxo automático de correo electrónico configurado en Laravel Fortify.

#### Xestión da seguridade

- **Cifrado de comunicacións:** todo o tráfico HTTP rediríxese obrigatoriamente a HTTPS mediante certificados SSL/TLS, renovados de forma automática polo servizo `certbot.timer`.
- **Protección de credenciais e claves API:** as claves privadas de Stripe, o token de AEMET OpenData e as credenciais de PostgreSQL mantéñense fóra do control de versións no ficheiro `.env` con permisos restrinxidos (`chmod 600 .env`).
- **Actualizacións de mantemento:** aplicación periódica de parches de seguridade no sistema operativo (`apt update && apt upgrade`) e revisión de vulnerabilidades nas dependencias mediante `composer audit`.
- **Devasa (Firewall):** manter abertos unicamente os portos necesarios no servidor (`22` para SSH con chave pública, `80` HTTP e `443` HTTPS), bloqueando o acceso externo directo ao porto `5432` de PostgreSQL.

#### Xestión de incidencias

As incidencias clasifícanse en dous niveis segundo a súa orixe:

1. **Incidencias de sistema e infraestrutura:**
   - *Detección:* monitorización do espazo en disco (`df -h`), uso de memoria e rexistros de acceso de Nginx (`/var/log/nginx/error.log`) para detectar intentos de acceso non autorizado ou saturación do servidor.
   - *Actuación:* en caso de caída dun servizo externo (como a API de AEMET, o IHM ou Open-Meteo), a aplicación xestiona o erro sen interromper a navegación polo mapa, usando o respaldo automático ou amosando un aviso temporal ata que o servizo recupere a conexión.
2. **Fallos no software (aplicación):**
   - *Detección:* revisión periódica do rexistro de erros de Laravel situado en `storage/logs/laravel.log` (co modo `APP_DEBUG=false` activo en produción para non expor trazas internas aos usuarios).
   - *Actuación:* reprodución do fallo na contorna de desenvolvemento local, corrección do código, compilación dun novo paquete de produción (`npm run build`) e actualización controlada no servidor.

## 2- Manual de usuario

A aplicación dispón de mecanismos de axuda integrados na propia interface (textos descritivos, validacións nos formularios, mensaxes de confirmación e avisos contextuais), polo que non é necesario un manual de usuario como tal nin formación previa para o seu uso.

## 3- Melloras futuras

### 3.1- Funcionalidades sociais e comunidade

- **Compartir puntos e capturas de forma selectiva:** permitir que un pescador poida manter os seus puntos privados por defecto, pero teña a opción de compartir un punto ou unha captura concreta con amigos ou facela pública na comunidade.
- **Estatísticas e historial avanzado do pescador:** incorporar un panel de análise persoal con gráficas sobre as especies máis capturadas, mellores épocas do ano, relación entre as capturas e o estado das mareas ou o vento, e rexistros históricos de peso e tamaño.
- **Competicións e retos locais:** crear clasificacións amigables ou eventos temporais por rías ou especies (por exemplo, captura e solta), fomentando a participación activa dos usuarios.

### 3.2- Melloras técnicas e de experiencia de usuario (UX)

- **Modo sen conexión (PWA - Progressive Web App):** moitas zonas de pesca na costa ou en embarcación teñen pouca ou nula cobertura móbil. Implementar *Service Workers* e almacenamento local permitiría consultar puntos gardados, táboas de mareas descargadas previamente e rexistrar novas capturas *offline*, sincronizándose automaticamente co servidor ao recuperar a conexión.
- **Notificacións intelixentes de condicións óptimas:** envío de alertas *push* ou por correo electrónico aos usuarios *Premium* cando nun dos seus puntos favoritos se dean as condicións meteorolóxicas e de marea ideais configuradas por eles (por exemplo, preamar ao amencer con vento frouxo).
- **Recoñecemento automático de especies mediante IA:** integrar un modelo de visión artificial ao subir a fotografía dunha captura para suxerir automaticamente a especie de peixe e facilitar o cubrimento do formulario.
- **Aplicación móbil nativa:** desenvolver versións nativas para Android e iOS (mediante Capacitor ou React Native reutilizando a API de Laravel) para mellorar o acceso ao GPS en segundo plano e á cámara do dispositivo.

### 3.3- Evolución do modelo de negocio

- **Sistema de reservas e cupóns para negocios:** ampliar a ficha das tendas e empresas de aluguer de embarcacións para que os usuarios poidan reservar cebo vivo con antelación ou descargar cupóns de desconto exclusivos para usuarios *Premium*.
- **Panel de métricas para anunciantes:** ofrecer aos negocios con plan *Básico* ou *Destacado* estatísticas detalladas sobre cantos pescadores visualizaron a súa ficha no mapa, premeron en *«Como chegar»* ou visitaron a súa páxina web.
- **Integración con máis fontes meteorolóxicas e batimétricas:** incorporar capas cartográficas náuticas con curvas de profundidade (batimetría) e predicións de ondada e correntes mariñas de maior resolución.

[**<-Anterior**](../README.md)
