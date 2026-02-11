'use client';

import { useEffect, useState } from 'react';
import { userAPI, tarifAPI, areaAPI, kendaraanAPI } from '@/services/api';
import { getUserFromToken } from '@/utils/auth';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import SidebarAdmin from '@/components/SidebarAdmin';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTarifs: 0,
    totalAreas: 0,
    totalVehicles: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = getUserFromToken();
    setUser(userData);
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');

      // Ambil data dari API
      const [usersRes, tarifsRes, areasRes, vehiclesRes] = await Promise.all([
        userAPI.getAll(),
        tarifAPI.getAll(),
        areaAPI.getAll(),
        kendaraanAPI.getAll(),
      ]);

      // Ekstrak array dari response
      const userData = Array.isArray(usersRes.data) ? usersRes.data : usersRes.data?.data || [];
      const tarifData = Array.isArray(tarifsRes.data) ? tarifsRes.data : tarifsRes.data?.data || [];
      const areaData = Array.isArray(areasRes.data) ? areasRes.data : areasRes.data?.data || [];
      const vehicleData = Array.isArray(vehiclesRes.data) ? vehiclesRes.data : vehiclesRes.data?.data || [];

      setStats({
        totalUsers: userData.length,
        totalTarifs: tarifData.length,
        totalAreas: areaData.length,
        totalVehicles: vehicleData.length,
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
      setError(err.message || 'Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute requiredRole="ADMIN">
      <div className="flex flex-col h-screen bg-gray-50">
        <Navbar />

        <div className="flex flex-1 overflow-hidden">
          <SidebarAdmin />

          {/* Main Content */}
          <main className="flex-1 overflow-auto md:ml-0">
            <div className="p-4 md:p-8">
              {/* Welcome Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">
                  Selamat datang, {user?.nama_lengkap}! 👋
                </h1>
                <p className="text-gray-600 mt-2">
                  Kelola sistem parkir dari dashboard ini
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  ⚠️ {error}
                </div>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Card: Total Users */}
                <div className="bg-white rounded-lg shadow-lg p-6 border-t-4 border-blue-500">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium">Total User</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">
                        {loading ? '...' : stats.totalUsers}
                      </p>
                    </div>
                    <span className="text-4xl">👥</span>
                  </div>
                </div>

                {/* Card: Total Tarifs */}
                <div className="bg-white rounded-lg shadow-lg p-6 border-t-4 border-green-500">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium">Total Tarif</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">
                        {loading ? '...' : stats.totalTarifs}
                      </p>
                    </div>
                    <span className="text-4xl">💰</span>
                  </div>
                </div>

                {/* Card: Total Areas */}
                <div className="bg-white rounded-lg shadow-lg p-6 border-t-4 border-yellow-500">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium">Total Area</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">
                        {loading ? '...' : stats.totalAreas}
                      </p>
                    </div>
                    <span className="text-4xl">🅿️</span>
                  </div>
                </div>

                {/* Card: Total Vehicles */}
                <div className="bg-white rounded-lg shadow-lg p-6 border-t-4 border-purple-500">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium">Total Kendaraan</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">
                        {loading ? '...' : stats.totalVehicles}
                      </p>
                    </div>
                    <span className="text-4xl">🚗</span>
                  </div>
                </div>
              </div>

              {/* Quick Access Menu */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  📌 Akses Cepat
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <a
                    href="/admin/users"
                    className="p-4 border border-gray-300 rounded-lg hover:bg-blue-50 hover:border-blue-500 transition cursor-pointer"
                  >
                    <p className="text-2xl mb-2">👥</p>
                    <p className="font-semibold text-gray-900">Kelola User</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Tambah, ubah, atau hapus user
                    </p>
                  </a>

                  <a
                    href="/admin/tarif"
                    className="p-4 border border-gray-300 rounded-lg hover:bg-green-50 hover:border-green-500 transition cursor-pointer"
                  >
                    <p className="text-2xl mb-2">💰</p>
                    <p className="font-semibold text-gray-900">Kelola Tarif</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Atur harga parkir
                    </p>
                  </a>

                  <a
                    href="/admin/area"
                    className="p-4 border border-gray-300 rounded-lg hover:bg-yellow-50 hover:border-yellow-500 transition cursor-pointer"
                  >
                    <p className="text-2xl mb-2">🅿️</p>
                    <p className="font-semibold text-gray-900">Kelola Area</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Atur area parkir
                    </p>
                  </a>

                  <a
                    href="/admin/kendaraan"
                    className="p-4 border border-gray-300 rounded-lg hover:bg-purple-50 hover:border-purple-500 transition cursor-pointer"
                  >
                    <p className="text-2xl mb-2">🚗</p>
                    <p className="font-semibold text-gray-900">Kelola Kendaraan</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Lihat daftar kendaraan
                    </p>
                  </a>

                  <a
                    href="/admin/logs"
                    className="p-4 border border-gray-300 rounded-lg hover:bg-pink-50 hover:border-pink-500 transition cursor-pointer"
                  >
                    <p className="text-2xl mb-2">📋</p>
                    <p className="font-semibold text-gray-900">Log Aktivitas</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Lihat riwayat aktivitas user
                    </p>
                  </a>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
