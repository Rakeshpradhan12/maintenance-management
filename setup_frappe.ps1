# Frappe Maintenance Management Setup Script for Windows
# Run this script in PowerShell

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Frappe Maintenance Management Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Navigate to script directory
Set-Location $PSScriptRoot

try {
    Write-Host "[1/7] Starting Docker services..." -ForegroundColor Yellow
    docker-compose up -d
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to start Docker services"
    }
    Write-Host "✓ Docker services started" -ForegroundColor Green
    Write-Host ""

    Write-Host "[2/7] Waiting for services to initialize (30 seconds)..." -ForegroundColor Yellow
    Start-Sleep -Seconds 30
    Write-Host "✓ Services initialized" -ForegroundColor Green
    Write-Host ""

    Write-Host "[3/7] Initializing Frappe bench (this takes 5-10 minutes)..." -ForegroundColor Yellow
    Write-Host "    - Installing Python packages" -ForegroundColor Gray
    Write-Host "    - Cloning Frappe framework" -ForegroundColor Gray
    Write-Host "    - Installing Node dependencies" -ForegroundColor Gray
    Write-Host "    Please be patient..." -ForegroundColor Gray
    docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe && bench init frappe-bench --skip-redis-config-generation --frappe-branch version-14"
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to initialize bench"
    }
    Write-Host "✓ Bench initialized" -ForegroundColor Green
    Write-Host ""

    Write-Host "[4/7] Copying maintenance_management app to bench..." -ForegroundColor Yellow
    docker exec -u root maintenance_management-frappe-1 bash -c "cp -r /home/frappe/maintenance_management /home/frappe/frappe-bench/apps/ && chown -R frappe:frappe /home/frappe/frappe-bench/apps/maintenance_management"
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to copy app"
    }
    Write-Host "✓ App copied" -ForegroundColor Green
    Write-Host ""

    Write-Host "[5/7] Creating new Frappe site..." -ForegroundColor Yellow
    docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench new-site maintenance.local --mariadb-root-password admin --admin-password admin --db-host mariadb"
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to create site"
    }
    Write-Host "✓ Site created" -ForegroundColor Green
    Write-Host ""

    Write-Host "[6/7] Installing maintenance_management app..." -ForegroundColor Yellow
    Write-Host "    - Getting app" -ForegroundColor Gray
    docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench get-app maintenance_management file:///home/frappe/frappe-bench/apps/maintenance_management"
    Write-Host "    - Installing on site" -ForegroundColor Gray
    docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench --site maintenance.local install-app maintenance_management"
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to install app"
    }
    Write-Host "✓ App installed" -ForegroundColor Green
    Write-Host ""

    Write-Host "[7/7] Loading sample data..." -ForegroundColor Yellow
    docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench --site maintenance.local console <<< 'from maintenance_management.fixtures.sample_data import create_sample_data; create_sample_data(); exit()'"
    Write-Host "✓ Sample data loaded" -ForegroundColor Green
    Write-Host ""

    Write-Host "========================================" -ForegroundColor Green
    Write-Host "Setup Complete!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next Steps:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Start the Frappe server:" -ForegroundColor White
    Write-Host "   docker exec maintenance_management-frappe-1 bash -c `"cd /home/frappe/frappe-bench && bench start`"" -ForegroundColor Gray
    Write-Host ""
    Write-Host "2. Access the application:" -ForegroundColor White
    Write-Host "   URL:      http://localhost:8000" -ForegroundColor Gray
    Write-Host "   Username: Administrator" -ForegroundColor Gray
    Write-Host "   Password: admin" -ForegroundColor Gray
    Write-Host ""
    Write-Host "3. Explore the features:" -ForegroundColor White
    Write-Host "   - Outlets, Asset Types, Assets" -ForegroundColor Gray
    Write-Host "   - PM Templates and Schedules" -ForegroundColor Gray
    Write-Host "   - Maintenance Tickets" -ForegroundColor Gray
    Write-Host "   - Reports and Dashboard" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Sample data includes:" -ForegroundColor White
    Write-Host "   ✓ 8 Asset Types (AC, Freezer, etc.)" -ForegroundColor Gray
    Write-Host "   ✓ 5 Sample Outlets" -ForegroundColor Gray
    Write-Host "   ✓ 4 Technicians" -ForegroundColor Gray
    Write-Host "   ✓ 4 Spare Parts" -ForegroundColor Gray
    Write-Host "   ✓ 3 PM Templates with tasks" -ForegroundColor Gray
    Write-Host ""

} catch {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "ERROR: Setup Failed" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting:" -ForegroundColor Yellow
    Write-Host "1. Make sure Docker Desktop is running" -ForegroundColor Gray
    Write-Host "2. Check logs: docker-compose logs" -ForegroundColor Gray
    Write-Host "3. Clean up and retry: docker-compose down -v" -ForegroundColor Gray
    Write-Host ""
    exit 1
}
