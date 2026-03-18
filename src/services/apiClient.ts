import axios, { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { errorService } from './errorService';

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

// Request timeout configuration
const REQUEST_TIMEOUT = 30000; // 30 seconds

const client: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: REQUEST_TIMEOUT,
});

// Request interceptor - add CSRF token
client.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const csrfToken = getCsrfTokenFromCookie();
    if (csrfToken && config.headers) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
    
    // Add request ID for tracing
    config.headers['X-Request-ID'] = generateRequestId();
    
    // Ensure credentials are included for cross-origin requests
    if (!config.url?.includes('/api')) {
      config.withCredentials = true;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors and token refresh
client.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const requestUrl = originalRequest?.url || '';

    // Auth endpoints should never trigger the refresh/logout cascade
    const isAuthEndpoint = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout', '/auth/me']
      .some(ep => requestUrl.includes(ep));

    // Handle 401 - attempt token refresh (only for non-auth endpoints, only once)
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      try {
        // Attempt to refresh token via HttpOnly cookie
        await axios.post(`${API_BASE_URL}/auth/refresh`, {}, { 
          withCredentials: true,
          timeout: 10000,
        });
        return client(originalRequest);
      } catch (refreshError) {
        errorService.logError(refreshError, { context: 'token_refresh' });
        
        // Clear local auth state without calling the API logout endpoint
        const { useAuthStore } = await import('../stores/authStore');
        useAuthStore.setState({ user: null, isAuthenticated: false, isLoading: false });
        if (window.location.pathname !== '/login') {
          window.location.href = '/login?session_expired=true';
        }
      }
    }

    // Handle 403 - forbidden (log only, don't cascade)
    if (error.response?.status === 403) {
      errorService.logError(error, { context: 'forbidden_access' });
    }

    // Handle 429 - rate limited
    if (error.response?.status === 429) {
      const retryAfter = error.response.headers['retry-after'];
      console.warn(`Rate limited. Retry after: ${retryAfter} seconds`);
    }

    return Promise.reject(error);
  }
);

export default client;

// Helper functions
function getCsrfTokenFromCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|; )csrf_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
