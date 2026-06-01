import axios from 'axios';
import toast from 'react-hot-toast';

import { env } from '../config/env.js';
import { STORAGE_KEYS, storage } from '../utils/storage.js';

// Ensure proper base URL configuration
export const getBaseURL = () => {
  let baseURL = env.apiBaseUrl;
  
  // If it's a relative path, resolve it to absolute URL
  if (baseURL.startsWith('/') && !baseURL.startsWith('//')) {
    baseURL = `${window.location.protocol}//${window.location.host}${baseURL}`;
  }
  
  return baseURL;
};

const baseURL = getBaseURL();

// Debug info - logs API configuration on app start
if (typeof window !== 'undefined') {
  console.log('🔧 API Configuration:', {
    apiBaseUrl: env.apiBaseUrl,
    resolvedBaseURL: baseURL,
    isDev: import.meta.env.DEV,
    hostname: window.location.hostname,
  });
}

export const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 30_000,
});

api.interceptors.request.use((config) => {
  const token = storage.get(STORAGE_KEYS.ACCESS_TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    let message = error.response?.data?.message ?? error.message ?? 'Unexpected error, please try again.';

    // Better error messages for common issues
    if (status === 404) {
      message = 'Server endpoint not found. Check your API configuration.';
      console.error('API 404 Error:', {
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        fullURL: `${error.config?.baseURL}${error.config?.url}`,
      });
    } else if (status === 401) {
      storage.remove(STORAGE_KEYS.ACCESS_TOKEN);
      storage.remove(STORAGE_KEYS.USER);
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
      message = 'Session expired, please login again.';
    } else if (status === 403) {
      message = 'You do not have permission to access this resource.';
    } else if (status === 500) {
      message = 'Server error. Please try again later.';
    } else if (!error.response) {
      message = `Network error: ${error.message}. Check your connection and API URL: ${getBaseURL()}`;
      console.error('Network error - Base URL:', getBaseURL());
    }

    // Only show error toast for 5xx errors
    if (status >= 500) {
      toast.error(message);
    }

    return Promise.reject({ status, message, errors: error.response?.data?.errors ?? [] });
  },
);
