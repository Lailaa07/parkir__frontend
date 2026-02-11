/**
 * Utility untuk menangani authentication
 * Menyimpan, mengambil, dan menghapus token JWT
 */

// Menyimpan token ke localStorage
export const saveToken = (token) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('token', token);
  }
};

// Mengambil token dari localStorage
export const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};

// Menghapus token dari localStorage (logout)
export const removeToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
  }
};

// Decode JWT tanpa library (hanya mengambil payload)
export const decodeToken = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    return null;
  }
};

// Mendapatkan data user dari token
export const getUserFromToken = () => {
  if (typeof window !== 'undefined') {
    const token = getToken();
    if (token) {
      return decodeToken(token);
    }
  }
  return null;
};

// Mengecek apakah user sudah login
export const isAuthenticated = () => {
  const token = getToken();
  if (!token) return false;

  const user = decodeToken(token);
  return user !== null;
};

// Mengecek apakah user memiliki role tertentu
export const hasRole = (requiredRole) => {
  const user = getUserFromToken();
  if (!user) return false;
  return user.role === requiredRole;
};
