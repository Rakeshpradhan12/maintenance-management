# -*- coding: utf-8 -*-
from __future__ import unicode_literals
from frappe import _

def get_data():
    return [
        {
            "label": _("Masters"),
            "items": [
                {
                    "type": "doctype",
                    "name": "Outlet",
                    "description": _("Restaurant Outlets")
                },
                {
                    "type": "doctype",
                    "name": "Asset Type",
                    "description": _("Types of Assets")
                },
                {
                    "type": "doctype",
                    "name": "Asset",
                    "description": _("Equipment Assets")
                },
                {
                    "type": "doctype",
                    "name": "Spare Part",
                    "description": _("Spare Parts Inventory")
                },
                {
                    "type": "doctype",
                    "name": "Technician",
                    "description": _("Maintenance Technicians")
                }
            ]
        },
        {
            "label": _("Preventive Maintenance"),
            "items": [
                {
                    "type": "doctype",
                    "name": "PM Template",
                    "description": _("Preventive Maintenance Templates")
                },
                {
                    "type": "doctype",
                    "name": "PM Schedule",
                    "description": _("Scheduled Preventive Maintenance")
                }
            ]
        },
        {
            "label": _("Reactive Maintenance"),
            "items": [
                {
                    "type": "doctype",
                    "name": "Maintenance Ticket",
                    "description": _("Maintenance Tickets")
                }
            ]
        },
        {
            "label": _("Reports"),
            "items": [
                {
                    "type": "report",
                    "name": "Overdue PM Report",
                    "is_query_report": True,
                    "doctype": "PM Schedule"
                },
                {
                    "type": "report",
                    "name": "Open Tickets by City",
                    "is_query_report": True,
                    "doctype": "Maintenance Ticket"
                },
                {
                    "type": "report",
                    "name": "Technician Workload",
                    "is_query_report": True,
                    "doctype": "PM Schedule"
                },
                {
                    "type": "report",
                    "name": "PM Compliance Report",
                    "is_query_report": True,
                    "doctype": "PM Schedule"
                },
                {
                    "type": "report",
                    "name": "Asset Maintenance History",
                    "is_query_report": True,
                    "doctype": "Asset"
                }
            ]
        }
    ]
