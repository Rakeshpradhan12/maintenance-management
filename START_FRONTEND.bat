@echo off
echo ========================================
echo Maintenance Management - React Frontend
echo ========================================
echo.

echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js: OK
echo.

cd frontend

echo Installing dependencies (if needed)...
if not exist node_modules (
    echo Running npm install...
    call npm install
) else (
    echo Dependencies already installed
)

echo.
echo ========================================
echo Starting React Development Server...
echo ========================================
echo.
echo The app will open at: http://localhost:3000
echo.
echo Make sure Frappe backend is running at: http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo.

call npm start

pause
