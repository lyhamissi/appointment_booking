**# BookEase – Appointment Booking System

BookEase is a web-based appointment booking application that allows customers to explore available services, view service details, and book appointments online. It also provides an administrative dashboard for managing services and overseeing appointment activity.

## Live Application

- **Frontend:** https://bookease-brown.vercel.app/
- **Backend API:** https://appointment-booking-da7b.onrender.com
- **Health Check:** https://appointment-booking-da7b.onrender.com/api/health

## Features

### Customer Features
- Browse available services on the homepage.
- View individual service details, including descriptions, prices, and durations.
- Select a service and preferred appointment date.
- View available appointment time slots.
- Submit appointment booking requests.
- Receive feedback about booking submissions.

### Administrator Features
- Secure administrator login.
- Access an administrative dashboard.
- View appointment and business information.
- Manage services.
- Monitor appointment activity.

## How to Use BookEase

### 1. Customer Guide

**Step 1: Visit the application**

Open https://bookease-brown.vercel.app/ in your browser.

**Step 2: Browse services**

Explore the available services displayed on the homepage. Each service provides information such as its name, description, price, and estimated duration.

**Step 3: View service details**

Select a service to open its individual details page. Review the information before proceeding.

**Step 4: Book an appointment**

Select the booking option and complete the booking form:
- Choose your preferred service.
- Enter the required personal information.
- Select an appointment date.
- Choose an available time slot.
- Complete the remaining required fields.

**Step 5: Submit your booking**

Review your information and submit the form. Follow the application's confirmation or error feedback to determine whether your booking was successful.

### 2. Administrator Guide

**Step 1: Open the administrator login page**

Navigate to:

https://bookease-brown.vercel.app/admin/login

**Step 2: Log in**

Enter the administrator email address and password configured for the application.

Administrator credentials are provided separately and should not be committed to the repository.

**Step 3: Access the dashboard**

After successful authentication, you can access the administrative dashboard.

**Step 4: Manage services**

Use the service management section to view and manage the services offered by the business. Service information includes:
- Service name
- Description
- Price
- Duration
- Active or inactive status

**Step 5: Monitor appointments**

Use the dashboard and appointment management sections to review appointment activity and manage bookings.

**Step 6: Log out**

Log out when you have finished using the administrator dashboard.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Axios

### Backend
- Node.js
- Express.js
- TypeScript
- TypeORM

### Database
- PostgreSQL

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting and PostgreSQL database

## Project Structure

```text
appointment_booking/
│
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── entities/
│   │   ├── middleware/
│   │   ├── migrations/
│   │   ├── routes/
│   │   ├── services/
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## Running the Project Locally

### Prerequisites

Make sure you have installed:
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/lyhamissi/appointment_booking.git

cd appointment_booking
```

### 2. Set up the backend

```bash
cd Backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the required environment variables:

```env
NODE_ENV=development
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=appointment_booking

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:5173
```

Alternatively, configure `DATABASE_URL` with your PostgreSQL connection string.

Run the backend:

```bash
npm run dev
```

The backend should be available at:

http://localhost:5000

Health check:

http://localhost:5000/api/health

### 3. Set up the frontend

Open another terminal:

```bash
cd Frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend should be available at:

http://localhost:5173

## API Overview

The backend exposes REST API endpoints for application functionality.

| Endpoint | Purpose |
|---|---|
| `GET /api/health` | Check backend health |
| `GET /api/services?active=true` | Retrieve active services |
| `/api/auth` | Authentication |
| `/api/appointments` | Appointment operations |
| `/api/customers` | Customer operations |
| `/api/dashboard` | Dashboard information |

The API uses JSON for data exchange and supports authenticated operations where required.

## Security and Configuration

- Authentication is handled through JSON Web Tokens (JWT).
- Sensitive configuration is stored in environment variables.
- Passwords are hashed before storage.
- CORS is configured to allow requests from authorized frontend origins.
- Database schema changes are managed through migrations.
- Production database credentials and authentication secrets should never be committed to GitHub.

## Deployment

The application is deployed using separate hosting services:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Render PostgreSQL

The frontend communicates with the deployed backend through the `VITE_API_URL` environment variable.

## Repository

GitHub: https://github.com/lyhamissi/appointment_booking
**
