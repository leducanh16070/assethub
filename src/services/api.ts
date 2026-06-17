import axios from 'axios';

const api = axios.create({
  baseURL: ((import.meta as any).env?.VITE_API_URL as string) || '/api',
  timeout: 30000,
});

// Request interceptor: tự động gắn token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const savedUser = localStorage.getItem('auth_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed && parsed.id) {
          config.headers['X-Requester-Id'] = parsed.id;
          config.headers['requester-id'] = parsed.id;
        }
      } catch (e) {
        // Silent catch
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: xử lý 401 và refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Nếu là 401 và chưa thử refresh lại
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem('refresh_token');
      
      // Nếu không có refresh token -> không thể refresh, về login
      if (!refreshToken) {
        console.warn('No refresh token available, redirecting to login');
        localStorage.clear();
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
      
      try {
        // Gọi API refresh
        const response = await axios.post(`${api.defaults.baseURL}/auth/refresh`, {
          refresh_token: refreshToken
        });
        
        const access_token = response.data.access_token || response.data.accessToken || response.data.token;
        if (!access_token) {
          throw new Error('No refresh token returned');
        }
        localStorage.setItem('access_token', access_token);
        
        // Gắn token mới và thử lại request cũ
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
        }
        return api(originalRequest);
        
      } catch (refreshError) {
        // Refresh token cũng hết hạn hoặc không hợp lệ
        console.error('Refresh token failed:', refreshError);
        localStorage.clear();
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export const getClients = () => api.get('/clients').then(res => res.data);
export const getClientById = (id: string) => api.get(`/clients/${id}`).then(res => res.data);
export const getRepresentatives = (clientId: string) => api.get(`/clients/${clientId}/representatives`).then(res => res.data);
export const getMajorShareholders = (clientId: string) => api.get(`/clients/${clientId}/shareholders`).then(res => res.data);
export const getDecisionMaking = (clientId: string) => api.get(`/clients/${clientId}/decision-making`).then(res => res.data);
export const updateDecisionMaking = (clientId: string, data: any) => api.put(`/clients/${clientId}/decision-making`, data).then(res => res.data);
export const getDecisionMaker = (clientId: string) => api.get(`/clients/${clientId}/decision-maker`).then(res => res.data);
export const getPowerRanking = (clientId: string) => api.get(`/clients/${clientId}/power-ranking`).then(res => res.data);
export const getUBO = (clientId: string) => api.get(`/clients/${clientId}/ubo`).then(res => res.data);

export default api;
