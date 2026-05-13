const safe = (fn, fallback = null) => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export const storage = {
  get: (key) => safe(() => JSON.parse(localStorage.getItem(key))),
  set: (key, value) => safe(() => localStorage.setItem(key, JSON.stringify(value))),
  remove: (key) => safe(() => localStorage.removeItem(key)),
  clear: () => safe(() => localStorage.clear()),
};

export const STORAGE_KEYS = Object.freeze({
  ACCESS_TOKEN: 'gr_access_token',
  REFRESH_TOKEN: 'gr_refresh_token',
  USER: 'gr_user',
});
