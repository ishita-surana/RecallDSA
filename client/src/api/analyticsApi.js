import api from './axios'

export const analyticsApi = {
  get: () => api.get('/analytics'),
  getSchedule: () => api.get('/revision/schedule'),
}
