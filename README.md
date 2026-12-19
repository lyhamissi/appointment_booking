# BookEase – Appointment Booking System

A full-stack appointment booking platform with a customer-facing booking website and a secured admin dashboard.

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios, React Hook Form, Zod, Lucide React, Recharts
- **Backend:** Node.js, Express, TypeScript, TypeORM, Zod, bcryptjs, JWT
- **Database:** PostgreSQL (migrations + constraints)

## Features
- **Customer:** Home/Services/About/Contact website, service cards, booking form with client+server validation, real-time availability slots, past-date prevention, loading/success/error states, duplicate-submit prevention, booking confirmation
- **Admin (JWT-protected):** Dashboard with live DB stats & monthly chart, appointment management (view/search/filter by status+date, details/edit/confirm/cancel/delete), services CRUD + activate/deactivate, customers list with appointment history, monthly calendar, enquiries inbox
- **Integrity:** Double-booking prevention via PostgreSQL `btree_gist` exclusion constraint (`tstzrange` generated slot, non-cancelled only) + transactional row-lock overlap check (concurrency-safe). Cancelled appointments release slots. Service duration drives end time.
- **Security:** bcrypt password hashing, JWT auth, protected admin routes, centralized validation & error handling

## Folder Structure
```
Backend/
  src/
    config/          (data-source)
    controllers/     (auth, appointment, service, customer, dashboard, enquiry)
    entities/        (Admin, Customer, Service, Appointment, Enquiry)
    middleware/      (auth, validate)
    migrations/      (InitialSchema - tables + exclusion constraint)
    routes/          (index)
    seeds/           (seed.ts)
    services/        (appointment, auth, time)
    utils/           (api/error helpers)
    validators/      (zod schemas)
    index.ts
Frontend/
  src/
    components/      (ui)
    context/         (AuthContext)
    layouts/         (PublicLayout, AdminLayout)
    lib/             (api, utils)
    pages/           (Home, Booking, Login, admin/*)
    types/
    App.tsx, main.tsx
```

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ (with `btree_gist` available; standard in Postgres)

### 1) Database
Create a database:
```sql
CREATE DATABASE appointment_booking;
```
(Extensions `pgcrypto` and `btree_gist` are created by the migration.)

### 2) Backend
```bash
cd Backend
cp .env.example .env   # edit with your DB credentials
npm install
npm run migration:run
npm run seed           # creates admin + sample services/customers/appointments
npm run dev            # http://localhost:5000
```

### 3) Frontend
```bash
cd Frontend
cp .env.example .env   # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev            # http://localhost:5173
```

## Environment Variables

### Backend (`Backend/.env`)
| Variable | Description |
|---|---|
| PORT | API port (default 5000) |
| DB_HOST / DB_PORT / DB_USERNAME / DB_PASSWORD / DB_NAME | PostgreSQL connection |
| DB_SSL | `true` for managed Postgres requiring SSL |
| JWT_SECRET | Secret for signing JWTs |
| JWT_EXPIRES_IN | Token expiry (e.g. `7d`) |
| ADMIN_EMAIL / ADMIN_PASSWORD | Used by seed script to create admin |
| CORS_ORIGIN | Allowed frontend origin |

### Frontend (`Frontend/.env`)
| Variable | Description |
|---|---|
| VITE_API_URL | Backend API base (e.g. `http://localhost:5000/api`) |

## API Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/appointments | Public | Book appointment (validates + conflict check) |
| GET | /api/appointments | Public | List (search/status/date filters) |
| GET | /api/appointments/:id | Public | Get one |
| PUT | /api/appointments/:id | Admin | Update |
| PATCH | /api/appointments/:id/status | Admin | Confirm/Cancel |
| DELETE | /api/appointments/:id | Admin | Delete |
| GET | /api/availability?date=&serviceId= | Public | Available slots |
| GET/POST/PUT/DELETE | /api/services(/:id) | GET public, write admin | Services CRUD |
| GET | /api/customers(/:id) | Admin | Customers + history |
| GET | /api/dashboard/stats | Admin | KPI stats |
| GET | /api/dashboard/appointments | Admin | Upcoming |
| GET | /api/dashboard/monthly | Admin | Monthly counts |
| POST | /api/enquiries | Public | Submit enquiry |
| GET | /api/enquiries | Admin | List enquiries |
| POST | /api/auth/login | Public | Admin login |
| GET | /api/auth/me | Admin | Current admin |

## Double-Booking Prevention
1. **DB exclusion constraint (strongest):** a generated `tstzrange` column (`slot`) is built from date+start/end via an `IMMUTABLE` SQL function. A `EXCLUDE USING gist` constraint forbids overlapping slots for the same `serviceId` where `status <> 'CANCELLED'`. This is enforced by PostgreSQL even under race conditions.
2. **Transactional conflict check:** booking runs inside a DB transaction; it `SELECT ... FOR UPDATE`s conflicting non-cancelled rows for the service/date and rejects overlaps, then inserts. Unique/constraint violations map to a clear 409 response.
3. **Availability endpoint** computes free slots from real appointments (cancelled excluded). Frontend disables unavailable slots, but the backend is the source of truth.

## Deployment

### Database (Managed Postgres: Neon/Supabase/Render Postgres)
- Create DB, note connection string/credentials.
- Set `DB_SSL=true` and the DB_* vars.

### Backend (Render)
- New Web Service, root: `Backend`
- Build: `npm install && npm run build`
- Start: `npm run migration:run && node dist/index.js`
- Set env vars (DB_*, JWT_SECRET, CORS_ORIGIN=https://your-frontend.vercel.app, NODE_ENV=production)

### Frontend (Vercel)
- Import project, root: `Frontend`
- Build: `npm run build`, Output: `dist`
- Env: `VITE_API_URL=https://your-backend.onrender.com/api`

## Local Admin Credentials (from seed)
- **Email:** `admin@bookeasy.com`
- **Password:** `Admin@123456`

## Notes
- Run the app locally with a running PostgreSQL instance (see Setup). The migration creates all tables/constraints.
- `npm run build` passes for both Backend and Frontend.
