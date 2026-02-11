/**
 * Service API untuk komunikasi dengan backend
 * Handle semua HTTP request ke backend
 */

import { getToken, removeToken } from '@/utils/auth';

// Base URL backend - ubah sesuai dengan backend kamu
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Membuat request dengan header Authorization
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Jika response 401 (unauthorized), hapus token, redirect, dan stop
  if (response.status === 401) {
    removeToken();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    throw new Error('Unauthorized');
  }

  // Try to parse JSON when possible, otherwise fall back to text
  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch (e) {
      data = null;
    }
  } else {
    try {
      data = await response.text();
    } catch (e) {
      data = null;
    }
  }

  if (!response.ok) {
    const statusPart = ` [${response.status} ${response.statusText}]`;
    let errMsg = 'Terjadi kesalahan';

    if (data) {
      if (typeof data === 'object' && data.message) {
        errMsg = data.message;
      } else if (typeof data === 'string' && data.trim()) {
        errMsg = data;
      }
    } else if (response.statusText) {
      errMsg = response.statusText;
    }

    throw new Error(errMsg + statusPart);
  }

  return data;
};

// ============================================
// AUTH ENDPOINTS
// ============================================

export const authAPI = {
  // Login
  login: (username, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  // Logout
  logout: () =>
    apiRequest('/auth/logout', {
      method: 'POST',
    }),
};

// ============================================
// USER ENDPOINTS
// ============================================

export const userAPI = {
  // Ambil semua user
  getAll: () => apiRequest('/users'),

  // Ambil user berdasarkan ID
  getById: (id) => apiRequest(`/users/${id}`),

  // Buat user baru
  create: (userData) =>
    apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  // Update user
  update: (id, userData) =>
    apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    }),

  // Hapus user
  delete: (id) =>
    apiRequest(`/users/${id}`, {
      method: 'DELETE',
    }),
};

// ============================================
// TARIF PARKIR ENDPOINTS
// ============================================

export const tarifAPI = {
  // Ambil semua tarif
  getAll: () => apiRequest('/tarif'),

  // Ambil tarif berdasarkan ID
  getById: (id) => apiRequest(`/tarif/${id}`),

  // Buat tarif baru
  create: (tarifData) =>
    apiRequest('/tarif', {
      method: 'POST',
      body: JSON.stringify(tarifData),
    }),

  // Update tarif
  update: (id, tarifData) =>
    apiRequest(`/tarif/${id}`, {
      method: 'PUT',
      body: JSON.stringify(tarifData),
    }),

  // Hapus tarif
  delete: (id) =>
    apiRequest(`/tarif/${id}`, {
      method: 'DELETE',
    }),
};

// ============================================
// AREA PARKIR ENDPOINTS
// ============================================

export const areaAPI = {
  // Ambil semua area
  getAll: () => apiRequest('/area'),

  // Ambil area berdasarkan ID
  getById: (id) => apiRequest(`/area/${id}`),

  // Buat area baru
  create: (areaData) =>
    apiRequest('/area', {
      method: 'POST',
      body: JSON.stringify(areaData),
    }),

  // Update area
  update: (id, areaData) =>
    apiRequest(`/area/${id}`, {
      method: 'PUT',
      body: JSON.stringify(areaData),
    }),

  // Hapus area
  delete: (id) =>
    apiRequest(`/area/${id}`, {
      method: 'DELETE',
    }),
};

// ============================================
// KENDARAAN ENDPOINTS
// ============================================

export const kendaraanAPI = {
  // Ambil semua kendaraan
  getAll: () => apiRequest('/vehicle'),

  // Ambil kendaraan berdasarkan ID
  getById: (id) => apiRequest(`/vehicle/${id}`),

  // Buat kendaraan baru
  create: (vehicleData) =>
    apiRequest('/vehicle', {
      method: 'POST',
      body: JSON.stringify(vehicleData),
    }),

  // Update kendaraan
  update: (id, vehicleData) =>
    apiRequest(`/vehicle/${id}`, {
      method: 'PUT',
      body: JSON.stringify(vehicleData),
    }),

  // Hapus kendaraan
  delete: (id) =>
    apiRequest(`/vehicle/${id}`, {
      method: 'DELETE',
    }),
};

// ============================================
// TRANSAKSI ENDPOINTS
// ============================================

export const transaksiAPI = {
  // Ambil semua transaksi
  getAll: () => apiRequest('/transaction'),

  // Ambil transaksi berdasarkan ID
  getById: (id) => apiRequest(`/transaction/${id}`),

  // Ambil semua area parkir (untuk dropdown)
  getAreas: () => apiRequest('/area'),

  // Buat transaksi baru (kendaraan masuk)
  create: (transactionData) =>
    apiRequest('/transaction', {
      method: 'POST',
      body: JSON.stringify(transactionData),
    }),

  // Update transaksi (kendaraan keluar)
  update: (id, transactionData) =>
    apiRequest(`/transaction/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transactionData),
    }),

  // Hapus transaksi
  delete: (id) =>
    apiRequest(`/transaction/${id}`, {
      method: 'DELETE',
    }),

  // Ambil transaksi dengan filter tanggal
  getByDateRange: (startDate, endDate) =>
    apiRequest(`/transaction?startDate=${startDate}&endDate=${endDate}`),
};

// ============================================
// LOG AKTIVITAS ENDPOINTS
// ============================================

export const logAPI = {
  // Ambil semua log
  getAll: () => apiRequest('/log'),

  // Ambil log dengan filter
  getByUser: (userId) => apiRequest(`/log?userId=${userId}`),
};
