import api from './axios'

export const problemsApi = {
  fetch: (platform) =>
    api.post('/problems/fetch', { platform }),

  getAll: (params = {}) =>
    api.get('/problems', { params }),

  getById: (id) => api.get(`/problems/${id}`),

  generateNotes: (id) => api.post(`/problems/${id}/generate`),

  toggleBookmark: (id) => api.patch(`/problems/${id}/bookmark`),

  markRevised: (id) => api.patch(`/problems/${id}/revised`),

  scheduleRevision: (id, intervalDays) =>
    api.post(`/revision/${id}/schedule`, { intervalDays }),
}
