'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authAPI } from '@/services/api';
import { saveToken } from '@/utils/auth';

export default function LoginPage() {
  const router = useRouter();
  
  // State untuk form
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Handle submit login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validasi input
      if (!username || !password) {
        setError('Username dan password harus diisi');
        setLoading(false);
        return;
      }

      // Kirim request login ke backend
      const response = await authAPI.login(username, password);

      // Simpan token ke localStorage
      saveToken(response.token);

      // Redirect berdasarkan role
      const user = response.user;
      if (user.role === 'ADMIN') {
        router.push('/admin/dashboard');
      } else if (user.role === 'PETUGAS') {
        router.push('/petugas/dashboard');
      } else if (user.role === 'OWNER') {
        router.push('/owner/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Login gagal, periksa username dan password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 p-4">
      <div className="w-full max-w-md">
        {/* Card Login */}
        <div className="bg-white rounded-lg shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-8 text-center">
            <h1 className="text-3xl font-bold text-white mb-2">🅿️ PARKIR</h1>
            <p className="text-blue-100 text-sm">Sistem Manajemen Parkir</p>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Username */}
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  disabled={loading}
                />
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  ⚠️ {error}
                </div>
              )}

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-2.5 rounded-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Memproses...' : 'Login'}
              </button>
            </form>

            {/* Info */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-gray-600 font-semibold mb-2">📝 Demo Account:</p>
              <p className="text-xs text-gray-600 mb-1">
                <strong>Admin:</strong> admin / password123
              </p>
              <p className="text-xs text-gray-600 mb-1">
                <strong>Petugas:</strong> petugas / password123
              </p>
              <p className="text-xs text-gray-600">
                <strong>Owner:</strong> owner / password123
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-8 py-4 border-t border-gray-200 text-center">
            <p className="text-xs text-gray-600">
              © 2024 Sistem Parkir • Versi 1.0
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
