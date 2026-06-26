@echo off
:: Maintenance Management System - Windows Installation Script
:: This script helps install the Maintenance Management app on Windows

echo ========================================
echo Maintenance Management System Installer
echo ========================================
echo.

:: Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8 or higher from https://python.org
    pause
    exit /b 1
)

:: Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js 14+ from https://nodejs.org
    pause
    exit /b 1
)

:: Check if MySQL/MariaDB is installed
mysql --version >nul 2>&1
if errorlevel 1 (
    echo WARNING: MySQL/MariaDB not found in PATH
    echo Make sure MySQL or MariaDB is installed and running
    echo.
)

echo All prerequisites found!
echo.

:: Ask user for installation directory
set /p INSTALL_DIR="Enter installation directory (default: C:\frappe-bench): "
if "%INSTALL_DIR%"=="" set INSTALL_DIR=C:\frappe-bench

:: Ask for site name
set /p SITE_NAME="Enter site name (default: maintenance.local): "
if "%SITE_NAME%"=="" set SITE_NAME=maintenance.local

:: Ask for admin password
set /p ADMIN_PASS="Enter administrator password (default: admin): "
if "%ADMIN_PASS%"=="" set ADMIN_PASS=admin

echo.
echo ========================================
echo Installation Configuration:
echo ========================================
echo Installation Directory: %INSTALL_DIR%
echo Site Name: %SITE_NAME%
echo Admin Password: %ADMIN_PASS%
echo App Location: %~dp0
echo ========================================
echo.

set /p CONFIRM="Continue with installation? (Y/N): "
if /i not "%CONFIRM%"=="Y" (
    echo Installation cancelled.
    pause
    exit /b 0
)

echo.
echo Starting installation...
echo.

:: Step 1: Check if frappe-bench is installed
echo [Step 1] Checking frappe-bench installation...
bench --version >nul 2>&1
if errorlevel 1 (
    echo Installing frappe-bench...
    pip install frappe-bench
    if errorlevel 1 (
        echo ERROR: Failed to install frappe-bench
        echo Please install manually: pip install frappe-bench
        pause
        exit /b 1
    )
)
echo frappe-bench is installed
echo.

:: Step 2: Initialize bench if it doesn't exist
if not exist "%INSTALL_DIR%" (
    echo [Step 2] Initializing frappe-bench...
    echo This may take several minutes...
    bench init "%INSTALL_DIR%" --frappe-branch version-14 --python python
    if errorlevel 1 (
        echo ERROR: Failed to initialize bench
        echo.
        echo NOTE: Frappe bench initialization on Windows can be complex.
        echo Consider using WSL (Windows Subsystem for Linux) or Docker.
        echo.
        echo Alternative: If you already have a bench, run this script from that directory.
        pause
        exit /b 1
    )
) else (
    echo [Step 2] Bench directory already exists: %INSTALL_DIR%
)
echo.

:: Step 3: Navigate to bench directory
echo [Step 3] Navigating to bench directory...
cd /d "%INSTALL_DIR%"
if errorlevel 1 (
    echo ERROR: Failed to navigate to %INSTALL_DIR%
    pause
    exit /b 1
)
echo.

:: Step 4: Create site if it doesn't exist
if not exist "sites\%SITE_NAME%" (
    echo [Step 4] Creating new site: %SITE_NAME%...
    bench new-site %SITE_NAME% --admin-password %ADMIN_PASS% --db-name maintenance_db --no-mariadb-socket
    if errorlevel 1 (
        echo ERROR: Failed to create site
        echo Make sure MariaDB/MySQL is running and accessible
        pause
        exit /b 1
    )
) else (
    echo [Step 4] Site already exists: %SITE_NAME%
)
echo.

:: Step 5: Get the app
echo [Step 5] Installing maintenance_management app...
if not exist "apps\maintenance_management" (
    bench get-app "%~dp0"
    if errorlevel 1 (
        echo ERROR: Failed to get app
        pause
        exit /b 1
    )
) else (
    echo App already exists in apps directory
)
echo.

:: Step 6: Install app on site
echo [Step 6] Installing app on site %SITE_NAME%...
bench --site %SITE_NAME% install-app maintenance_management
if errorlevel 1 (
    echo ERROR: Failed to install app on site
    pause
    exit /b 1
)
echo.

:: Step 7: Enable scheduler
echo [Step 7] Enabling scheduler...
bench --site %SITE_NAME% enable-scheduler
echo.

:: Step 8: Clear cache
echo [Step 8] Clearing cache...
bench --site %SITE_NAME% clear-cache
echo.

:: Step 9: Build assets
echo [Step 9] Building assets...
bench build --app maintenance_management
echo.

echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Start the bench: bench start
echo 2. Open browser: http://localhost:8000
echo 3. Login with:
echo    - Username: Administrator
echo    - Password: %ADMIN_PASS%
echo.
echo Optional - Load sample data:
echo   bench --site %SITE_NAME% console
echo   from maintenance_management.fixtures.sample_data import create_sample_data
echo   create_sample_data()
echo   exit()
echo.
echo For more information, see QUICK_START.md
echo ========================================
echo.

set /p START_NOW="Start the bench now? (Y/N): "
if /i "%START_NOW%"=="Y" (
    echo Starting bench...
    bench start
) else (
    echo To start later, run: bench start
    pause
)
