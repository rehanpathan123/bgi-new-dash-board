6// Determine API base URL - handles both development and production
const getApiBaseUrl = () => {
  // 0. Check for debug/override via URL parameter or localStorage
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const debugApi = params.get('apiUrl') || localStorage.getItem('DEBUG_API_URL');
    if (debugApi) {
      console.log('🔧 Using DEBUG API URL from:', debugApi.includes('?') ? 'URL param' : 'localStorage');
      return debugApi;
    }
  }
  
  // 1. Use explicit env variable if set
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (envUrl && envUrl.trim()) {
    // Normalize: if user provided base URL without /api/v1, append it
    try {
      const url = new URL(envUrl);
      // Ensure pathname ends with /api/v1
      if (!url.pathname.endsWith('/api/v1')) {
        // Remove trailing slash(es) then append
        url.pathname = (`${url.pathname || ''}`.replace(/\/+$/, '') + '/api/v1').replace(/\/+/, '/');
      }
      return url.toString().replace(/\/$/, '');
    } catch (e) {
      // If envUrl is a relative path (like /api/v1) or invalid absolute, handle simply
      if (envUrl.startsWith('/')) return envUrl.replace(/\/$/, '') || '/api/v1';
      return envUrl;
    }
  }
  
  // 2. Development environment
  if (import.meta.env.DEV) {
    return 'http://localhost:8080/api/v1';
  }
  
  // 3. Production: assume API is on same domain at /api/v1
  // This works if frontend and backend are served from same domain
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}/api/v1`;
};

const getSocketUrl = () => {
  // 1. Use explicit env variable if set
  const socketEnv = import.meta.env.VITE_SOCKET_URL;
  if (socketEnv && socketEnv.trim()) {
    return socketEnv.replace(/\/$/, '');
  }
  
  // 2. Development
  if (import.meta.env.DEV) {
    return 'http://localhost:8080';
  }
  
  // 3. Production - use the API base URL (without /api/v1)
  const apiUrl = getApiBaseUrl();
  try {
    const url = new URL(apiUrl, typeof window !== 'undefined' ? window.location.origin : undefined);
    // Remove the /api/v1 suffix if present
    url.pathname = url.pathname.replace(/\/api\/v1\/?$/, '');
    return url.toString().replace(/\/$/, '');
  } catch (e) {
    // Fallback: simple remove suffix
    return apiUrl.replace(/\/api\/v1\/?$/, '');
  }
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
