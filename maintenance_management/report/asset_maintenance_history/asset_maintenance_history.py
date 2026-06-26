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
            "fieldname": "asset",
            "label": "Asset",
            "fieldtype": "Link",
            "options": "Asset",
            "width": 150
        },
        {
            "fieldname": "asset_type",
            "label": "Asset Type",
            "fieldtype": "Link",
            "options": "Asset Type",
            "width": 120
        },
        {
            "fieldname": "outlet",
            "label": "Outlet",
            "fieldtype": "Link",
            "options": "Outlet",
            "width": 150
        },
        {
            "fieldname": "maintenance_type",
            "label": "Maintenance Type",
            "fieldtype": "Data",
            "width": 120
        },
        {
            "fieldname": "reference",
            "label": "Reference",
            "fieldtype": "Dynamic Link",
            "options": "ref_doctype",
            "width": 150
        },
        {
            "fieldname": "date",
            "label": "Date",
            "fieldtype": "Date",
            "width": 100
        },
        {
            "fieldname": "description",
            "label": "Description",
            "fieldtype": "Data",
            "width": 250
        },
        {
            "fieldname": "status",
            "label": "Status",
            "fieldtype": "Data",
            "width": 100
        }
    ]

def get_data(filters):
    data = []
    
    asset_filter = {}
    if filters.get("asset"):
        asset_filter["name"] = filters.get("asset")
    if filters.get("outlet"):
        asset_filter["outlet"] = filters.get("outlet")
    if filters.get("asset_type"):
        asset_filter["asset_type"] = filters.get("asset_type")
    
    assets = frappe.get_all("Asset", filters=asset_filter, fields=["name", "asset_type", "outlet"])
    
    for asset in assets:
        # Get PM Schedules
        pm_schedules = frappe.get_all(
            "PM Schedule",
            filters={"asset": asset.name},
            fields=["name", "pm_task", "due_date", "completion_date", "status"],
            order_by="due_date desc"
        )
        
        for pm in pm_schedules:
            data.append({
                "asset": asset.name,
                "asset_type": asset.asset_type,
                "outlet": asset.outlet,
                "maintenance_type": "Preventive",
                "reference": pm.name,
                "ref_doctype": "PM Schedule",
                "date": pm.completion_date or pm.due_date,
                "description": pm.pm_task,
                "status": pm.status
            })
        
        # Get Maintenance Tickets
        tickets = frappe.get_all(
            "Maintenance Ticket",
            filters={"asset": asset.name},
            fields=["name", "description", "created_date", "resolved_date", "status"],
            order_by="created_date desc"
        )
        
        for ticket in tickets:
            data.append({
                "asset": asset.name,
                "asset_type": asset.asset_type,
                "outlet": asset.outlet,
                "maintenance_type": "Reactive",
                "reference": ticket.name,
                "ref_doctype": "Maintenance Ticket",
                "date": ticket.resolved_date or ticket.created_date,
                "description": ticket.description[:100] if ticket.description else "",
                "status": ticket.status
            })
    
    # Sort by date descending
    data.sort(key=lambda x: x['date'] if x['date'] else '', reverse=True)
    
    return data
