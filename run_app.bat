@echo off
:: Maintenance Management System - Quick Run Script
:: This script starts the application if already installed

echo ========================================
echo Maintenance Management System
echo Quick Run Script
echo ========================================
echo.

:: Check if we're in a bench directory
if not exist "sites" (
    echo ERROR: This script must be run from a frappe-bench directory
    echo.
    echo Please navigate to your frappe-bench directory and run:
    echo   bench start
    echo.
    echo Or run the install_windows.bat script first
    pause
    exit /b 1
)

:: Check if maintenance_management app exists
if not exist "apps\maintenance_management" (
    echo ERROR: maintenance_management app not found
    echo.
    echo Please install the app first using install_windows.bat
    pause
    exit /b 1
)

:: List available sites
echo Available sites:
dir /b sites | findstr /v "apps assets common_site_config.json"
echo.

:: Ask for site name
set /p SITE_NAME="Enter site name to start (default: maintenance.local): "
if "%SITE_NAME%"=="" set SITE_NAME=maintenance.local

:: Check if site exists
if not exist "sites\%SITE_NAME%" (
    echo ERROR: Site %SITE_NAME% not found
    echo.
    echo Please create the site first or check the site name
    pause
    exit /b 1
)

echo.
echo Starting Maintenance Management System...
echo Site: %SITE_NAME%
echo.
echo The application will be available at:
echo   http://localhost:8000
echo.
echo Login credentials:
echo   Username: Administrator
echo   Password: (the password you set during installation)
echo.
echo Press Ctrl+C to stop the application
echo.
echo ========================================
echo.

:: Start the bench
bench --site %SITE_NAME% serve
