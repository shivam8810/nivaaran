import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
});

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  }
);

export default api;

export const issuesApi = {
  list: (params?: Record<string, string>) => api.get('/issues', { params }),
  get: (id: string) => api.get('/issues/' + id),
  create: (data: unknown) => api.post('/issues', data),
  updateStatus: (id: string, status: string, note?: string) => api.patch('/issues/' + id + '/status', { status, note }),
  assign: (id: string, officerId: string, departmentId?: string) => api.patch('/issues/' + id + '/assign', { officerId, departmentId }),
  myIssues: () => api.get('/issues/user/my'),
};

export const authApi = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  register: (data: unknown) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

export const commentsApi = {
  create: (issueId: string, text: string) => api.post('/comments', { issueId, text }),
};

export const votesApi = {
  toggle: (issueId: string, type = 'upvote') => api.post('/votes', { issueId, type }),
};

export const analyticsApi = {
  overview: () => api.get('/analytics/overview'),
  hotspots: () => api.get('/analytics/hotspots'),
  departmentScores: () => api.get('/analytics/department-scores'),
  publicDepartmentScores: () => api.get('/analytics/public-department-scores'),
};

export const notificationsApi = {
  list: () => api.get('/notifications'),
  markRead: (id: string) => api.patch('/notifications/' + id + '/read'),
};

export const mediaApi = {
  upload: (issueId: string, files: File[]) => {
    const formData = new FormData();
    formData.append('issueId', issueId);
    files.forEach(f => formData.append('files', f));
    return api.post('/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }
};

export const aiApi = {
  analyzeText: (title: string, description: string) => api.post('/ai/analyze-text', { title, description })
};

export const adminApi = {
  getUsers: () => api.get('/admin/users'),
  createOfficer: (data: any) => api.post('/admin/officers', data),
  updateOfficerDepartment: (userId: string, departmentName: string | null) => 
    api.patch(`/admin/officers/${userId}/department`, { departmentName }),
  deleteOfficer: (userId: string) => api.delete(`/admin/officers/${userId}`),
  getRemovedOfficers: () => api.get('/admin/officers/removed'),
  getOfficerAuditLogs: (userId: string) => api.get(`/admin/officers/${userId}/audit-logs`),
};

export const userApi = {
  getOfficers: () => api.get('/users/officers'),
};
