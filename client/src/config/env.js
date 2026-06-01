// Determine API base URL - handles both development and production
const getApiBaseUrl = () => {
  // 1. Use explicit env variable if set
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  
  // 2. In production (non-localhost), use current origin with /api/v1
  if (typeof window !== 'undefined' && !window.location.hostname.includes('localhost')) {
    return `${window.location.protocol}//${window.location.host}/api/v1`;
  }
  
  // 3. Default to relative path for development
  return '/api/v1';
};

const getSocketUrl = () => {
  // 1. Use explicit env variable if set
  if (import.meta.env.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }
  
  // 2. Default to current origin
  return typeof window !== 'undefined' ? window.location.origin : 'http://localhost:8080';
};

export const env = Object.freeze({
  apiBaseUrl: getApiBaseUrl(),
  socketUrl: getSocketUrl(),
  appName: import.meta.env.VITE_APP_NAME ?? 'Citizen Grievance System',
  mapCenter: (import.meta.env.VITE_DEFAULT_MAP_CENTER ?? '20.5937,78.9629')
    .split(',')
    .map(Number),
  mapZoom: Number(import.meta.env.VITE_DEFAULT_MAP_ZOOM ?? 5),
});
