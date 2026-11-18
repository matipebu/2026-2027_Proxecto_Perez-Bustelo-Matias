# FASE DE IMPLANTACIÓN

- [FASE DE IMPLANTACIÓN](#fase-de-implantación)
  - [1- Manual técnico](#1--manual-técnico)
    - [1.1- Instalación](#11--instalación)
    - [1.2- Administración do sistema](#12--administración-do-sistema)
  - [2- Manual de usuario](#2--manual-de-usuario)
  - [3- Melloras futuras](#3--melloras-futuras)

## 1- Manual técnico

### 1.1- Instalación

#### Requirimentos

| | Desenvolvemento (equipo local) | Servidor de demostración |
|---|---|---|
| **Hardware** | 8 GB de RAM e 10 GB libres en disco (recomendado, pola base de datos en Docker). Virtualización activada na BIOS | VPS con 1 vCPU, 4 GB de RAM e 50 GB de disco (por exemplo, Hostinger KVM 1) |

#### Software necesario

| Software | Versión | Para que se usa |
|---|---|---|
| PHP | 8.4 ou superior (probado con 8.6) | Backend Laravel. Extensións: `pdo_pgsql`, `mbstring`, `xml`, `curl`, `zip`, `intl`, `bcmath` |
| Composer | 2.x | Dependencias de PHP |
| Node.js e npm | Node 22 LTS ou superior  (probado con 26) | Compilación do frontend (Vite, React, Tailwind) |
| Git | Calquera | Descargar o código |
| Docker | Docker Desktop (en Windows precisa WSL 2) | Base de datos PostgreSQL 16 nun contedor |
| Laravel Herd | Ultima | Serve o proxecto en `http://fisherman.test` |

**Servizos externos:** Stripe (pagamentos, en modo de probas), AEMET OpenData (tempo, precisa unha clave gratuíta), datos abertos de Puertos del Estado (mareas) e as teselas de OpenStreetMap para o mapa. Non requiren instalación; as claves van no ficheiro `.env`.

#### Pasos de instalación

1. **Descargar o código**

    ```bash
    git clone https://github.com/matipebu/2026-2027_Proxecto_Perez-Bustelo-Matias.git fisherman
    cd fisherman
    ```

2. **Instalar as dependencias**

    ```bash
    composer install
    npm install
    ```

3. **Crear a base de datos** (Docker debe estar aberto)

    ```bash
    docker run -d --name fisherman-db -p 5432:5432 -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=fisherman -v fisherman-data:/var/lib/postgresql/data postgis/postgis:16-3.4
    ```

    Se o porto 5432 xa o usa outro PostgreSQL do equipo, cambia `-p 5432:5432` por `-p 5433:5432` e pon `DB_PORT=5433` no paso seguinte.

4. **Configurar o ficheiro `.env`**

    ```bash
    copy .env.example .env        
    php artisan key:generate
    ```

    *(En Windows CMD sen Git Bash pódese usar `copy .env.example .env`)*.

    Edita o bloque da base de datos:

    ```
      DB_CONNECTION=pgsql
      DB_HOST=127.0.0.1
      DB_PORT=5432
      DB_DATABASE=fisherman
      DB_USERNAME=postgres
      DB_PASSWORD=secret
    ```

5. **Crear as táboas e cargar os datos de proba**

    ```bash
    php artisan migrate:fresh --seed
    php artisan storage:link
    ```

6. **Arrancar a aplicación**

    ```bash
    npm run dev
    ```

    Se **non** usas Laravel Herd, abre unha segunda terminal e arranca o servidor de Laravel:

    ```bash
    php artisan serve
    ```

Abre `http://localhost:8000` (ou `http://fisherman.test` se usas Herd).

#### Carga inicial de datos

O comando `php artisan migrate:fresh --seed` crea as táboas (`users`, `zonas`, `puntos_de_pesca`, `capturas`, `suscripciones` e `anuncios`) e executa os seeders: `UsuarioSeeder`, `ZonaSeeder`, `PescaSeeder` e `AnuncioSeeder`. Cárganse usuarios de cada tipo, seis puntos de pesca con capturas, as zonas (rías) e dous anuncios de exemplo. Non hai datos previos noutros formatos que migrar.

> `migrate:fresh` **borra todas as táboas** antes de crealas. Úsase só en desenvolvemento.

#### Usuarios da aplicación

O contrasinal de todos os usuarios de proba é `password`.

| Correo | Rol |
|---|---|
| `admin@fisherman.test` | Administrador |
| `pescador@fisherman.test` | Pescador (plan gratuíto) |
| `premium@fisherman.test` | Pescador con subscrición anual activa |
| `anzol@fisherman.test` | Negocio |
| `nautica@fisherman.test` | Negocio |

> Estes usuarios e o contrasinal `password` son só para probas.

#### Despregue nun servidor (demostración)

1. Crear un VPS con Ubuntu 24.04 e apuntar o dominio á súa IP.
2. Instalar Nginx, PHP-FPM coas extensións anteriores, PostgreSQL + PostGIS (`postgresql-16-postgis-3`), Composer e Node.js.
3. Crear a base de datos, o seu usuario e activar a extensión PostGIS:

    ```bash
    sudo -u postgres psql -c "CREATE USER fisherman WITH PASSWORD 'CONTRASINAL_FORTE';"
    sudo -u postgres psql -c "CREATE DATABASE fisherman OWNER fisherman;"
    sudo -u postgres psql -d fisherman -c "CREATE EXTENSION postgis;"
    ```

4. Clonar o proxecto, executar `composer install --no-dev --optimize-autoloader` e `npm ci && npm run build`.
5. Crear o `.env` de produción (`APP_ENV=production`, `APP_DEBUG=false`, datos da base de datos e `APP_URL`) e executar `php artisan key:generate`, `php artisan migrate --force` e `php artisan storage:link`.
6. Configurar Nginx para servir o cartafol `public` e activar HTTPS con Certbot.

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

1. **Fotografías dos usuarios e negocios:** Almacenadas en `storage/app/public/`. Débese realizar unha copia incremental semanal deste cartafol para evitar perder as imaxes das capturas ou fichas de tendas.

2. **Configuración e certificados:** Manter unha copia segura do ficheiro `.env` de produción e da configuración do servidor web Nginx (`/etc/nginx/sites-available/`).

#### Xestión de usuarios e roles

A aplicación xestiona tres perfís principais (`pescador`, `negocio` e `admin`). As tarefas administrativas habituais inclúen:

- **Control de altas e baixas:** Supervisión de contas de negocios que solicitan publicar anuncios no mapa e revisión de posibles contas inactivas ou fraudulentas.
- **Xestión de subscricións:** O estado dos plans *Premium* sincronízase automaticamente cos *webhooks* de Stripe, pero en caso de reclamacións ou reembolsos manuais débese verificar o rexistro correspondente na táboa `suscripciones` e no panel de control de Stripe.
- **Restablecemento de contrasinais:** Os usuarios poden recuperar o acceso mediante o fluxo automático de correo electrónico configurado en Laravel Fortify.

#### Xestión da seguridade

- **Cifrado de comunicacións:** Todo o tráfico HTTP rediríxese obrigatoriamente a HTTPS mediante certificados SSL/TLS, renovados de forma automática polo servizo `certbot.timer`.
- **Protección de credenciais e claves API:** As claves privadas de Stripe, o token de AEMET OpenData e as credenciais de PostgreSQL mantéñense fóra do control de versións no ficheiro `.env` con permisos restrinxidos (`chmod 600 .env`).
- **Actualizacións de mantemento:** Aplicación periódica de parches de seguridade no sistema operativo (`apt update && apt upgrade`) e revisión de vulnerabilidades nas dependencias mediante `composer audit` e `npm audit`.
- **Devasa (Firewall):** Manter abertos unicamente os portos necesarios no VPS (`22` para SSH con chave pública, `80` HTTP e `443` HTTPS), bloqueando o acceso externo directo ao porto `5432` de PostgreSQL.

#### Xestión de incidencias

As incidencias clasifícanse en dous niveis segundo a súa orixe:

1. **Incidencias de sistema e infraestrutura:**
   - *Detección:* Monitorización do espazo en disco (`df -h`), uso de memoria e rexistros de acceso de Nginx (`/var/log/nginx/error.log`) para detectar intentos de acceso non autorizado ou saturación do servidor.
   - *Actuación:* En caso de caída dun servizo externo (como a API de AEMET ou Puertos del Estado), a aplicación xestiona o erro sen interromper a navegación polo mapa, amosando un aviso temporal nos datos meteorolóxicos ou de mareas ata que o servizo recupere a conexión.
2. **Fallos no software (aplicación):**
   - *Detección:* Revisión periódica do rexistro de erros de Laravel situado en `storage/logs/laravel.log` (co modo `APP_DEBUG=false` activo en produción para non expor trazas internas aos usuarios).
   - *Actuación:* Reprodución do fallo na contorna de desenvolvemento local, corrección do código, validación de probas e despregue controlado no servidor mediante `git pull`, `composer install --no-dev` e `npm run build`.

## 2- Manual de usuario

> *EXPLICACIÓN:* Neste apartado fara
>
> - Indicar se será necesario formar ós usuarios. En caso afirmativo planificar.
> - Manual de usuario, FAQ ou outro xeito que sexa o máis adecuado para que os usuarios saiban usar a nosa aplicación informática.
>
> Todo esto se a aplicación require de manual de usuario.

## 3- Melloras futuras

### 3.1- Funcionalidades sociais e comunidade

- **Compartir puntos e capturas de forma selectiva:** Permitir que un pescador poida manter os seus puntos privados por defecto, pero teña a opción de compartir un punto ou unha captura concreta con amigos ou facela pública na comunidade.
- **Estatísticas e historial avanzado do pescador:** Incorporar un panel de análise persoal con gráficas sobre as especies máis capturadas, mellores épocas do ano, relación entre as capturas e o estado das mareas ou o vento, e rexistros históricos de peso e tamaño.
- **Competicións e retos locais:** Crear clasificacións amigables ou eventos temporais por rías ou especies (por exemplo, captura e solta), fomentando a participación activa dos usuarios.

### 3.2- Melloras técnicas e de experiencia de usuario (UX)

- **Modo sen conexión (PWA - Progressive Web App):** Moitas zonas de pesca na costa ou en embarcación teñen pouca ou nula cobertura móbil. Implementar *Service Workers* e almacenamento local permitiría consultar puntos gardados, táboas de mareas descargadas previamente e rexistrar novas capturas *offline*, sincronizándose automaticamente co servidor ao recuperar a conexión.
- **Notificacións intelixentes de condicións óptimas:** Envío de alertas *push* ou por correo electrónico aos usuarios *Premium* cando nun dos seus puntos favoritos se dean as condicións meteorolóxicas e de marea ideais configuradas por eles (por exemplo, preamar ao amencer con vento frouxo).
- **Recoñecemento automático de especies mediante IA:** Integrar un modelo de visión artificial ao subir a fotografía dunha captura para suxerir automaticamente a especie de peixe e facilitar o cubrimento do formulario.
- **Aplicación móbil nativa:** Desenvolver versións nativas para Android e iOS (mediante Capacitor ou React Native reutilizando a API de Laravel) para mellorar o acceso ao GPS en segundo plano e á cámara do dispositivo.

### 3.3- Evolución do modelo de negocio

- **Sistema de reservas e cupóns para negocios:** Ampliar a ficha das tendas e empresas de aluguer de embarcacións para que os usuarios poidan reservar cebo vivo con antelación ou descargar cupóns de desconto exclusivos para usuarios *Premium*.
- **Panel de métricas para anunciantes:** Ofrecer aos negocios con plan *Básico* ou *Destacado* estatísticas detalladas sobre cantos pescadores visualizaron a súa ficha no mapa, premeron en *«Como chegar»* ou visitaron a súa páxina web.
- **Integración con máis fontes meteorolóxicas e batimétricas:** Incorporar capas cartográficas náuticas con curvas de profundidade (batimetria) e predicións de ondada e correntes mariñas de maior resolución.

[**<-Anterior**](../README.md)
