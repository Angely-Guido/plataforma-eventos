<div align="center">

<img src="Presentation/public/img/logo.png" alt="Logo de EntráYa" width="340">

### Plataforma de gestión de eventos y venta de entradas

*Comprá, escaneá y entrá.*

![Angular](https://img.shields.io/badge/Angular-22-4B1F6F?style=flat-square&logo=angular&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.5-4B1F6F?style=flat-square&logo=php&logoColor=white)
![Slim](https://img.shields.io/badge/Slim-4-4B1F6F?style=flat-square)
![MySQL](https://img.shields.io/badge/MySQL-9.7-4B1F6F?style=flat-square&logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-4B1F6F?style=flat-square&logo=docker&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-8-4B1F6F?style=flat-square&logo=capacitor&logoColor=white)
![Azure](https://img.shields.io/badge/Azure-Desplegado-4B1F6F?style=flat-square)

**IF0009 Desarrollo de Software IV** · Universidad de Costa Rica, Sede del Caribe · II Ciclo 2026

[Aplicación en línea](https://entraya.belgiumcentral.cloudapp.azure.com) · [Documentación de la API](https://entraya.belgiumcentral.cloudapp.azure.com/swagger/)

</div>

---

## Descripción

**EntráYa** es una plataforma web y móvil para la gestión de eventos y la venta de entradas. Los organizadores publican eventos y definen tipos de entrada; los clientes compran entradas y las presentan mediante un código QR; y los ayudantes validan el ingreso escaneando ese código con la cámara del teléfono.

## Tabla de contenidos

<table>
<tr>
<td valign="top">

1. [Equipo](#equipo)
2. [Roles del sistema](#roles-del-sistema)
3. [Arquitectura](#arquitectura)
4. [Tecnologías](#tecnologías)
5. [Estructura del repositorio](#estructura-del-repositorio)
6. [Requisitos previos](#requisitos-previos)
7. [Instalación y ejecución](#instalación-y-ejecución)

</td>
<td valign="top">

8. [Direcciones de acceso](#direcciones-de-acceso)
9. [Usuarios de prueba](#usuarios-de-prueba)
10. [Documentación de la API](#documentación-de-la-api)
11. [Pruebas unitarias](#pruebas-unitarias)
12. [Aplicación móvil](#aplicación-móvil)
13. [Despliegue en la nube](#despliegue-en-la-nube)
14. [Comandos útiles](#comandos-útiles)

</td>
</tr>
</table>

---

## Equipo

| Integrante | GitHub |
|---|---|
| Jorjanie Espinoza Ezpinoza | [@JorjaniEsp](https://github.com/JorjaniEsp) |
| Angely Pérez Guido | [@Angely-Guido](https://github.com/Angely-Guido) |

**Profesor:** Luis West Grant

## Roles del sistema

| Rol | Funciones principales |
|---|---|
| **Administrador** | Gestiona usuarios, categorías y lugares; consulta el dashboard de métricas y los reportes. |
| **Organizador** | Crea y administra sus eventos, define los tipos de entrada, asigna ayudantes, valida entradas y consulta el dashboard y los reportes de sus eventos. |
| **Ayudante** | Valida las entradas en la puerta de los eventos asignados mediante el escaneo del código QR. |
| **Cliente** | Consulta el catálogo, compra entradas y presenta su código QR. |

---

## Arquitectura

El sistema sigue una arquitectura en capas distribuida en contenedores independientes. Solo la capa **Data** tiene acceso a la base de datos; la capa **Business** concentra la autenticación, los roles, las validaciones y las reglas de negocio.

```mermaid
flowchart LR
    subgraph CLIENTES[" Clientes "]
        direction TB
        WEB["<b>Aplicación web</b><br/>Angular 22<br/>puerto 4200"]
        APP["<b>App móvil</b><br/>Capacitor · Android<br/>cámara QR"]
    end

    BUS["<b>Business</b><br/>API de negocio<br/>JWT · roles · validaciones<br/>puerto 9090"]
    DATA["<b>Data</b><br/>API de datos<br/>Eloquent ORM<br/>puerto 8080"]
    DB[("<b>MySQL 9.7</b><br/>puerto 3307")]

    WEB -- "HTTP + JWT" --> BUS
    APP -- "HTTPS + JWT" --> BUS
    BUS -- "HTTP interno" --> DATA
    DATA -- "SQL" --> DB

    classDef cliente fill:#C6B6DD,stroke:#4B1F6F,color:#1C1B1F,stroke-width:2px
    classDef api fill:#4B1F6F,stroke:#2A123F,color:#FFFFFF,stroke-width:2px
    classDef bd fill:#2A123F,stroke:#2A123F,color:#FFFFFF,stroke-width:2px
    class WEB,APP cliente
    class BUS,DATA api
    class DB bd
    style CLIENTES fill:#F1EDF7,stroke:#9C8CB9,color:#4B1F6F
```

| Contenedor | Servicio | Puerto local |
|---|---|:---:|
| `eventos_db` | MySQL 9.7 | 3307 |
| `eventos_data` | API de datos (PHP + Slim) | 8080 |
| `eventos_business` | API de negocio (PHP + Slim) | 9090 |
| `eventos_web` | Aplicación web (Angular servida con nginx) | 4200 |

### Arquitectura del front-end

La aplicación Angular organiza el acceso por rutas protegidas con guards y centraliza la comunicación con la API en servicios y dos interceptores HTTP.

```mermaid
flowchart TB
    subgraph RUTEO["Enrutamiento y guards"]
        direction TB
        RUTAS["app.routes"]
        INV["invitadoGuard"]
        AUTH["authGuard"]
        RUTAS --> INV
        RUTAS --> AUTH
    end

    ERR["/error403<br/>sin permiso"]

    subgraph COMP["Componentes"]
        direction TB
        subgraph FILA[" "]
            direction LR
            C1["login y<br/>registro"]
            C2["home"]
            C3["eventos y<br/>detalle"]
            C4["mis<br/>entradas"]
            C5["usuarios,<br/>categorías<br/>y lugares"]
            C6["diálogos<br/>frm-*"]
            C7["validar entradas<br/>(escáner)"]
            C8["dashboard<br/>y reportes"]
        end
    end

    subgraph SERV["Servicios e interceptores"]
        direction TB
        S1["AuthService"]
        S2["servicios por módulo"]
        REF["refreshInterceptor<br/>ante un 401 renueva la sesión y reintenta"]
        JWT["jwtInterceptor<br/>agrega el token Bearer"]
        S1 --> REF
        S2 --> REF
        REF --> JWT
    end

    API["API Business"]

    INV -- "solo sin sesión:<br/>login y registro" --> COMP
    AUTH --> COMP
    AUTH -. "rol no permitido" .-> ERR
    COMP --> S1
    COMP --> S2
    JWT --> API

    classDef nodo fill:#FFFFFF,stroke:#1C1B1F,color:#1C1B1F,stroke-width:1.5px
    class RUTAS,INV,AUTH,ERR,C1,C2,C3,C4,C5,C6,C7,C8,S1,S2,REF,JWT,API nodo
    style RUTEO fill:#FDF0FF,stroke:#E0A8F0,color:#1C1B1F
    style COMP fill:#EFFBF9,stroke:#7ED6C8,color:#1C1B1F
    style FILA fill:none,stroke:none
    style SERV fill:#FFF5EC,stroke:#F5B88A,color:#1C1B1F
```

| Elemento | Función |
|---|---|
| `invitadoGuard` | Permite entrar a login y registro solo a quien no tiene sesión; si ya la tiene, redirige a `/home`. |
| `authGuard` | Exige sesión iniciada, intenta renovarla si el token expiró y valida el rol de cada ruta; si no corresponde, redirige a `/error403`. |
| `refreshInterceptor` | Ante una respuesta 401, renueva la sesión con el refresh token y reintenta la petición. |
| `jwtInterceptor` | Agrega el encabezado `Authorization: Bearer` a las peticiones dirigidas a la API. |

Todas las respuestas de la API siguen un formato JSON estándar:

```json
{ "ok": true,  "data": { } }
{ "ok": false, "error": "Descripción del error" }
```

Los listados admiten paginación mediante los parámetros `?pagina=` y `?limite=`.

## Tecnologías

| Capa | Tecnologías |
|---|---|
| **Back-end** | PHP 8.5, Slim 4, Eloquent (illuminate/database 12), firebase/php-jwt 7, respect/validation 3, Guzzle |
| **Pruebas** | PHPUnit 12 |
| **Base de datos** | MySQL 9.7 |
| **Front-end web** | Angular 22, Angular Material, Tailwind CSS, Signal Forms |
| **Móvil** | Capacitor 8, @capacitor/barcode-scanner |
| **Infraestructura** | Docker, Docker Compose, nginx, Caddy, Microsoft Azure |
| **Documentación** | OpenAPI 3 (Swagger UI) |

## Estructura del repositorio

```text
plataforma-eventos/
├── Data/                      API de acceso a datos (controladores y modelos Eloquent)
├── Business/                  API de negocio (rutas, JWT, roles, validaciones, servicios)
│   ├── public/swagger/        Documentación OpenAPI, un archivo YAML por módulo
│   └── tests/                 Pruebas unitarias con PHPUnit
├── Presentation/              Aplicación Angular (web) y proyecto Android (Capacitor)
├── db_dump/                   Scripts SQL: esquema (01) y datos semilla (02)
├── docker-compose.yml         Orquestación local de los cuatro contenedores
├── docker-compose.prod.yml    Ajustes para el despliegue en la nube
└── Caddyfile                  Proxy inverso con HTTPS para la nube
```

---

## Requisitos previos

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (incluye Docker Compose)
- Puertos **3307**, **8080**, **9090** y **4200** libres

Solo para compilar la aplicación móvil:

- Node.js 24 y pnpm
- Android Studio

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/Angely-Guido/plataforma-eventos.git
cd plataforma-eventos
```

### 2. Crear el archivo de la contraseña de la base de datos

```powershell
Copy-Item db_password.example.txt db_password.txt
```

Abrir `db_password.txt` y escribir la contraseña del usuario `root` de MySQL.

### 3. Crear los archivos de variables de entorno

```powershell
Copy-Item Data/.env.example Data/.env
Copy-Item Business/.env.example Business/.env
```

Completar los siguientes valores:

| Archivo | Variable | Valor |
|---|---|---|
| `Data/.env` | `DB_PASSW` | La misma contraseña escrita en `db_password.txt` |
| `Business/.env` | `KEY` | Cadena aleatoria de al menos 32 caracteres (firma del token de acceso) |
| `Business/.env` | `KEY_REFRESH` | Otra cadena aleatoria de al menos 32 caracteres, distinta de `KEY` |

Para generar una cadena aleatoria en PowerShell:

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
```

> [!IMPORTANT]
> Si `KEY` o `KEY_REFRESH` quedan vacías, el inicio de sesión no funcionará. Los archivos `.env` y `db_password.txt` están excluidos del repositorio mediante `.gitignore` y nunca deben subirse.

### 4. Levantar los contenedores

```bash
docker compose up -d
```

> [!NOTE]
> La primera ejecución construye las imágenes y crea la base de datos a partir de los scripts de `db_dump/`, por lo que puede tardar varios minutos.

Para verificar que los cuatro contenedores estén en ejecución:

```bash
docker compose ps
```

---

## Direcciones de acceso

| Recurso | Local | Nube |
|---|---|---|
| **Aplicación web** | http://localhost:4200 | https://entraya.belgiumcentral.cloudapp.azure.com |
| **API de negocio** | http://localhost:9090/api | https://entraya.belgiumcentral.cloudapp.azure.com/api |
| **Swagger UI** | http://localhost:9090/swagger/ | https://entraya.belgiumcentral.cloudapp.azure.com/swagger/ |

## Usuarios de prueba

Los datos semilla incluyen los siguientes usuarios. La contraseña de todos es `1234`.

| Rol | Correo |
|---|---|
| Administrador | `admin@example.com` |
| Organizador | `organizador1@example.com` · `organizador2@example.com` |
| Ayudante | `ayudante1@example.com` · `ayudante2@example.com` |
| Cliente | `cliente1@example.com` a `cliente4@example.com` |
| Inactivo (no puede iniciar sesión) | `inactivo@example.com` |

## Documentación de la API

La API de negocio expone **45 rutas** documentadas con OpenAPI 3. La especificación está dividida en un archivo YAML por módulo dentro de `Business/public/swagger/` y se consulta desde Swagger UI.

Para probar las rutas protegidas:

1. Ejecutar `POST /auth/login` con un usuario de prueba.
2. Copiar el token de acceso de la respuesta.
3. Presionar **Authorize** e ingresar el token.

## Pruebas unitarias

La capa de negocio cuenta con **35 pruebas unitarias** en `Business/tests/`. Para ejecutarlas con los contenedores levantados (PowerShell):

```powershell
docker compose run --rm -v "${PWD}/Business/tests:/var/www/html/tests" business php vendor/bin/phpunit --bootstrap vendor/autoload.php --testdox tests
```

---

## Aplicación móvil

La aplicación Android consume la API publicada en la nube y utiliza la **cámara** del dispositivo para escanear los códigos QR de las entradas. La dirección de la API se define en `Presentation/src/environments/environment.android.ts`.

```bash
cd Presentation
pnpm install
pnpm run build:android
```

Después, abrir la carpeta `Presentation/android` en Android Studio para generar el APK o ejecutarlo en un dispositivo.

## Despliegue en la nube

El sistema está publicado en una máquina virtual de **Microsoft Azure** con Ubuntu 24.04. El archivo `docker-compose.prod.yml` complementa al principal:

- cierra los puertos internos de los servicios;
- agrega reinicio automático de los contenedores;
- añade un contenedor **Caddy** que sirve todo por HTTPS y dirige `/api`, `/swagger` y `/banners` a la API de negocio y el resto a la aplicación web.

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

## Comandos útiles

| Acción | Comando |
|---|---|
| Ver el estado de los contenedores | `docker compose ps` |
| Ver los registros de un servicio | `docker compose logs -f business` |
| Detener los contenedores | `docker compose down` |
| Reconstruir tras cambiar un `.env` | `docker compose up -d --build` |
| Recrear la base de datos desde cero (PowerShell) | `docker compose down; Remove-Item -Recurse -Force mysql; docker compose up -d` |

> [!TIP]
> Los cambios en `src/` y `public/` de Data y Business se reflejan sin reconstruir, porque esas carpetas están montadas en los contenedores. Los cambios en los archivos `.env` sí requieren `--build`.

---

<div align="center">

Universidad de Costa Rica · Sede del Caribe · 2026

</div>