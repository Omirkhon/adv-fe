export const roles = {
  user: 'Regular User',
  manager: 'Manager',
  admin: 'Administrator',
};

const permissions = {
  projects: ['manager', 'admin'],
  admin: ['admin'],
};

export function canAccess(role, module) {
  return Object.hasOwn(permissions, module) && permissions[module].includes(role);
}
