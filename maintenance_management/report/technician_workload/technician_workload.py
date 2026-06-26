# Copyright (c) 2024, Your Company and contributors
# For license information, please see license.txt

from __future__ import unicode_literals
import frappe

def execute(filters=None):
    columns = get_columns()
    data = get_data(filters)
    return columns, data

def get_columns():
    return [
        {
            "fieldname": "technician",
            "label": "Technician",
            "fieldtype": "Link",
            "options": "Technician",
            "width": 150
        },
        {
            "fieldname": "city",
            "label": "City",
            "fieldtype": "Data",
            "width": 100
        },
        {
            "fieldname": "zone",
            "label": "Zone",
            "fieldtype": "Data",
            "width": 80
        },
        {
            "fieldname": "pending_pm",
            "label": "Pending PM",
            "fieldtype": "Int",
            "width": 100
        },
        {
            "fieldname": "overdue_pm",
            "label": "Overdue PM",
            "fieldtype": "Int",
            "width": 100
        },
        {
            "fieldname": "open_tickets",
            "label": "Open Tickets",
            "fieldtype": "Int",
            "width": 100
        },
        {
            "fieldname": "total_workload",
            "label": "Total Workload",
            "fieldtype": "Int",
            "width": 120
        }
    ]

def get_data(filters):
    # Get all technicians
    technicians = frappe.get_all(
        "Technician",
        fields=["name", "city", "zone"]
    )
    
    data = []
    
    for tech in technicians:
        # Count pending PM schedules
        pending_pm = frappe.db.count(
            "PM Schedule",
            filters={
                "assigned_technician": tech.name,
                "status": "Pending"
            }
        )
        
        # Count overdue PM schedules
        overdue_pm = frappe.db.count(
            "PM Schedule",
            filters={
                "assigned_technician": tech.name,
                "status": "Overdue"
            }
        )
        
        # Count open tickets
        open_tickets = frappe.db.count(
            "Maintenance Ticket",
            filters={
                "assigned_technician": tech.name,
                "status": ["in", ["Open", "Assigned", "In Progress"]]
            }
        )
        
        total_workload = pending_pm + overdue_pm + open_tickets
        
        # Apply filters
        if filters.get("city") and tech.city != filters.get("city"):
            continue
        
        if filters.get("zone") and tech.zone != filters.get("zone"):
            continue
        
        data.append({
            "technician": tech.name,
            "city": tech.city,
            "zone": tech.zone,
            "pending_pm": pending_pm,
            "overdue_pm": overdue_pm,
            "open_tickets": open_tickets,
            "total_workload": total_workload
        })
    
    # Sort by total workload descending
    data.sort(key=lambda x: x['total_workload'], reverse=True)
    
    return data
