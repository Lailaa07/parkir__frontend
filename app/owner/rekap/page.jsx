'use client';

import { useState } from 'react';
import { transaksiAPI } from '@/services/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import SidebarOwner from '@/components/SidebarOwner';

export default function RekapPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalPendapatan, setTotalPendapatan] = useState(0);

  const handleFilter = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      alert('Pilih tanggal awal dan akhir');
      return;
    }

    setLoading(true);
    try {
      const response = await transaksiAPI.getByDateRange(startDate, endDate);
      const trans = response.data || [];
      setTransactions(trans);

      const total = trans.reduce((acc, t) => acc + (t.biaya_parkir || 0), 0);
      setTotalPendapatan(total);
    } catch (err) {
      alert('Gagal ambil data: ' + err.message);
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

  const handlePrint = () => {
    window.print();
  };

  return (
    <ProtectedRoute requiredRole="OWNER">
      <div className="flex flex-col h-screen bg-gray-50">
        <Navbar />

        <div className="flex flex-1 overflow-hidden">
          <SidebarOwner />

          <main className="flex-1 overflow-auto md:ml-0">
            <div className="p-4 md:p-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-8">
                📈 Rekap Transaksi
              </h1>

              {/* Filter Form */}
              <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                <h2 className="text-lg font-bold mb-4">Filter Periode</h2>
                <form onSubmit={handleFilter} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tanggal Awal
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tanggal Akhir
                      </label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                      >
                        🔍 {loading ? 'Loading...' : 'Cari'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* Total Pendapatan */}
              {transactions.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  <div className="bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg shadow-lg p-6 text-white">
                    <p className="text-sm text-emerald-100">Total Pendapatan</p>
                    <p className="text-3xl font-bold mt-2">
                      {formatCurrency(totalPendapatan)}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg shadow-lg p-6 text-white">
                    <p className="text-sm text-blue-100">Jumlah Transaksi</p>
                    <p className="text-3xl font-bold mt-2">{transactions.length}</p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg shadow-lg p-6 text-white">
                    <p className="text-sm text-purple-100">Rata-rata</p>
                    <p className="text-3xl font-bold mt-2">
                      {formatCurrency(totalPendapatan / transactions.length)}
                    </p>
                  </div>
                </div>
              )}

              {/* Table Transaksi */}
              {transactions.length > 0 && (
                <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="text-lg font-bold">Detail Transaksi</h2>
                    <button
                      onClick={handlePrint}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition print:hidden"
                    >
                      🖨️ Cetak
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold">
                            No. Plat
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold">
                            Jenis
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold">
                            Masuk
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold">
                            Keluar
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold">
                            Biaya
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {transactions.map((t, idx) => (
                          <tr key={idx} className="hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium">{t.no_plat}</td>
                            <td className="px-6 py-4">{t.jenis_kendaraan}</td>
                            <td className="px-6 py-4 text-sm">
                              {new Date(t.waktu_masuk).toLocaleString('id-ID')}
                            </td>
                            <td className="px-6 py-4 text-sm">
                              {t.waktu_keluar
                                ? new Date(t.waktu_keluar).toLocaleString('id-ID')
                                : '-'}
                            </td>
                            <td className="px-6 py-4 font-bold">
                              {formatCurrency(t.biaya_parkir || 0)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {transactions.length === 0 && startDate && endDate && !loading && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                  <p className="text-gray-700">Tidak ada data transaksi untuk periode ini</p>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
