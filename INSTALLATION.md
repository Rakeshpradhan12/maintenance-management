# Installation Guide - Maintenance Management System

This guide provides step-by-step instructions to install and configure the Maintenance Management System on your Frappe bench.

## Prerequisites

Before you begin, ensure you have:

1. **Frappe Bench** installed and running
   - Frappe Framework version 13.0 or higher
   - Python 3.6 or higher
   - MariaDB 10.3 or higher
   - Node.js 14 or higher

2. **A Frappe site** created and accessible
   ```bash
   bench new-site your-site-name
   ```

3. **Administrator access** to the site

## Installation Steps

### Step 1: Get the App

#### Option A: From Git Repository (Recommended)
```bash
cd ~/frappe-bench
bench get-app https://github.com/yourusername/maintenance_management.git
```

#### Option B: From Local Directory
```bash
cd ~/frappe-bench/apps
# Copy the maintenance_management folder here
cp -r /path/to/maintenance_management .
```

### Step 2: Install App on Site

```bash
bench --site your-site-name install-app maintenance_management
```

Expected output:
```
Installing maintenance_management...
Updating DocTypes for maintenance_management: [========================================] 100%
Syncing maintenance_management
Migrating maintenance_management
Installation complete!
```

### Step 3: Migrate Database

```bash
bench --site your-site-name migrate
```

### Step 4: Clear Cache and Build Assets

```bash
bench --site your-site-name clear-cache
bench build --app maintenance_management
```

### Step 5: Restart Bench

```bash
bench restart
```

## Post-Installation Configuration

### 1. Create Required Roles

Login to your site as Administrator and create these roles:

**Desk → User → Role → New**

Create the following roles:
- **Maintenance Manager** (Full access to all modules)
- **Store Manager** (Can create tickets, view PM schedules)
- **Technician** (Can complete PM, update tickets)

### 2. Assign Roles to Users

**Desk → User → [Select User] → Roles**

Assign appropriate roles to users:
- Restaurant managers → Store Manager
- Maintenance staff → Technician
- Maintenance supervisors → Maintenance Manager

### 3. Configure Email (Optional but Recommended)

For notifications to work:

1. Go to **Email Account**
2. Create new Email Account or configure default
3. Enable:
   - Send Notifications From This Account
   - Enable Outgoing

Test email: **System Settings → Send Test Email**

### 4. Enable Scheduler

Ensure scheduler is enabled for automated tasks:

```bash
bench --site your-site-name enable-scheduler
```

Verify:
```bash
bench --site your-site-name doctor
```

Look for: `Scheduler: Active ✓`

### 5. Load Sample Data (Optional)

For testing purposes, load sample data:

```bash
bench --site your-site-name console
```

Then run:
```python
from maintenance_management.fixtures.sample_data import create_sample_data
create_sample_data()
exit()
```

This creates:
- 8 Asset Types
- 5 Sample Outlets
- 4 Technicians
- 4 Spare Parts
- 3 PM Templates with tasks

## Verify Installation

### 1. Check Module Access

1. Login to your site
2. Look for **Maintenance Management** module on desk
3. You should see:
   - Masters (Outlet, Asset Type, Asset, etc.)
   - Preventive Maintenance (PM Template, PM Schedule)
   - Reactive Maintenance (Maintenance Ticket)
   - Reports section

### 2. Test Asset Creation

1. Go to **Asset Type** → New
   - Name: "Test Asset Type"
   - Department: Kitchen
   - Save

2. Go to **PM Template** → New
   - Asset Type: Test Asset Type
   - Add a task in child table
   - Save

3. Go to **Outlet** → New
   - Fill required fields
   - Save

4. Go to **Asset** → New
   - Select the Test Asset Type
   - Select the Outlet
   - Save

5. **Verify**: Check **PM Schedule** list
   - PM Schedules should be auto-created!

### 3. Test Scheduler

Manually trigger the scheduler:

```bash
bench --site your-site-name trigger-scheduler-event daily
```

Check logs:
```bash
bench --site your-site-name console
```
```python
frappe.get_all("Error Log", limit=5)
```

## Configuration

### Initial Data Setup

#### 1. Create Outlets (130+ outlets)

**Method A: Manual Entry**
- Maintenance Management → Outlet → New
- Fill: Code, Name, City, Zone, Address

**Method B: Import from Excel/CSV**
- Download template: Outlet → Menu → Download Template
- Fill data in Excel
- Upload: Outlet → Menu → Upload

#### 2. Create Asset Types

Create all equipment types:
- Air Conditioner
- Walk-in Chiller
- Chest Freezer
- Fryer
- DG Set
- Fire Extinguisher
- RO Plant
- Grease Trap

#### 3. Create PM Templates

For each Asset Type, define maintenance tasks:
- PM Template → New
- Select Asset Type
- Add tasks with:
  - Task Name (e.g., "Clean AC Filter")
  - Frequency (Weekly/Monthly/Quarterly/etc.)
  - Estimated Duration (hours)

#### 4. Create Technicians

Add all maintenance staff:
- Technician → New
- Fill: Employee ID, Name, City, Zone, Phone
- Assign to correct city/zone for auto-assignment

#### 5. Create Spare Parts

Add inventory items:
- Spare Part → New
- Fill: Part Code, Name, Compatible Asset Type, Quantity

#### 6. Import Assets

**Bulk Import** (Recommended for large dataset):
- Asset → Menu → Download Template
- Fill Excel with all assets across outlets
- Upload → System creates PM Schedules automatically

## Customization

### Modify Frequencies

Edit frequency options:
```bash
bench --site your-site-name console
```
```python
doc = frappe.get_doc("DocType", "PM Task")
# Modify field options
doc.save()
```

### Custom Notifications

1. Go to **Notification**
2. Create new notification
3. Set:
   - Document Type
   - Event (e.g., Value Change, Days After)
   - Recipients
   - Message template

### Custom Reports

Create custom reports:
1. Report → New Report
2. Select Report Type (Query Report / Script Report)
3. Write SQL or Python
4. Save and test

## Troubleshooting

### Issue: Module not visible

**Solution:**
```bash
bench --site your-site-name clear-cache
bench restart
```
Refresh browser (Ctrl+Shift+R)

### Issue: PM Schedules not auto-creating

**Solution:**
1. Check if PM Template exists for Asset Type
2. Verify hooks.py:
   ```bash
   cat ~/frappe-bench/apps/maintenance_management/maintenance_management/hooks.py
   ```
3. Check error logs:
   ```bash
   bench --site your-site-name console
   ```
   ```python
   frappe.get_all("Error Log", fields=["error"], limit=5)
   ```

### Issue: Scheduler not running

**Solution:**
```bash
# Check status
bench --site your-site-name doctor

# Enable
bench --site your-site-name enable-scheduler

# Check process
ps aux | grep schedule

# Restart bench
bench restart
```

### Issue: Notifications not sending

**Solution:**
1. Verify Email Account configured
2. Test email: System Settings → Send Test Email
3. Check queue:
   ```bash
   bench --site your-site-name console
   ```
   ```python
   frappe.get_all("Email Queue", filters={"status": "Error"})
   ```

### Issue: Permission errors

**Solution:**
1. Check Role Permissions for each DocType
2. Verify user has correct role assigned
3. Clear cache and restart

## Upgrade

To upgrade to a newer version:

```bash
cd ~/frappe-bench/apps/maintenance_management
git pull origin main

cd ~/frappe-bench
bench --site your-site-name migrate
bench build --app maintenance_management
bench restart
```

## Backup

### Regular Backups

```bash
# Database + files
bench --site your-site-name backup

# Database only
bench --site your-site-name backup --only-database

# Backup files location
ls ~/frappe-bench/sites/your-site-name/private/backups/
```

### Automated Backups

Add to crontab:
```bash
crontab -e
```

Add line:
```
0 2 * * * cd ~/frappe-bench && bench --site your-site-name backup
```

## Uninstall

To remove the app:

```bash
# Uninstall from site
bench --site your-site-name uninstall-app maintenance_management

# Remove app files
rm -rf ~/frappe-bench/apps/maintenance_management
```

**Warning:** This will delete all data. Backup first!

## Support

For issues:
1. Check [GitHub Issues](https://github.com/yourusername/maintenance_management/issues)
2. Frappe Forum: https://discuss.frappe.io
3. Email: support@yourcompany.com

## Next Steps

After installation:
1. ✓ Create roles and assign to users
2. ✓ Configure email for notifications
3. ✓ Import all 130+ outlets
4. ✓ Create asset types and PM templates
5. ✓ Add technicians
6. ✓ Import assets (PM schedules auto-create)
7. ✓ Train users on the system
8. ✓ Monitor first week of operations
9. ✓ Review reports and compliance

---

**Estimated Setup Time:** 2-4 hours for full deployment with all 130 outlets

**Production Ready:** Yes ✓
