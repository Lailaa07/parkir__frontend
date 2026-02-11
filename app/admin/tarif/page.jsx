'use client';

import { useEffect, useState } from 'react';
import { tarifAPI } from '@/services/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import SidebarAdmin from '@/components/SidebarAdmin';

export default function ManageTarifPage() {
  const [tarifs, setTarifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    jenis_kendaraan: 'MOBIL',
    tarif_per_jam: '',
    tarif_per_hari: '',
    keterangan: '',
  });

  useEffect(() => {
    fetchTarifs();
  }, []);

  const fetchTarifs = async () => {
    try {
      setLoading(true);
      const response = await tarifAPI.getAll();
      setTarifs(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTarif = async (e) => {
    e.preventDefault();
    try {
      await tarifAPI.create({
        ...formData,
        tarif_per_jam: parseFloat(formData.tarif_per_jam),
        tarif_per_hari: parseFloat(formData.tarif_per_hari),
      });
      setFormData({
        jenis_kendaraan: 'MOBIL',
        tarif_per_jam: '',
        tarif_per_hari: '',
        keterangan: '',
      });
      setShowForm(false);
      fetchTarifs();
    } catch (err) {
      alert('Gagal tambah tarif: ' + err.message);
    }
  };

  const handleDeleteTarif = async (id) => {
    if (confirm('Yakin ingin hapus tarif ini?')) {
      try {
        await tarifAPI.delete(id);
        fetchTarifs();
      } catch (err) {
        alert('Gagal hapus tarif: ' + err.message);
      }
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
    }).format(amount || 0);
  };

  return (
    <ProtectedRoute requiredRole="ADMIN">
      <div className="flex flex-col h-screen bg-gray-50">
        <Navbar />

        <div className="flex flex-1 overflow-hidden">
          <SidebarAdmin />

          <main className="flex-1 overflow-auto md:ml-0">
            <div className="p-4 md:p-8">
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">💰 Kelola Tarif Parkir</h1>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                >
                  {showForm ? '✕ Batal' : '+ Tambah Tarif'}
                </button>
              </div>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  ⚠️ {error}
                </div>
              )}

              {/* Form Tambah Tarif */}
              {showForm && (
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                  <h2 className="text-xl font-bold mb-4">Tambah Tarif Baru</h2>
                  <form onSubmit={handleAddTarif} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Jenis Kendaraan
                        </label>
                        <select
                          value={formData.jenis_kendaraan}
                          onChange={(e) =>
                            setFormData({ ...formData, jenis_kendaraan: e.target.value })
                          }
                          className="w-full border border-gray-300 rounded-lg px-4 py-2"
                        >
                          <option value="MOBIL">MOBIL</option>
                          <option value="MOTOR">MOTOR</option>
                          <option value="TRUCK">TRUCK</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Tarif Per Jam (Rp)
                        </label>
                        <input
                          type="number"
                          placeholder="5000"
                          value={formData.tarif_per_jam}
                          onChange={(e) =>
                            setFormData({ ...formData, tarif_per_jam: e.target.value })
                          }
                          className="w-full border border-gray-300 rounded-lg px-4 py-2"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Tarif Per Hari (Rp)
                        </label>
                        <input
                          type="number"
                          placeholder="50000"
                          value={formData.tarif_per_hari}
                          onChange={(e) =>
                            setFormData({ ...formData, tarif_per_hari: e.target.value })
                          }
                          className="w-full border border-gray-300 rounded-lg px-4 py-2"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Keterangan
                        </label>
                        <input
                          type="text"
                          placeholder="Tarif untuk mobil"
                          value={formData.keterangan}
                          onChange={(e) =>
                            setFormData({ ...formData, keterangan: e.target.value })
                          }
                          className="w-full border border-gray-300 rounded-lg px-4 py-2"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
                    >
                      Simpan
                    </button>
                  </form>
                </div>
              )}

              {/* Table Tarifs */}
              <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Jenis Kendaraan
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Per Jam
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Per Hari
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Keterangan
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-4 text-center">
                            Loading...
                          </td>
                        </tr>
                      ) : tarifs.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-4 text-center">
                            Tidak ada data tarif
                          </td>
                        </tr>
                      ) : (
                        tarifs.map((tarif) => (
                          <tr key={tarif.id_tarif} className="hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium">{tarif.jenis_kendaraan}</td>
                            <td className="px-6 py-4">{formatCurrency(tarif.tarif_per_jam)}</td>
                            <td className="px-6 py-4">{formatCurrency(tarif.tarif_per_hari)}</td>
                            <td className="px-6 py-4">{tarif.keterangan}</td>
                            <td className="px-6 py-4">
                              <button
                                onClick={() => handleDeleteTarif(tarif.id_tarif)}
                                className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                              >
                                Hapus
                              </button>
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
