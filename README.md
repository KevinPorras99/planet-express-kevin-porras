# 🚀 Planet Express — Shipping Tracker

> "Good news everyone — we have a delivery!" — Prof. Hubert J. Farnsworth

A full-stack intergalactic shipping management system built with React, FastAPI, Supabase and Clerk.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Auth | Clerk (JWT) |
| Backend | FastAPI (Python 3.11+) |
| ORM | SQLAlchemy 2 + Pydantic v2 |
| Database | PostgreSQL via Supabase |

---

## Project Structure

```
planet-express/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── config.py            # Environment settings
│   │   ├── database.py          # SQLAlchemy engine
│   │   ├── models/              # DB models (User, ShipmentRequest)
│   │   ├── schemas/             # Pydantic request/response schemas
│   │   ├── routers/             # API routes (auth, users, shipments, dashboard)
│   │   └── dependencies/        # Auth guards (Clerk JWT validation)
│   ├── init.sql                 # DB schema + seed data
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Routes + role guards
│   │   ├── contexts/            # AppContext (user/role state)
│   │   ├── components/          # Navbar, Layout, StatusBadge
│   │   ├── pages/               # Dashboard, AgentPanel, NewShipment, etc.
│   │   └── lib/api.js           # Axios client with Clerk token
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
└── README.md
```

---

## Prerequisites

- Node.js 18+
- Python 3.11+
- A [Clerk](https://clerk.com) account (free)
- A [Supabase](https://supabase.com) project (free tier works)

---

## Setup Instructions

### 1. Supabase Database

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the entire contents of `backend/init.sql`
3. Note your **Project URL**, **Anon Key**, and **Connection Pooler string** (Transaction mode, port 6543)

> ⚠️ The `init.sql` creates the schema and inserts seed rows with **placeholder Clerk IDs**.
> You **must** update these after Step 3 (Clerk setup).

### 2. Clerk Authentication

1. Create an app at [clerk.com](https://clerk.com)
2. In **Dashboard → API Keys**, copy your **Publishable Key** and **Secret Key**
3. Go to **Dashboard → JWT Templates** (optional, for custom claims)
4. In **Users**, manually create these accounts:

| Name | Email | 
|------|-------|
| Hubert J. Farnsworth | farnsworth@planetexpress.com |
| Turanga Leela | leela@planetexpress.com |
| Philip J. Fry | fry@customer.com |
| Amy Wong | amy@customer.com |
| Bender Bending Rodríguez | bender@customer.com |
| Hermes Conrad | hermes@planetexpress.com |

5. Copy each user's **Clerk User ID** (starts with `user_`)
6. Run an `UPDATE` in Supabase SQL Editor to replace the placeholder IDs:

```sql
UPDATE users SET id = 'user_REAL_CLERK_ID' WHERE email = 'farnsworth@planetexpress.com';
UPDATE users SET id = 'user_REAL_CLERK_ID' WHERE email = 'leela@planetexpress.com';
-- repeat for each user
```

### 3. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your Supabase and Clerk credentials
```

**`.env` values needed:**
```env
DATABASE_URL=postgresql://postgres.[REF]:[PASS]@aws-0-[REGION].pooler.supabase.com:6543/postgres
SUPABASE_URL=https://[REF].supabase.co
SUPABASE_KEY=your-anon-key
CLERK_SECRET_KEY=sk_test_...
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_JWKS_URL=https://[YOUR-CLERK-DOMAIN]/.well-known/jwks.json
FRONTEND_URL=http://localhost:5173
```

> Find `CLERK_JWKS_URL` at: Dashboard → API Keys → Advanced → JWKS URL

```bash
# Start backend
uvicorn app.main:app --reload --port 8000
```

API docs available at: **http://localhost:8000/api/docs**

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env:
# VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
# VITE_API_URL=http://localhost:8000

# Start dev server
npm run dev
```

Frontend available at: **http://localhost:5173**

---

## Demo Credentials

All demo users use the same password in Clerk. **Set this password when creating users in the Clerk dashboard:**

| Character | Email | Role | Password (demo) |
|-----------|-------|------|-----------------|
| Prof. Farnsworth | farnsworth@planetexpress.com | **admin** | Admin123! |
| Turanga Leela | leela@planetexpress.com | **agent** | Agent123! |
| Philip J. Fry | fry@customer.com | **customer** | Customer123! |
| Amy Wong | amy@customer.com | **customer** | Customer123! |
| Bender Rodríguez | bender@customer.com | **customer** | Customer123! |
| Hermes Conrad | hermes@planetexpress.com | **agent** | Agent123! |

---

## Role Permissions

| Feature | Admin | Agent | Customer |
|---------|-------|-------|----------|
| Dashboard with stats | ✅ | ✅ | ❌ |
| View all shipments | ✅ | ✅ | ❌ |
| View own shipments | ✅ | ❌ | ✅ |
| Create shipment | ✅ | ❌ | ✅ |
| Process shipment (assign route+price) | ✅ | ✅ | ❌ |
| Cancel own shipment | ✅ | ✅ | ✅ (pending only) |
| Force any status change | ✅ | ❌ | ❌ |
| Manage users (roles/status) | ✅ | ❌ | ❌ |

---

## API Endpoints

All endpoints require `Authorization: Bearer <token>` except `/api/auth/*`.

```
POST   /api/auth/sync               → Sync Clerk user to DB
POST   /api/auth/register           → Register user

GET    /api/users                   → List all users (admin)
GET    /api/users/me                → Current user profile
PATCH  /api/users/{id}/role         → Change role (admin)
PATCH  /api/users/{id}/status       → Activate/deactivate (admin)

POST   /api/shipments               → Create shipment (customer)
GET    /api/shipments               → List all (agent/admin)
GET    /api/shipments/my            → My shipments (customer)
GET    /api/shipments/{id}          → Shipment detail
PATCH  /api/shipments/{id}/process  → Assign route+price (agent/admin)
PATCH  /api/shipments/{id}/status   → Force status change (admin)
PATCH  /api/shipments/{id}/cancel   → Cancel shipment

GET    /api/dashboard/stats         → Dashboard counters (agent/admin)
```

---

## Shipment Lifecycle

```
pending → ready_for_transport → in_transit → delivered
             ↓
           cancelled
```

- **Customer** creates → `pending`
- **Agent** processes → `ready_for_transport`
- **Admin** can force any transition

---

## Currency

Planet Express uses **memo-chips (∂)** — the standard currency of New New York, year 3000.

---

## Futurama Routes Available

- Ruta Alfa-7
- Ruta Nebulosa  
- Corredor Omicron-7
- Nebulosa Express
- Ruta Omega-3
- Corredor de Omicron Persei 8
- Ruta Delta-Canopus
- Hyper-Express Andromeda
- Corredor Neutro
