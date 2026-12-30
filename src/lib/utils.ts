// Shared helpers for the frontend

import { getClientToken } from '@/lib/getClientToken';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Public catalogue reads do not need a token lookup for guests. Everything else
// (manager writes under the same paths, and the protected /api/products/my/store
// listing) must carry the Bearer token, so both method and the /my/ prefix are
// part of the check.
const PUBLIC_PREFIXES = ['/api/products', '/api/categories', '/api/stores'];
const isPublicRead = (path, method) =>
  method.toUpperCase() === 'GET' &&
  !path.startsWith('/api/products/my') &&
  PUBLIC_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`) || path.startsWith(`${p}?`));

export interface ApiRequestOptions {
  method?: string;
  body?: any;
  formData?: FormData;
  signal?: AbortSignal;
}

export interface ApiError extends Error {
  status?: number;
  errors?: string[] | null;
}

// fetch wrapper: sends the short-lived BetterAuth JWT as Authorization: Bearer
// so Express can verify it via JWKS (no long-lived token in localStorage).
export async function api(path: string, { method = 'GET', body, formData, signal }: ApiRequestOptions = {}): Promise<any> {
  const headers: Record<string, string> = {};
  let payload;
  if (formData) {
    payload = formData; // browser sets multipart headers automatically
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  if (!isPublicRead(path, method)) {
    const authorization = await getClientToken();
    if (authorization) headers.Authorization = authorization;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: payload,
    credentials: 'include',
    signal,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok || (data && data.success === false)) {
    const err: ApiError = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.errors = data?.errors || null;
    throw err;
  }
  return data;
}

export const formatBDT = (n) =>
  `৳${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const formatDateTime = (d) =>
  new Date(d).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const ORDER_STATUS_LABEL = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  ready: 'Ready for Delivery',
  'out-for-delivery': 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const ORDER_STATUS_STYLE = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  ready: 'bg-indigo-100 text-indigo-700',
  'out-for-delivery': 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};
