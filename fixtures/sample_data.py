# -*- coding: utf-8 -*-
# Sample test data for Maintenance Management System
from __future__ import unicode_literals
import frappe
from frappe.utils import today, add_months, add_days

def create_sample_data():
    """Create sample data for testing"""
    
    # Create Asset Types
    asset_types = [
        {"asset_type_name": "Air Conditioner", "department": "Kitchen"},
        {"asset_type_name": "Walk-in Chiller", "department": "Kitchen"},
        {"asset_type_name": "Chest Freezer", "department": "Kitchen"},
        {"asset_type_name": "Fryer", "department": "Kitchen"},
        {"asset_type_name": "DG Set", "department": "Utility"},
        {"asset_type_name": "Fire Extinguisher", "department": "Safety"},
        {"asset_type_name": "RO Plant", "department": "Utility"},
        {"asset_type_name": "Grease Trap", "department": "Kitchen"}
    ]
    
    for at in asset_types:
        if not frappe.db.exists("Asset Type", at["asset_type_name"]):
            doc = frappe.get_doc({
                "doctype": "Asset Type",
                **at
            })
            doc.insert()
    
    # Create Outlets
    outlets = [
        {"outlet_code": "OUT-MUM-001", "outlet_name": "Mumbai Central", "city": "Mumbai", "zone": "West", "address": "123 Main St", "active": 1},
        {"outlet_code": "OUT-DEL-001", "outlet_name": "Delhi Connaught Place", "city": "Delhi", "zone": "North", "address": "456 CP Road", "active": 1},
        {"outlet_code": "OUT-BLR-001", "outlet_name": "Bangalore MG Road", "city": "Bangalore", "zone": "South", "address": "789 MG Road", "active": 1},
        {"outlet_code": "OUT-KOL-001", "outlet_name": "Kolkata Park Street", "city": "Kolkata", "zone": "East", "address": "101 Park St", "active": 1},
        {"outlet_code": "OUT-MUM-002", "outlet_name": "Mumbai Andheri", "city": "Mumbai", "zone": "West", "address": "202 Andheri Rd", "active": 1}
    ]
    
    for outlet in outlets:
        if not frappe.db.exists("Outlet", outlet["outlet_code"]):
            doc = frappe.get_doc({
                "doctype": "Outlet",
                **outlet
            })
            doc.insert()
    
    # Create Technicians
    technicians = [
        {"employee": "TECH-001", "employee_name": "Raj Kumar", "city": "Mumbai", "zone": "West", "role": "Senior Technician", "phone": "9876543210"},
        {"employee": "TECH-002", "employee_name": "Amit Singh", "city": "Delhi", "zone": "North", "role": "Technician", "phone": "9876543211"},
        {"employee": "TECH-003", "employee_name": "Suresh Reddy", "city": "Bangalore", "zone": "South", "role": "Lead Technician", "phone": "9876543212"},
        {"employee": "TECH-004", "employee_name": "Arnab Das", "city": "Kolkata", "zone": "East", "role": "Technician", "phone": "9876543213"}
    ]
    
    for tech in technicians:
        if not frappe.db.exists("Technician", tech["employee"]):
            doc = frappe.get_doc({
                "doctype": "Technician",
                **tech
            })
            doc.insert()
    
    # Create Spare Parts
    spare_parts = [
        {"part_code": "SP-AC-001", "part_name": "AC Filter", "compatible_asset_type": "Air Conditioner", "quantity": 50, "unit": "Nos"},
        {"part_code": "SP-AC-002", "part_name": "AC Compressor", "compatible_asset_type": "Air Conditioner", "quantity": 10, "unit": "Nos"},
        {"part_code": "SP-FR-001", "part_name": "Freezer Gasket", "compatible_asset_type": "Chest Freezer", "quantity": 25, "unit": "Nos"},
        {"part_code": "SP-RO-001", "part_name": "RO Membrane", "compatible_asset_type": "RO Plant", "quantity": 15, "unit": "Nos"}
    ]
    
    for sp in spare_parts:
        if not frappe.db.exists("Spare Part", sp["part_code"]):
            doc = frappe.get_doc({
                "doctype": "Spare Part",
                **sp
            })
            doc.insert()
    
    # Create PM Templates
    pm_templates_data = [
        {
            "asset_type": "Air Conditioner",
            "tasks": [
                {"task_name": "Clean AC Filter", "description": "Clean and inspect AC filter", "frequency": "Monthly", "estimated_duration": 0.5},
                {"task_name": "Clean Condenser", "description": "Clean condenser coils", "frequency": "Quarterly", "estimated_duration": 1.5},
                {"task_name": "Full AC Service", "description": "Complete AC servicing", "frequency": "Yearly", "estimated_duration": 3}
            ]
        },
        {
            "asset_type": "Fire Extinguisher",
            "tasks": [
                {"task_name": "Fire Extinguisher Inspection", "description": "Visual inspection and pressure check", "frequency": "Yearly", "estimated_duration": 0.25}
            ]
        },
        {
            "asset_type": "Grease Trap",
            "tasks": [
                {"task_name": "Grease Trap Cleaning", "description": "Clean and empty grease trap", "frequency": "Weekly", "estimated_duration": 1}
            ]
        }
    ]
    
    for template_data in pm_templates_data:
        # Check if template exists
        existing = frappe.get_all("PM Template", filters={"asset_type": template_data["asset_type"]})
        if not existing:
            template = frappe.get_doc({
                "doctype": "PM Template",
                "asset_type": template_data["asset_type"],
                "pm_tasks": []
            })
            
            for task in template_data["tasks"]:
                template.append("pm_tasks", task)
            
            template.insert()
    
    frappe.db.commit()
    print("Sample data created successfully!")

if __name__ == "__main__":
    create_sample_data()
