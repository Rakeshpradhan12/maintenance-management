# -*- coding: utf-8 -*-
# Copyright (c) 2024, Your Company and contributors
# For license information, please see license.txt

from __future__ import unicode_literals
import frappe
from frappe.utils import today, getdate, date_diff

def mark_overdue_pm_schedules():
    """
    Daily scheduler to mark PM Schedules as Overdue
    Runs daily to check if due_date has passed
    """
    # Find all Pending PM Schedules with due_date < today
    overdue_schedules = frappe.get_all(
        "PM Schedule",
        filters={
            "status": "Pending",
            "due_date": ("<", today())
        },
        fields=["name", "asset", "due_date"]
    )
    
    for schedule in overdue_schedules:
        doc = frappe.get_doc("PM Schedule", schedule.name)
        doc.status = "Overdue"
        doc.save(ignore_permissions=True)
        frappe.db.commit()
    
    if overdue_schedules:
        frappe.logger().info(f"Marked {len(overdue_schedules)} PM Schedules as Overdue")

def send_pm_reminders():
    """
    Send email notifications for overdue PM schedules
    """
    # Get all overdue PM Schedules
    overdue_schedules = frappe.get_all(
        "PM Schedule",
        filters={"status": "Overdue"},
        fields=["name", "asset", "pm_task", "due_date", "assigned_technician"]
    )
    
    if not overdue_schedules:
        return
    
    # Group by technician for consolidated emails
    technician_map = {}
    
    for schedule in overdue_schedules:
        # Get asset and outlet details
        asset = frappe.get_doc("Asset", schedule.asset)
        outlet = frappe.get_doc("Outlet", asset.outlet)
        
        days_overdue = date_diff(today(), schedule.due_date)
        
        schedule_info = {
            "schedule": schedule.name,
            "asset": asset.asset_name,
            "outlet": outlet.outlet_name,
            "task": schedule.pm_task,
            "due_date": schedule.due_date,
            "days_overdue": days_overdue
        }
        
        # Add to technician's list
        if schedule.assigned_technician:
            if schedule.assigned_technician not in technician_map:
                technician_map[schedule.assigned_technician] = []
            technician_map[schedule.assigned_technician].append(schedule_info)
    
    # Send notifications using Frappe's notification system
    for technician, schedules in technician_map.items():
        # Create notification for technician
        message = f"You have {len(schedules)} overdue PM schedule(s):\n\n"
        for s in schedules:
            message += f"- {s['task']} at {s['outlet']} ({s['days_overdue']} days overdue)\n"
        
        # Use Frappe's notification system
        frappe.get_doc({
            "doctype": "Notification Log",
            "subject": f"Overdue PM Schedules - {len(schedules)} item(s)",
            "for_user": technician,
            "type": "Alert",
            "document_type": "PM Schedule",
            "email_content": message
        }).insert(ignore_permissions=True)
    
    frappe.db.commit()
    frappe.logger().info(f"Sent PM reminders to {len(technician_map)} technicians")
