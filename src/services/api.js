import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// URL de l'API (à changer en production)
const API_URL = 'http://192.168.0.104:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Intercepteur pour ajouter le token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('@auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Fonctions API
export const auth = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
};

export const trajets = {
  getAll: (params) => api.get('/trajets', { params }),
  getOne: (id) => api.get(`/trajets/${id}`),
};

export const reservations = {
  create: (data) => api.post('/reservations', data),
  getOne: (id) => api.get(`/reservations/${id}`),
  myTickets: () => api.get('/mes-tickets'),
};

export const paiements = {
  create: (data) => api.post('/paiements', data),
};

export default api;