import { storage, storageKeys } from './storage';
import { API_BASE_URL, API_PREFIX } from '@env';

const BASE_URL = `${API_BASE_URL}${API_PREFIX}`;
console.log('[API] BASE_URL:', BASE_URL);

// ─── Types ────────────────────────────────────────────────────────────────────

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  params?: Record<string, any>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

// ─── Token helpers ────────────────────────────────────────────────────────────

const getAccessToken = () => {
  const key = storageKeys.ACCESS_TOKEN;
  const token = storage.getString(key);
  console.log(
    `[API] getAccessToken: key="${key}", token=${token ? 'EXISTS' : 'MISSING'}`,
  );
  return token;
};
const getRefreshToken = () => storage.getString(storageKeys.REFRESH_TOKEN);
const getSessionId = () => storage.getNumber(storageKeys.SESSION_ID);

let _onTokenUpdate:
  | ((accessToken: string, refreshToken: string) => void)
  | null = null;
export const setTokenUpdateListener = (
  fn: (acc: string, ref: string) => void,
) => {
  _onTokenUpdate = fn;
};

const saveTokens = (accessToken: string, refreshToken: string) => {
  console.log('[API] saveTokens: updating individual keys');
  storage.set(storageKeys.ACCESS_TOKEN, accessToken);
  storage.set(storageKeys.REFRESH_TOKEN, refreshToken);
  _onTokenUpdate?.(accessToken, refreshToken);
};

const clearTokens = () => {
  console.log('[API] clearTokens: removing all auth data');
  storage.delete(storageKeys.ACCESS_TOKEN);
  storage.delete(storageKeys.REFRESH_TOKEN);
  storage.delete(storageKeys.SESSION_ID);
  storage.delete('auth-storage');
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, refreshToken }),
      });

      if (!res.ok) throw new Error('Refresh failed');
      const json = await res.json();
      const { accessToken: newAccess, refreshToken: newRefresh } = json.data;
      saveTokens(newAccess, newRefresh);
      return newAccess as string;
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
  let url = `${BASE_URL}${path}`;
  console.log(`[API] request: ${method} ${path}`);

  if (opts?.params) {
    const searchParams = new URLSearchParams();
    Object.entries(opts.params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        searchParams.append(k, String(v));
      }
    });
    const qs = searchParams.toString();
    if (qs) url += `?${qs}`;
  }

  const getHeaders = (token?: string | null) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...opts?.headers,
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  };

  const initialToken = getAccessToken();
  const init: RequestInit = {
    method,
    headers: getHeaders(initialToken),
    signal: opts?.signal,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };

  let res = await fetch(url, init);
  console.log(`[API] response: ${res.status} for ${path}`);

  // Auto-refresh on 401
  if (res.status === 401) {
    console.log('[API] 401 detected, attempting refresh...');
    const newToken = await tryRefresh();
    if (newToken) {
      console.log('[API] Refresh successful, retrying request...');
      res = await fetch(url, {
        ...init,
        headers: getHeaders(newToken),
      });
      console.log(`[API] retry response: ${res.status} for ${path}`);
    } else {
      console.log('[API] Refresh failed or token not found');
    }
  }

  if (!res.ok) {
    let errMsg = `HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      errMsg = errJson?.error ?? errJson?.message ?? errMsg;
    } catch {
      // res.json() failed or wasn't JSON
    }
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
