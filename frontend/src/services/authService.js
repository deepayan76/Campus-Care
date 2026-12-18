import { apiRequest } from './apiClient';

export async function registerAccount(payload) {
  const res = await apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
    auth: false,
  });
  return res.data;
}

export async function loginAccount(payload) {
  const res = await apiRequest('/auth/login', {
    method: 'POST',
    body: payload,
    auth: false,
  });
  return res.data;
}

export async function fetchCurrentUser() {
  const res = await apiRequest('/auth/me');
  return res.data.user;
}

export function getHomePathForRole(role) {
  switch (role) {
    case 'DEPT_ADMIN':
      return '/admin';
    case 'TEAM_MEMBER':
      return '/team';
    case 'USER':
      return '/dashboard';
    default:
      return '/';
  }
}
