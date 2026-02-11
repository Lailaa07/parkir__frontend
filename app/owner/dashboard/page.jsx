'use client';

import { useEffect, useState } from 'react';
import { transaksiAPI } from '@/services/api';
import { getUserFromToken } from '@/utils/auth';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import SidebarOwner from '@/components/SidebarOwner';

export default function OwnerDashboard() {
  const [stats, setStats] = useState({
    totalTransaksi: 0,
    totalPendapatan: 0,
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

      // Ambil data transaksi
      const response = await transaksiAPI.getAll();
      const transactions = response.data || [];

      // Hitung total pendapatan
      const totalPendapatan = transactions.reduce(
        (acc, t) => acc + (t.biaya_parkir || 0),
        0
      );

      setStats({
        totalTransaksi: transactions.length,
        totalPendapatan,
      });
    } catch (err) {
      setError(err.message || 'Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
    }).format(amount);
  };

  return (
    <ProtectedRoute requiredRole="OWNER">
      <div className="flex flex-col h-screen bg-gray-50">
        <Navbar />

        <div className="flex flex-1 overflow-hidden">
          <SidebarOwner />

          {/* Main Content */}
          <main className="flex-1 overflow-auto md:ml-0">
            <div className="p-4 md:p-8">
              {/* Welcome Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">
                  Selamat datang, {user?.nama_lengkap}! 👋
                </h1>
                <p className="text-gray-600 mt-2">
                  Pantau pendapatan parkir Anda
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  ⚠️ {error}
                </div>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Card: Total Transaksi */}
                <div className="bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-lg shadow-lg p-6 text-white">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-indigo-100 text-sm font-medium">
                        Total Transaksi
                      </p>
                      <p className="text-4xl font-bold mt-2">
                        {loading ? '...' : stats.totalTransaksi}
                      </p>
                    </div>
                    <span className="text-5xl">📊</span>
                  </div>
                </div>

                {/* Card: Total Pendapatan */}
                <div className="bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg shadow-lg p-6 text-white">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-emerald-100 text-sm font-medium">
                        Total Pendapatan
                      </p>
                      <p className="text-3xl font-bold mt-2">
                        {loading ? '...' : formatCurrency(stats.totalPendapatan)}
                      </p>
                    </div>
                    <span className="text-5xl">💵</span>
                  </div>
                </div>
              </div>

              {/* Quick Action */}
              <div className="mb-8">
                <a
                  href="/owner/rekap"
                  className="block bg-white rounded-lg shadow-lg p-6 border-t-4 border-purple-500 hover:shadow-xl transition"
                >
                  <p className="text-3xl mb-3">📈</p>
                  <p className="font-bold text-gray-900 text-lg">Rekap Transaksi</p>
                  <p className="text-sm text-gray-600 mt-2">
                    Lihat laporan pendapatan berdasarkan periode tanggal
                  </p>
                </a>
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <p className="text-sm text-gray-700">
                  <strong>📌 Info:</strong> Semua data pendapatan otomatis terupdate setiap transaksi parkir
                  yang diselesaikan.
                </p>
              </div>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
