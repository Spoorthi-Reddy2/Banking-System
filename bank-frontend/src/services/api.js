import axios from 'axios';

const API_URL = 'http://localhost:3000/api';
// const API_URL = 'https://bank-app-jt97.onrender.com/api';

// Create axios instance with default config
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add request interceptor to include auth token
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

// Add response interceptor to handle common errors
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

// Auth endpoints
export const auth = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
};

// Account endpoints
export const accounts = {
    getAll: () => api.get('/accounts'),
    create: (accountData) => api.post('/accounts', accountData),
    getById: (id) => api.get(`/accounts/${id}`),
    update: (id, accountData) => api.put(`/accounts/${id}`, accountData),
    delete: (id) => api.delete(`/accounts/${id}`),
};

// Transaction endpoints
export const transactions = {
    deposit: (data) => api.post('/transactions/deposit', data),
    transfer: (data) => api.post('/transactions/transfer', data),
    getHistory: () => api.get('/transactions/history'),
    getById: (id) => api.get(`/transactions/${id}`),
};

export default api; 
