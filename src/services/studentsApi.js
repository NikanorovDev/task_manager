import api from './api'

export const studentsApi = {
  getAll:   ()         => api.get('/students'),
  getById:  (id)       => api.get(`/students/${id}`),
  create:   (data)     => api.post('/students', data),
  update:   (id, data) => api.patch(`/students/${id}`, data),
  remove:   (id)       => api.delete(`/students/${id}`)
}