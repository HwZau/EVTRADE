const DEFAULT_BASE = (import.meta as any)?.env?.VITE_API_BASE || 'http://localhost:5154/api';

export const API_BASE = DEFAULT_BASE;

function buildUrl(path: string) {
  if (path.startsWith('http')) return path;
  // ensure single slash between base and path
  return `${API_BASE.replace(/\/+$/,'')}/${path.replace(/^\/+/, '')}`;
}

async function handleRes(res: Response) {
  const txt = await res.text().catch(() => '');
  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') && txt ? JSON.parse(txt) : txt;
  if (!res.ok) {
    if (res.status === 401) {
      // Clear invalid token
      localStorage.removeItem('auth_token');
      // Let the calling code know this was an auth error so it can redirect
      throw new Error('HTTP 401 Unauthorized');
    }
    // Create an error object with response details
    const error = new Error(`HTTP ${res.status} ${res.statusText} ${typeof body === 'string' ? body : JSON.stringify(body)}`);
    (error as any).response = { status: res.status, data: body };
    throw error;
  }
  return body;
}

export async function get<T = unknown>(path: string): Promise<T> {
  const url = buildUrl(path);
  const token = localStorage.getItem('auth_token');
  const res = await fetch(url, { 
    method: 'GET', 
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: 'include' 
  });
  return handleRes(res) as Promise<T>;
}

export async function post<T = unknown>(path: string, payload?: unknown): Promise<T> {
  const url = buildUrl(path);
  const token = localStorage.getItem('auth_token');
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: payload === undefined ? undefined : JSON.stringify(payload),
    credentials: 'include',
  });
  return handleRes(res) as Promise<T>;
}

export async function put<T = unknown>(path: string, payload?: unknown): Promise<T> {
  const url = buildUrl(path);
  const token = localStorage.getItem('auth_token');
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: payload === undefined ? undefined : JSON.stringify(payload),
    credentials: 'include',
  });
  return handleRes(res) as Promise<T>;
}

export async function del<T = unknown>(path: string): Promise<T> {
  const url = buildUrl(path);
  const token = localStorage.getItem('auth_token');
  const res = await fetch(url, {
    method: 'DELETE',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: 'include',
  });
  return handleRes(res) as Promise<T>;
}

export default { API_BASE, get, post, put, del };
