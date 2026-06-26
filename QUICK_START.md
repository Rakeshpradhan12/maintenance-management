# Quick Start Guide - Maintenance Management System

## Prerequisites Check

Before running the application, ensure you have:

### 1. Python 3.8+ Installed
```cmd
python --version
```
Should show: Python 3.8.x or higher

### 2. Node.js 14+ Installed
```cmd
node --version
npm --version
```

### 3. MariaDB/MySQL Installed
```cmd
mysql --version
```

### 4. Git Installed
```cmd
git --version
```

## Installation Steps

### Step 1: Install Frappe Bench

If you don't have Frappe Bench installed:

```cmd
:: Install pip if not available
python -m pip install --upgrade pip

:: Install frappe-bench
pip install frappe-bench

:: Verify installation
bench --version
```

### Step 2: Initialize Frappe Bench

```cmd
:: Create a new bench directory
bench init frappe-bench --frappe-branch version-14

:: Navigate to bench directory
cd frappe-bench
```

**Note:** If `bench init` fails on Windows, you may need to use WSL (Windows Subsystem for Linux) or use the Docker approach.

### Alternative: Using Pre-installed Bench

If you already have a Frappe bench:

```cmd
cd path\to\your\frappe-bench
```

### Step 3: Create a New Site

```cmd
:: Create site with administrator password
bench new-site maintenance.local --admin-password admin --db-name maintenance_db

:: Or for existing bench
bench new-site maintenance.local
```

### Step 4: Install the Maintenance Management App

```cmd
:: Get the app (from your local directory)
bench get-app "c:\Users\pradh\Downloads\Software Engineer Case\Software Engineer Case\maintenance_management"

:: Install app on the site
bench --site maintenance.local install-app maintenance_management
```

### Step 5: Start the Application

```cmd
:: Start the bench
bench start
```

This will start multiple processes:
- Web server (default: port 8000)
- SocketIO server
- Redis servers
- Background workers
- Scheduler

### Step 6: Access the Application

Open your browser and navigate to:
```
http://localhost:8000
```

**Login Credentials:**
- Username: `Administrator`
- Password: `admin` (or what you set during site creation)

## Post-Installation Setup

### 1. Enable Scheduler

```cmd
:: Open a new terminal/command prompt
cd frappe-bench
bench --site maintenance.local enable-scheduler
```

### 2. Load Sample Data (Optional)

```cmd
:: Open Frappe console
bench --site maintenance.local console
```

Then in the Python console:
```python
from maintenance_management.fixtures.sample_data import create_sample_data
create_sample_data()
exit()
```

### 3. Create User Roles

1. Go to **User** module
2. Create users for:
   - Maintenance Manager
   - Store Manager
   - Technician

3. Assign appropriate roles to each user

### 4. Configure Email (Optional)

For email notifications:
1. Go to **Email Account**
2. Set up SMTP settings
3. Enable "Send Notifications From This Account"

## Quick Test

### Test 1: Create an Outlet

1. Go to **Maintenance Management** module
2. Click **Outlet** → **New**
3. Fill:
   - Outlet Code: OUT-MUM-001
   - Outlet Name: Mumbai Central
   - City: Mumbai
   - Zone: West
4. Save

### Test 2: Create an Asset Type

1. Go to **Asset Type** → **New**
2. Fill:
   - Asset Type Name: Air Conditioner
   - Department: Kitchen
3. Save

### Test 3: Create PM Template

1. Go to **PM Template** → **New**
2. Select Asset Type: Air Conditioner
3. In PM Tasks table, add:
   - Task Name: Clean AC Filter
   - Frequency: Monthly
   - Estimated Duration: 1.5
4. Save

### Test 4: Create an Asset

1. Go to **Asset** → **New**
2. Fill:
   - Asset Name: AC Unit 1
   - Asset Type: Air Conditioner
   - Outlet: OUT-MUM-001
   - Installation Date: Today's date
   - Status: Active
3. Save

**Expected Result:** PM Schedules should be automatically created!

### Test 5: Verify PM Schedules

1. Go to **PM Schedule** list
2. You should see auto-created schedules for the asset

### Test 6: View Dashboard

1. Go to **Maintenance Management** module home
2. You should see dashboard cards:
   - Total Assets
   - Today's PM
   - Overdue PM
   - Open Tickets

## Troubleshooting

### Issue: "bench: command not found"

**Solution:**
```cmd
:: Add bench to PATH or use full path
pip install frappe-bench
```

### Issue: Port 8000 already in use

**Solution:**
```cmd
:: Use a different port
bench serve --port 8080
```

### Issue: Database connection error

**Solution:**
1. Ensure MariaDB/MySQL is running
2. Check credentials in `sites/maintenance.local/site_config.json`

### Issue: Module not visible

**Solution:**
```cmd
bench --site maintenance.local clear-cache
bench restart
```
Then refresh browser (Ctrl+Shift+R)

### Issue: Scheduler not running

**Solution:**
```cmd
bench --site maintenance.local enable-scheduler
bench restart
```

### Issue: Permission errors

**Solution:**
1. Ensure you're logged in as Administrator initially
2. Check Role Permissions for each DocType
3. Clear cache and restart

## Using the System

### Create Maintenance Tickets

1. Go to **Maintenance Ticket** → **New**
2. Fill required fields:
   - Outlet
   - Asset
   - Category
   - Priority
   - Description
3. Save
4. System will auto-suggest spare parts based on asset type

### Complete PM Schedule

1. Go to **PM Schedule** list
2. Open a pending schedule
3. Change status to "Completed"
4. Fill completion date and actual duration
5. Add remarks
6. Save

**Expected Result:** Next PM Schedule is automatically created!

### Create Reactive Ticket from Failed PM

1. Complete a PM Schedule
2. Check "Inspection Failed" checkbox
3. Fill "Failure Description"
4. Save
5. Click **Actions** → **Create Reactive Ticket**

**Expected Result:** New Maintenance Ticket created with pre-filled information!

### View Reports

1. Go to **Maintenance Management** module
2. Click **Reports** section
3. Available reports:
   - Overdue PM Report
   - Open Tickets by City
   - Technician Workload
   - PM Compliance Report
   - Asset Maintenance History

## Development Mode

To run in development mode with auto-reload:

```cmd
bench --site maintenance.local set-config developer_mode 1
bench start
```

## Production Deployment

For production deployment:

```cmd
:: Set production mode
bench --site maintenance.local set-config developer_mode 0

:: Build assets
bench build --app maintenance_management

:: Setup production with nginx and supervisor
sudo bench setup production your_user

:: Restart services
sudo supervisorctl restart all
```

## Backup

### Manual Backup

```cmd
:: Full backup (database + files)
bench --site maintenance.local backup

:: Database only
bench --site maintenance.local backup --only-database
```

Backups are stored in: `sites/maintenance.local/private/backups/`

### Automated Backups

Set up automatic daily backups:

```cmd
:: Add to crontab (Linux/Mac) or Task Scheduler (Windows)
0 2 * * * cd /path/to/frappe-bench && bench --site maintenance.local backup
```

## Stopping the Application

To stop the bench:

1. Press `Ctrl+C` in the terminal where `bench start` is running
2. Or run: `bench stop` (if supported)

## Next Steps

1. ✅ Import all 130+ outlets (use Data Import Tool)
2. ✅ Create all asset types
3. ✅ Create PM templates for each asset type
4. ✅ Create technicians with correct city/zone mapping
5. ✅ Import all assets (PM schedules will auto-generate)
6. ✅ Configure email notifications
7. ✅ Train users
8. ✅ Monitor operations

## Support

- **Documentation:** See `README.md` and `INSTALLATION.md`
- **API Documentation:** See `API.md`
- **Deployment Checklist:** See `DEPLOYMENT_CHECKLIST.md`

## Useful Commands

```cmd
:: Clear cache
bench --site maintenance.local clear-cache

:: Rebuild
bench build --app maintenance_management

:: Migrate
bench --site maintenance.local migrate

:: Console
bench --site maintenance.local console

:: Restart
bench restart

:: Check status
bench doctor

:: View logs
bench --site maintenance.local logs

:: Backup
bench --site maintenance.local backup

:: Restore
bench --site maintenance.local restore backup_file.sql.gz
```

## Default URL Structure

- **Login:** http://localhost:8000/login
- **Desk:** http://localhost:8000/app
- **Module:** http://localhost:8000/app/maintenance-management
- **API:** http://localhost:8000/api/resource/{doctype}

## API Access

To use the API, generate API keys:

1. Go to **User** → Your User
2. Scroll to **API Access**
3. Click **Generate Keys**
4. Copy API Key and API Secret

Use in API calls:
```bash
curl -X GET http://localhost:8000/api/resource/Asset \
  -H "Authorization: token {api_key}:{api_secret}"
```

---

**Status:** ✅ Ready to Run  
**Version:** 1.0.0  
**Framework:** Frappe v14+  
**Database:** MariaDB 10.3+  
**Python:** 3.8+  
**Node:** 14+

---

## Quick Reference Card

| Action | Command |
|--------|---------|
| Start bench | `bench start` |
| Stop bench | `Ctrl+C` |
| Clear cache | `bench --site maintenance.local clear-cache` |
| Enable scheduler | `bench --site maintenance.local enable-scheduler` |
| Load sample data | `bench --site maintenance.local console` |
| View logs | `bench --site maintenance.local logs` |
| Backup | `bench --site maintenance.local backup` |
| Access app | http://localhost:8000 |
| Login | Administrator / admin |

**Happy Maintaining! 🔧🏭**
