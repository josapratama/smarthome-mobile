import {storage, storageKeys} from './storage';
import {API_BASE_URL, API_PREFIX} from '@env';

const BASE_URL = `${API_BASE_URL}${API_PREFIX}`;

// ─── Types ────────────────────────────────────────────────────────────────────

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  params?: Record<string, any>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

// ─── Token helpers ────────────────────────────────────────────────────────────

const getAccessToken = () => storage.getString(storageKeys.ACCESS_TOKEN);
const getRefreshToken = () => storage.getString('refresh_token');
const getSessionId = () => storage.getNumber('session_id');

const saveTokens = (accessToken: string, refreshToken: string) => {
  storage.set('access_token', accessToken);
  storage.set('refresh_token', refreshToken);
};

const clearTokens = () => {
  storage.delete('access_token');
  storage.delete('refresh_token');
  storage.delete('session_id');
  storage.delete('user');
};

// ─── Refresh logic ────────────────────────────────────────────────────────────

let refreshPromise: Promise<string | null> | null = null;

const tryRefresh = (): Promise<string | null> => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const refreshToken = getRefreshToken();
      const sessionId = getSessionId();
      if (!refreshToken || !sessionId) return null;

      const res = await fetch(`${BASE_URL}/refresh`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({sessionId, refreshToken}),
      });

      if (!res.ok) throw new Error('Refresh failed');
      const json = await res.json();
      saveTokens(json.data.accessToken, json.data.refreshToken);
      return json.data.accessToken as string;
    } catch {
      clearTokens();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

// ─── Core request ─────────────────────────────────────────────────────────────

async function request<T = any>(
  method: Method,
  path: string,
  body?: any,
  opts?: RequestOptions,
): Promise<T> {
  // Build URL with query params
  let url = `${BASE_URL}${path}`;
  if (opts?.params) {
    const qs = Object.entries(opts.params)
      .filter(([, v]) => v !== undefined && v !== null)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');
    if (qs) url += `?${qs}`;
  }

  const token = getAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...opts?.headers,
    ...(token ? {Authorization: `Bearer ${token}`} : {}),
  };

  const init: RequestInit = {
    method,
    headers,
    signal: opts?.signal,
    ...(body !== undefined ? {body: JSON.stringify(body)} : {}),
  };

  let res = await fetch(url, init);

  // Auto-refresh on 401
  if (res.status === 401) {
    const newToken = await tryRefresh();
    if (newToken) {
      headers.Authorization = `Bearer ${newToken}`;
      res = await fetch(url, {...init, headers});
    }
  }

  if (!res.ok) {
    let errMsg = `HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      errMsg = errJson?.error ?? errJson?.message ?? errMsg;
    } catch {}
    throw new Error(errMsg);
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;

  return res.json() as Promise<T>;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export const api = {
  get: <T = any>(url: string, opts?: RequestOptions) =>
    request<T>('GET', url, undefined, opts),

  post: <T = any>(url: string, body?: any, opts?: RequestOptions) =>
    request<T>('POST', url, body, opts),

  put: <T = any>(url: string, body?: any, opts?: RequestOptions) =>
    request<T>('PUT', url, body, opts),

  patch: <T = any>(url: string, body?: any, opts?: RequestOptions) =>
    request<T>('PATCH', url, body, opts),

  delete: <T = any>(url: string, opts?: RequestOptions) =>
    request<T>('DELETE', url, undefined, opts),
};
