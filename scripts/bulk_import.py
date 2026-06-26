#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Bulk Import Script for Maintenance Management System
Usage: bench --site site_name execute maintenance_management.scripts.bulk_import.import_from_csv
"""

import frappe
import csv
import os
from frappe.utils import today, getdate

def import_from_csv(doctype, csv_file_path):
    """
    Import records from CSV file
    
    Args:
        doctype: Name of the DocType (e.g., 'Outlet', 'Asset')
        csv_file_path: Full path to CSV file
    """
    if not os.path.exists(csv_file_path):
        print(f"Error: File not found - {csv_file_path}")
        return
    
    count_success = 0
    count_failed = 0
    errors = []
    
    with open(csv_file_path, 'r', encoding='utf-8') as file:
        csv_reader = csv.DictReader(file)
        
        for row in csv_reader:
            try:
                # Check if record already exists
                if doctype == "Outlet":
                    exists = frappe.db.exists(doctype, row.get('Outlet Code'))
                elif doctype == "Asset":
                    # For assets, check by name or create new
                    exists = False
                else:
                    exists = frappe.db.exists(doctype, row.get('name'))
                
                if exists:
                    print(f"Skipping existing record: {row}")
                    continue
                
                # Create new document
                doc = frappe.get_doc({
                    "doctype": doctype,
                    **{k.lower().replace(' ', '_'): v for k, v in row.items()}
                })
                
                doc.insert(ignore_permissions=True)
                count_success += 1
                print(f"✓ Created: {doc.name}")
                
            except Exception as e:
                count_failed += 1
                error_msg = f"Failed to import row: {row} - Error: {str(e)}"
                errors.append(error_msg)
                print(f"✗ {error_msg}")
    
    frappe.db.commit()
    
    print(f"\n{'='*60}")
    print(f"Import Summary")
    print(f"{'='*60}")
    print(f"Total Processed: {count_success + count_failed}")
    print(f"Successful: {count_success}")
    print(f"Failed: {count_failed}")
    
    if errors:
        print(f"\nErrors:")
        for err in errors:
            print(f"  - {err}")
    
    return count_success, count_failed

def import_outlets(csv_file_path):
    """Import outlets from CSV"""
    print("Importing Outlets...")
    return import_from_csv("Outlet", csv_file_path)

def import_assets(csv_file_path):
    """Import assets from CSV"""
    print("Importing Assets...")
    return import_from_csv("Asset", csv_file_path)

def import_technicians(csv_file_path):
    """Import technicians from CSV"""
    print("Importing Technicians...")
    return import_from_csv("Technician", csv_file_path)

def bulk_create_outlets(count=130):
    """
    Programmatically create multiple outlets for testing
    
    Args:
        count: Number of outlets to create (default 130)
    """
    cities = [
        ("Mumbai", "West"),
        ("Delhi", "North"),
        ("Bangalore", "South"),
        ("Chennai", "South"),
        ("Kolkata", "East"),
        ("Hyderabad", "South"),
        ("Pune", "West"),
        ("Ahmedabad", "West"),
        ("Jaipur", "North"),
        ("Lucknow", "North")
    ]
    
    created = 0
    
    for i in range(1, count + 1):
        city, zone = cities[i % len(cities)]
        
        outlet_code = f"OUT-{city[:3].upper()}-{i:03d}"
        outlet_name = f"{city} Outlet {i}"
        
        if frappe.db.exists("Outlet", outlet_code):
            continue
        
        try:
            outlet = frappe.get_doc({
                "doctype": "Outlet",
                "outlet_code": outlet_code,
                "outlet_name": outlet_name,
                "city": city,
                "zone": zone,
                "address": f"{i} Main Street, {city}",
                "active": 1
            })
            outlet.insert(ignore_permissions=True)
            created += 1
            
            if created % 10 == 0:
                print(f"Created {created} outlets...")
                frappe.db.commit()
                
        except Exception as e:
            print(f"Error creating {outlet_code}: {str(e)}")
    
    frappe.db.commit()
    print(f"\n✓ Successfully created {created} outlets")
    return created

def bulk_create_assets_for_outlets():
    """
    Create standard set of assets for each outlet
    """
    asset_types = [
        "Air Conditioner",
        "Walk-in Chiller", 
        "Chest Freezer",
        "Fryer",
        "DG Set",
        "Fire Extinguisher",
        "RO Plant",
        "Grease Trap"
    ]
    
    # Get all outlets
    outlets = frappe.get_all("Outlet", fields=["name", "outlet_code"])
    
    created = 0
    skipped = 0
    
    for outlet in outlets:
        for asset_type in asset_types:
            # Check if asset type exists
            if not frappe.db.exists("Asset Type", asset_type):
                print(f"Warning: Asset Type '{asset_type}' not found. Skipping...")
                continue
            
            asset_name = f"{asset_type} - {outlet.outlet_code}"
            
            # Check if asset already exists
            existing = frappe.get_all("Asset",
                filters={
                    "asset_name": asset_name,
                    "outlet": outlet.name
                })
            
            if existing:
                skipped += 1
                continue
            
            try:
                asset = frappe.get_doc({
                    "doctype": "Asset",
                    "asset_name": asset_name,
                    "asset_type": asset_type,
                    "outlet": outlet.name,
                    "installation_date": today(),
                    "status": "Active"
                })
                asset.insert(ignore_permissions=True)
                created += 1
                
                if created % 20 == 0:
                    print(f"Created {created} assets...")
                    frappe.db.commit()
                    
            except Exception as e:
                print(f"Error creating asset {asset_name}: {str(e)}")
    
    frappe.db.commit()
    print(f"\n✓ Successfully created {created} assets")
    print(f"  Skipped {skipped} existing assets")
    return created

def setup_complete_demo_data():
    """
    Setup complete demo data for testing:
    - 130+ outlets
    - Assets for each outlet
    - PM Templates
    - Technicians
    - Spare Parts
    """
    print("="*60)
    print("Setting up Complete Demo Data")
    print("="*60)
    
    # Step 1: Load sample master data
    print("\n[1/5] Loading sample master data...")
    from maintenance_management.fixtures.sample_data import create_sample_data
    create_sample_data()
    
    # Step 2: Create 130+ outlets
    print("\n[2/5] Creating 130+ outlets...")
    bulk_create_outlets(130)
    
    # Step 3: Create assets for all outlets
    print("\n[3/5] Creating assets for all outlets...")
    print("This will auto-generate PM Schedules...")
    bulk_create_assets_for_outlets()
    
    # Step 4: Check PM Schedule count
    print("\n[4/5] Verifying PM Schedules...")
    pm_count = frappe.db.count("PM Schedule")
    print(f"✓ Total PM Schedules created: {pm_count}")
    
    # Step 5: Summary
    print("\n[5/5] Setup Summary")
    print("="*60)
    print(f"Outlets: {frappe.db.count('Outlet')}")
    print(f"Asset Types: {frappe.db.count('Asset Type')}")
    print(f"Assets: {frappe.db.count('Asset')}")
    print(f"PM Templates: {frappe.db.count('PM Template')}")
    print(f"PM Schedules: {frappe.db.count('PM Schedule')}")
    print(f"Technicians: {frappe.db.count('Technician')}")
    print(f"Spare Parts: {frappe.db.count('Spare Part')}")
    print("="*60)
    print("\n✓ Demo data setup complete!")

if __name__ == "__main__":
    # This can be run from bench console
    setup_complete_demo_data()
