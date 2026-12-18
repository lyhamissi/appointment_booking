import axios from 'axios';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bookease_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(new Error(error.response?.data?.error?.message || error.response?.data?.message || 'Something went wrong. Please try again.')),
);

export const getErrorMessage = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong';
