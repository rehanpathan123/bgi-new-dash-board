import { create } from 'zustand';

const STORAGE_KEY = 'gr_theme';

const resolveSystem = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';

const applyDomTheme = (theme) => {
  if (typeof document === 'undefined') return;
  const resolved = theme === 'system' ? resolveSystem() : theme;
  document.documentElement.classList.toggle('dark', resolved === 'dark');
};

export const useThemeStore = create((set, get) => ({
  /** 'light' | 'dark' | 'system' */
  preference: 'system',
  /** the actually applied theme ('light' | 'dark') */
  resolved: 'light',

  hydrate: () => {
    if (typeof window === 'undefined') return;
    const saved = localStorage.getItem(STORAGE_KEY);
    const pref = saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
    const resolved = pref === 'system' ? resolveSystem() : pref;
    set({ preference: pref, resolved });
    applyDomTheme(pref);

    // React to OS theme changes when in 'system' mode
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (get().preference !== 'system') return;
      const r = resolveSystem();
      set({ resolved: r });
      applyDomTheme('system');
    };
    mq.addEventListener?.('change', onChange);
  },

  setPreference: (preference) => {
    localStorage.setItem(STORAGE_KEY, preference);
    const resolved = preference === 'system' ? resolveSystem() : preference;
    set({ preference, resolved });
    applyDomTheme(preference);
  },

  toggle: () => {
    const next = get().resolved === 'dark' ? 'light' : 'dark';
    get().setPreference(next);
  },
}));
