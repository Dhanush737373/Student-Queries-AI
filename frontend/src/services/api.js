import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Auth API
export const authApi = {
  login: (data) => api.post('/auth/login', data),
  adminLogin: (data) => api.post('/auth/admin-login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  firebaseVerify: (idToken, email, name) => api.post('/auth/firebase-verify', { id_token: idToken, email, full_name: name })
};

// Chatbot API
export const chatApi = {
  getConversations: () => api.get('/chat/conversations'),
  createConversation: (title) => api.post('/chat/conversations', { title }),
  getHistory: (id) => api.get(`/chat/conversations/${id}`),
  sendMessage: (message, conversationId) => api.post('/chat/message', { message, conversation_id: conversationId }),
  escalateQuery: (queryText, category) => api.post('/chat/escalate', { query_text: queryText, category }),
  deleteConversation: (id) => api.delete(`/chat/conversations/${id}`)
};

// Notices API
export const noticesApi = {
  getAll: (query, urgentOnly) => api.get('/notices/', { params: { query, urgent_only: urgentOnly } }),
  getById: (id) => api.get(`/notices/${id}`),
  uploadNoticePdf: (formData) => api.post('/notices/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
};

// Opportunities API
export const opportunitiesApi = {
  getAll: (type, skill, search) => api.get('/opportunities/', { params: { type, skill, search } }),
  create: (data) => api.post('/opportunities/', data)
};

// Campus Services API
export const campusApi = {
  getDepartments: () => api.get('/campus/departments'),
  getFaculty: (departmentId, search) => api.get('/campus/faculty', { params: { department_id: departmentId, search } }),
  getFacilities: (category, search) => api.get('/campus/facilities', { params: { category, search } }),
  searchAll: (q) => api.get('/campus/search', { params: { q } })
};

// Grievance API
export const grievanceApi = {
  submit: (data) => api.post('/grievances/submit', data),
  getMy: () => api.get('/grievances/my'),
  trackById: (trackingId) => api.get(`/grievances/track/${trackingId}`),
  updateStatus: (id, status, adminResponse) => api.patch(`/grievances/${id}/status`, { status, admin_response: adminResponse })
};

// Academic API
export const academicApi = {
  calculateAttendance: (attended, total, target) => api.post('/academic/attendance/calculate', {
    attended_classes: attended,
    total_classes: total,
    target_percentage: target
  }),
  getTimetable: (semester, department, day) => api.get('/academic/timetable', { params: { semester, department, day } }),
  getExams: (semester, department) => api.get('/academic/exams', { params: { semester, department } }),
  getAssignments: (semester, department) => api.get('/academic/assignments', { params: { semester, department } })
};

// Admin API
export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  getStudents: () => api.get('/admin/students'),
  getDocuments: () => api.get('/admin/documents'),
  uploadDocument: (formData) => api.post('/admin/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getGrievances: (status) => api.get('/admin/grievances', { params: { status_filter: status } }),
  getUnansweredQueries: () => api.get('/admin/unanswered-queries'),
  resolveUnansweredQuery: (id, answer) => api.post(`/admin/unanswered-queries/${id}/resolve`, { resolved_answer: answer })
};

export default api;
