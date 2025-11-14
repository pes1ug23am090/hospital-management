@echo off
echo ========================================
echo Hospital Management System
echo ========================================
echo.
echo Starting Backend Server...
cd backend
start "Backend Server" cmd /k "python run.py"
timeout /t 3
echo.
echo Starting Frontend Server...
cd ..\frontend
start "Frontend Server" cmd /k "npm run dev"
echo.
echo ========================================
echo Both servers are starting!
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
echo ========================================
pause

