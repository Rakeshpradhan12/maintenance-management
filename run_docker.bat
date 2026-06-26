@echo off
:: Maintenance Management System - Docker Quick Start
:: This script helps you run the application using Docker Desktop

echo ========================================
echo Maintenance Management - Docker Setup
echo ========================================
echo.

:: Check if Docker is running
docker ps >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not running!
    echo.
    echo Please start Docker Desktop first:
    echo 1. Open Docker Desktop from Start Menu
    echo 2. Wait for it to start (whale icon in system tray)
    echo 3. Then run this script again
    echo.
    pause
    exit /b 1
)

echo ✅ Docker is running!
echo.

echo ========================================
echo Choose Installation Method:
echo ========================================
echo.
echo 1. Quick Start (Pull official Frappe image)
echo 2. Use docker-compose (Complete setup with database)
echo 3. Exit
echo.

set /p CHOICE="Enter your choice (1, 2, or 3): "

if "%CHOICE%"=="1" goto quick_start
if "%CHOICE%"=="2" goto docker_compose
if "%CHOICE%"=="3" exit /b 0

echo Invalid choice!
pause
exit /b 1

:quick_start
echo.
echo ========================================
echo Quick Start Method
echo ========================================
echo.
echo This will:
echo 1. Pull Frappe Docker image (2-3 min)
echo 2. Run container with ports exposed
echo 3. You'll need to setup inside container
echo.

set /p CONFIRM="Continue? (Y/N): "
if /i not "%CONFIRM%"=="Y" exit /b 0

echo.
echo Pulling Frappe image...
docker pull frappe/bench:latest

if errorlevel 1 (
    echo ❌ Failed to pull image
    pause
    exit /b 1
)

echo.
echo ========================================
echo Starting Frappe Container
echo ========================================
echo.
echo Container name: frappe-maintenance
echo Ports: 8000-8005, 9000-9005
echo.
echo After container starts, you'll be inside it.
echo.
echo Next steps (run these inside the container):
echo.
echo   cd /home/frappe/frappe-bench
echo   bench new-site maintenance.local --admin-password admin
echo.
echo Then in ANOTHER PowerShell window, copy the app:
echo.
echo   docker cp "%~dp0." frappe-maintenance:/home/frappe/frappe-bench/apps/maintenance_management
echo.
echo Then back in container:
echo.
echo   bench get-app maintenance_management
echo   bench --site maintenance.local install-app maintenance_management
echo   bench start
echo.
echo Then open browser: http://localhost:8000
echo.

pause

docker run -it -p 8000-8005:8000-8005 -p 9000-9005:9000-9005 --name frappe-maintenance frappe/bench:latest bash

goto end

:docker_compose
echo.
echo ========================================
echo Docker Compose Method
echo ========================================
echo.
echo This will start all services:
echo - MariaDB database
echo - Redis cache, queue, socketio
echo - Frappe application
echo.

set /p CONFIRM="Continue? (Y/N): "
if /i not "%CONFIRM%"=="Y" exit /b 0

echo.
echo Starting services with docker-compose...
docker-compose up -d

if errorlevel 1 (
    echo ❌ Failed to start services
    echo.
    echo Make sure you have docker-compose.yml in this directory
    pause
    exit /b 1
)

echo.
echo ✅ Services started!
echo.
echo Next, access the Frappe container:
echo   docker-compose exec frappe bash
echo.
echo Then inside container:
echo   cd /home/frappe/frappe-bench
echo   bench new-site maintenance.local --admin-password admin
echo   bench --site maintenance.local install-app maintenance_management
echo   bench start
echo.
echo Then open browser: http://localhost:8000
echo.

pause
goto end

:end
echo.
echo ========================================
echo For detailed instructions, see:
echo RUN_WITH_DOCKER.md
echo ========================================
echo.
