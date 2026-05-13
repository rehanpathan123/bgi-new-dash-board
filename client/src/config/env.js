export const env = Object.freeze({
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  socketUrl: import.meta.env.VITE_SOCKET_URL ?? window.location.origin,
  appName: import.meta.env.VITE_APP_NAME ?? 'Citizen Grievance System',
  mapCenter: (import.meta.env.VITE_DEFAULT_MAP_CENTER ?? '20.5937,78.9629')
    .split(',')
    .map(Number),
  mapZoom: Number(import.meta.env.VITE_DEFAULT_MAP_ZOOM ?? 5),
});
