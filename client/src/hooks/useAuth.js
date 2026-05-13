import { useAuthStore } from '../store/authStore.js';

export const useAuth = () =>
  useAuthStore((s) => ({
    user: s.user,
    isAuthenticated: s.isAuthenticated,
    isLoading: s.isLoading,
    login: s.login,
    register: s.register,
    logout: s.logout,
  }));
