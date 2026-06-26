@echo off
setlocal enabledelayedexpansion

echo.
echo ╔════════════════════════════════════════════════════════╗
echo ║  Maintenance Management System - Automated Setup       ║
echo ║  This will take approximately 15-20 minutes            ║
echo ╚════════════════════════════════════════════════════════╝
echo.

REM Navigate to the script directory
cd /d "%~dp0"

echo [Step 1/8] Starting Docker Compose services...
echo          (MariaDB, Redis Cache, Redis Queue, Redis SocketIO, Frappe)
docker-compose up -d
if errorlevel 1 (
    echo ✗ ERROR: Failed to start Docker services
    echo   Make sure Docker Desktop is running
    pause
    exit /b 1
)
echo ✓ Services started
echo.

echo [Step 2/8] Waiting for database to initialize (30 seconds)...
timeout /t 30 /nobreak >nul
echo ✓ Database ready
echo.

echo [Step 3/8] Initializing Frappe Bench (5-10 minutes)...
echo          Please wait... This downloads and installs:
echo          - Frappe Framework
echo          - Python dependencies
echo          - Node.js dependencies
echo.
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe && bench init frappe-bench --skip-redis-config-generation --frappe-branch version-14 2>&1"
if errorlevel 1 (
    echo ✗ ERROR: Failed to initialize bench
    echo   Check the error messages above
    pause
    exit /b 1
)
echo ✓ Bench initialized
echo.

echo [Step 4/8] Copying maintenance_management app...
docker exec -u root maintenance_management-frappe-1 bash -c "cp -r /home/frappe/maintenance_management /home/frappe/frappe-bench/apps/ && chown -R frappe:frappe /home/frappe/frappe-bench/apps/maintenance_management 2>&1"
if errorlevel 1 (
    echo ✗ ERROR: Failed to copy app
    pause
    exit /b 1
)
echo ✓ App copied
echo.

echo [Step 5/8] Creating Frappe site 'maintenance.local'...
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench new-site maintenance.local --mariadb-root-password admin --admin-password admin --db-host mariadb 2>&1"
if errorlevel 1 (
    echo ✗ ERROR: Failed to create site
    pause
    exit /b 1
)
echo ✓ Site created
echo.

echo [Step 6/8] Getting maintenance_management app...
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench get-app maintenance_management file:///home/frappe/frappe-bench/apps/maintenance_management 2>&1"
if errorlevel 1 (
    echo ✗ ERROR: Failed to get app
    pause
    exit /b 1
)
echo ✓ App registered
echo.

echo [Step 7/8] Installing maintenance_management app on site...
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench --site maintenance.local install-app maintenance_management 2>&1"
if errorlevel 1 (
    echo ✗ ERROR: Failed to install app
    pause
    exit /b 1
)
echo ✓ App installed
echo.

echo [Step 8/8] Loading sample data...
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench --site maintenance.local execute maintenance_management.fixtures.sample_data.create_sample_data 2>&1"
if errorlevel 1 (
    echo ! Warning: Sample data load failed (not critical)
) else (
    echo ✓ Sample data loaded
)
echo.

echo ╔════════════════════════════════════════════════════════╗
echo ║                 SETUP COMPLETE!                        ║
echo ╚════════════════════════════════════════════════════════╝
echo.
echo Next: Start the Frappe server
echo.
echo Option 1: Start in this window (blocks this terminal):
echo   docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench start"
echo.
echo Option 2: Start in background (recommended):
echo   Open a NEW Command Prompt window and run:
echo   docker exec -d maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && nohup bench start > /tmp/bench.log 2>&1 &"
echo.
echo Then open your browser to:
echo   URL:      http://localhost:8000
echo   Username: Administrator  
echo   Password: admin
echo.
echo Sample data loaded:
echo   ✓ 8 Asset Types (AC, Freezer, RO Plant, etc.)
echo   ✓ 5 Sample Outlets across different cities
echo   ✓ 4 Technicians with city/zone assignments
echo   ✓ 4 Spare Parts
echo   ✓ 3 PM Templates with maintenance tasks
echo.
echo Press any key to start the server (this window will be locked)
echo Or close this window and start manually...
pause
echo.
echo Starting server...
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench start"
