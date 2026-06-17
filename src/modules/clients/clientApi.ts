import api from '../../services/api';

export interface ClientQueryFilters {
  limit?: number;
  skip?: number;
  code?: string;
  type?: string;
  status?: string;
  search?: string;
}

export const clientApi = {
  /**
   * Get all clients with paginated items and optional search/filters
   */
  async getClients(filters: ClientQueryFilters = {}) {
    const response = await api.get('/clients', { params: filters });
    return response.data; // Returns { data: Client[], total: number, limit: number, skip: number }
  },

  /**
   * Get detailed profile of a client by ID
   */
  async getClientById(id: string) {
    const response = await api.get(`/clients/${id}`);
    return response.data;
  },

  /**
   * Create a new client with complete transactional properties
   */
  async createClient(data: any) {
    const response = await api.post('/clients', data);
    return response.data;
  },

  /**
   * Update administrative parameters of a client
   */
  async updateClient(id: string, data: any) {
    const response = await api.put(`/clients/${id}`, data);
    return response.data;
  },

  /**
   * Soft-delete client from active records
   */
  async deleteClient(id: string) {
    const response = await api.delete(`/clients/${id}`);
    return response.data;
  },

  /**
   * Check if client code has already been registered
   */
  async checkCodeAvailable(code: string, excludeId?: string): Promise<boolean> {
    try {
      const result = await api.get('/clients', { params: { code } });
      const clients = result.data?.data || [];
      if (clients.length === 0) {
        return true;
      }
      // If there is a match, check if it's the current client we are editing
      if (excludeId) {
        return clients.every((c: any) => c.id === excludeId);
      }
      return false;
    } catch (error) {
      console.error('Error during client code availability check:', error);
      return true; // Fallback to avoid permanently locking the form on transient network losses
    }
  },

  async getRepresentatives(clientId: string) {
    const response = await api.get(`/clients/${clientId}/representatives`);
    return response.data;
  },

  async getMajorShareholders(clientId: string) {
    const response = await api.get(`/clients/${clientId}/shareholders`);
    return response.data;
  },

  async getDecisionMaking(clientId: string) {
    const response = await api.get(`/clients/${clientId}/decision-making`);
    return response.data;
  },

  async updateDecisionMaking(clientId: string, data: any) {
    const response = await api.put(`/clients/${clientId}/decision-making`, data);
    return response.data;
  },

  async getDecisionMaker(clientId: string) {
    const response = await api.get(`/clients/${clientId}/decision-maker`);
    return response.data;
  },

  async getPowerRanking(clientId: string) {
    const response = await api.get(`/clients/${clientId}/power-ranking`);
    return response.data;
  },

  async getUBO(clientId: string) {
    const response = await api.get(`/clients/${clientId}/ubo`);
    return response.data;
  },

  async generatePdfReport(clientId: string, fromDate: string, toDate: string) {
    const response = await api.post('/reports/generate', { clientId, fromDate, toDate }, { responseType: 'blob' });
    return response.data;
  },

  /**
   * Get modular periodic fees & taxes report for client
   */
  async getFeeTaxReport(clientId: string, period?: string) {
    const response = await api.get(`/clients/${clientId}/fees-tax-report`, { params: { period } });
    return response.data;
  },

  /**
   * Get specific client fee configs
   */
  async getFeeConfigs(clientId: string) {
    const response = await api.get(`/clients/${clientId}/fee-configs`);
    return response.data;
  },

  /**
   * Save (Update or Create) client fee config
   */
  async saveFeeConfig(clientId: string, data: any) {
    const response = await api.post(`/clients/${clientId}/fee-configs`, data);
    return response.data;
  },

  /**
   * Delete specific client fee config
   */
  async deleteFeeConfig(clientId: string, configId: string) {
    const response = await api.delete(`/clients/${clientId}/fee-configs/${configId}`);
    return response.data;
  },

  /**
   * Get global system tax configs
   */
  async getTaxConfigs() {
    const response = await api.get('/tax-configs');
    return response.data;
  },

  /**
   * Save (Update or Create) system tax config
   */
  async saveTaxConfig(data: any) {
    const response = await api.post('/tax-configs', data);
    return response.data;
  },

  /**
   * Delete system tax config
   */
  async deleteTaxConfig(id: string) {
    const response = await api.delete(`/tax-configs/${id}`);
    return response.data;
  },

  /**
   * Get portfolio risk metrics, including volatility and correlation matrix
   */
  async getPortfolioRiskMetrics(clientId: string) {
    const response = await api.get('/portfolio/risk-metrics', { params: { clientId } });
    return response.data;
  }
};
