import { useThemeStore } from '../store/themeStore.js';

export const useTheme = () => ({
  preference: useThemeStore((s) => s.preference),
  resolved: useThemeStore((s) => s.resolved),
  setPreference: useThemeStore((s) => s.setPreference),
  toggle: useThemeStore((s) => s.toggle),
});
