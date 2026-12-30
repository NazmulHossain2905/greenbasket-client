// API service modules — one function per backend endpoint

import { api } from '@/lib/utils';

// Utility to upload an image to ImgBB via the backend
export const uploadImage = (file: File) => {
  const fd = new FormData();
  fd.append('image', file);
  return api('/api/upload', { method: 'POST', formData: fd });
};

// Authentication is handled by BetterAuth via @/lib/auth-client (/api/auth/*).

// ---------- Profile / dashboards ----------
export const userAPI = {
  profile: () => api('/api/users/profile'),
  updateProfile: (body) => api('/api/users/profile', { method: 'PUT', body }),
  uploadImage: (file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return api('/api/upload', { method: 'POST', formData: fd });
  },
  adminOverview: () => api('/api/users/admin/overview'),
  adminManagers: () => api('/api/users/admin/managers'),
  toggleManager: (id, status) => api(`/api/users/admin/managers/${id}/status`, { method: 'PATCH', body: { status } }),
  approveManager: (id, body) => api(`/api/users/admin/managers/${id}/approve`, { method: 'PATCH', body }),
  rejectManager: (id) => api(`/api/users/admin/managers/${id}/reject`, { method: 'PATCH' }),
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
      if (v !== undefined && v !== null && v !== '' && v !== 'all') q.set(k, String(v));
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

// ---------- Stripe payments ----------
export const stripeAPI = {
  createCheckout: (orderIds) => api('/api/payments/stripe/checkout', { method: 'POST', body: { orderIds } }),
  status: (sessionId) => api(`/api/payments/stripe/status?session_id=${encodeURIComponent(sessionId)}`),
};

// ---------- AI assistant ----------
export const aiAPI = {
  chat: (message, history) => api('/api/ai/chat', { method: 'POST', body: { message, history } }),
};
