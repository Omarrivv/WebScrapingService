import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Configurar axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (name: string, email: string, password: string) =>
    api.post('/auth/register', { name, email, password }),
  
  getProfile: () => api.get('/auth/me'),
  
  updateProfile: (data: any) => api.put('/auth/profile', data),
};

// Scraping API
export const scrapingAPI = {
  getJobs: (page = 1, limit = 10) =>
    api.get(`/scraping/jobs?page=${page}&limit=${limit}`),
  
  getJob: (id: string) => api.get(`/scraping/jobs/${id}`),
  
  createJob: (data: any) => api.post('/scraping/jobs', data),
  
  updateJob: (id: string, data: any) => api.put(`/scraping/jobs/${id}`, data),
  
  deleteJob: (id: string) => api.delete(`/scraping/jobs/${id}`),
  
  runJob: (id: string, options?: { delay?: number }) => 
    api.post(`/scraping/jobs/${id}/run`, options || {}),
  
  toggleJob: (id: string) => api.post(`/scraping/jobs/${id}/toggle`),
  
  testSelector: (url: string, selector: string) =>
    api.post('/scraping/test-selector', { url, selector }),
  
  getStats: () => api.get('/scraping/stats'),
  
  // Nuevas funciones para configuración avanzada
  getRecommendedConfig: (url: string) =>
    api.get(`/scraping/config/recommended?url=${encodeURIComponent(url)}`),
  
  validateConfig: (settings: any) =>
    api.post('/scraping/config/validate', { settings }),
  
  getQueueStatus: () => api.get('/scraping/queue/status'),
};

export default api;