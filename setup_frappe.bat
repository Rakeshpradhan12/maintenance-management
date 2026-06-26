@echo off
echo ========================================
echo Frappe Maintenance Management Setup
echo ========================================
echo.

REM Navigate to the directory
cd /d "%~dp0"

echo [1/7] Starting Docker services...
docker-compose up -d
if errorlevel 1 (
    echo ERROR: Failed to start Docker services
    exit /b 1
)

echo.
echo [2/7] Waiting for services to initialize (30 seconds)...
timeout /t 30 /nobreak >nul

echo.
echo [3/7] Initializing Frappe bench (this takes 5-10 minutes)...
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe && bench init frappe-bench --skip-redis-config-generation --frappe-branch version-14"
if errorlevel 1 (
    echo ERROR: Failed to initialize bench
    exit /b 1
)

echo.
echo [4/7] Copying maintenance_management app to bench...
docker exec maintenance_management-frappe-1 bash -c "cp -r /home/frappe/maintenance_management /home/frappe/frappe-bench/apps/"
if errorlevel 1 (
    echo ERROR: Failed to copy app
    exit /b 1
)

echo.
echo [5/7] Creating new Frappe site...
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench new-site maintenance.local --mariadb-root-password admin --admin-password admin --db-host mariadb"
if errorlevel 1 (
    echo ERROR: Failed to create site
    exit /b 1
)

echo.
echo [6/7] Installing maintenance_management app...
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench get-app maintenance_management file:///home/frappe/frappe-bench/apps/maintenance_management"
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench --site maintenance.local install-app maintenance_management"
if errorlevel 1 (
    echo ERROR: Failed to install app
    exit /b 1
)

echo.
echo [7/7] Starting Frappe...
echo NOTE: You need to manually start the server by running:
echo   docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench start"
echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Access the application at: http://localhost:8000
echo Username: Administrator
echo Password: admin
echo.
echo To start the server, open a new PowerShell window and run:
echo   docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench start"
echo.
pause
