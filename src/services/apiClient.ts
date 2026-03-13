import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import { useAuthStore } from '../stores/authStore';

// Prefer the Vite env override; otherwise auto-pick a safe base URL to avoid CORS.
const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
const isLocalhost = ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
const isFirstPartySite =
  hostname.endsWith('globexshipping.ca') && hostname !== 'api.globexshipping.ca';

// Use same-origin `/api` when on the main site (prod) or localhost dev;
// fall back to the public API subdomain elsewhere.
const DEFAULT_API_BASE_URL =
  isLocalhost || isFirstPartySite ? '/api' : 'https://api.globexshipping.ca/api';

const rawApiBaseUrl = import.meta.env.VITE_API_URL || DEFAULT_API_BASE_URL;
const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, '');

const client: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

client.interceptors.request.use((config) => {
  const csrfToken = getCsrfTokenFromCookie();
  if (csrfToken) {
    config.headers = config.headers || {};
    (config.headers as any)['X-CSRF-Token'] = csrfToken;
  }
  return config;
});

// Handle responses and errors
client.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Attempt to refresh token via HttpOnly cookie
        await axios.post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true });
        return client(originalRequest);
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
      }

      // If refresh fails, logout
      useAuthStore.getState().logout();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default client;

function getCsrfTokenFromCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|; )csrf_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}
