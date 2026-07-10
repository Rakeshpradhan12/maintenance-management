// Type definitions
export interface Asset {
  name: string;
  asset_name: string;
  asset_type: string;
  outlet: string;
  installation_date: string;
  serial_number?: string;
  status: 'Active' | 'Inactive' | 'Under Maintenance';
  warranty_expiry?: string;
  last_maintenance?: string;
}

export interface AssetType {
  name: string;
  department: string;
  description?: string;
}

export interface Outlet {
  name: string;
  outlet_code: string;
  outlet_name: string;
  city: string;
  zone: string;
  address?: string;
  phone?: string;
  manager?: string;
  active: number;
}

export interface PMSchedule {
  name: string;
  asset: string;
  pm_template: string;
  pm_task: string;
  task_description?: string;
  frequency: 'Weekly' | 'Monthly' | 'Quarterly' | 'Half Yearly' | 'Yearly';
  due_date: string;
  status: 'Pending' | 'Completed' | 'Overdue';
  completion_date?: string;
  assigned_technician?: string;
  actual_duration?: number;
  remarks?: string;
  inspection_failed?: number;
  failure_description?: string;
}

export interface MaintenanceTicket {
  name: string;
  outlet: string;
  asset: string;
  department: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  description: string;
  status: 'Open' | 'Assigned' | 'In Progress' | 'Resolved' | 'Closed';
  assigned_technician?: string;
  reported_by?: string;
  reported_date: string;
  resolved_date?: string;
  spare_part?: string;
  cost?: number;
  resolution_notes?: string;
  pm_schedule_reference?: string;
}

export interface Technician {
  name: string;
  employee_id: string;
  full_name: string;
  city: string;
  zone: string;
  phone?: string;
  email?: string;
  manager?: string;
  status: 'Active' | 'Inactive';
}

export interface SparePart {
  name: string;
  part_code: string;
  part_name: string;
  compatible_asset_type: string;
  quantity_available: number;
  unit: string;
  reorder_level?: number;
  unit_cost?: number;
}

export interface PMTemplate {
  name: string;
  asset_type: string;
  template_name: string;
  description?: string;
  pm_tasks: PMTask[];
}

export interface PMTask {
  task_name: string;
  description?: string;
  frequency: 'Weekly' | 'Monthly' | 'Quarterly' | 'Half Yearly' | 'Yearly';
  estimated_duration: number;
}

export interface DashboardStats {
  totalAssets: number;
  todaysPM: number;
  overduePM: number;
  openTickets: number;
}

export interface User {
  name: string;
  email: string;
  full_name: string;
  roles: string[];
}
