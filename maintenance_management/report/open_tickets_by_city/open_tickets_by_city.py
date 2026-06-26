# Copyright (c) 2024, Your Company and contributors
# For license information, please see license.txt

from __future__ import unicode_literals
import frappe

def execute(filters=None):
    columns = get_columns()
    data = get_data(filters)
    chart = get_chart_data(data)
    return columns, data, None, chart

def get_columns():
    return [
        {
            "fieldname": "city",
            "label": "City",
            "fieldtype": "Data",
            "width": 150
        },
        {
            "fieldname": "open",
            "label": "Open",
            "fieldtype": "Int",
            "width": 100
        },
        {
            "fieldname": "assigned",
            "label": "Assigned",
            "fieldtype": "Int",
            "width": 100
        },
        {
            "fieldname": "in_progress",
            "label": "In Progress",
            "fieldtype": "Int",
            "width": 100
        },
        {
            "fieldname": "resolved",
            "label": "Resolved",
            "fieldtype": "Int",
            "width": 100
        },
        {
            "fieldname": "total",
            "label": "Total",
            "fieldtype": "Int",
            "width": 100
        }
    ]

def get_data(filters):
    conditions = ["mt.status != 'Closed'"]
    
    if filters.get("city"):
        conditions.append(f"o.city = '{filters.get('city')}'")
    
    if filters.get("zone"):
        conditions.append(f"o.zone = '{filters.get('zone')}'")
    
    where_clause = " AND ".join(conditions)
    
    query = f"""
        SELECT 
            o.city,
            SUM(CASE WHEN mt.status = 'Open' THEN 1 ELSE 0 END) as open,
            SUM(CASE WHEN mt.status = 'Assigned' THEN 1 ELSE 0 END) as assigned,
            SUM(CASE WHEN mt.status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
            SUM(CASE WHEN mt.status = 'Resolved' THEN 1 ELSE 0 END) as resolved,
            COUNT(*) as total
        FROM `tabMaintenance Ticket` mt
        INNER JOIN `tabOutlet` o ON mt.outlet = o.name
        WHERE {where_clause}
        GROUP BY o.city
        ORDER BY total DESC
    """
    
    return frappe.db.sql(query, as_dict=1)

def get_chart_data(data):
    if not data:
        return None
    
    labels = [row['city'] for row in data]
    open_count = [row['open'] for row in data]
    assigned_count = [row['assigned'] for row in data]
    in_progress_count = [row['in_progress'] for row in data]
    resolved_count = [row['resolved'] for row in data]
    
    return {
        "data": {
            "labels": labels,
            "datasets": [
                {"name": "Open", "values": open_count},
                {"name": "Assigned", "values": assigned_count},
                {"name": "In Progress", "values": in_progress_count},
                {"name": "Resolved", "values": resolved_count}
            ]
        },
        "type": "bar",
        "colors": ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0"]
    }
