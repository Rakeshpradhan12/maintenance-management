import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { API_CONFIG, AUTH_CONFIG } from '../config';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_CONFIG.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token to requests
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem(AUTH_CONFIG.tokenKey);
      if (token) {
        config.headers.Authorization = `token ${token}`;
      }
      return config;
    });

    // Handle errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem(AUTH_CONFIG.tokenKey);
          localStorage.removeItem(AUTH_CONFIG.userKey);
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Generic methods
  async get<T>(url: string, params?: any): Promise<T> {
    const response = await this.api.get(url, { params });
    return response.data;
  }

  async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.api.post(url, data);
    return response.data;
  }

  async put<T>(url: string, data?: any): Promise<T> {
    const response = await this.api.put(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.api.delete(url);
    return response.data;
  }

  // Assets
  async getAssets(filters?: any) {
    return this.get(API_CONFIG.endpoints.assets, {
      filters: JSON.stringify(filters || []),
      fields: JSON.stringify(['*']),
    });
  }

  async getAsset(id: string) {
    return this.get(`${API_CONFIG.endpoints.assets}/${id}`);
  }

  async createAsset(data: any) {
    return this.post(API_CONFIG.endpoints.assets, data);
  }

  async updateAsset(id: string, data: any) {
    return this.put(`${API_CONFIG.endpoints.assets}/${id}`, data);
  }

  async deleteAsset(id: string) {
    return this.delete(`${API_CONFIG.endpoints.assets}/${id}`);
  }

  // Asset Types
  async getAssetTypes() {
    return this.get(API_CONFIG.endpoints.assetTypes);
  }

  // Outlets
  async getOutlets(filters?: any) {
    return this.get(API_CONFIG.endpoints.outlets, {
      filters: JSON.stringify(filters || []),
      fields: JSON.stringify(['*']),
    });
  }

  async getOutlet(id: string) {
    return this.get(`${API_CONFIG.endpoints.outlets}/${id}`);
  }

  async createOutlet(data: any) {
    return this.post(API_CONFIG.endpoints.outlets, data);
  }

  async updateOutlet(id: string, data: any) {
    return this.put(`${API_CONFIG.endpoints.outlets}/${id}`, data);
  }

  // PM Schedules
  async getPMSchedules(filters?: any) {
    return this.get(API_CONFIG.endpoints.pmSchedules, {
      filters: JSON.stringify(filters || []),
      fields: JSON.stringify(['*']),
    });
  }

  async getPMSchedule(id: string) {
    return this.get(`${API_CONFIG.endpoints.pmSchedules}/${id}`);
  }

  async updatePMSchedule(id: string, data: any) {
    return this.put(`${API_CONFIG.endpoints.pmSchedules}/${id}`, data);
  }

  async createReactiveTicket(pmScheduleId: string) {
    return this.post(API_CONFIG.endpoints.createReactiveTicket, {
      pm_schedule: pmScheduleId,
    });
  }

  // Maintenance Tickets
  async getTickets(filters?: any) {
    return this.get(API_CONFIG.endpoints.tickets, {
      filters: JSON.stringify(filters || []),
      fields: JSON.stringify(['*']),
    });
  }

  async getTicket(id: string) {
    return this.get(`${API_CONFIG.endpoints.tickets}/${id}`);
  }

  async createTicket(data: any) {
    return this.post(API_CONFIG.endpoints.tickets, data);
  }

  async updateTicket(id: string, data: any) {
    return this.put(`${API_CONFIG.endpoints.tickets}/${id}`, data);
  }

  async assignTicket(ticketId: string) {
    return this.post(API_CONFIG.endpoints.assignTicket, {
      ticket_name: ticketId,
    });
  }

  // Technicians
  async getTechnicians(filters?: any) {
    return this.get(API_CONFIG.endpoints.technicians, {
      filters: JSON.stringify(filters || []),
      fields: JSON.stringify(['*']),
    });
  }

  // Spare Parts
  async getSpareParts() {
    return this.get(API_CONFIG.endpoints.spareParts);
  }

  // PM Templates
  async getPMTemplates() {
    return this.get(API_CONFIG.endpoints.pmTemplates);
  }

  async createPMTemplate(data: any) {
    return this.post(API_CONFIG.endpoints.pmTemplates, data);
  }

  // Dashboard Statistics
  async getDashboardStats() {
    const [assets, todaysPM, overduePM, openTickets] = await Promise.all([
      this.get(API_CONFIG.endpoints.assets, {
        fields: JSON.stringify(['count(*) as count']),
      }),
      this.get(API_CONFIG.endpoints.pmSchedules, {
        filters: JSON.stringify([['due_date', '=', new Date().toISOString().split('T')[0]]]),
        fields: JSON.stringify(['count(*) as count']),
      }),
      this.get(API_CONFIG.endpoints.pmSchedules, {
        filters: JSON.stringify([['status', '=', 'Overdue']]),
        fields: JSON.stringify(['count(*) as count']),
      }),
      this.get(API_CONFIG.endpoints.tickets, {
        filters: JSON.stringify([['status', 'in', ['Open', 'Assigned', 'In Progress']]]),
        fields: JSON.stringify(['count(*) as count']),
      }),
    ]);

    return {
      totalAssets: assets.data?.[0]?.count || 0,
      todaysPM: todaysPM.data?.[0]?.count || 0,
      overduePM: overduePM.data?.[0]?.count || 0,
      openTickets: openTickets.data?.[0]?.count || 0,
    };
  }

  // Reports
  async getOverduePMReport(filters?: any) {
    return this.post(API_CONFIG.endpoints.overduePMReport, {
      report_name: 'Overdue PM Report',
      filters: filters || {},
    });
  }

  async getTechnicianWorkload() {
    return this.post(API_CONFIG.endpoints.technicianWorkload, {
      report_name: 'Technician Workload',
    });
  }
}

export default new ApiService();
