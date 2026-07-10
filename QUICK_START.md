# 🚀 Quick Start Guide - React Frontend

## ⚡ Super Quick Start (2 Steps)

### Step 1: Start Frappe Backend
```bash
# Open Command Prompt or PowerShell
cd C:\frappe-bench
bench start
```
Keep this running. Wait for "Serving on http://0.0.0.0:8000"

### Step 2: Start React Frontend
```
Double-click: START_FRONTEND.bat
```

**That's it!** Browser opens automatically at http://localhost:3000

---

## 🎯 First Things to Try

### 1. View Dashboard
- See real-time statistics
- View charts
- Check recent activity

### 2. Create an Asset
```
1. Click "Assets" in sidebar
2. Click "Add Asset" button
3. Fill form:
   - Asset Type: Air Conditioner
   - Outlet: Select any outlet
   - Installation Date: Today
4. Click "Create Asset"
5. SUCCESS: PM Schedules automatically created!
```

### 3. Complete a PM
```
1. Click "PM Schedules" in sidebar
2. Click eye icon on any "Pending" PM
3. Click "Complete PM" button
4. Enter duration: 1.5
5. Enter remarks: "Completed successfully"
6. SUCCESS: Next PM automatically scheduled!
```

### 4. Create a Ticket
```
1. Click "Tickets" in sidebar
2. Click "Create Ticket" button
3. Fill form:
   - Outlet: Select any
   - Asset: Select any
   - Priority: High
   - Description: "AC not cooling"
4. Click "Create Ticket"
5. SUCCESS: Ticket created and technician auto-assigned!
```

---

## 📱 All Pages Available

Click on sidebar to navigate:

1. **Dashboard** - Overview, stats, charts
2. **Assets** - Create, view, manage assets
3. **Outlets** - View all 130+ outlets
4. **PM Schedules** - Manage preventive maintenance
5. **Tickets** - Track reactive maintenance
6. **Technicians** - View all technicians
7. **Reports** - Access 5 reports

---

## 🔧 Troubleshooting

### Issue: Can't access http://localhost:3000
**Fix**: Make sure React is running (npm start in frontend folder)

### Issue: "Failed to fetch" errors
**Fix**: Make sure Frappe is running at http://localhost:8000

### Issue: Page not loading
**Fix**: Press Ctrl+Shift+R to hard refresh

---

## 📚 Need Help?

- **Detailed Guide**: See `frontend/README.md`
- **Complete Info**: See `FRONTEND_COMPLETE.md`
- **Installation**: See `FRONTEND_README.md`

---

**You're all set!** Enjoy your production-ready Maintenance Management System! 🎉
