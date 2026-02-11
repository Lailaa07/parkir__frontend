'use client';

import { useEffect, useState } from 'react';
import { transaksiAPI } from '@/services/api';
import { getUserFromToken } from '@/utils/auth';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import SidebarPetugas from '@/components/SidebarPetugas';

export default function PetugasDashboard() {
  const [stats, setStats] = useState({
    hariIni: 0,
    totalPendapatan: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recentTransactions, setRecentTransactions] = useState([]);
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

      // Hitung transaksi hari ini
      const today = new Date().toISOString().split('T')[0];
      const todayTransactions = transactions.filter((t) =>
        t.waktu_masuk?.startsWith(today)
      );

      // Hitung total pendapatan (hanya dari transaksi yang sudah selesai/keluar)
      const totalPendapatan = transactions.reduce((acc, t) => {
        const biaya = parseInt(t.biaya_parkir, 10) || 0;
        return acc + (biaya > 0 ? biaya : 0);
      }, 0);

      setStats({
        hariIni: todayTransactions.length,
        totalPendapatan,
      });

      // Ambil 5 transaksi terbaru
      setRecentTransactions(transactions.slice(0, 5));
    } catch (err) {
      setError(err.message || 'Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    const validAmount = parseInt(amount, 10) || 0;
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
    }).format(validAmount);
  };

  return (
    <ProtectedRoute requiredRole="PETUGAS">
      <div className="flex flex-col h-screen bg-gray-50">
        <Navbar />

        <div className="flex flex-1 overflow-hidden">
          <SidebarPetugas />

          {/* Main Content */}
          <main className="flex-1 overflow-auto md:ml-0">
            <div className="p-4 md:p-8">
              {/* Welcome Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">
                  Selamat pagi, {user?.nama_lengkap}! 🌄
                </h1>
                <p className="text-gray-600 mt-2">
                  Kelola transaksi parkir dari sini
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
                {/* Card: Transaksi Hari Ini */}
                <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-lg shadow-lg p-6 text-white">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-green-100 text-sm font-medium">
                        Transaksi Hari Ini
                      </p>
                      <p className="text-4xl font-bold mt-2">
                        {loading ? '...' : stats.hariIni}
                      </p>
                    </div>
                    <span className="text-5xl">🚗</span>
                  </div>
                </div>

                {/* Card: Total Pendapatan */}
                <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg shadow-lg p-6 text-white">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium">
                        Total Pendapatan
                      </p>
                      <p className="text-2xl font-bold mt-2">
                        {loading ? '...' : formatCurrency(stats.totalPendapatan)}
                      </p>
                    </div>
                    <span className="text-5xl">💰</span>
                  </div>
                </div>
              </div>

              {/* Quick Action */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <a
                  href="/petugas/transaksi"
                  className="bg-white rounded-lg shadow-lg p-6 border-t-4 border-green-500 hover:shadow-xl transition"
                >
                  <p className="text-3xl mb-3">🚗➡️</p>
                  <p className="font-bold text-gray-900">Transaksi Parkir</p>
                  <p className="text-xs text-gray-600 mt-2">
                    Input kendaraan masuk/keluar
                  </p>
                </a>

                <a
                  href="/petugas/struk"
                  className="bg-white rounded-lg shadow-lg p-6 border-t-4 border-blue-500 hover:shadow-xl transition"
                >
                  <p className="text-3xl mb-3">🖨️</p>
                  <p className="font-bold text-gray-900">Cetak Struk</p>
                  <p className="text-xs text-gray-600 mt-2">
                    Cetak bukti parkir
                  </p>
                </a>
              </div>

              {/* Recent Transactions */}
              <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-xl font-bold text-gray-900">
                    📋 Transaksi Terakhir
                  </h2>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          No. Plat
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Area
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Masuk
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td colSpan="4" className="px-6 py-4 text-center text-gray-600">
                            Loading...
                          </td>
                        </tr>
                      ) : recentTransactions.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="px-6 py-4 text-center text-gray-600">
                            Belum ada transaksi
                          </td>
                        </tr>
                      ) : (
                        recentTransactions.map((t, idx) => (
                          <tr key={idx} className="hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium text-gray-900">
                              {t.no_plat}
                            </td>
                            <td className="px-6 py-4 text-gray-700">{t.area}</td>
                            <td className="px-6 py-4 text-gray-700 text-sm">
                              {new Date(t.waktu_masuk).toLocaleString('id-ID')}
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  t.waktu_keluar
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-yellow-100 text-yellow-700'
                                }`}
                              >
                                {t.waktu_keluar ? 'Keluar' : 'Parkir'}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
