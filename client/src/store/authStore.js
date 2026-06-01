import { create } from 'zustand';

import { authApi } from '../api/auth.api.js';
import { connectSocket, disconnectSocket } from '../lib/socket.js';
import { STORAGE_KEYS, storage } from '../utils/storage.js';

const getStoredSession = () => {
  const user = storage.get(STORAGE_KEYS.USER);
  const accessToken = storage.get(STORAGE_KEYS.ACCESS_TOKEN);

  if (!user || !accessToken) {
    return { user: null, accessToken: null, isAuthenticated: false };
  }

  return { user, accessToken, isAuthenticated: true };
};

const storedSession = getStoredSession();

export const useAuthStore = create((set, get) => ({
  user: storedSession.user,
  accessToken: storedSession.accessToken,
  isAuthenticated: storedSession.isAuthenticated,
  isLoading: false,

  hydrate: () => {
    const session = getStoredSession();
    set(session);

    if (session.isAuthenticated) {
      connectSocket();
    } else {
      disconnectSocket();
    }
  },

  login: async (credentials) => {
    set({ isLoading: true });
    try {
      const response = await authApi.login(credentials);
      // Axios interceptor returns { success, message, data: { user, accessToken, refreshToken } }
      const { data: sessionData } = response;
      get().setSession(sessionData);
      set({ isLoading: false });
      return sessionData.user;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (payload) => {
    set({ isLoading: true });
    try {
      const response = await authApi.register(payload);
      // Axios interceptor returns { success, message, data: { user, accessToken, refreshToken } }
      const { data: sessionData } = response;
      get().setSession(sessionData);
      set({ isLoading: false });
      return sessionData.user;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  setSession: (sessionData) => {
    const { user, accessToken, refreshToken } = sessionData || {};
    if (!user || !accessToken) {
      throw new Error('Invalid session data: missing user or accessToken');
    }
    storage.set(STORAGE_KEYS.USER, user);
    storage.set(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    if (refreshToken) storage.set(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    set({ user, accessToken, isAuthenticated: true, isLoading: false });
    connectSocket();
  },

  logout: () => {
    storage.remove(STORAGE_KEYS.USER);
    storage.remove(STORAGE_KEYS.ACCESS_TOKEN);
    storage.remove(STORAGE_KEYS.REFRESH_TOKEN);
    disconnectSocket();
    set({ user: null, accessToken: null, isAuthenticated: false });
  },
}));
