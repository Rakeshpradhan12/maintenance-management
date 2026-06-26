# API Documentation - Maintenance Management System

This document describes the whitelisted API methods available in the Maintenance Management System.

## Authentication

All API calls require authentication. Use Frappe's built-in authentication:

### Token-based Authentication
```javascript
headers: {
    'Authorization': 'token <api_key>:<api_secret>',
    'Content-Type': 'application/json'
}
```

### Session-based Authentication
Already authenticated when logged into Frappe desk.

## API Endpoints

### 1. Create Reactive Ticket from PM Schedule

Creates a maintenance ticket when a PM inspection fails.

**Method:** `maintenance_management.maintenance_management.doctype.pm_schedule.pm_schedule.create_reactive_ticket`

**Type:** Whitelisted

**Parameters:**
- `pm_schedule` (string, required) - Name of the PM Schedule

**Returns:** String - Name of created Maintenance Ticket

**Example (JavaScript):**
```javascript
frappe.call({
    method: 'maintenance_management.maintenance_management.doctype.pm_schedule.pm_schedule.create_reactive_ticket',
    args: {
        pm_schedule: 'PMS-AST-OUT-MUM-001-0001-0001'
    },
    callback: function(r) {
        if (r.message) {
            console.log('Ticket created:', r.message);
            // Navigate to ticket
            frappe.set_route('Form', 'Maintenance Ticket', r.message);
        }
    }
});
```

**Example (Python):**
```python
import frappe

ticket = frappe.call(
    'maintenance_management.maintenance_management.doctype.pm_schedule.pm_schedule.create_reactive_ticket',
    pm_schedule='PMS-AST-OUT-MUM-001-0001-0001'
)
print(f"Created ticket: {ticket}")
```

**Example (cURL):**
```bash
curl -X POST https://your-site.com/api/method/maintenance_management.maintenance_management.doctype.pm_schedule.pm_schedule.create_reactive_ticket \
  -H "Authorization: token <api_key>:<api_secret>" \
  -H "Content-Type: application/json" \
  -d '{"pm_schedule": "PMS-AST-OUT-MUM-001-0001-0001"}'
```

**Response:**
```json
{
    "message": "TKT-OUT-MUM-001-0001"
}
```

**Error Handling:**
- Throws error if PM Schedule doesn't exist
- Throws error if `inspection_failed` is not checked
- Throws error if PM Schedule is not in "Completed" status

---

### 2. Auto-assign Ticket to Technician

Automatically assigns a maintenance ticket to a technician based on outlet location.

**Method:** `maintenance_management.maintenance_management.doctype.maintenance_ticket.maintenance_ticket.assign_ticket_to_technician`

**Type:** Whitelisted

**Parameters:**
- `ticket_name` (string, required) - Name of the Maintenance Ticket

**Returns:** String - Name of assigned Technician (or None if no match)

**Logic:**
1. Gets outlet from ticket
2. Finds outlet's city and zone
3. Searches for technician in same city/zone
4. Assigns first available match

**Example (JavaScript):**
```javascript
frappe.call({
    method: 'maintenance_management.maintenance_management.doctype.maintenance_ticket.maintenance_ticket.assign_ticket_to_technician',
    args: {
        ticket_name: 'TKT-OUT-MUM-001-0001'
    },
    callback: function(r) {
        if (r.message) {
            frappe.msgprint('Assigned to: ' + r.message);
        } else {
            frappe.msgprint('No technician found for this location');
        }
    }
});
```

**Example (Python):**
```python
import frappe

technician = frappe.call(
    'maintenance_management.maintenance_management.doctype.maintenance_ticket.maintenance_ticket.assign_ticket_to_technician',
    ticket_name='TKT-OUT-MUM-001-0001'
)

if technician:
    print(f"Assigned to technician: {technician}")
else:
    print("No technician available")
```

**Response:**
```json
{
    "message": "TECH-001"
}
```

---

## Standard Frappe API

The app also supports standard Frappe REST API for all DocTypes.

### Get Document

```bash
GET /api/resource/{doctype}/{name}
```

**Example:**
```bash
curl -X GET https://your-site.com/api/resource/Asset/AST-OUT-MUM-001-0001 \
  -H "Authorization: token <api_key>:<api_secret>"
```

### List Documents

```bash
GET /api/resource/{doctype}?filters=[["field","=","value"]]&fields=["field1","field2"]
```

**Example - Get all overdue PM Schedules:**
```bash
curl -X GET 'https://your-site.com/api/resource/PM%20Schedule?filters=[["status","=","Overdue"]]&fields=["name","asset","due_date"]' \
  -H "Authorization: token <api_key>:<api_secret>"
```

### Create Document

```bash
POST /api/resource/{doctype}
```

**Example - Create Asset:**
```bash
curl -X POST https://your-site.com/api/resource/Asset \
  -H "Authorization: token <api_key>:<api_secret>" \
  -H "Content-Type: application/json" \
  -d '{
    "asset_name": "AC Unit 5",
    "asset_type": "Air Conditioner",
    "outlet": "OUT-MUM-001",
    "installation_date": "2024-01-01",
    "status": "Active"
  }'
```

### Update Document

```bash
PUT /api/resource/{doctype}/{name}
```

**Example - Update PM Schedule Status:**
```bash
curl -X PUT https://your-site.com/api/resource/PM%20Schedule/PMS-AST-OUT-MUM-001-0001-0001 \
  -H "Authorization: token <api_key>:<api_secret>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Completed",
    "completion_date": "2024-01-15"
  }'
```

### Delete Document

```bash
DELETE /api/resource/{doctype}/{name}
```

**Example:**
```bash
curl -X DELETE https://your-site.com/api/resource/Asset/AST-OUT-MUM-001-0001 \
  -H "Authorization: token <api_key>:<api_secret>"
```

---

## Common Use Cases

### 1. Get All Assets for an Outlet

```javascript
frappe.call({
    method: 'frappe.client.get_list',
    args: {
        doctype: 'Asset',
        filters: {
            outlet: 'OUT-MUM-001'
        },
        fields: ['name', 'asset_name', 'asset_type', 'status']
    },
    callback: function(r) {
        console.log('Assets:', r.message);
    }
});
```

### 2. Get Pending PM Schedules for Today

```javascript
frappe.call({
    method: 'frappe.client.get_list',
    args: {
        doctype: 'PM Schedule',
        filters: {
            due_date: frappe.datetime.get_today(),
            status: 'Pending'
        },
        fields: ['name', 'asset', 'pm_task', 'assigned_technician']
    },
    callback: function(r) {
        console.log('Today\'s PM:', r.message);
    }
});
```

### 3. Create Maintenance Ticket

```javascript
frappe.call({
    method: 'frappe.client.insert',
    args: {
        doc: {
            doctype: 'Maintenance Ticket',
            outlet: 'OUT-MUM-001',
            asset: 'AST-OUT-MUM-001-0001',
            category: 'Equipment Failure',
            priority: 'High',
            description: 'AC not cooling',
            status: 'Open'
        }
    },
    callback: function(r) {
        console.log('Ticket created:', r.message);
    }
});
```

### 4. Get Technician Workload

```javascript
frappe.call({
    method: 'frappe.client.get_count',
    args: {
        doctype: 'PM Schedule',
        filters: {
            assigned_technician: 'TECH-001',
            status: ['in', ['Pending', 'Overdue']]
        }
    },
    callback: function(r) {
        console.log('Pending PM count:', r.message);
    }
});
```

### 5. Complete PM Schedule

```javascript
let pm_schedule = 'PMS-AST-OUT-MUM-001-0001-0001';

frappe.call({
    method: 'frappe.client.set_value',
    args: {
        doctype: 'PM Schedule',
        name: pm_schedule,
        fieldname: {
            status: 'Completed',
            completion_date: frappe.datetime.get_today(),
            actual_duration: 1.5,
            remarks: 'Completed successfully'
        }
    },
    callback: function(r) {
        frappe.msgprint('PM Completed');
        // Next PM will be auto-created via hook
    }
});
```

---

## Webhooks

You can configure webhooks in Frappe to trigger external systems:

**Setup:**
1. Go to **Webhook** → New
2. Select DocType (e.g., Maintenance Ticket)
3. Set Webhook URL
4. Choose trigger (After Insert, After Update, etc.)

**Example Webhook Payload:**
```json
{
    "doctype": "Maintenance Ticket",
    "name": "TKT-OUT-MUM-001-0001",
    "outlet": "OUT-MUM-001",
    "asset": "AST-OUT-MUM-001-0001",
    "status": "Assigned",
    "assigned_technician": "TECH-001",
    "priority": "High"
}
```

---

## Error Codes

| Code | Message | Description |
|------|---------|-------------|
| 404 | Document not found | DocType or document name doesn't exist |
| 403 | Insufficient Permission | User doesn't have permission |
| 417 | ValidationError | Document validation failed |
| 500 | Internal Server Error | Server error, check logs |

---

## Rate Limiting

Frappe applies rate limiting to API calls:
- Default: 100 requests per hour per IP
- Can be configured in `site_config.json`

---

## Best Practices

1. **Use Bulk Operations** for large datasets
2. **Cache responses** where appropriate
3. **Handle errors gracefully** with try-catch
4. **Use filters** to reduce data transfer
5. **Limit fields** in list calls to only what you need
6. **Use webhooks** for real-time integrations
7. **Implement retry logic** for network failures

---

## SDK Examples

### Python Client

```python
from frappe.client import FrappeClient

# Initialize client
client = FrappeClient("https://your-site.com", "api_key", "api_secret")

# Get document
asset = client.get_doc("Asset", "AST-OUT-MUM-001-0001")

# Create document
ticket = client.insert({
    "doctype": "Maintenance Ticket",
    "outlet": "OUT-MUM-001",
    "asset": "AST-OUT-MUM-001-0001",
    "category": "Equipment Failure",
    "priority": "High",
    "description": "AC not cooling"
})

# Update document
client.update({
    "doctype": "PM Schedule",
    "name": "PMS-AST-OUT-MUM-001-0001-0001",
    "status": "Completed"
})

# Get list
pm_schedules = client.get_list(
    "PM Schedule",
    filters={"status": "Overdue"},
    fields=["name", "asset", "due_date"]
)
```

### JavaScript (Frontend)

```javascript
// Get document
frappe.db.get_doc('Asset', 'AST-OUT-MUM-001-0001').then(doc => {
    console.log(doc);
});

// Get value
frappe.db.get_value('Outlet', 'OUT-MUM-001', 'city').then(r => {
    console.log('City:', r.message.city);
});

// Set value
frappe.db.set_value('PM Schedule', 'PMS-AST-OUT-MUM-001-0001-0001', 'status', 'Completed');

// Get list
frappe.db.get_list('Maintenance Ticket', {
    filters: { status: 'Open' },
    fields: ['name', 'outlet', 'priority']
}).then(tickets => {
    console.log(tickets);
});
```

---

## Support

For API support:
- Documentation: https://frappeframework.com/docs/user/en/api
- Issues: https://github.com/yourusername/maintenance_management/issues
- Email: support@yourcompany.com

---

**Last Updated:** 2024-01-01  
**API Version:** 1.0
