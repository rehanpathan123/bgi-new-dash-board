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
      const { data } = await authApi.login(credentials);
      get().setSession(data);
      return data.user;
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (payload) => {
    set({ isLoading: true });
    try {
      const { data } = await authApi.register(payload);
      get().setSession(data);
      return data.user;
    } finally {
      set({ isLoading: false });
    }
  },

  setSession: ({ user, accessToken, refreshToken }) => {
    storage.set(STORAGE_KEYS.USER, user);
    storage.set(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    if (refreshToken) storage.set(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    set({ user, accessToken, isAuthenticated: true });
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
