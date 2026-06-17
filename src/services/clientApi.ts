import axios from 'axios';

const clientApi = axios.create({
  baseURL: ((import.meta as any).env?.VITE_API_URL as string) || '/api',
  timeout: 30000,
});

// Request interceptor: attach client token
clientApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('client_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const savedUser = localStorage.getItem('client_auth_user');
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

// Response interceptor: redirect to client login on 401
clientApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.warn('Session expired or invalid, redirecting to client login');
      localStorage.removeItem('client_access_token');
      localStorage.removeItem('client_auth_user');
      if (window.location.pathname !== '/client/login') {
        window.location.href = '/client/login';
      }
    }
    return Promise.reject(error);
  }
);

// API actions for client portal
export const clientLoginApi = async (email: string, password: string) => {
  const res = await clientApi.post('/client/login', { email, password });
  return res.data;
};

export const getClientAssetsApi = async () => {
  const res = await clientApi.get('/client/assets');
  return res.data;
};

export const getClientAssetPnLApi = async (assetId: string) => {
  const res = await clientApi.get(`/client/assets/${assetId}/pnl`);
  return res.data;
};

export const getClientReportsApi = async () => {
  const res = await clientApi.get('/client/reports');
  return res.data;
};

export const getClientPortfolioReturnsApi = async (period = 'ytd') => {
  const res = await clientApi.get(`/portfolio/returns?clientId=client-demo&period=${period}`);
  return res.data;
};

export const getClientProfileApi = async () => {
  const res = await clientApi.get('/client/profile');
  return res.data;
};

export const updateClientProfileApi = async (data: any) => {
  const res = await clientApi.put('/client/profile', data);
  return res.data;
};

export default clientApi;
