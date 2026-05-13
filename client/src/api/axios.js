import axios from 'axios';
import toast from 'react-hot-toast';

import { env } from '../config/env.js';
import { STORAGE_KEYS, storage } from '../utils/storage.js';

export const api = axios.create({
  baseURL: env.apiBaseUrl,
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
    const message =
      error.response?.data?.message ?? error.message ?? 'Unexpected error, please try again.';

    if (status === 401) {
      storage.remove(STORAGE_KEYS.ACCESS_TOKEN);
      storage.remove(STORAGE_KEYS.USER);
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }

    if (status >= 500) toast.error(message);

    return Promise.reject({ status, message, errors: error.response?.data?.errors ?? [] });
  },
);
