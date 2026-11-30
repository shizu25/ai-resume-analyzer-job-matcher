import api from './api';

export const adminService = {
  getStats: async () => {
    const res = await api.get('/admin/stats');
    return res.data;
  },

  getJobs: async (params = {}) => {
    const res = await api.get('/admin/jobs', { params });
    return res.data;
  },

  getJobById: async (id) => {
    const res = await api.get(`/admin/jobs/${id}`);
    return res.data;
  },

  createJob: async (payload) => {
    const res = await api.post('/admin/jobs', payload);
    return res.data;
  },

  updateJob: async (id, payload) => {
    const res = await api.put(`/admin/jobs/${id}`, payload);
    return res.data;
  },

  toggleJobStatus: async (id, active) => {
    const res = await api.patch(`/admin/jobs/${id}/status`, null, {
      params: { active },
    });
    return res.data;
  },

  deleteJob: async (id) => {
    const res = await api.delete(`/admin/jobs/${id}`);
    return res.data;
  },

  getApplications: async (params = {}) => {
    const res = await api.get('/admin/applications', { params });
    return res.data;
  },

  getApplicationById: async (id, includeResumeDetail = true) => {
    const res = await api.get(`/admin/applications/${id}`, {
      params: { includeResumeDetail },
    });
    return res.data;
  },

  updateApplicationStatus: async (id, status, notes) => {
    const res = await api.patch(`/admin/applications/${id}/status`, {
      status,
      notes,
    });
    return res.data;
  },
};
