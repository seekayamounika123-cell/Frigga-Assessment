import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', timeout: 10000 })

export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message
  if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.'
  if (!error.response) return 'Could not reach the Taskflow server. Check that the backend is running.'
  return 'Something went wrong. Please try again.'
}

export const getTasks = (params) => api.get('/tasks', { params }).then(({ data }) => data)
export const getTaskStats = () => api.get('/tasks/stats').then(({ data }) => data)
export const createTask = (data) => api.post('/tasks', data).then(({ data: task }) => task)
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data).then(({ data: task }) => task)
export const deleteTask = (id) => api.delete(`/tasks/${id}`).then(({ data }) => data)
