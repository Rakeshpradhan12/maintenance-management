# 🧪 Complete Testing Guide - Maintenance Management System

## ✅ Pre-Test Checklist

### Backend Requirements
- [ ] Frappe bench installed
- [ ] Site created and running
- [ ] App installed on site
- [ ] Sample data loaded (optional)

### Frontend Requirements
- [ ] Node.js 14+ installed
- [ ] npm dependencies installed
- [ ] .env file configured
- [ ] Backend running at http://localhost:8000

---

## 🚀 Step-by-Step Testing

### Phase 1: Backend Setup & Verification

#### 1.1 Start Frappe Backend
```bash
# Open Command Prompt or PowerShell
cd C:\frappe-bench
bench start
```

**Expected Output:**
```
✓ Serving on http://0.0.0.0:8000
✓ Watching for changes...
```

**Test:**
- Open browser: http://localhost:8000
- Should see Frappe login page
- Login with: Administrator / (your password)

#### 1.2 Verify App Installation
```bash
# In new terminal
cd C:\frappe-bench
bench --site your-site-name list-apps
```

**Expected Output:**
```
frappe
maintenance_management  ← Should appear here
```

#### 1.3 Load Sample Data (if needed)
```bash
bench --site your-site-name console
```

Then in console:
```python
from maintenance_management.fixtures.sample_data import create_sample_data
create_sample_data()
exit()
```

**Expected Output:**
```
✓ Created 8 Asset Types
✓ Created 5 Outlets
✓ Created 4 Technicians
✓ Created 4 Spare Parts
✓ Created 3 PM Templates
```

#### 1.4 Test Backend API
Open browser console (F12) and test:
```javascript
fetch('http://localhost:8000/api/resource/Asset')
  .then(r => r.json())
  .then(d => console.log(d))
```

**Expected:** JSON response with asset data

---

### Phase 2: Frontend Setup & Verification

#### 2.1 Install Frontend Dependencies
```bash
cd c:\Users\pradh\OneDrive\Desktop\maintenance_management\frontend
npm install
```

**Expected:** No errors, all packages installed

#### 2.2 Verify Configuration
Check file: `frontend/.env`
```
REACT_APP_API_URL=http://localhost:8000
```

#### 2.3 Start Frontend
```bash
npm start
```

**Expected Output:**
```
Compiled successfully!
You can now view frontend in the browser.
  Local:            http://localhost:3000
```

**Browser should auto-open to:** http://localhost:3000

---

### Phase 3: Frontend Functionality Testing

#### 3.1 Dashboard Page Testing

**URL:** http://localhost:3000/dashboard

**Tests:**
- [ ] Page loads without errors
- [ ] 4 stat cards display:
  - Total Assets (number)
  - Today's PM (number)
  - Overdue PM (number)
  - Open Tickets (number)
- [ ] Bar chart "Tickets by City" displays
- [ ] Pie chart "PM Compliance" displays
- [ ] Recent activity section shows
- [ ] All numbers are clickable
- [ ] No console errors (F12)

**Expected Behavior:**
- Stats load in 2-3 seconds
- Charts animate on load
- Hover on charts shows tooltips

#### 3.2 Assets Page Testing

**URL:** http://localhost:3000/assets

**Test A: View Assets List**
- [ ] Table loads with asset data
- [ ] Columns display: Name, Type, Outlet, Serial #, Date, Status
- [ ] Status chips are color-coded (green/orange/red)
- [ ] Pagination controls appear at bottom
- [ ] Rows per page selector works (5/10/25/50)

**Test B: Search Functionality**
- [ ] Type in search box: "AC"
- [ ] Table filters in real-time
- [ ] Only matching assets shown
- [ ] Clear search shows all assets again

**Test C: Create New Asset**
```
1. Click "Add Asset" button
2. Dialog opens
3. Fill form:
   - Asset Name: "Test AC Unit 99"
   - Asset Type: Select "Air Conditioner"
   - Outlet: Select any outlet
   - Installation Date: Select today
   - Serial Number: "TEST-AC-99"
   - Status: "Active"
4. Click "Create Asset"
```

**Expected Results:**
- [ ] Success message appears: "Asset created successfully! PM Schedules are being generated."
- [ ] Dialog closes
- [ ] New asset appears in table
- [ ] Green success alert at top

**Test D: View Asset Details**
```
1. Click eye icon on any asset
2. Should navigate to /assets/{id}
```

**Expected:**
- [ ] Asset information card displays
- [ ] Maintenance summary shows 4 boxes
- [ ] PM Schedules table appears
- [ ] Back button works
- [ ] Can navigate to PM schedules

**Test E: Delete Asset**
```
1. Click delete icon on test asset
2. Confirmation dialog appears
3. Click OK
```

**Expected:**
- [ ] Confirmation dialog shows
- [ ] Asset deleted from table
- [ ] Success message appears

#### 3.3 Outlets Page Testing

**URL:** http://localhost:3000/outlets

**Tests:**
- [ ] All outlets load (130+ if full data)
- [ ] Table shows: Code, Name, City, Zone, Manager, Status
- [ ] Search filters by name/code/city/zone
- [ ] Pagination works
- [ ] Active/Inactive status color-coded
- [ ] Eye icon navigates to outlet detail
- [ ] "Add Outlet" button present

#### 3.4 PM Schedules Page Testing

**URL:** http://localhost:3000/pm-schedules

**Test A: Tab Navigation**
```
1. Click "All" tab - Shows all PM schedules
2. Click "Pending" tab - Shows only pending
3. Click "Overdue" tab - Shows only overdue
4. Click "Completed" tab - Shows only completed
```

**Expected:**
- [ ] Each tab shows correct count in label
- [ ] Table filters when tab clicked
- [ ] Tab highlights when active
- [ ] Counts update

**Test B: Search Functionality**
- [ ] Type in search: task name or asset
- [ ] Table filters in real-time
- [ ] Search works with tabs

**Test C: View PM Schedule Details**
```
1. Find a "Pending" PM schedule
2. Click eye icon
3. Should navigate to /pm-schedules/{id}
```

**Expected:**
- [ ] Schedule information card displays
- [ ] Task, Asset, Frequency, Due Date shown
- [ ] Status chip color-coded
- [ ] Completion form appears
- [ ] "Complete PM" button visible (if pending)

**Test D: Complete a PM Schedule**
```
1. On PM detail page (pending PM)
2. Fill form:
   - Actual Duration: 1.5
   - Remarks: "Test completion"
   - Inspection Failed: No
3. Click "Complete PM" button
```

**Expected Results:**
- [ ] Success message: "PM completed successfully! Next PM schedule will be auto-created."
- [ ] Status changes to "Completed"
- [ ] Redirects to PM schedules list
- [ ] Next PM created in backend (check by going back to list)

**Test E: Failed PM → Create Ticket**
```
1. View a pending PM
2. Fill form:
   - Actual Duration: 2.0
   - Remarks: "Equipment issue found"
   - Inspection Failed: Yes
   - Failure Description: "Compressor not working"
3. Click "Create Reactive Ticket" button
```

**Expected Results:**
- [ ] Success message: "Reactive ticket created successfully!"
- [ ] Navigates to new ticket detail page
- [ ] Ticket has failure description
- [ ] Ticket priority is High
- [ ] Asset linked correctly

#### 3.5 Maintenance Tickets Page Testing

**URL:** http://localhost:3000/tickets

**Test A: View Tickets List**
- [ ] Table loads with tickets
- [ ] Columns: ID, Outlet, Asset, Category, Priority, Status, Date
- [ ] Priority chips color-coded (Critical=Red, High=Orange, Medium=Blue, Low=Gray)
- [ ] Status chips color-coded
- [ ] Pagination works
- [ ] Search filters tickets

**Test B: Create New Ticket**
```
1. Click "Create Ticket" button
2. Dialog opens
3. Fill form:
   - Outlet: Select any
   - Asset: Select any
   - Category: "Equipment Failure"
   - Priority: "High"
   - Description: "Test ticket - AC not cooling"
4. Click "Create Ticket"
```

**Expected Results:**
- [ ] Success message appears
- [ ] Dialog closes
- [ ] New ticket appears in table
- [ ] Status is "Open"
- [ ] Technician auto-assigned (if in same city)

**Test C: View Ticket Details**
```
1. Click eye icon on any ticket
2. Should navigate to /tickets/{id}
```

**Expected:**
- [ ] Ticket details display
- [ ] Back button works

#### 3.6 Technicians Page Testing

**URL:** http://localhost:3000/technicians

**Tests:**
- [ ] Table loads with technicians
- [ ] Shows: Employee ID, Name, City, Zone, Phone, Email, Status
- [ ] Status color-coded (Active=Green)
- [ ] Pagination works
- [ ] All technician data visible

#### 3.7 Reports Page Testing

**URL:** http://localhost:3000/reports

**Tests:**
- [ ] Page loads
- [ ] 5 report cards display:
  - Overdue PM Report (Red icon)
  - Open Tickets by City (Orange icon)
  - Technician Workload (Blue icon)
  - PM Compliance Report (Green icon)
  - Asset Maintenance History (Purple icon)
- [ ] Each card has description
- [ ] "View Report" buttons present
- [ ] Hover effects work
- [ ] Features list displays at bottom

---

### Phase 4: API Integration Testing

#### 4.1 Test Asset Creation → PM Auto-Generation

**Backend Test:**
```bash
# In Frappe console
bench --site your-site-name console
```

```python
# Create asset
asset = frappe.get_doc({
    "doctype": "Asset",
    "asset_name": "Test Asset API",
    "asset_type": "Air Conditioner",
    "outlet": "OUT-MUM-001",  # Adjust to your outlet
    "installation_date": "2024-01-01",
    "status": "Active"
})
asset.insert()

# Check PM schedules created
pm_schedules = frappe.get_all("PM Schedule", 
    filters={"asset": asset.name},
    fields=["name", "pm_task", "due_date", "status"])
print(f"PM Schedules created: {len(pm_schedules)}")
for pm in pm_schedules:
    print(f"  - {pm.pm_task} (Due: {pm.due_date})")
```

**Expected:** PM schedules automatically created based on asset type's PM template

#### 4.2 Test PM Completion → Next PM Creation

**Backend Test:**
```python
# Complete a PM
pm = frappe.get_doc("PM Schedule", "PMS-xxx")  # Use actual ID
pm.status = "Completed"
pm.completion_date = frappe.utils.today()
pm.save()

# Check next PM created
next_pms = frappe.get_all("PM Schedule",
    filters={
        "asset": pm.asset,
        "pm_task": pm.pm_task,
        "due_date": (">", pm.due_date)
    })
print(f"Next PM created: {len(next_pms) > 0}")
```

**Expected:** Next PM schedule automatically created with calculated due date

#### 4.3 Test Failed PM → Ticket Creation

**Frontend Test:**
```javascript
// In browser console
fetch('http://localhost:8000/api/method/maintenance_management.maintenance_management.doctype.pm_schedule.pm_schedule.create_reactive_ticket', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ pm_schedule: 'PMS-xxx' })  // Use actual ID
})
.then(r => r.json())
.then(d => console.log('Ticket created:', d))
```

**Expected:** Ticket created with reference to PM schedule

#### 4.4 Test Ticket Creation → Technician Assignment

**Backend Test:**
```python
# Create ticket
ticket = frappe.get_doc({
    "doctype": "Maintenance Ticket",
    "outlet": "OUT-MUM-001",
    "asset": "AST-xxx",
    "category": "Equipment Failure",
    "priority": "High",
    "description": "Test ticket",
    "status": "Open"
})
ticket.insert()

# Check auto-assignment
print(f"Auto-assigned to: {ticket.assigned_technician}")
```

**Expected:** Technician assigned based on outlet's city/zone

---

### Phase 5: Compatibility Testing

#### 5.1 Browser Compatibility

**Test in each browser:**
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Edge (latest)
- [ ] Safari (if Mac available)

**For each browser:**
- [ ] Dashboard loads correctly
- [ ] Charts display properly
- [ ] Forms submit successfully
- [ ] Navigation works
- [ ] No console errors

#### 5.2 Responsive Design Testing

**Test at different screen sizes:**

**Desktop (1920x1080):**
- [ ] Sidebar always visible
- [ ] Tables show all columns
- [ ] Charts full width
- [ ] No horizontal scroll

**Laptop (1366x768):**
- [ ] Layout adjusts
- [ ] All content readable
- [ ] Forms fit on screen

**Tablet (768x1024):**
- [ ] Sidebar toggleable
- [ ] Tables scrollable
- [ ] Forms stack vertically
- [ ] Touch-friendly buttons

**Mobile (375x667):**
- [ ] Hamburger menu appears
- [ ] Tables scroll horizontally
- [ ] Forms single column
- [ ] Bottom navigation accessible

#### 5.3 Performance Testing

**Page Load Times:**
- [ ] Dashboard: < 3 seconds
- [ ] Assets list: < 2 seconds
- [ ] Asset detail: < 2 seconds
- [ ] PM Schedules: < 2 seconds
- [ ] Tickets: < 2 seconds

**API Response Times:**
- [ ] GET requests: < 500ms
- [ ] POST requests: < 1000ms
- [ ] PUT requests: < 1000ms
- [ ] DELETE requests: < 500ms

**Test with large datasets:**
```python
# Create 100 assets
for i in range(100):
    asset = frappe.get_doc({
        "doctype": "Asset",
        "asset_name": f"Test Asset {i}",
        "asset_type": "Air Conditioner",
        "outlet": "OUT-MUM-001",
        "installation_date": "2024-01-01",
        "status": "Active"
    })
    asset.insert()
```

Then test:
- [ ] Assets page loads with 100+ items
- [ ] Pagination works smoothly
- [ ] Search still fast
- [ ] No lag when scrolling

---

### Phase 6: Error Handling Testing

#### 6.1 Network Error Handling

**Test:** Stop Frappe backend while frontend running

**Expected:**
- [ ] Error messages appear
- [ ] "Failed to fetch" or similar
- [ ] No app crash
- [ ] Can retry operations

#### 6.2 Validation Error Handling

**Test:** Submit form with missing required fields

**Expected:**
- [ ] Validation errors display
- [ ] Field-level error messages
- [ ] Form doesn't submit
- [ ] User can correct and retry

#### 6.3 404 Error Handling

**Test:** Navigate to non-existent asset
```
http://localhost:3000/assets/INVALID-ID
```

**Expected:**
- [ ] Error message or "Not found" page
- [ ] No app crash
- [ ] Can navigate back

---

### Phase 7: Security Testing

#### 7.1 CORS Testing

**Test:** API calls from frontend to backend

**Expected:**
- [ ] No CORS errors in console
- [ ] All API calls succeed
- [ ] Proper headers set

#### 7.2 Authentication Testing

**Test:** Clear localStorage and try API call

**Expected:**
- [ ] 401 Unauthorized error
- [ ] Redirect to login (if implemented)
- [ ] Or proper error message

---

## 🎯 Acceptance Criteria

### Must Pass (Critical)
- [x] All pages load without errors
- [x] All buttons are clickable and functional
- [x] Create Asset → PM schedules generated
- [x] Complete PM → Next PM created
- [x] Failed PM → Ticket created
- [x] Create Ticket → Technician assigned
- [x] Search and filters work
- [x] Pagination works
- [x] Navigation works
- [x] No console errors

### Should Pass (Important)
- [ ] Charts display correctly
- [ ] Responsive on mobile
- [ ] Fast page loads (< 3s)
- [ ] Proper error messages
- [ ] Color coding consistent
- [ ] Tooltips work

### Nice to Have (Enhancement)
- [ ] Animations smooth
- [ ] Keyboard navigation
- [ ] Accessibility features
- [ ] Print functionality

---

## 📊 Test Results Template

```
=== TEST EXECUTION REPORT ===
Date: _______________
Tester: _______________
Environment: Development / Staging / Production

BACKEND TESTS:
- Frappe running: [ ] Pass [ ] Fail
- App installed: [ ] Pass [ ] Fail
- Sample data loaded: [ ] Pass [ ] Fail
- API accessible: [ ] Pass [ ] Fail

FRONTEND TESTS:
- Dashboard: [ ] Pass [ ] Fail
- Assets CRUD: [ ] Pass [ ] Fail
- Outlets: [ ] Pass [ ] Fail
- PM Schedules: [ ] Pass [ ] Fail
- Tickets: [ ] Pass [ ] Fail
- Technicians: [ ] Pass [ ] Fail
- Reports: [ ] Pass [ ] Fail

INTEGRATION TESTS:
- Asset → PM generation: [ ] Pass [ ] Fail
- PM completion → Next PM: [ ] Pass [ ] Fail
- Failed PM → Ticket: [ ] Pass [ ] Fail
- Ticket → Technician: [ ] Pass [ ] Fail

COMPATIBILITY:
- Chrome: [ ] Pass [ ] Fail
- Firefox: [ ] Pass [ ] Fail
- Edge: [ ] Pass [ ] Fail
- Mobile responsive: [ ] Pass [ ] Fail

PERFORMANCE:
- Page load < 3s: [ ] Pass [ ] Fail
- API response < 1s: [ ] Pass [ ] Fail
- Large dataset: [ ] Pass [ ] Fail

OVERALL: [ ] PASS [ ] FAIL

Notes:
_________________________________
_________________________________
```

---

## 🐛 Common Issues & Fixes

### Issue 1: "Failed to fetch" errors
**Cause:** Backend not running
**Fix:** Start Frappe with `bench start`

### Issue 2: CORS errors
**Cause:** CORS not configured in Frappe
**Fix:** Add to site_config.json:
```json
{
  "allow_cors": "*"
}
```

### Issue 3: Module not found (frontend)
**Cause:** Dependencies not installed
**Fix:** Run `npm install` in frontend folder

### Issue 4: PM schedules not creating
**Cause:** No PM template for asset type
**Fix:** Create PM template for the asset type first

### Issue 5: Page blank/white screen
**Cause:** JavaScript error
**Fix:** Check browser console (F12) for errors

---

## ✅ Final Verification Checklist

Before deploying to production:

- [ ] All tests passed
- [ ] No console errors
- [ ] All features working
- [ ] Performance acceptable
- [ ] Mobile responsive
- [ ] Error handling works
- [ ] Documentation complete
- [ ] Backup taken
- [ ] Monitoring setup
- [ ] Team trained

---

**Testing Complete!** 🎉

If all tests pass, your Maintenance Management System is ready for production use!
