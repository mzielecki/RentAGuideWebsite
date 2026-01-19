import { api } from './api';

// login user and save token + user info
export async function login(email, password) {
  const { token, user } = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  return user;
}

// register new account
export async function register(email, password) {
  await api('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  return true;
}

// get current user from localStorage
export function getUser() {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

// helper to check if user has ADMIN role
export function isAdmin(user = getUser()) {
  return !!(user && user.roles && user.roles.includes('ADMIN'));
}

// logout: clear localStorage
export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}
