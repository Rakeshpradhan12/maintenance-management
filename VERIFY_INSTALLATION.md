# Installation Verification Guide

This guide helps you verify that the Maintenance Management System is correctly installed and all features are working.

## Prerequisites Verification

### 1. Check Python Installation
```cmd
python --version
```
Expected: Python 3.8.0 or higher

### 2. Check Node.js Installation
```cmd
node --version
npm --version
```
Expected: Node v14.0.0 or higher, npm 6.0.0 or higher

### 3. Check MariaDB/MySQL Installation
```cmd
mysql --version
```
Expected: mysql Ver 15.1 or higher (MariaDB) or MySQL 5.7+

### 4. Check Frappe Bench Installation
```cmd
bench --version
```
Expected: 5.x.x or higher

## Installation Verification Steps

### Step 1: Verify App is Installed

```cmd
cd C:\frappe-bench
bench --site maintenance.local list-apps
```

Expected output should include:
```
frappe
maintenance_management
```

### Step 2: Verify Database Tables

```cmd
bench --site maintenance.local console
```

In Python console:
```python
import frappe
frappe.connect()

# Check if DocTypes are installed
doctypes = [
    'Outlet',
    'Asset Type', 
    'Asset',
    'Technician',
    'Spare Part',
    'PM Template',
    'PM Task',
    'PM Schedule',
    'Maintenance Ticket'
]

for dt in doctypes:
    exists = frappe.db.exists('DocType', dt)
    print(f"{dt}: {'✓ EXISTS' if exists else '✗ MISSING'}")

exit()
```

Expected: All DocTypes should show "✓ EXISTS"

### Step 3: Verify Scheduler is Enabled

```cmd
bench --site maintenance.local doctor
```

Look for:
```
Scheduler: Enabled ✓
```

If disabled, enable it:
```cmd
bench --site maintenance.local enable-scheduler
```

### Step 4: Load Sample Data

```cmd
bench --site maintenance.local console
```

```python
from maintenance_management.fixtures.sample_data import create_sample_data
create_sample_data()
exit()
```

Expected output: "Sample data created successfully!"

### Step 5: Verify Sample Data Loaded

```cmd
bench --site maintenance.local console
```

```python
import frappe
frappe.connect()

# Check counts
print(f"Asset Types: {frappe.db.count('Asset Type')}")
print(f"Outlets: {frappe.db.count('Outlet')}")
print(f"Technicians: {frappe.db.count('Technician')}")
print(f"Spare Parts: {frappe.db.count('Spare Part')}")
print(f"PM Templates: {frappe.db.count('PM Template')}")

exit()
```

Expected:
```
Asset Types: 8
Outlets: 5
Technicians: 4
Spare Parts: 4
PM Templates: 3
```

## Feature Verification

### Test 1: Auto PM Schedule Creation

#### Via Console:
```cmd
bench --site maintenance.local console
```

```python
import frappe
from frappe.utils import today

# Create a test asset
asset = frappe.get_doc({
    "doctype": "Asset",
    "asset_name": "Test AC Unit",
    "asset_type": "Air Conditioner",
    "outlet": "OUT-MUM-001",
    "installation_date": today(),
    "status": "Active"
})
asset.insert()
print(f"Created asset: {asset.name}")

# Check if PM Schedules were created
pm_schedules = frappe.get_all("PM Schedule", 
    filters={"asset": asset.name},
    fields=["name", "pm_task", "due_date"])

print(f"\nAuto-created PM Schedules: {len(pm_schedules)}")
for pm in pm_schedules:
    print(f"  - {pm.name}: {pm.pm_task} (Due: {pm.due_date})")

exit()
```

Expected: PM Schedules should be auto-created (3 for Air Conditioner)

#### Via Web UI:
1. Login to http://localhost:8000
2. Go to Maintenance Management → Asset → New
3. Fill:
   - Asset Name: Test AC 2
   - Asset Type: Air Conditioner
   - Outlet: OUT-MUM-001
   - Installation Date: Today
   - Status: Active
4. Save

5. Go to PM Schedule list
6. Filter by Asset = "Test AC 2"

Expected: You should see 3 PM Schedules automatically created

### Test 2: PM Completion and Recurrence

#### Via Console:
```cmd
bench --site maintenance.local console
```

```python
import frappe
from frappe.utils import today

# Get a pending PM Schedule
pm = frappe.get_all("PM Schedule", 
    filters={"status": "Pending"},
    limit=1)

if pm:
    pm_doc = frappe.get_doc("PM Schedule", pm[0].name)
    print(f"Original PM: {pm_doc.name}")
    print(f"Due Date: {pm_doc.due_date}")
    
    # Mark as completed
    pm_doc.status = "Completed"
    pm_doc.completion_date = today()
    pm_doc.actual_duration = 1.0
    pm_doc.remarks = "Test completion"
    pm_doc.save()
    
    print("\nPM marked as completed")
    
    # Check if next schedule was created
    next_pm = frappe.get_all("PM Schedule",
        filters={
            "asset": pm_doc.asset,
            "pm_task": pm_doc.pm_task,
            "due_date": (">", pm_doc.due_date)
        },
        fields=["name", "due_date", "status"])
    
    if next_pm:
        print(f"\n✓ Next PM created: {next_pm[0].name}")
        print(f"  Due Date: {next_pm[0].due_date}")
    else:
        print("\n✗ Next PM NOT created (check hooks)")
else:
    print("No pending PM schedules found. Create an asset first.")

exit()
```

Expected: Next PM Schedule should be auto-created

#### Via Web UI:
1. Go to PM Schedule list
2. Open any "Pending" schedule
3. Change Status to "Completed"
4. Fill Completion Date (today)
5. Fill Actual Duration (e.g., 1.5)
6. Add Remarks
7. Save

8. Go back to PM Schedule list
9. Filter by same Asset and Task

Expected: You should see a new "Pending" schedule with a future due date

### Test 3: Failed PM → Reactive Ticket

#### Via Web UI:
1. Go to PM Schedule list
2. Open a "Pending" schedule
3. Change Status to "Completed"
4. Check "Inspection Failed" checkbox
5. Fill "Failure Description": "Compressor not working"
6. Save

7. Click **Actions** → **Create Reactive Ticket**

Expected: 
- Success message with ticket number
- Redirected to new Maintenance Ticket
- Ticket should have pre-filled:
  - Outlet
  - Asset
  - Category: "Preventive Maintenance Failure"
  - Priority: "High"
  - Description includes failure details

### Test 4: Overdue PM Detection

#### Via Console:
```cmd
bench --site maintenance.local console
```

```python
import frappe
from frappe.utils import today, add_days

# Create a PM Schedule with past due date
pm = frappe.get_doc({
    "doctype": "PM Schedule",
    "asset": "AST-OUT-MUM-001-0001",  # Use an existing asset
    "pm_task": "Test Overdue Task",
    "due_date": add_days(today(), -5),  # 5 days ago
    "status": "Pending"
})
pm.insert()
print(f"Created PM: {pm.name} with past due date")

# Manually trigger scheduler
from maintenance_management.maintenance_management.scheduler import mark_overdue_pm_schedules
mark_overdue_pm_schedules()

# Check if marked as overdue
pm.reload()
print(f"Status after scheduler: {pm.status}")

if pm.status == "Overdue":
    print("✓ Overdue detection working!")
else:
    print("✗ Overdue detection NOT working")

exit()
```

Expected: Status should change to "Overdue"

### Test 5: Reports Verification

#### Via Web UI:
1. Go to Maintenance Management module
2. Click on each report:

**Overdue PM Report:**
- Should show all overdue schedules
- Should have filters for City, Zone, Outlet
- Should calculate days overdue

**Open Tickets by City:**
- Should show ticket counts by city
- Should have bar chart visualization

**Technician Workload:**
- Should show workload per technician
- Should include PM counts and ticket counts

**PM Compliance Report:**
- Should show completion percentage
- Should have date range filters

**Asset Maintenance History:**
- Select an asset
- Should show all PM and tickets for that asset

### Test 6: Dashboard Verification

1. Go to Maintenance Management module home
2. Verify dashboard cards show correct counts:
   - Total Assets
   - Today's PM
   - Overdue PM  
   - Open Tickets

### Test 7: Workflow Verification

#### Via Web UI:
1. Create new Maintenance Ticket:
   - Maintenance Ticket → New
   - Fill: Outlet, Asset, Category, Priority, Description
   - Save

2. Verify workflow states work:
   - Initial status: "Open"
   - Change to "Assigned" → Save
   - Change to "In Progress" → Save
   - Change to "Resolved" → Save
   - Change to "Closed" → Save

Expected: All state transitions should work

### Test 8: Auto-Assignment

#### Via Console:
```cmd
bench --site maintenance.local console
```

```python
import frappe

# Create a ticket
ticket = frappe.get_doc({
    "doctype": "Maintenance Ticket",
    "outlet": "OUT-MUM-001",
    "asset": "AST-OUT-MUM-001-0001",
    "category": "Equipment Failure",
    "priority": "High",
    "description": "Test auto-assignment",
    "status": "Open"
})
ticket.insert()
print(f"Created ticket: {ticket.name}")

# Call auto-assignment
from maintenance_management.maintenance_management.doctype.maintenance_ticket.maintenance_ticket import assign_ticket_to_technician
tech = assign_ticket_to_technician(ticket.name)

if tech:
    print(f"✓ Auto-assigned to technician: {tech}")
else:
    print("✗ No technician found (check city/zone mapping)")

exit()
```

Expected: Ticket should be assigned to technician in same city/zone

### Test 9: Spare Part Suggestion

#### Via Web UI:
1. Create Maintenance Ticket
2. Select Outlet and Asset
3. Save

Expected: Spare Part field should be auto-populated if compatible part exists

### Test 10: Notifications

Check notification logs:
```cmd
bench --site maintenance.local console
```

```python
import frappe

# Check notification logs
logs = frappe.get_all("Notification Log",
    filters={"document_type": "PM Schedule"},
    fields=["subject", "for_user", "read"],
    limit=10)

print(f"Found {len(logs)} notification logs")
for log in logs:
    print(f"  - {log.subject} → {log.for_user} (Read: {log.read})")

exit()
```

## Troubleshooting

### Issue: No PM Schedules created on Asset creation

**Check:**
```python
# In bench console
import frappe
frappe.connect()

# Check hooks
from maintenance_management import hooks
print(hooks.doc_events)
```

**Solution:**
```cmd
bench --site maintenance.local migrate
bench restart
```

### Issue: Scheduler not marking overdue

**Check:**
```cmd
bench --site maintenance.local enable-scheduler
bench doctor
```

**Manually trigger:**
```cmd
bench --site maintenance.local trigger-scheduler-event daily
```

### Issue: Reports not showing data

**Check permissions:**
1. Go to User
2. Ensure user has "Maintenance Manager" or "Store Manager" role

**Clear cache:**
```cmd
bench --site maintenance.local clear-cache
```

### Issue: Workflow not available

**Check:**
```python
# In bench console
import frappe
frappe.connect()

wf = frappe.get_doc("Workflow", "Maintenance Ticket")
print(wf.states)
```

**Reload:**
```cmd
bench --site maintenance.local migrate
```

## Performance Check

### Check Response Times

```python
# In bench console
import frappe
import time

# Test list query performance
start = time.time()
assets = frappe.get_all("Asset", limit=100)
print(f"Asset list query: {(time.time() - start)*1000:.2f}ms")

start = time.time()
pm_schedules = frappe.get_all("PM Schedule", limit=100)
print(f"PM Schedule list query: {(time.time() - start)*1000:.2f}ms")

start = time.time()
tickets = frappe.get_all("Maintenance Ticket", limit=100)
print(f"Ticket list query: {(time.time() - start)*1000:.2f}ms")
```

Expected: All queries < 500ms

## Final Verification Checklist

- [ ] All 9 DocTypes exist
- [ ] Sample data loaded successfully
- [ ] Asset creation auto-creates PM Schedules
- [ ] PM completion auto-creates next PM
- [ ] Failed PM creates reactive ticket
- [ ] Scheduler marks overdue PMs
- [ ] All 5 reports accessible and working
- [ ] Dashboard shows correct counts
- [ ] Workflow transitions work
- [ ] Auto-assignment working
- [ ] Spare part suggestion working
- [ ] Notifications being created
- [ ] Permissions working for all roles
- [ ] Performance acceptable

## Success Criteria

✅ **Installation Successful** if:
- All 9 DocTypes exist
- Sample data created (8 asset types, 5 outlets, 4 technicians)
- PM auto-creation working
- PM recurrence working
- Reports accessible
- Dashboard functional

✅ **Ready for Production** if:
- All above tests pass
- Scheduler enabled and working
- Workflows functioning
- Email configured (optional)
- Backup configured

## Next Steps After Verification

1. Import production outlets (130+)
2. Create all asset types
3. Create PM templates for each asset type
4. Import technicians with city/zone
5. Import all assets
6. Configure email notifications
7. Train users
8. Monitor for first week

---

**If all tests pass, your system is ready for production use! 🎉**
