'use client'
import axios from 'axios';
import Router from 'next/router';

const api = axios.create({
  baseURL: 'https://api.vchat.ai.in/api/v1',
  withCredentials: true, // send cookies automatically
});

// Request interceptor: add access token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers['Authorization'] = `Bearer ${token}`;
  return config;
});

// Response interceptor: refresh token if expired
api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;

   if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshRes = await api.post('/auth/refresh');
        localStorage.setItem('accessToken', refreshRes.data.accessToken);

        originalRequest.headers['Authorization'] =
          `Bearer ${refreshRes.data.accessToken}`;

        return api(originalRequest);
      } catch (refreshErr) {
        console.error('Refresh token failed', refreshErr);

        localStorage.clear(); // ✅ only here
        Router.push('/login');

        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
