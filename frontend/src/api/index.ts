import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const authAPI = {
  register: (d: any) => api.post('/auth/register', d),
  login: (d: any) => api.post('/auth/login', d),
  me: () => api.get('/auth/me'),
  updateMe: (d: any) => api.put('/auth/me', d),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
}

// Assessments
export const assessmentAPI = {
  submit: (d: any) => api.post('/assessments/submit', d),
  getMy: () => api.get('/assessments/my'),
  getById: (id: number) => api.get(`/assessments/${id}`),
}

// Resumes
export const resumeAPI = {
  upload: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return api.post('/resumes/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  getMy: () => api.get('/resumes/my'),
  getById: (id: number) => api.get(`/resumes/${id}`),
}

// Roadmaps
export const roadmapAPI = {
  generate: (target_career: string) => api.post('/roadmaps/generate', { target_career }),
  getMy: () => api.get('/roadmaps/my'),
  getById: (id: number) => api.get(`/roadmaps/${id}`),
  updateProgress: (id: number, d: any) => api.put(`/roadmaps/${id}/progress`, d),
}

// Chat
export const chatAPI = {
  sendMessage: (d: any) => api.post('/chat/message', d),
  getSessions: () => api.get('/chat/sessions'),
  getSession: (id: string) => api.get(`/chat/sessions/${id}`),
  deleteSession: (id: string) => api.delete(`/chat/sessions/${id}`),
  newSession: () => api.post('/chat/new-session'),
}

// AI Tools
export const aiAPI = {
  getRecommendations: () => api.get('/ai/recommendations'),
  getSalary: (d: any) => api.post('/ai/salary', d),
  getInterviewQuestions: (d: any) => api.post('/ai/interview-questions', d),
  compareCareers: (d: any) => api.post('/ai/compare-careers', d),
  getSkillGap: (target: string) => api.get(`/ai/skill-gap?target_career=${encodeURIComponent(target)}`),
}

// Admin
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (skip = 0, limit = 50) => api.get(`/admin/users?skip=${skip}&limit=${limit}`),
  toggleActive: (id: number) => api.put(`/admin/users/${id}/toggle-active`),
  toggleAdmin: (id: number) => api.put(`/admin/users/${id}/toggle-admin`),
}

export default api
