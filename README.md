# Maintenance Management System

A production-quality Frappe custom app for managing preventive and reactive maintenance across 130+ restaurant outlets.

## Overview

This Frappe application replaces spreadsheet-based maintenance management with a structured, automated system for tracking:
- **Preventive Maintenance (PM)**: Scheduled recurring maintenance tasks
- **Reactive Maintenance**: Equipment failure tickets and repairs
- **Asset Management**: Track all equipment across outlets
- **Technician Management**: Assign and track technician workload
- **Spare Parts Inventory**: Manage spare parts and recommendations

## Features

### Core Functionality
- ✅ **Asset Management** - Track equipment across 130+ outlets
- ✅ **PM Templates** - Reusable maintenance task templates
- ✅ **Automated PM Scheduling** - Auto-generate schedules when assets are created
- ✅ **Recurring PM** - Auto-create next PM when current one completes
- ✅ **Maintenance Tickets** - Reactive maintenance workflow
- ✅ **Technician Assignment** - Location-based auto-assignment
- ✅ **Spare Part Recommendations** - Auto-suggest based on asset type
- ✅ **Workflow** - Open → Assigned → In Progress → Resolved → Closed
- ✅ **Daily Scheduler** - Mark overdue PMs and send reminders
- ✅ **Notifications** - Email alerts for assignments and overdue tasks

### Reports
1. **Overdue PM Report** - All overdue preventive maintenance
2. **Open Tickets by City** - Ticket distribution across cities
3. **Technician Workload** - Current workload per technician
4. **PM Compliance Report** - Completion percentage by outlet
5. **Asset Maintenance History** - Complete maintenance history per asset

### Dashboard
- Total Assets Count
- Today's PM Count
- Overdue PM Count
- Open Tickets Count

## Architecture

### DocTypes

#### Masters
- **Outlet** - Restaurant locations
- **Asset Type** - Categories of equipment
- **Asset** - Individual equipment items
- **Technician** - Maintenance staff
- **Spare Part** - Inventory items

#### Maintenance
- **PM Template** - Reusable maintenance templates
  - Child Table: **PM Task** - Individual tasks with frequency
- **PM Schedule** - Scheduled preventive maintenance
- **Maintenance Ticket** - Reactive maintenance tickets

### Automation

#### Document Events
```python
# Asset creation → Auto-create PM Schedules
doc_events = {
    "Asset": {
        "after_insert": "create_pm_schedules"
    },
    "PM Schedule": {
        "on_update": "check_for_next_schedule"
    }
}
```

#### Scheduler (Daily)
```python
scheduler_events = {
    "daily": [
        "mark_overdue_pm_schedules",
        "send_pm_reminders"
    ]
}
```

#### PM Completion Flow
1. Technician marks PM as "Completed"
2. System auto-calculates next due date based on frequency
3. New PM Schedule created automatically
4. If inspection failed → Button appears to create Reactive Ticket

### Workflow

**Maintenance Ticket States:**
```
Open → Assigned → In Progress → Resolved → Closed
         ↑                                   ↓
         └────────── Reopen ─────────────────┘
```

### Permissions

| DocType | Maintenance Manager | Store Manager | Technician |
|---------|---------------------|---------------|------------|
| Outlet | Full | Read | Read |
| Asset | Full | Read | Read/Write |
| PM Template | Full | - | Read |
| PM Schedule | Full | Read | Read/Write |
| Maintenance Ticket | Full | Create/Read/Write | Read/Write |
| Technician | Full | - | Read |
| Spare Part | Full | Read | Read |

## Installation

### Prerequisites
- Frappe Bench setup
- Python 3.6+
- MariaDB/MySQL

### Steps

1. **Navigate to your Frappe bench directory:**
```bash
cd ~/frappe-bench
```

2. **Get the app:**
```bash
bench get-app https://github.com/yourusername/maintenance_management.git
# OR if developing locally, copy the maintenance_management folder to:
# ~/frappe-bench/apps/
```

3. **Install the app on your site:**
```bash
bench --site your-site-name install-app maintenance_management
```

4. **Run migrations:**
```bash
bench --site your-site-name migrate
```

5. **Create sample data (optional):**
```bash
bench --site your-site-name console
>>> from maintenance_management.fixtures.sample_data import create_sample_data
>>> create_sample_data()
```

6. **Clear cache and rebuild:**
```bash
bench --site your-site-name clear-cache
bench build
```

7. **Restart bench:**
```bash
bench restart
```

### Setup Roles

Create the following roles in Frappe:
- **Maintenance Manager** (Full access)
- **Store Manager** (Create tickets, view PM)
- **Technician** (Complete PM, update tickets)

### Initial Configuration

1. **Create Outlets:**
   - Go to Outlet list
   - Add all 130+ outlets with codes, cities, and zones

2. **Create Asset Types:**
   - Air Conditioner, Chest Freezer, Fire Extinguisher, etc.
   - Assign departments

3. **Create PM Templates:**
   - For each Asset Type, define maintenance tasks
   - Set frequency (Weekly/Monthly/Quarterly/etc.)
   - Set estimated duration

4. **Create Technicians:**
   - Add all maintenance staff
   - Assign cities and zones for auto-assignment

5. **Create Assets:**
   - PM Schedules will auto-generate based on templates

## Usage

### Creating a PM Template

1. Go to **PM Template** → New
2. Select **Asset Type**
3. Add **PM Tasks** in child table:
   - Task Name
   - Description
   - Frequency (Weekly/Monthly/Quarterly/Half Yearly/Yearly)
   - Estimated Duration
4. Save

### Adding an Asset

1. Go to **Asset** → New
2. Fill in details:
   - Asset Name
   - Asset Type (triggers PM schedule creation)
   - Outlet
   - Installation Date
   - Serial Number
3. Save
4. **PM Schedules are automatically created!**

### Completing a PM

1. Open assigned PM Schedule
2. Update status to "Completed"
3. Enter completion date and remarks
4. If inspection failed:
   - Check "Inspection Failed"
   - Enter failure description
   - Click "Create Reactive Ticket" button
5. Save
6. **Next PM Schedule auto-created!**

### Creating a Maintenance Ticket

1. Go to **Maintenance Ticket** → New
2. Select:
   - Outlet
   - Asset
   - Category & Priority
   - Description
3. System auto-suggests spare parts
4. Save
5. Manager assigns to technician
6. Workflow: Open → Assigned → In Progress → Resolved → Closed

### Running Reports

Navigate to **Reports** section:
- **Overdue PM Report** - Filter by city/zone/outlet
- **Open Tickets by City** - Visual chart by city
- **Technician Workload** - See who's overloaded
- **PM Compliance** - Date range, city/zone filters
- **Asset Maintenance History** - Complete audit trail

## API Methods

### Whitelisted Methods

#### Create Reactive Ticket from PM
```python
frappe.call({
    method: 'maintenance_management.maintenance_management.doctype.pm_schedule.pm_schedule.create_reactive_ticket',
    args: {
        pm_schedule: 'PMS-AST-OUT-MUM-001-001-0001'
    }
})
```

#### Auto-assign Ticket to Technician
```python
frappe.call({
    method: 'maintenance_management.maintenance_management.doctype.maintenance_ticket.maintenance_ticket.assign_ticket_to_technician',
    args: {
        ticket_name: 'TKT-OUT-MUM-001-0001'
    }
})
```

## Customization

### Adding New Frequencies

Edit `PM Task` field options in:
```
maintenance_management/maintenance_management/doctype/pm_task/pm_task.json
```

Update frequency calculation in:
```python
maintenance_management/maintenance_management/doctype/asset/asset.py
# Function: calculate_next_due_date()
```

### Custom Notification Templates

Add JSON files to:
```
maintenance_management/maintenance_management/notifications/
```

### Custom Reports

Create new reports in:
```
maintenance_management/maintenance_management/report/
```

## Directory Structure

```
maintenance_management/
├── __init__.py
├── hooks.py                          # App hooks and event configuration
├── config/
│   ├── desktop.py                    # Desktop icon
│   └── maintenance_management.py     # Module configuration
├── maintenance_management/
│   ├── __init__.py
│   ├── scheduler.py                  # Daily scheduler tasks
│   ├── doctype/
│   │   ├── outlet/
│   │   ├── asset_type/
│   │   ├── asset/
│   │   ├── pm_template/
│   │   ├── pm_task/                  # Child table
│   │   ├── pm_schedule/
│   │   ├── maintenance_ticket/
│   │   ├── technician/
│   │   └── spare_part/
│   ├── report/
│   │   ├── overdue_pm_report/
│   │   ├── open_tickets_by_city/
│   │   ├── technician_workload/
│   │   ├── pm_compliance_report/
│   │   └── asset_maintenance_history/
│   ├── dashboard_chart/
│   │   ├── total_assets/
│   │   ├── todays_pm/
│   │   ├── overdue_pm/
│   │   └── open_tickets/
│   ├── workflows/
│   │   └── maintenance_ticket_workflow.json
│   └── notifications/
│       ├── ticket_assignment_notification.json
│       └── pm_overdue_notification.json
├── fixtures/
│   └── sample_data.py                # Test data generator
└── README.md
```

## Technical Details

### Auto Naming

- **Outlet**: `field:outlet_code` (e.g., OUT-MUM-001)
- **Asset**: `format:AST-{outlet}-{####}` (e.g., AST-OUT-MUM-001-0001)
- **PM Schedule**: `format:PMS-{asset}-{####}` (e.g., PMS-AST-OUT-MUM-001-0001-0001)
- **Maintenance Ticket**: `format:TKT-{outlet}-{####}` (e.g., TKT-OUT-MUM-001-0001)

### Database Schema

All DocTypes use Frappe's built-in ORM with proper indexes on:
- Link fields (Foreign Keys)
- Status fields (for filtering)
- Date fields (for scheduling)
- Standard filters (City, Zone, etc.)

### Performance Considerations

- Indexes on frequently queried fields
- Bulk operations use `frappe.db.sql()` for reports
- Caching via Frappe's built-in mechanisms
- Async notifications via Frappe's queue

## Troubleshooting

### PM Schedules not created
- Check if PM Template exists for the Asset Type
- Verify hooks.py has correct doc_events
- Check error log: `bench --site your-site console` → `frappe.log_error()`

### Scheduler not running
```bash
# Check scheduler status
bench --site your-site doctor

# Enable scheduler
bench --site your-site enable-scheduler

# Run scheduler manually
bench --site your-site trigger-scheduler-event daily
```

### Notifications not sending
- Verify Email Account is configured
- Check Notification settings in desk
- Test with: System Settings → Send Test Email

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit Pull Request

## License

MIT

## Support

For issues and questions:
- GitHub Issues: https://github.com/yourusername/maintenance_management/issues
- Documentation: https://github.com/yourusername/maintenance_management/wiki
- Email: support@yourcompany.com

## Credits

Built with [Frappe Framework](https://frappeframework.com/)

---

**Version**: 0.0.1  
**Last Updated**: 2024-01-01  
**Author**: Your Company
