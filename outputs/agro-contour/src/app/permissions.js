export const roles = {
  user: 'User',
  manager: 'Manager',
  admin: 'Administrator',
};

const permissions = {
  addField: ['manager', 'admin'],
  projects: ['manager', 'admin'],
  admin: ['admin'],
};

export function canAccess(role, module) {
  return Object.hasOwn(permissions, module) && permissions[module].includes(role);
}
