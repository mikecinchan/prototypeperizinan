import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

export const masterDataAPI = {
  // Generic CRUD operations
  getAll: (entity) => api.get(`/${entity}`),
  getById: (entity, id) => api.get(`/${entity}/${id}`),
  create: (entity, data) => api.post(`/${entity}`, data),
  update: (entity, id, data) => api.put(`/${entity}/${id}`, data),
  delete: (entity, id) => api.delete(`/${entity}/${id}`),
  import: (entity, data) => api.post(`/${entity}/import`, { data }),
  exportExcel: (entity) => api.get(`/${entity}/export/excel`, { responseType: 'blob' }),
  downloadTemplate: (entity) => api.get(`/${entity}/template/download`, { responseType: 'blob' }),

  // Hierarchical queries
  getLocationsByCompany: (companyCode) => api.get(`/locations/by-company/${companyCode}`),
  getProjectsByLocation: (locationId) => api.get(`/projects/by-location/${locationId}`),
  getUnitsByProject: (projectCode) => api.get(`/units/by-project/${projectCode}`),
};

export const permitWorkflowAPI = {
  // Get workflow status
  getStatus: (projectCode) => api.get(`/permit-workflow/status/${projectCode}`),
  getProgress: (projectCode) => api.get(`/permit-workflow/progress/${projectCode}`),
  getActions: (projectCode) => api.get(`/permit-workflow/actions/${projectCode}`),
  checkPrerequisites: (projectCode, step) => api.get(`/permit-workflow/check-prerequisites/${projectCode}/${step}`),
  getSLA: (projectCode) => api.get(`/permit-workflow/sla/${projectCode}`),

  // Get all projects with workflow status
  getProjects: () => api.get('/permit-workflow/projects'),

  // Perizinan role actions
  completePKKPR: (projectCode, data) => api.post('/permit-workflow/complete/pkkpr', { projectCode, data }),
  completeMasterPlan: (projectCode, data) => api.post('/permit-workflow/complete/master-plan', { projectCode, data }),
  completeSitePlan: (projectCode, data) => api.post('/permit-workflow/complete/site-plan', { projectCode, data }),
  completePBGInduk: (projectCode, data) => api.post('/permit-workflow/complete/pbg-induk', { projectCode, data }),
  completePBGPecahan: (projectCode, data) => api.post('/permit-workflow/complete/pbg-pecahan', { projectCode, data }),
  completeSLF: (projectCode, data) => api.post('/permit-workflow/complete/slf', { projectCode, data }),

  // Sertifikasi role actions
  updateHGBIndukStatus: (projectCode, hgbIndukId, status) =>
    api.post('/permit-workflow/update/hgb-induk-status', { projectCode, hgbIndukId, status }),
  updateHGBPecahanStatus: (projectCode, hgbPecahanId, status) =>
    api.post('/permit-workflow/update/hgb-pecahan-status', { projectCode, hgbPecahanId, status }),
  updatePenggabunganSertifikat: (projectCode, data) =>
    api.post('/permit-workflow/update/penggabungan-sertifikat', { projectCode, data }),

  // PBB role actions
  updatePBBIndukStatus: (projectCode, pbbIndukId, status) =>
    api.post('/permit-workflow/update/pbb-induk-status', { projectCode, pbbIndukId, status }),
  updateNOPPBBUnit: (projectCode, unitId, nopData) =>
    api.post('/permit-workflow/update/nop-pbb-unit', { projectCode, unitId, nopData }),
};

export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  getUnread: () => api.get('/notifications/unread'),
  getCount: () => api.get('/notifications/count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export default api;
