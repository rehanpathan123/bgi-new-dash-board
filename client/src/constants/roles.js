export const ROLES = Object.freeze({
  CITIZEN: 'citizen',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
});

export const isAdmin = (role) => role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN;
