import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 errors (unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (username, password) =>
    api.post('/auth/login', { username, password }),
  getMe: () => api.get('/auth/me'),
  bootstrapAdmin: (name, username, password) =>
    api.post('/auth/bootstrap-admin', null, {
      params: { name, username, password },
    }),
};

// Patients API
export const patientsAPI = {
  getAll: () => api.get('/api/patients'),
  getById: (id) => api.get(`/api/patients/${id}`),
  create: (data) => api.post('/api/patients', data),
  update: (id, data) => api.put(`/api/patients/${id}`, data),
};

// Doctors API
export const doctorsAPI = {
  getAll: () => api.get('/api/doctors'),
  getById: (id) => api.get(`/api/doctors/${id}`),
  create: (data) => api.post('/api/doctors', data),
  update: (id, data) => api.put(`/api/doctors/${id}`, data),
};

// Nurses API
export const nursesAPI = {
  getAll: () => api.get('/api/nurses'),
  getById: (id) => api.get(`/api/nurses/${id}`),
  create: (data) => api.post('/api/nurses', data),
  update: (id, data) => api.put(`/api/nurses/${id}`, data),
};

// Visits API
export const visitsAPI = {
  getAll: (params) => api.get('/api/visits', { params }),
  getById: (id) => api.get(`/api/visits/${id}`),
  create: (data) => api.post('/api/visits', data),
  update: (id, data) => api.put(`/api/visits/${id}`, data),
};

// Treatments API
export const treatmentsAPI = {
  getAll: (params) => api.get('/api/treatments', { params }),
  getById: (id) => api.get(`/api/treatments/${id}`),
  create: (data) => api.post('/api/treatments', data),
  update: (id, data) => api.put(`/api/treatments/${id}`, data),
};

// Medications API
export const medicationsAPI = {
  getAll: (params) => api.get('/api/medications', { params }),
  getById: (id) => api.get(`/api/medications/${id}`),
  create: (data) => api.post('/api/medications', data),
  update: (id, data) => api.put(`/api/medications/${id}`, data),
};

// Payments API
export const paymentsAPI = {
  getAll: (params) => api.get('/api/payments', { params }),
  getById: (id) => api.get(`/api/payments/${id}`),
  create: (data) => api.post('/api/payments', data),
  update: (id, data) => api.put(`/api/payments/${id}`, data),
  getAggregatedByVisit: () => api.get('/api/payments/aggregated/by-visit'),
};

export default api;

