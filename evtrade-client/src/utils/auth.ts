import { post, get } from './api';
import favoritesApi from './favoritesApi';

export type AuthResult = {
  success: boolean;
  message?: string;
  token?: string;
  user?: {
    id: number;
    email: string;
    phoneNumber: string;
    fullName: string;
    createdAt: string;
  };
};

export async function login(email: string, password: string) {
  const res = (await post<AuthResult>('/auth/login', { email, password })) as AuthResult;
  if (res?.success && res.token) {
    // Clear any existing auth data first
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    
    // Set new auth data
    localStorage.setItem('auth_token', res.token);
    // If server returned user in login response, save it. Otherwise try to fetch profile.
    if (res.user) {
      localStorage.setItem('auth_user', JSON.stringify(res.user));
    } else {
      try {
        // fetch the current user profile
        const me = await get('/auth/me');
        if (me) localStorage.setItem('auth_user', JSON.stringify(me));
      } catch (err) {
        // ignore - we still have token and can fetch later
      }
    }

    // Notify the app that auth state changed (so contexts can refresh)
    try { window.dispatchEvent(new Event('auth-change')); } catch {}
    
    // sync any offline favorites to server after login
    try {
      favoritesApi.syncFavoritesToServer().catch(() => { /* ignore */ });
    } catch {}
  }
  return res;
}
export async function register(data: { fullName: string; email: string; password: string; phoneNumber: string }) {
  const res = (await post<AuthResult>('api/auth/register', data)) as AuthResult;
  if (res?.success && res.token) {
    localStorage.setItem('auth_token', res.token);
    if (res.user) localStorage.setItem('auth_user', JSON.stringify(res.user));
  }
  return res;
}

export function logout() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
  // notify app that auth state changed
  try { window.dispatchEvent(new Event('auth-change')); } catch {}
}

export function isTokenExpired(token: string) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const exp = payload.exp * 1000; // Convert to milliseconds
    return Date.now() >= exp;
  } catch {
    return true; // If we can't decode the token, consider it expired
  }
}

export function getToken() {
  const token = localStorage.getItem('auth_token');
  if (!token || isTokenExpired(token)) {
    // Clear invalid/expired token
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    return null;
  }
  return token;
}

export function getUser() {
  try {
    const s = localStorage.getItem('auth_user');
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

export async function checkEmailAvailable(email: string): Promise<boolean> {
  try {
    const res = await post<AuthResult>('/auth/check-email', { email });
    return res.success;
  } catch (err) {
    // If the endpoint doesn't exist, we'll try registration anyway
    return true;
  }
}

export default { login, register, logout, getToken, getUser, checkEmailAvailable };
