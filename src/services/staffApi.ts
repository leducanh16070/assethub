import axios from 'axios';

const staffApi = axios.create({
  baseURL: ((import.meta as any).env?.VITE_API_URL as string) || '/api',
  timeout: 30000,
});

// Request interceptor: attach staff token
staffApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('staff_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const savedUser = localStorage.getItem('staff_auth_user');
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

// Response interceptor: redirect to staff login on 401
staffApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.warn('Staff session expired or invalid, redirecting to staff login');
      localStorage.removeItem('staff_access_token');
      localStorage.removeItem('staff_auth_user');
      if (window.location.pathname !== '/staff/login') {
        window.location.href = '/staff/login';
      }
    }
    return Promise.reject(error);
  }
);

// API actions for staff portal
export const staffLoginApi = async (email: string, password: string) => {
  const res = await staffApi.post('/staff/login', { email, password });
  return res.data;
};

export const getStaffProfileApi = async () => {
  const res = await staffApi.get('/staff/profile');
  return res.data;
};

export const updateStaffProfileApi = async (data: any) => {
  const res = await staffApi.put('/staff/profile', data);
  return res.data;
};

export const getStaffProjectsApi = async () => {
  const res = await staffApi.get('/staff/projects');
  return res.data;
};

export const getStaffProjectTasksApi = async (id: string) => {
  const res = await staffApi.get(`/staff/projects/${id}/tasks`);
  return res.data;
};

export const getStaffPerformanceApi = async () => {
  const res = await staffApi.get('/staff/performance');
  return res.data;
};

export const getStaffNotificationsApi = async () => {
  const res = await staffApi.get('/staff/notifications');
  return res.data;
};

export const getStaffTeamApi = async () => {
  const res = await staffApi.get('/staff/team');
  return res.data;
};

export const getStaffMyTeamApi = async () => {
  const res = await staffApi.get('/staff/my-team');
  return res.data;
};

export const getUnassignedStaffApi = async () => {
  const res = await staffApi.get('/staff/unassigned');
  return res.data;
};

export const addTeamMemberApi = async (data: { staffId: string; role?: string }) => {
  const res = await staffApi.post('/staff/team/members', data);
  return res.data;
};

export const updateTeamMemberRoleApi = async (memberId: string, role: string) => {
  const res = await staffApi.put(`/staff/team/members/${memberId}/role`, { role });
  return res.data;
};

export const deleteTeamMemberApi = async (memberId: string) => {
  const res = await staffApi.delete(`/staff/team/members/${memberId}`);
  return res.data;
};

export const getStaffDashboardApi = async () => {
  const res = await staffApi.get('/staff/dashboard');
  return res.data;
};

export const getStaffProjectDetailApi = async (id: string) => {
  const res = await staffApi.get(`/staff/projects/${id}`);
  return res.data;
};

export const addProjectMemberApi = async (projectId: string, data: { staffId: string; role?: string }) => {
  const res = await staffApi.post(`/staff/projects/${projectId}/members`, data);
  return res.data;
};

export const updateProjectMemberRoleApi = async (projectId: string, staffId: string, role: string) => {
  const res = await staffApi.put(`/staff/projects/${projectId}/members/${staffId}/role`, { role });
  return res.data;
};

export const deleteProjectMemberApi = async (projectId: string, staffId: string) => {
  const res = await staffApi.delete(`/staff/projects/${projectId}/members/${staffId}`);
  return res.data;
};

export default staffApi;
