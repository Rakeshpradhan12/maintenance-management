# 🚀 Quick Start - Windows Setup

## Prerequisites
✅ Docker Desktop installed and running
✅ PowerShell or Command Prompt

## Option 1: Simple Docker Setup (Recommended for Quick Demo)

### Step 1: Start Services
Open PowerShell in this directory and run:

```powershell
cd "c:\Users\pradh\Downloads\Software Engineer Case\Software Engineer Case\maintenance_management"
docker-compose up -d
```

This starts:
- MariaDB database
- Redis (cache, queue, socketio)
- Frappe bench

**Wait Time:** ~2-3 minutes for services to start

### Step 2: Check Status
```powershell
docker-compose ps
```

All services should show "Up" status.

### Step 3: Initialize Frappe Bench
```powershell
docker-compose exec frappe bash -c "cd /home/frappe && bench init frappe-bench --skip-redis-config-generation --frappe-branch version-14"
```

**Wait Time:** ~5 minutes (downloading Frappe framework)

### Step 4: Configure Site
```powershell
# Copy the app into bench
docker cp "maintenance_management" "maintenance_management-frappe-1:/home/frappe/frappe-bench/apps/"

# Create a new site
docker-compose exec frappe bash -c "cd /home/frappe/frappe-bench && bench new-site maintenance.local --mariadb-root-password admin --admin-password admin --db-host mariadb"

# Get the app
docker-compose exec frappe bash -c "cd /home/frappe/frappe-bench && bench get-app maintenance_management file:///home/frappe/frappe-bench/apps/maintenance_management"

# Install the app
docker-compose exec frappe bash -c "cd /home/frappe/frappe-bench && bench --site maintenance.local install-app maintenance_management"
```

### Step 5: Start Frappe
```powershell
docker-compose exec frappe bash -c "cd /home/frappe/frappe-bench && bench start"
```

### Step 6: Access Application
Open your browser:
- URL: http://localhost:8000
- Username: Administrator
- Password: admin

---

## Option 2: Manual Container Setup (Alternative)

### Step 1: Start Database
```powershell
docker run -d --name maintenance-mariadb -e MYSQL_ROOT_PASSWORD=admin -p 3306:3306 mariadb:10.6
```

### Step 2: Start Redis
```powershell
docker run -d --name maintenance-redis -p 6379:6379 redis:alpine
```

### Step 3: Wait for Database
```powershell
Start-Sleep -Seconds 20
```

### Step 4: Start Frappe Container
```powershell
docker run -d --name frappe-bench --link maintenance-mariadb:mariadb --link maintenance-redis:redis -p 8000:8000 -p 9000:9000 frappe/bench:latest tail -f /dev/null
```

### Step 5: Initialize Bench
```powershell
docker exec frappe-bench bash -c "cd /home/frappe && bench init frappe-bench --skip-redis-config-generation --frappe-branch version-14"
```

### Step 6: Copy App
```powershell
docker cp "c:\Users\pradh\Downloads\Software Engineer Case\Software Engineer Case\maintenance_management" frappe-bench:/home/frappe/frappe-bench/apps/
```

### Step 7: Create Site
```powershell
docker exec -it frappe-bench bash -c "cd /home/frappe/frappe-bench && bench new-site maintenance.local --mariadb-root-password admin --admin-password admin --db-host mariadb"
```

### Step 8: Install App
```powershell
docker exec frappe-bench bash -c "cd /home/frappe/frappe-bench && bench get-app maintenance_management file:///home/frappe/frappe-bench/apps/maintenance_management && bench --site maintenance.local install-app maintenance_management"
```

### Step 9: Configure Site
```powershell
docker exec frappe-bench bash -c "cd /home/frappe/frappe-bench && bench --site maintenance.local set-config db_host mariadb && bench --site maintenance.local set-config redis_cache redis://redis:6379 && bench --site maintenance.local set-config redis_queue redis://redis:6379"
```

### Step 10: Start Server
```powershell
docker exec -d frappe-bench bash -c "cd /home/frappe/frappe-bench && bench start"
```

---

## Troubleshooting

### Issue: Port 8000 already in use
```powershell
# Find what's using port 8000
netstat -ano | findstr :8000

# Stop the process (replace PID)
taskkill /PID <pid> /F

# Or use different port in docker-compose.yml
```

### Issue: Docker not running
1. Press Windows key
2. Search "Docker Desktop"
3. Click to open
4. Wait for whale icon in system tray

### Issue: Services not starting
```powershell
# View logs
docker-compose logs -f

# Restart services
docker-compose restart
```

### Issue: Can't access localhost:8000
```powershell
# Check if frappe is running
docker-compose exec frappe bash -c "ps aux | grep bench"

# Check bench status
docker-compose exec frappe bash -c "cd /home/frappe/frappe-bench && bench doctor"
```

### Clean Slate (Reset Everything)
```powershell
docker-compose down -v
docker volume prune -f
```

---

## After Setup - Load Sample Data

Once logged in, run this in the Frappe console:

1. Open browser: http://localhost:8000
2. Login: Administrator / admin
3. Open Console: Press `/` and type "console"
4. Run:

```python
from maintenance_management.fixtures.sample_data import create_sample_data
create_sample_data()
```

This creates:
- ✅ 8 Asset Types
- ✅ 5 Sample Outlets
- ✅ 4 Technicians
- ✅ 4 Spare Parts
- ✅ 3 PM Templates with tasks

---

## System Architecture

```
Browser (localhost:8000)
    ↓
Frappe Web Server (Python)
    ↓
┌─────────────┬────────────┬──────────────┐
│   MariaDB   │   Redis    │   Scheduler  │
│  Database   │   Cache    │  Background  │
└─────────────┴────────────┴──────────────┘
```

---

## Key Features Available

### Masters
- **Outlets**: 130+ restaurant locations
- **Asset Types**: Equipment categories
- **Assets**: Individual equipment items
- **Technicians**: Maintenance staff
- **Spare Parts**: Inventory management

### Preventive Maintenance
- **PM Templates**: Reusable maintenance plans
- **PM Schedules**: Auto-generated schedules
- **Automated Notifications**: Overdue alerts

### Reactive Maintenance
- **Maintenance Tickets**: Equipment failures
- **Workflow**: Open → Assigned → In Progress → Resolved → Closed
- **Auto-Assignment**: Based on city/zone

### Reports & Dashboard
- Overdue PM
- Open Tickets by City
- Technician Workload
- PM Compliance %
- Asset Maintenance History

---

## Next Steps

1. ✅ System is running
2. ⏭️ Login and explore UI
3. ⏭️ Create outlets, asset types
4. ⏭️ Add PM templates
5. ⏭️ Create assets (PM auto-generates)
6. ⏭️ Test ticket workflow
7. ⏭️ Review reports

**Estimated Time:** 20-30 minutes total

**Status:** Production ready! 🎉
