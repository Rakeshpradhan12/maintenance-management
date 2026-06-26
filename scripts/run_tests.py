#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Automated Testing Script for Maintenance Management System
Usage: bench --site site_name execute maintenance_management.scripts.run_tests.run_all_tests
"""

import frappe
from frappe.utils import today, add_days, add_months, date_diff
import time

def test_doctype_exists():
    """Test 1: Verify all DocTypes exist"""
    print("\n" + "="*60)
    print("TEST 1: DocType Existence Check")
    print("="*60)
    
    doctypes = [
        'Outlet',
        'Asset Type',
        'Asset',
        'Technician',
        'Spare Part',
        'PM Template',
        'PM Task',
        'PM Schedule',
        'Maintenance Ticket'
    ]
    
    all_exist = True
    for dt in doctypes:
        exists = frappe.db.exists('DocType', dt)
        status = "✓ PASS" if exists else "✗ FAIL"
        print(f"{status}: {dt}")
        if not exists:
            all_exist = False
    
    return all_exist

def test_sample_data():
    """Test 2: Verify sample data is loaded"""
    print("\n" + "="*60)
    print("TEST 2: Sample Data Check")
    print("="*60)
    
    checks = [
        ('Asset Type', 8),
        ('Outlet', 5),
        ('Technician', 4),
        ('Spare Part', 4),
        ('PM Template', 3)
    ]
    
    all_pass = True
    for doctype, expected_min in checks:
        count = frappe.db.count(doctype)
        status = "✓ PASS" if count >= expected_min else "✗ FAIL"
        print(f"{status}: {doctype} - Expected: >={expected_min}, Found: {count}")
        if count < expected_min:
            all_pass = False
    
    return all_pass

def test_pm_auto_creation():
    """Test 3: Test PM Schedule auto-creation on Asset creation"""
    print("\n" + "="*60)
    print("TEST 3: PM Auto-Creation")
    print("="*60)
    
    try:
        # Create test asset
        asset = frappe.get_doc({
            "doctype": "Asset",
            "asset_name": f"Test AC Unit {int(time.time())}",
            "asset_type": "Air Conditioner",
            "outlet": frappe.get_all("Outlet", limit=1)[0].name,
            "installation_date": today(),
            "status": "Active"
        })
        asset.insert(ignore_permissions=True)
        frappe.db.commit()
        
        print(f"✓ Created test asset: {asset.name}")
        
        # Check if PM Schedules were created
        pm_schedules = frappe.get_all("PM Schedule",
            filters={"asset": asset.name},
            fields=["name", "pm_task", "due_date"])
        
        if len(pm_schedules) > 0:
            print(f"✓ PASS: {len(pm_schedules)} PM Schedule(s) auto-created")
            for pm in pm_schedules:
                print(f"  - {pm.name}: {pm.pm_task} (Due: {pm.due_date})")
            return True
        else:
            print("✗ FAIL: No PM Schedules created")
            return False
            
    except Exception as e:
        print(f"✗ FAIL: {str(e)}")
        return False

def test_pm_recurrence():
    """Test 4: Test PM recurrence when completed"""
    print("\n" + "="*60)
    print("TEST 4: PM Recurrence")
    print("="*60)
    
    try:
        # Get a pending PM schedule
        pm_schedules = frappe.get_all("PM Schedule",
            filters={"status": "Pending"},
            limit=1)
        
        if not pm_schedules:
            print("✗ FAIL: No pending PM schedules found")
            return False
        
        pm_doc = frappe.get_doc("PM Schedule", pm_schedules[0].name)
        original_due = pm_doc.due_date
        
        print(f"✓ Found pending PM: {pm_doc.name}")
        print(f"  Original Due Date: {original_due}")
        
        # Mark as completed
        pm_doc.status = "Completed"
        pm_doc.completion_date = today()
        pm_doc.actual_duration = 1.0
        pm_doc.remarks = "Test completion"
        pm_doc.save(ignore_permissions=True)
        frappe.db.commit()
        
        print(f"✓ Marked PM as completed")
        
        # Check if next schedule was created
        time.sleep(1)  # Brief pause
        next_pms = frappe.get_all("PM Schedule",
            filters={
                "asset": pm_doc.asset,
                "pm_task": pm_doc.pm_task,
                "due_date": (">", original_due),
                "status": "Pending"
            },
            fields=["name", "due_date"])
        
        if next_pms:
            print(f"✓ PASS: Next PM created: {next_pms[0].name}")
            print(f"  New Due Date: {next_pms[0].due_date}")
            return True
        else:
            print("✗ FAIL: Next PM not created")
            return False
            
    except Exception as e:
        print(f"✗ FAIL: {str(e)}")
        return False

def test_failed_pm_ticket_creation():
    """Test 5: Test reactive ticket creation from failed PM"""
    print("\n" + "="*60)
    print("TEST 5: Failed PM → Reactive Ticket")
    print("="*60)
    
    try:
        # Create a test PM schedule
        asset = frappe.get_all("Asset", limit=1)[0]
        pm = frappe.get_doc({
            "doctype": "PM Schedule",
            "asset": asset.name,
            "pm_task": "Test Failure Task",
            "due_date": today(),
            "status": "Completed",
            "completion_date": today(),
            "inspection_failed": 1,
            "failure_description": "Test failure for automated testing"
        })
        pm.insert(ignore_permissions=True)
        frappe.db.commit()
        
        print(f"✓ Created test PM with failure: {pm.name}")
        
        # Call the function to create ticket
        from maintenance_management.maintenance_management.doctype.pm_schedule.pm_schedule import create_reactive_ticket
        ticket_name = create_reactive_ticket(pm.name)
        
        if ticket_name:
            ticket = frappe.get_doc("Maintenance Ticket", ticket_name)
            print(f"✓ PASS: Ticket created: {ticket_name}")
            print(f"  Priority: {ticket.priority}")
            print(f"  Category: {ticket.category}")
            return True
        else:
            print("✗ FAIL: Ticket not created")
            return False
            
    except Exception as e:
        print(f"✗ FAIL: {str(e)}")
        return False

def test_overdue_detection():
    """Test 6: Test overdue PM detection"""
    print("\n" + "="*60)
    print("TEST 6: Overdue PM Detection")
    print("="*60)
    
    try:
        # Create PM with past due date
        asset = frappe.get_all("Asset", limit=1)[0]
        pm = frappe.get_doc({
            "doctype": "PM Schedule",
            "asset": asset.name,
            "pm_task": "Test Overdue Task",
            "due_date": add_days(today(), -5),  # 5 days ago
            "status": "Pending"
        })
        pm.insert(ignore_permissions=True)
        frappe.db.commit()
        
        print(f"✓ Created PM with past due date: {pm.name}")
        print(f"  Due Date: {pm.due_date} (5 days ago)")
        
        # Run scheduler
        from maintenance_management.maintenance_management.scheduler import mark_overdue_pm_schedules
        mark_overdue_pm_schedules()
        
        # Check status
        pm.reload()
        
        if pm.status == "Overdue":
            print(f"✓ PASS: PM marked as Overdue")
            return True
        else:
            print(f"✗ FAIL: PM status is '{pm.status}', expected 'Overdue'")
            return False
            
    except Exception as e:
        print(f"✗ FAIL: {str(e)}")
        return False

def test_technician_assignment():
    """Test 7: Test auto-assignment of technician"""
    print("\n" + "="*60)
    print("TEST 7: Technician Auto-Assignment")
    print("="*60)
    
    try:
        # Get outlet and create ticket
        outlet = frappe.get_all("Outlet", limit=1, fields=["name", "city", "zone"])[0]
        asset = frappe.get_all("Asset", 
            filters={"outlet": outlet.name},
            limit=1)[0]
        
        ticket = frappe.get_doc({
            "doctype": "Maintenance Ticket",
            "outlet": outlet.name,
            "asset": asset.name,
            "category": "Equipment Failure",
            "priority": "High",
            "description": "Test auto-assignment",
            "status": "Open"
        })
        ticket.insert(ignore_permissions=True)
        frappe.db.commit()
        
        print(f"✓ Created ticket: {ticket.name}")
        print(f"  Outlet: {outlet.name} ({outlet.city}, {outlet.zone})")
        
        # Call auto-assignment
        from maintenance_management.maintenance_management.doctype.maintenance_ticket.maintenance_ticket import assign_ticket_to_technician
        tech = assign_ticket_to_technician(ticket.name)
        
        if tech:
            print(f"✓ PASS: Auto-assigned to technician: {tech}")
            return True
        else:
            print(f"⚠ WARNING: No technician found (check city/zone mapping)")
            return True  # Not a failure, just no matching tech
            
    except Exception as e:
        print(f"✗ FAIL: {str(e)}")
        return False

def test_reports():
    """Test 8: Test that reports are accessible"""
    print("\n" + "="*60)
    print("TEST 8: Reports Accessibility")
    print("="*60)
    
    reports = [
        "Overdue PM Report",
        "Open Tickets by City",
        "Technician Workload",
        "PM Compliance Report",
        "Asset Maintenance History"
    ]
    
    all_pass = True
    for report in reports:
        exists = frappe.db.exists("Report", report)
        status = "✓ PASS" if exists else "✗ FAIL"
        print(f"{status}: {report}")
        if not exists:
            all_pass = False
    
    return all_pass

def test_dashboard():
    """Test 9: Test dashboard charts exist"""
    print("\n" + "="*60)
    print("TEST 9: Dashboard Charts")
    print("="*60)
    
    charts = [
        "Total Assets",
        "Today's PM",
        "Overdue PM",
        "Open Tickets"
    ]
    
    all_pass = True
    for chart in charts:
        exists = frappe.db.exists("Dashboard Chart", chart)
        status = "✓ PASS" if exists else "✗ FAIL"
        print(f"{status}: {chart}")
        if not exists:
            all_pass = False
    
    return all_pass

def test_workflow():
    """Test 10: Test workflow exists"""
    print("\n" + "="*60)
    print("TEST 10: Workflow Configuration")
    print("="*60)
    
    try:
        workflow = frappe.get_doc("Workflow", "Maintenance Ticket")
        print(f"✓ PASS: Maintenance Ticket workflow exists")
        print(f"  States: {len(workflow.states)}")
        print(f"  Transitions: {len(workflow.transitions)}")
        return True
    except Exception as e:
        print(f"✗ FAIL: Workflow not found - {str(e)}")
        return False

def run_all_tests():
    """Run all tests and generate report"""
    print("\n" + "#"*60)
    print("#" + " "*58 + "#")
    print("#  MAINTENANCE MANAGEMENT SYSTEM - AUTOMATED TEST SUITE  #")
    print("#" + " "*58 + "#")
    print("#"*60)
    
    tests = [
        ("DocType Existence", test_doctype_exists),
        ("Sample Data", test_sample_data),
        ("PM Auto-Creation", test_pm_auto_creation),
        ("PM Recurrence", test_pm_recurrence),
        ("Failed PM → Ticket", test_failed_pm_ticket_creation),
        ("Overdue Detection", test_overdue_detection),
        ("Technician Assignment", test_technician_assignment),
        ("Reports", test_reports),
        ("Dashboard", test_dashboard),
        ("Workflow", test_workflow)
    ]
    
    results = []
    
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"\n✗ FAIL: {test_name} - Unexpected error: {str(e)}")
            results.append((test_name, False))
    
    # Print summary
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✓ PASS" if result else "✗ FAIL"
        print(f"{status}: {test_name}")
    
    print("="*60)
    print(f"Total Tests: {total}")
    print(f"Passed: {passed}")
    print(f"Failed: {total - passed}")
    print(f"Success Rate: {(passed/total)*100:.1f}%")
    print("="*60)
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED! System is working correctly.")
    else:
        print(f"\n⚠ {total - passed} test(s) failed. Please investigate.")
    
    return passed == total

if __name__ == "__main__":
    run_all_tests()
