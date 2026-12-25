// API service modules — one function per backend endpoint

import { api } from '@/lib/utils';

// ---------- Auth ----------
export const authAPI = {
  register: (body) => api('/api/auth/register', { method: 'POST', body }),
  login: (body) => api('/api/auth/login', { method: 'POST', body }),
  googleLogin: (idToken) => api('/api/auth/google', { method: 'POST', body: { idToken } }),
  logout: () => api('/api/auth/logout', { method: 'POST' }),
  me: () => api('/api/auth/me'),
  forgotPassword: (email) => api('/api/auth/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (body) => api('/api/auth/reset-password', { method: 'POST', body }),
};

// ---------- Profile / dashboards ----------
export const userAPI = {
  profile: () => api('/api/users/profile'),
  updateProfile: (body) => api('/api/users/profile', { method: 'PUT', body }),
  adminOverview: () => api('/api/users/admin/overview'),
  adminManagers: () => api('/api/users/admin/managers'),
  toggleManager: (id, status) => api(`/api/users/admin/managers/${id}/status`, { method: 'PATCH', body: { status } }),
  transactionsChart: () => api('/api/users/admin/transactions-chart'),
  managerOverview: () => api('/api/users/manager/overview'),
  customerOverview: () => api('/api/users/customer/overview'),
};

// ---------- Public catalogue ----------
export const catalogAPI = {
  categories: () => api('/api/categories'),
  stores: () => api('/api/stores'),
  products: (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'all') q.set(k, v);
    });
    return api(`/api/products?${q.toString()}`);
  },
  featured: () => api('/api/products/featured'),
  offers: () => api('/api/products/offers'),
  product: (id) => api(`/api/products/${id}`),
};

// ---------- Manager products ----------
export const managerAPI = {
  myStore: () => api('/api/products/my/store'),
  createProduct: (body) => api('/api/products', { method: 'POST', body }),
  updateProduct: (id, body) => api(`/api/products/${id}`, { method: 'PUT', body }),
  deleteProduct: (id) => api(`/api/products/${id}`, { method: 'DELETE' }),
  storeOrders: () => api('/api/orders/store'),
  updateOrderStatus: (id, status) => api(`/api/orders/${id}/status`, { method: 'PATCH', body: { status } }),
  uploadImage: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return api('/api/upload', { method: 'POST', formData: fd });
  },
};

// ---------- Customer orders ----------
export const orderAPI = {
  create: (body) => api('/api/orders', { method: 'POST', body }),
  myOrders: () => api('/api/orders/my'),
  cancel: (id) => api(`/api/orders/my/${id}/cancel`, { method: 'PATCH' }),
};

// ---------- Admin transactions ----------
export const adminAPI = {
  transactions: (status) => api(`/api/transactions${status && status !== 'all' ? `?status=${status}` : ''}`),
};

// ---------- AI assistant ----------
export const aiAPI = {
  chat: (message, history) => api('/api/ai/chat', { method: 'POST', body: { message, history } }),
};
