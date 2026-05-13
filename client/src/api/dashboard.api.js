import { api } from './axios.js';

export const dashboardApi = {
  stats: () => api.get('/dashboard/stats'),
  heatmap: () => api.get('/dashboard/heatmap'),
  analytics: (params) => api.get('/dashboard/analytics', { params }),
  exportReport: (params) => api.get('/dashboard/export', { params, responseType: 'blob' }),
};
