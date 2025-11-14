# Hospital Management System

A full-stack hospital management system for administering patients, doctors, nurses, treatments, visits, and payments. The backend is powered by **FastAPI** with a MySQL database, and the frontend uses **React** (Vite) with role-based dashboards.

## Project Structure

`
hospital-management/
 backend/              # FastAPI application
    app/              # API, models, schemas, auth, routes
    requirements.txt  # Backend dependencies
    .env.example      # Environment variable template
 frontend/             # React application (Vite)
    public/           # Static assets
    src/              # React source
    package.json      # Frontend dependencies
    .env.example      # Frontend environment values
 database/
    init.sql          # MySQL schema
 README.md             # This guide
`

## Prerequisites

- Python 3.11+
- Node.js 18+
- MySQL 8 (or compatible)

## Backend Setup (FastAPI)

1. Create and activate a virtual environment.
2. Install dependencies:
   `ash
   pip install -r backend/requirements.txt
   `
3. Copy the example environment file and update values:
   `ash
   cd backend
   cp .env.example .env
   `
4. Apply the SQL schema to a MySQL database:
   `ash
   mysql -u <user> -p < database/init.sql
   `
5. Run the server:
   `ash
   uvicorn app.main:app --reload
   `
6. Bootstrap an initial admin user (once):
   `ash
   curl -X POST http://localhost:8000/auth/bootstrap-admin \
     -H "Content-Type: application/json" \
     -d '{"name":"Primary Admin","username":"admin","password":"admin123"}'
   `

Interactive docs are available at http://localhost:8000/docs.

## Frontend Setup (React)

1. Install dependencies:
   `ash
   cd frontend
   npm install
   `
2. Copy the example .env and adjust the API URL if needed:
   `ash
   cp .env.example .env
   `
3. Start the development server:
   `ash
   npm run dev
   `
4. Access the app at http://localhost:5173.

## Authentication & Roles

- **Admin**: Registers patients, manages doctor profiles, records payments.
- **Doctor**: Logs visits, assigns treatments, prescribes medications.
- **Nurse**: Views assigned doctor and their patients.
- **Patient**: Views personal visits, treatments, medications, and payments.

All protected routes use JWT Bearer tokens with role-based checks.

## Testing Notes

- Use the swagger docs or Postman to create sample data after bootstrapping the admin.
- Ensure each role has an associated user record with matching credentials.
- React dashboards fetch role-specific data immediately after login.

## Production Considerations

- Configure environment secrets securely (never commit .env).
- Switch to HTTPS and secure cookie storage for tokens in production.
- Add Alembic migrations and seed scripts for reproducible setups.
- Harden authorization checks and add unit/integration tests.
