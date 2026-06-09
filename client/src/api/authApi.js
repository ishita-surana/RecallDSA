import api from './axios'

export const authApi = {
  signup: (username, email, password) =>
    api.post('/auth/signup', { username, email, password }),

  login: (email, password) =>
    api.post('/auth/login', { email, password }),

  getMe: () => api.get('/auth/me'),

  updateProfile: (data) => api.patch('/auth/profile', data),

  changePassword: (data) => api.patch('/auth/password', data),
}
