// Copyright (c) 2024, Your Company and contributors
// For license information, please see license.txt

frappe.ui.form.on('PM Schedule', {
    refresh: function(frm) {
        // Add button to create reactive ticket if inspection failed
        if (frm.doc.inspection_failed && frm.doc.status === 'Completed') {
            frm.add_custom_button(__('Create Reactive Ticket'), function() {
                frappe.call({
                    method: 'maintenance_management.maintenance_management.doctype.pm_schedule.pm_schedule.create_reactive_ticket',
                    args: {
                        pm_schedule: frm.doc.name
                    },
                    callback: function(r) {
                        if (r.message) {
                            frappe.msgprint(__('Maintenance Ticket {0} created successfully', [r.message]));
                            frappe.set_route('Form', 'Maintenance Ticket', r.message);
                        }
                    }
                });
            }, __('Actions'));
        }
        
        // Color code based on status
        if (frm.doc.status === 'Overdue') {
            frm.dashboard.set_headline_alert('<div class="text-danger">This PM is overdue!</div>');
        }
    },
    
    status: function(frm) {
        // Auto-set completion date when marked complete
        if (frm.doc.status === 'Completed' && !frm.doc.completion_date) {
            frm.set_value('completion_date', frappe.datetime.get_today());
        }
    }
});
