# -*- coding: utf-8 -*-
# Copyright (c) 2024, Your Company and contributors
# For license information, please see license.txt

from __future__ import unicode_literals
import frappe
from frappe.model.document import Document
from frappe.utils import add_days, add_months, add_years, today

class Asset(Document):
    """Asset DocType representing equipment at outlets"""
    pass

def create_pm_schedules(doc, method):
    """
    Automatically create PM Schedules when a new Asset is created
    based on PM Templates for the Asset Type
    """
    # Find PM Template for this asset type
    pm_templates = frappe.get_all(
        "PM Template",
        filters={"asset_type": doc.asset_type},
        fields=["name"]
    )
    
    if not pm_templates:
        return
    
    for template in pm_templates:
        # Get PM Template with child table
        pm_template = frappe.get_doc("PM Template", template.name)
        
        # Create PM Schedule for each task in the template
        for task in pm_template.pm_tasks:
            # Calculate first due date based on frequency
            due_date = calculate_next_due_date(task.frequency)
            
            pm_schedule = frappe.get_doc({
                "doctype": "PM Schedule",
                "asset": doc.name,
                "pm_template": pm_template.name,
                "pm_task": task.task_name,
                "task_description": task.description,
                "frequency": task.frequency,
                "estimated_duration": task.estimated_duration,
                "due_date": due_date,
                "status": "Pending"
            })
            pm_schedule.insert(ignore_permissions=True)
    
    frappe.msgprint(f"PM Schedules created for {doc.asset_name}")

def calculate_next_due_date(frequency, from_date=None):
    """Calculate next due date based on frequency"""
    if not from_date:
        from_date = today()
    
    frequency_map = {
        "Weekly": lambda d: add_days(d, 7),
        "Monthly": lambda d: add_months(d, 1),
        "Quarterly": lambda d: add_months(d, 3),
        "Half Yearly": lambda d: add_months(d, 6),
        "Yearly": lambda d: add_years(d, 1)
    }
    
    if frequency in frequency_map:
        return frequency_map[frequency](from_date)
    
    return add_months(from_date, 1)  # Default to monthly
