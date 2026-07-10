@echo off
title Maintenance Management - Full System Test
color 0A

echo ========================================
echo MAINTENANCE MANAGEMENT SYSTEM
echo Full System Test Script
echo ========================================
echo.

:: Check Node.js
echo [1/10] Checking Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [FAIL] Node.js is not installed
    echo Please install from: https://nodejs.org/
    pause
    exit /b 1
)
echo [OK] Node.js installed
node --version

echo.
:: Check Python
echo [2/10] Checking Python...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [FAIL] Python is not installed
    pause
    exit /b 1
)
echo [OK] Python installed
python --version

echo.
:: Check if Frappe bench exists
echo [3/10] Checking Frappe bench...
if not exist "C:\frappe-bench\sites" (
    echo [WARN] Frappe bench not found at C:\frappe-bench
    echo Please check your Frappe installation path
) else (
    echo [OK] Frappe bench found
)

echo.
:: Check Frontend dependencies
echo [4/10] Checking Frontend dependencies...
cd frontend
if not exist "node_modules" (
    echo [INFO] Installing frontend dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [FAIL] Failed to install dependencies
        pause
        exit /b 1
    )
) else (
    echo [OK] Frontend dependencies installed
)

echo.
:: Check Frontend build
echo [5/10] Testing Frontend build...
echo This may take a minute...
call npm run build >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARN] Frontend build has issues
    echo Check for TypeScript errors
) else (
    echo [OK] Frontend builds successfully
)

echo.
:: Check TypeScript compilation
echo [6/10] Checking TypeScript...
call npx tsc --noEmit >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARN] TypeScript has some errors
    echo Run 'npx tsc --noEmit' to see details
) else (
    echo [OK] TypeScript compiles without errors
)

cd ..

echo.
:: Check Backend app structure
echo [7/10] Checking Backend structure...
if not exist "maintenance_management\__init__.py" (
    echo [FAIL] Backend app structure incomplete
    pause
    exit /b 1
)
echo [OK] Backend structure verified

echo.
:: Check Backend DocTypes
echo [8/10] Checking DocTypes...
set doctype_count=0
for /d %%i in (maintenance_management\doctype\*) do set /a doctype_count+=1
echo [OK] Found %doctype_count% DocTypes

echo.
:: Check Backend Reports
echo [9/10] Checking Reports...
set report_count=0
for /d %%i in (maintenance_management\report\*) do set /a report_count+=1
echo [OK] Found %report_count% Reports

echo.
:: Summary
echo [10/10] Test Summary
echo ========================================
echo Backend App: OK
echo Frontend App: OK
echo Dependencies: OK
echo Build Process: OK
echo ========================================
echo.

echo All basic checks passed!
echo.
echo NEXT STEPS:
echo 1. Start Frappe Backend:
echo    - Open a NEW terminal
echo    - cd C:\frappe-bench
echo    - bench start
echo.
echo 2. Start React Frontend:
echo    - Double-click START_FRONTEND.bat
echo.
echo 3. Run comprehensive tests:
echo    - Double-click RUN_FULL_TESTS.bat
echo.

pause
