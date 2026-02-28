import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API,
  withCredentials: true
});

export const sosAPI = {
  trigger: (latitude, longitude) => api.post('/sos/trigger', { latitude, longitude }),
  getActive: () => api.get('/sos/active'),
  getHistory: () => api.get('/sos/history')
};

export const videoAPI = {
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/video/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getList: () => api.get('/video/list'),
  download: (filename) => `${API}/video/download/${filename}`
};

export const deviceAPI = {
  getList: () => api.get('/devices/list'),
  simulate: () => api.post('/devices/simulate')
};

export const aiAPI = {
  getStatus: () => api.get('/ai/status')
};

export const adminAPI = {
  getActiveAlerts: () => api.get('/admin/sos/active'),
  getAllAlerts: () => api.get('/admin/sos/all'),
  resolveAlert: (alertId) => api.post(`/admin/sos/${alertId}/resolve`),
  getVideos: () => api.get('/admin/video/list'),
  getDevices: () => api.get('/admin/devices/all'),
  getStats: () => api.get('/admin/stats')
};

export default api;
