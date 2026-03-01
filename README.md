# Planet Express — Shipping Tracker

> *"Good news everyone — we have a delivery!"* — Prof. Hubert J. Farnsworth

Sistema de rastreo de envíos intergalácticos desarrollado con React, FastAPI, Supabase y Clerk Auth.

---

# Tabla de Contenidos

- [Descripción](#descripción)
- [Tech Stack](#tech-stack)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Requisitos Previos](#requisitos-previos)
- [Instalación Rápida (Script Bash)](#instalación-rápida-script-bash)
- [Instalación Manual](#instalación-manual)
- [Configuración de Variables de Entorno](#configuración-de-variables-de-entorno)
- [Base de Datos (Supabase)](#base-de-datos-supabase)
- [Autenticación (Clerk)](#autenticación-clerk)
- [Usuarios Demo](#usuarios-demo)
- [Roles y Permisos](#roles-y-permisos)
- [Endpoints de la API](#endpoints-de-la-api)
- [Ciclo de Vida de un Envío](#ciclo-de-vida-de-un-envío)
- [Scripts Disponibles](#scripts-disponibles)

---

## Descripción

Planet Express Shipping Tracker es una aplicación web full-stack para la gestión y rastreo de paquetería intergaláctica. Permite a los clientes registrar solicitudes de envío, a los agentes procesarlas asignando rutas y precios, y al administrador tener visibilidad y control total del sistema.

---

## Tech Stack

| Capa | Tecnología |
|------|------------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Autenticación | Clerk (JWT) |
| Backend | FastAPI (Python 3.11+) |
| ORM | SQLAlchemy 2 + Pydantic v2 |
| Base de Datos | PostgreSQL vía Supabase |

---

## Estructura del Proyecto

```
planet-express-kevin-porras/
├── backend/
│   ├── app/
│   │   ├── main.py              # Entry point de FastAPI
│   │   ├── config.py            # Configuración de variables de entorno
│   │   ├── database.py          # Conexión SQLAlchemy
│   │   ├── models/              # Modelos de BD (User, ShipmentRequest)
│   │   ├── schemas/             # Schemas Pydantic
│   │   ├── routers/             # Rutas API (auth, users, shipments, dashboard)
│   │   └── dependencies/        # Guards de autenticación (Clerk JWT)
│   ├── init.sql                 # Schema de BD + datos semilla
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Rutas + guards por rol
│   │   ├── contexts/            # AppContext (estado de usuario/rol)
│   │   ├── components/          # Navbar, Layout, StatusBadge
│   │   ├── pages/               # Dashboard, AgentPanel, NewShipment, etc.
│   │   └── lib/api.js           # Cliente Axios con token de Clerk
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
├── scripts/
│   ├── setup.sh                 # Instalación completa del proyecto
│   └── start.sh                 # Inicio de backend y frontend
└── README.md
```

---

## Requisitos Previos

- **Sistema Operativo:** Linux Mint 22 (o Ubuntu 22.04+)
- **Python:** 3.11 o superior
- **Node.js:** 18 o superior
- **npm:** 9 o superior
- **Git**
- Cuenta en [Supabase](https://supabase.com) (gratuita)
- Cuenta en [Clerk](https://clerk.com) (gratuita)

---

## Instalación Rápida (Script Bash)

La forma más rápida de instalar y correr el proyecto es usando los scripts provistos.

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/planet-express-kevin-porras.git
cd planet-express-kevin-porras
```

### 2. Dar permisos a los scripts

```bash
chmod +x scripts/setup.sh scripts/start.sh
```

> **Nota:** los scripts (`setup.sh` y `start.sh`) están diseñados para
> Linux Mint 22 / Ubuntu 22.04+ y automatizan la configuración de Python,
> Node y creación de entornos. Si tu host cumple con esos requisitos,
> simplemente ejecútalos según se muestra a continuación.

### 3. Configurar variables de entorno

(continúa…)

### 3. Configurar variables de entorno

```bash
# Backend
cp backend/.env.example backend/.env
nano backend/.env   # Edita con tus credenciales

# Frontend
cp frontend/.env.example frontend/.env
nano frontend/.env  # Edita con tu Clerk Publishable Key
```

### 4. Ejecutar el script de instalación

```bash
./scripts/setup.sh
```

Este script instala automáticamente todas las dependencias del backend y frontend.

### 5. Iniciar la aplicación

```bash
./scripts/start.sh
```

Esto levanta el backend en `http://localhost:8000` y el frontend en `http://localhost:5173` en procesos separados.

---

## Instalación Manual

Si prefieres instalar paso a paso:

### Backend

```bash
# 1. Entrar a la carpeta del backend
cd backend

# 2. Instalar Python 3.11 si no está instalado
sudo apt update
sudo apt install -y python3.11 python3.11-venv python3.11-dev

# 3. Crear y activar entorno virtual
python3.11 -m venv venv
source venv/bin/activate

# 4. Instalar dependencias
pip install -r requirements.txt

# 5. Configurar variables de entorno
cp .env.example .env
nano .env  # Edita con tus credenciales

# 6. Iniciar el servidor
python -m uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
# Abrir una nueva terminal
cd frontend

# 1. Instalar Node.js 18 si no está instalado
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
nano .env  # Agrega tu Clerk Publishable Key

# 4. Iniciar el servidor de desarrollo
npm run dev
```

---

## Configuración de Variables de Entorno

### backend/.env

```env
# Base de datos (Supabase - Session Pooler)
DATABASE_URL=postgresql://postgres.TU_REF:TU_PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres?sslmode=require
SUPABASE_URL=https://TU_REF.supabase.co
SUPABASE_KEY=sb_publishable_...

# Clerk Auth
CLERK_SECRET_KEY=sk_test_...
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_JWKS_URL=https://TU_DOMINIO.clerk.accounts.dev/.well-known/jwks.json

# App
APP_ENV=development
FRONTEND_URL=http://localhost:5173
```

### frontend/.env

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_URL=http://localhost:8000
```

---

## Base de Datos (Supabase)

### Configuración inicial

1. Crear un proyecto en [supabase.com](https://supabase.com)
2. Ir a **SQL Editor → New query**
3. Ejecutar el contenido de `backend/init.sql`
4. Verificar que las tablas `users` y `shipment_requests` fueron creadas

### Actualizar IDs de Clerk

Después de crear los usuarios en Clerk, actualizar los IDs en Supabase:

```sql
SET session_replication_role = replica;

UPDATE users SET id = 'user_CLERK_ID_REAL' WHERE email = 'farnsworth@planetexpress.com';
UPDATE users SET id = 'user_CLERK_ID_REAL' WHERE email = 'leela@planetexpress.com';
UPDATE users SET id = 'user_CLERK_ID_REAL' WHERE email = 'fry@customer.com';
UPDATE users SET id = 'user_CLERK_ID_REAL' WHERE email = 'amy@customer.com';
UPDATE users SET id = 'user_CLERK_ID_REAL' WHERE email = 'bender@customer.com';
UPDATE users SET id = 'user_CLERK_ID_REAL' WHERE email = 'hermes@planetexpress.com';

-- Actualizar referencias en shipments
UPDATE shipment_requests SET customer_id = 'user_CLERK_ID_FRY'    WHERE customer_id = 'CLERK_ID_FRY';
UPDATE shipment_requests SET customer_id = 'user_CLERK_ID_AMY'    WHERE customer_id = 'CLERK_ID_AMY';
UPDATE shipment_requests SET customer_id = 'user_CLERK_ID_BENDER' WHERE customer_id = 'CLERK_ID_BENDER';
UPDATE shipment_requests SET agent_id    = 'user_CLERK_ID_LEELA'  WHERE agent_id    = 'CLERK_ID_LEELA';
UPDATE shipment_requests SET agent_id    = 'user_CLERK_ID_HERMES' WHERE agent_id    = 'CLERK_ID_HERMES';

SET session_replication_role = DEFAULT;
```

---

## Autenticación (Clerk)

1. Crear una aplicación en [clerk.com](https://clerk.com)
2. En **Configure → User & Authentication → Password**, habilitar login con contraseña
3. Deshabilitar **Client Trust** para evitar verificación de email en desarrollo
4. Crear los usuarios demo manualmente desde **Users → Create user**
5. Copiar el **JWKS URL** desde **API Keys** y agregarlo al `.env` del backend

---

## Usuarios Demo

| Personaje | Email | Rol | Contraseña |
|-----------|-------|-----|------------|
| Prof. Hubert J. Farnsworth | farnsworth@planetexpress.com | **admin** | PlanetExpress#3000! |
| Turanga Leela | leela@planetexpress.com | **agent** | TurangaL#3000! |
| Philip J. Fry | fry@customer.com | **customer** | PhilipFry#3000! |
| Amy Wong | amy@customer.com | **customer** | AmyWong#3000! |
| Bender Bending Rodríguez | bender@customer.com | **customer** | Bender#3000! |
| Hermes Conrad | hermes@planetexpress.com | **agent** | HermesCo#3000! |

---

## Roles y Permisos

| Funcionalidad                     | Admin | Agent | Customer |
|---------------                    |-------|-------|----------|
| Dashboard con estadísticas        | Si    | Si    | No       |
| Ver todos los envíos              | Si    | Si    | NO       |
| Ver sus propios envíos            | Si    | No    | Si       |
| Crear nuevo envío                 | Si    | No    | Si       |
| Procesar envío (ruta + precio)    | Si    | Si    | No       |

> **Nota para agentes:** la asignación de ruta/precio y el procesamiento de pedidos se realizan desde el panel de "Processing Panel". La vista "All Shipments" muestra información, pero no permite modificar estados; solo los administradores pueden usar la columna "Admin Override" para forzar cambios.
| Cancelar envío propio             | Si    | Si    | Si (solo pending) |
| Forzar cambio de estado           | Si    | No    | No       |
| Gestionar usuarios                | Si    | No    | No       |

El control de acceso se aplica tanto en el **frontend** (rutas y componentes ocultos) como en el **backend** (verificación del rol en cada endpoint).

---

## Endpoints de la API

Todos los endpoints requieren `Authorization: Bearer <token>` excepto los de `/api/auth`.

Documentación completa disponible en: **http://localhost:8000/api/docs**

### Autenticación
```
POST   /api/auth/sync               → Sincronizar usuario de Clerk con la BD
POST   /api/auth/register           → Registrar usuario
```

### Usuarios
```
GET    /api/users                   → Listar todos (admin)
GET    /api/users/me                → Perfil del usuario actual
PATCH  /api/users/{id}/role         → Cambiar rol (admin)
PATCH  /api/users/{id}/status       → Activar/desactivar (admin)
```

### Envíos
```
POST   /api/shipments               → Crear envío (customer)
GET    /api/shipments               → Listar todos (agent/admin)
GET    /api/shipments/my            → Mis envíos (customer)
GET    /api/shipments/{id}          → Detalle de envío
PATCH  /api/shipments/{id}/process  → Asignar ruta y precio (agent/admin)
PATCH  /api/shipments/{id}/status   → Forzar cambio de estado (admin)
PATCH  /api/shipments/{id}/cancel   → Cancelar envío
```

### Dashboard
```
GET    /api/dashboard/stats         → Contadores globales (agent/admin)
```

---

## Ciclo de Vida de un Envío

```
pending → ready_for_transport → in_transit → delivered
              ↓
           cancelled
```

- **Customer** crea el envío → estado `pending`
- **Agent** procesa y asigna ruta/precio → estado `ready_for_transport`
- **Admin** puede forzar cualquier transición de estado

---

## Scripts Disponibles

| Script | Descripción |
|--------|-------------|
| `./scripts/setup.sh` | Instala todas las dependencias del proyecto |
| `./scripts/start.sh` | Inicia backend y frontend simultáneamente |

### Comandos manuales

```bash
# Backend
source backend/venv/bin/activate
cd backend && python -m uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend && npm run dev

# Build de producción del frontend
cd frontend && npm run build
```

---

## Chat de IA

El proyecto incorpora un **chat inteligente** que responde preguntas sobre el
universo de *Futurama* usando un modelo de OpenAI a través de LangChain.
Cualquier usuario autenticado puede enviar mensajes y recibir respuestas en
español basadas en un prompt de sistema centrado en la enciclopedia de la serie.

### Arquitectura

El flujo es el siguiente:

1. El frontend envía POST `/api/ai/chat` con `{ "message": "..." }`.
2. El router `backend/app/routers/ai.py` verifica el token de Clerk y crea un
   `ChatOpenAI` usando la clave `OPENAI_API_KEY`.
3. LangChain formatea los mensajes (prompt de sistema + humano) y consulta la
   API de OpenAI.
4. La respuesta se devuelve al cliente y se muestra en la interfaz.

![Diagrama de integración IA](docs/AIChatIntegration.svg)

### Variables de entorno necesarias

- `OPENAI_API_KEY` – clave de OpenAI (ChatGPT) usada por el servicio.
- El resto de las variables (`DATABASE_URL`, `CLERK_*`, etc.) se mantienen igual.

### Uso desde el frontend

El helper `chatWithAI` en `frontend/src/lib/api.js` encapsula la petición:

```js
export const chatWithAI = (message) => api.post('/api/ai/chat', { message })
```

El cliente `api` ya envía el encabezado `Authorization` con el token de Clerk.

### Consideraciones

- El router gestiona errores comunes (clave inválida, rate limit, timeouts) y
  retorna códigos HTTP apropiados.
- El prompt de Futurama está definido en `backend/app/routers/ai.py` y se puede
  ajustar para ampliar o cambiar el tema.

---

## Moneda del Universo

Planet Express opera con **memo-chips (∂)** — la moneda estándar de Nueva Nueva York, año 3000.

## Rutas Disponibles

- Ruta Alfa-7
- Ruta Nebulosa
- Corredor Omicron-7
- Nebulosa Express
- Ruta Omega-3
- Corredor de Omicron Persei 8
- Ruta Delta-Canopus
- Hyper-Express Andromeda
- Corredor Neutro

---

*Planet Express, Inc. © 3000 — "Our Crew Is Replaceable. Your Package Isn't."*
