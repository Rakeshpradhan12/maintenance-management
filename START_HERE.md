# 🚀 START HERE - Maintenance Management System

## Quick Start (2 Steps!)

### Step 1: Run the Setup Script

Open PowerShell in this directory and run:

```powershell
.\setup_frappe.ps1
```

This will automatically:
- Start all Docker services (MariaDB, Redis, Frappe)
- Initialize Frappe framework
- Create a new site
- Install the maintenance_management app
- Load sample data

**Time:** ~10-15 minutes

### Step 2: Start the Server

After setup completes, run:

```powershell
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench start"
```

**Open your browser:** http://localhost:8000
**Login:** Administrator / admin

---

## Manual Step-by-Step (If You Prefer)

### 1. Start Docker Services
```powershell
docker-compose up -d
```

### 2. Wait for Services (30 seconds)
```powershell
Start-Sleep -Seconds 30
```

### 3. Initialize Bench (~5-10 minutes)
```powershell
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe && bench init frappe-bench --skip-redis-config-generation --frappe-branch version-14"
```

### 4. Copy App
```powershell
docker exec maintenance_management-frappe-1 bash -c "cp -r /home/frappe/maintenance_management /home/frappe/frappe-bench/apps/"
```

### 5. Create Site
```powershell
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench new-site maintenance.local --mariadb-root-password admin --admin-password admin --db-host mariadb"
```

### 6. Install App
```powershell
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench get-app maintenance_management file:///home/frappe/frappe-bench/apps/maintenance_management"

docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench --site maintenance.local install-app maintenance_management"
```

### 7. Load Sample Data
```powershell
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench --site maintenance.local console" 
```

Then in the console:
```python
from maintenance_management.fixtures.sample_data import create_sample_data
create_sample_data()
exit()
```

### 8. Start Server
```powershell
docker exec maintenance_management-frappe-1 bash -c "cd /home/frappe/frappe-bench && bench start"
```

---

## After Login

### Explore These Modules:

**Maintenance Management Module:**
- **Outlet**: Restaurant locations
- **Asset Type**: Equipment categories (AC, Freezer, etc.)
- **Asset**: Individual equipment items
- **PM Template**: Maintenance task templates
- **PM Schedule**: Auto-generated maintenance schedules
- **Maintenance Ticket**: Equipment failure tickets
- **Technician**: Maintenance staff
- **Spare Part**: Inventory management

### Sample Data Loaded:

✅ **8 Asset Types:**
- Air Conditioner
- Walk-in Chiller  
- Chest Freezer
- Fryer
- DG Set
- Fire Extinguisher
- RO Plant
- Grease Trap

✅ **5 Sample Outlets:**
- Delhi North Branch
- Mumbai Central Branch
- Bangalore MG Road Branch
- Chennai Anna Nagar Branch
- Pune Koregaon Park Branch

✅ **4 Technicians:**
- Rajesh Kumar (Delhi/North Zone)
- Amit Sharma (Mumbai/West Zone)
- Suresh Patel (Bangalore/South Zone)
- Vijay Singh (Chennai/South Zone)

✅ **4 Spare Parts:**
- AC Compressor, AC Filter, Freezer Gasket, RO Membrane

✅ **3 PM Templates:**
- Air Conditioner Maintenance
- Chest Freezer Maintenance
- RO Plant Maintenance

---

## Key Features to Test

### 1. Asset Management
1. Go to **Asset** → New
2. Select Asset Type and Outlet
3. Save
4. **Check:** PM Schedules auto-created!

### 2. PM Workflow
1. Go to **PM Schedule**
2. Open a pending schedule
3. Click "Complete" button
4. **Check:** Next schedule auto-created!

### 3. Maintenance Tickets
1. Go to **Maintenance Ticket** → New
2. Fill details (Outlet, Asset, Issue)
3. Save
4. **Check:** Workflow (Open → Assigned → In Progress → Resolved → Closed)

### 4. Reports
- **Overdue PM**: See overdue maintenance
- **Open Tickets by City**: Group tickets by location
- **Technician Workload**: Assigned tasks per technician
- **PM Compliance %**: Completion rate

### 5. Dashboard
- Total Assets count
- Today's PM tasks
- Overdue PM count
- Open Tickets count

---

## Troubleshooting

### Port 8000 Already in Use
```powershell
# Find process
netstat -ano | findstr :8000

# Kill process (replace <PID>)
taskkill /PID <PID> /F
```

### Docker Not Running
1. Open Docker Desktop
2. Wait for whale icon in system tray
3. Retry setup

### Reset Everything
```powershell
docker-compose down -v
```
Then run setup again.

### View Logs
```powershell
docker-compose logs -f frappe
```

---

## Production Deployment Checklist

See **DEPLOYMENT_CHECKLIST.md** for:
- ✅ Security hardening
- ✅ SSL/TLS configuration
- ✅ Backup strategy
- ✅ Performance tuning
- ✅ Monitoring setup
- ✅ User training

---

## Architecture

```
┌─────────────────────┐
│   Browser (8000)    │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│  Frappe Web Server  │
│  (Python + Node.js) │
└──────────┬──────────┘
           │
     ┌─────┴─────┬─────────┬──────────┐
     │           │         │          │
┌────▼───┐  ┌───▼───┐ ┌──▼────┐ ┌───▼───────┐
│ MariaDB│  │ Redis │ │ Redis │ │   Redis   │
│   DB   │  │ Cache │ │ Queue │ │ SocketIO  │
└────────┘  └───────┘ └───────┘ └───────────┘
```

---

## Next Steps

1. ✅ Complete setup
2. ⏭️ Login and explore UI
3. ⏭️ Test asset creation → PM auto-generation
4. ⏭️ Test ticket workflow
5. ⏭️ Review reports and dashboard
6. ⏭️ Import your actual 130+ outlets
7. ⏭️ Train your team

**Total Time:** 20-30 minutes to get fully operational

---

## Support

- **Documentation**: See INSTALLATION.md for detailed guide
- **API Reference**: See API.md for REST API docs
- **Deployment**: See DEPLOYMENT_CHECKLIST.md
- **Completion Report**: See COMPLETION_REPORT.md

---

**Status:** ✅ Production Ready!

**Built for:** Restaurant chain with 130+ outlets

**Framework:** Frappe 14 + Python + MariaDB + Redis
