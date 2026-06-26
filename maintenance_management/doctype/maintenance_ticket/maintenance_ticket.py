# -*- coding: utf-8 -*-
# Copyright (c) 2024, Your Company and contributors
# For license information, please see license.txt

from __future__ import unicode_literals
import frappe
from frappe.model.document import Document

class MaintenanceTicket(Document):
    """Maintenance Ticket DocType for reactive maintenance"""
    
    def validate(self):
        """Validation logic"""
        # Auto-suggest spare parts based on category and asset type
        if self.category and self.asset and not self.spare_part:
            self.suggest_spare_part()
    
    def suggest_spare_part(self):
        """Suggest spare part based on asset type"""
        asset = frappe.get_doc("Asset", self.asset)
        
        # Find compatible spare part
        spare_parts = frappe.get_all(
            "Spare Part",
            filters={"compatible_asset_type": asset.asset_type},
            fields=["name"],
            limit=1
        )
        
        if spare_parts:
            self.spare_part = spare_parts[0].name

@frappe.whitelist()
def assign_ticket_to_technician(ticket_name):
    """
    Auto-assign ticket to technician based on outlet location
    Uses Assignment Rule logic
    """
    ticket = frappe.get_doc("Maintenance Ticket", ticket_name)
    
    if ticket.assigned_technician:
        return ticket.assigned_technician
    
    # Get outlet details
    outlet = frappe.get_doc("Outlet", ticket.outlet)
    
    # Find available technician in the same city/zone
    technicians = frappe.get_all(
        "Technician",
        filters={
            "city": outlet.city,
            "zone": outlet.zone
        },
        fields=["name"],
        limit=1
    )
    
    if technicians:
        ticket.assigned_technician = technicians[0].name
        ticket.save(ignore_permissions=True)
        
        # Add assignment comment
        frappe.get_doc({
            "doctype": "Assignment Rule",
            "document_type": "Maintenance Ticket",
            "assign_condition": f"doc.outlet == '{ticket.outlet}'",
            "assigned_to": technicians[0].name
        })
        
        return technicians[0].name
    
    return None
