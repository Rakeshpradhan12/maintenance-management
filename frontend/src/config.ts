// API Configuration
export const API_CONFIG = {
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  endpoints: {
    // Assets
    assets: '/api/resource/Asset',
    assetTypes: '/api/resource/Asset Type',
    
    // Outlets
    outlets: '/api/resource/Outlet',
    
    // PM Management
    pmTemplates: '/api/resource/PM Template',
    pmSchedules: '/api/resource/PM Schedule',
    
    // Maintenance Tickets
    tickets: '/api/resource/Maintenance Ticket',
    
    // Technicians
    technicians: '/api/resource/Technician',
    
    // Spare Parts
    spareParts: '/api/resource/Spare Part',
    
    // Custom Methods
    createReactiveTicket: '/api/method/maintenance_management.maintenance_management.doctype.pm_schedule.pm_schedule.create_reactive_ticket',
    assignTicket: '/api/method/maintenance_management.maintenance_management.doctype.maintenance_ticket.maintenance_ticket.assign_ticket_to_technician',
    
    // Reports
    overduePMReport: '/api/method/frappe.desk.query_report.run',
    technicianWorkload: '/api/method/frappe.desk.query_report.run',
  }
};

export const AUTH_CONFIG = {
  tokenKey: 'maintenance_auth_token',
  userKey: 'maintenance_user',
};
