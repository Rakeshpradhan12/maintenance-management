@echo off
echo ========================================
echo Maintenance Management - Simple Setup
echo ========================================
echo.

cd /d "%~dp0"

echo Step 1: Clean and restart Docker services...
docker-compose down -v
docker-compose up -d
echo Waiting 30 seconds for services...
timeout /t 30 /nobreak >nul
echo.

echo Step 2: Initialize Frappe bench (takes 5-10 minutes)...
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe && bench init frappe-bench --skip-redis-config-generation --frappe-branch version-14"
echo.

echo Step 3: Copy app files...
docker exec -u root maintenance_management-frappe-1 bash -c "mkdir -p /home/frappe/frappe-bench/apps/maintenance_management && cp -r /home/frappe/maintenance_management/* /home/frappe/frappe-bench/apps/maintenance_management/ && chown -R frappe:frappe /home/frappe/frappe-bench/apps/maintenance_management"
echo.

echo Step 4: Create site...
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench new-site maintenance.local --mariadb-root-password admin --admin-password admin --db-host mariadb"
echo.

echo Step 5: Install app...
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench get-app maintenance_management file:///home/frappe/frappe-bench/apps/maintenance_management"
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench --site maintenance.local install-app maintenance_management"
echo.

echo Step 6: Load sample data...
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench --site maintenance.local execute maintenance_management.fixtures.sample_data.create_sample_data"
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo To start the server, run:
echo   docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench start"
echo.
echo Then access: http://localhost:8000
echo Username: Administrator
echo Password: admin
echo.
pause
