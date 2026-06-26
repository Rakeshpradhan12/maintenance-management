# -*- coding: utf-8 -*-
# Copyright (c) 2024, Your Company and contributors
# For license information, please see license.txt

from __future__ import unicode_literals
import frappe
from frappe.model.document import Document
from frappe.utils import today, getdate

class PMSchedule(Document):
    """PM Schedule DocType for scheduled preventive maintenance"""
    
    def validate(self):
        """Validation before saving"""
        # Set completion date when status is Completed
        if self.status == "Completed" and not self.completion_date:
            self.completion_date = today()

def check_for_next_schedule(doc, method):
    """
    When PM is marked as Completed, create next PM Schedule
    """
    if doc.status == "Completed" and doc.frequency:
        # Check if next schedule already exists
        existing = frappe.db.exists({
            "doctype": "PM Schedule",
            "asset": doc.asset,
            "pm_task": doc.pm_task,
            "due_date": (">", doc.due_date),
            "status": ["in", ["Pending", "Overdue"]]
        })
        
        if not existing:
            # Import here to avoid circular dependency
            from maintenance_management.maintenance_management.doctype.asset.asset import calculate_next_due_date
            
            # Calculate next due date
            next_due_date = calculate_next_due_date(doc.frequency, doc.completion_date or today())
            
            # Create next PM Schedule
            next_schedule = frappe.get_doc({
                "doctype": "PM Schedule",
                "asset": doc.asset,
                "pm_template": doc.pm_template,
                "pm_task": doc.pm_task,
                "task_description": doc.task_description,
                "frequency": doc.frequency,
                "estimated_duration": doc.estimated_duration,
                "due_date": next_due_date,
                "status": "Pending"
            })
            next_schedule.insert(ignore_permissions=True)
            frappe.msgprint(f"Next PM Schedule created with due date: {next_due_date}")

@frappe.whitelist()
def create_reactive_ticket(pm_schedule):
    """
    Create a reactive maintenance ticket when PM inspection fails
    """
    doc = frappe.get_doc("PM Schedule", pm_schedule)
    
    if not doc.inspection_failed:
        frappe.throw("Cannot create ticket - inspection not marked as failed")
    
    # Get asset details
    asset = frappe.get_doc("Asset", doc.asset)
    outlet = frappe.get_doc("Outlet", asset.outlet)
    
    # Create Maintenance Ticket
    ticket = frappe.get_doc({
        "doctype": "Maintenance Ticket",
        "outlet": asset.outlet,
        "asset": doc.asset,
        "department": frappe.db.get_value("Asset Type", asset.asset_type, "department"),
        "category": "Preventive Maintenance Failure",
        "priority": "High",
        "description": f"PM Task Failed: {doc.pm_task}\n\n{doc.failure_description or ''}",
        "status": "Open",
        "pm_schedule_reference": doc.name
    })
    ticket.insert(ignore_permissions=True)
    
    frappe.msgprint(f"Maintenance Ticket {ticket.name} created successfully")
    return ticket.name
