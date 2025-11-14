# Hospital Management System - Setup Guide

## ✅ Step 1: Backend Server (Already Running!)
Your backend server is running on `http://localhost:8000` ✓

## 📋 Step 2: Database Setup

### 2.1 Create MySQL Database
1. Open MySQL command line or MySQL Workbench
2. Run the following command to create the database:
   ```sql
   CREATE DATABASE IF NOT EXISTS hospital_db;
   ```

### 2.2 Import Database Schema
Run the SQL schema file:
```bash
mysql -u root -p hospital_db < database/init.sql
```

Or if you're using MySQL Workbench:
- Open `database/init.sql`
- Execute the entire script

### 2.3 Configure Database Connection
Create a `.env` file in the `backend` directory:

```bash
cd backend
```

Create `.env` file with:
```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/hospital_db
SECRET_KEY=your-secret-key-change-in-production-make-it-long-and-random
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
HOST=0.0.0.0
PORT=8000
```

**Replace `YOUR_PASSWORD` with your MySQL root password.**

## 👤 Step 3: Bootstrap Admin User

With the backend server running, open a **new terminal** and run:

```bash
curl -X POST http://localhost:8000/auth/bootstrap-admin
```

Or use PowerShell:
```powershell
Invoke-WebRequest -Uri http://localhost:8000/auth/bootstrap-admin -Method POST
```

Or customize the admin:
```bash
curl -X POST http://localhost:8000/auth/bootstrap-admin \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Admin User\",\"username\":\"admin\",\"password\":\"admin123\"}"
```

**Default credentials after bootstrap:**
- Username: `admin`
- Password: `admin123`

## 🎨 Step 4: Frontend Setup

### 4.1 Install Frontend Dependencies
Open a **new terminal** (keep backend running):

```powershell
cd frontend
npm install
```

### 4.2 Configure Frontend Environment
Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:8000
```

### 4.3 Start Frontend Server
```powershell
npm run dev
```

The frontend will be available at `http://localhost:5173`

## 🚀 Step 5: Access the Application

1. Open your browser and go to: `http://localhost:5173`
2. Login with:
   - Username: `admin`
   - Password: `admin123`

## 📝 Step 6: Create Test Data (Optional)

After logging in as admin, you can:
1. Create patients through the admin dashboard
2. Create doctors
3. Create nurses
4. Create visits, treatments, medications, and payments

Or use the API directly at `http://localhost:8000/docs` (Swagger UI)

## 🔍 Verify Everything Works

1. **Backend Health Check:**
   - Visit: `http://localhost:8000/health`
   - Should return: `{"status": "healthy"}`

2. **API Documentation:**
   - Visit: `http://localhost:8000/docs`
   - Interactive API documentation

3. **Frontend:**
   - Visit: `http://localhost:5173`
   - Should show login page

## 🐛 Troubleshooting

### Database Connection Error
- Check MySQL is running
- Verify database credentials in `.env`
- Ensure database `hospital_db` exists

### Admin Bootstrap Fails
- Make sure database is set up
- Check backend server is running
- Verify database connection in `.env`

### Frontend Can't Connect to Backend
- Verify backend is running on port 8000
- Check `VITE_API_URL` in frontend `.env`
- Check CORS settings (should be configured)

## 📚 Next Steps

Once everything is set up:
1. Login as admin
2. Create test users (doctors, nurses, patients)
3. Create sample visits and treatments
4. Test different role dashboards

