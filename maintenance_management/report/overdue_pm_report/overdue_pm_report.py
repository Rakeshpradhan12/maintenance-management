# Copyright (c) 2024, Your Company and contributors
# For license information, please see license.txt

from __future__ import unicode_literals
import frappe
from frappe.utils import today, date_diff

def execute(filters=None):
    columns = get_columns()
    data = get_data(filters)
    return columns, data

def get_columns():
    return [
        {
            "fieldname": "name",
            "label": "PM Schedule",
            "fieldtype": "Link",
            "options": "PM Schedule",
            "width": 150
        },
        {
            "fieldname": "asset",
            "label": "Asset",
            "fieldtype": "Link",
            "options": "Asset",
            "width": 150
        },
        {
            "fieldname": "outlet",
            "label": "Outlet",
            "fieldtype": "Link",
            "options": "Outlet",
            "width": 150
        },
        {
            "fieldname": "pm_task",
            "label": "PM Task",
            "fieldtype": "Data",
            "width": 200
        },
        {
            "fieldname": "due_date",
            "label": "Due Date",
            "fieldtype": "Date",
            "width": 100
        },
        {
            "fieldname": "days_overdue",
            "label": "Days Overdue",
            "fieldtype": "Int",
            "width": 100
        },
        {
            "fieldname": "assigned_technician",
            "label": "Assigned Technician",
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
        }
    ]

def get_data(filters):
    # Get all overdue PM schedules
    conditions = ["pm.status = 'Overdue'"]
    
    if filters.get("city"):
        conditions.append(f"o.city = '{filters.get('city')}'")
    
    if filters.get("zone"):
        conditions.append(f"o.zone = '{filters.get('zone')}'")
    
    if filters.get("outlet"):
        conditions.append(f"a.outlet = '{filters.get('outlet')}'")
    
    where_clause = " AND ".join(conditions)
    
    query = f"""
        SELECT 
            pm.name,
            pm.asset,
            a.outlet,
            pm.pm_task,
            pm.due_date,
            pm.assigned_technician,
            o.city,
            o.zone
        FROM `tabPM Schedule` pm
        INNER JOIN `tabAsset` a ON pm.asset = a.name
        INNER JOIN `tabOutlet` o ON a.outlet = o.name
        WHERE {where_clause}
        ORDER BY pm.due_date ASC
    """
    
    data = frappe.db.sql(query, as_dict=1)
    
    # Calculate days overdue
    for row in data:
        row['days_overdue'] = date_diff(today(), row['due_date'])
    
    return data
