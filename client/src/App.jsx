import { useEffect } from 'react';

import { Toaster } from './components/ui/Toaster.jsx';
import { AppRoutes } from './routes/AppRoutes.jsx';
import { useAuthStore } from './store/authStore.js';
import { useThemeStore } from './store/themeStore.js';

export default function App() {
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const hydrateTheme = useThemeStore((s) => s.hydrate);

  useEffect(() => {
    hydrateTheme();
    hydrateAuth();
  }, [hydrateAuth, hydrateTheme]);

  return (
    <>
      <AppRoutes />
      <Toaster />
    </>
  );
}
