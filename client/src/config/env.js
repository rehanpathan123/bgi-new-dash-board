// Determine API base URL - handles both development and production
const getApiBaseUrl = () => {
  // 1. Use explicit env variable if set (MUST be set for Render production)
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  
  // 2. Development environment
  if (import.meta.env.DEV) {
    return 'http://localhost:8080/api/v1';
  }
  
  // 3. Production fallback (only works if API is on same domain with /api/v1 prefix)
  // NOTE: For Render with separate services, VITE_API_BASE_URL MUST be set!
  return `${window.location.protocol}//${window.location.host}/api/v1`;
};

const getSocketUrl = () => {
  // 1. Use explicit env variable if set
  if (import.meta.env.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }
  
  // 2. Development
  if (import.meta.env.DEV) {
    return 'http://localhost:8080';
  }
  
  // 3. Production - use the API base URL (without /api/v1)
  const apiUrl = getApiBaseUrl();
  return apiUrl.replace('/api/v1', '');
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
