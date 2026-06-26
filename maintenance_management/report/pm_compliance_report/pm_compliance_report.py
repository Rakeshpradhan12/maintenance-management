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
            "fieldname": "outlet",
            "label": "Outlet",
            "fieldtype": "Link",
            "options": "Outlet",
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
            "fieldname": "total_scheduled",
            "label": "Total Scheduled",
            "fieldtype": "Int",
            "width": 120
        },
        {
            "fieldname": "completed",
            "label": "Completed",
            "fieldtype": "Int",
            "width": 100
        },
        {
            "fieldname": "pending",
            "label": "Pending",
            "fieldtype": "Int",
            "width": 100
        },
        {
            "fieldname": "overdue",
            "label": "Overdue",
            "fieldtype": "Int",
            "width": 100
        },
        {
            "fieldname": "compliance_percent",
            "label": "Compliance %",
            "fieldtype": "Percent",
            "width": 120
        }
    ]

def get_data(filters):
    from_date = filters.get("from_date")
    to_date = filters.get("to_date")
    
    conditions = []
    if from_date:
        conditions.append(f"pm.due_date >= '{from_date}'")
    if to_date:
        conditions.append(f"pm.due_date <= '{to_date}'")
    if filters.get("city"):
        conditions.append(f"o.city = '{filters.get('city')}'")
    if filters.get("zone"):
        conditions.append(f"o.zone = '{filters.get('zone')}'")
    
    where_clause = " AND ".join(conditions) if conditions else "1=1"
    
    query = f"""
        SELECT 
            o.name as outlet,
            o.city,
            o.zone,
            COUNT(*) as total_scheduled,
            SUM(CASE WHEN pm.status = 'Completed' THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN pm.status = 'Pending' THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN pm.status = 'Overdue' THEN 1 ELSE 0 END) as overdue
        FROM `tabPM Schedule` pm
        INNER JOIN `tabAsset` a ON pm.asset = a.name
        INNER JOIN `tabOutlet` o ON a.outlet = o.name
        WHERE {where_clause}
        GROUP BY o.name, o.city, o.zone
        ORDER BY o.city, o.name
    """
    
    data = frappe.db.sql(query, as_dict=1)
    
    # Calculate compliance percentage
    for row in data:
        if row['total_scheduled'] > 0:
            row['compliance_percent'] = (row['completed'] / row['total_scheduled']) * 100
        else:
            row['compliance_percent'] = 0
    
    return data
