'use client';

import { useEffect, useState } from 'react';
import { kendaraanAPI } from '@/services/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import SidebarAdmin from '@/components/SidebarAdmin';

export default function ManageKendaraanPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    no_plat: '',
    jenis_kendaraan: 'MOBIL',
    warna: '',
    pemilik: '',
  });

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const response = await kendaraanAPI.getAll();
      setVehicles(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    try {
      await kendaraanAPI.create(formData);
      setFormData({
        no_plat: '',
        jenis_kendaraan: 'MOBIL',
        warna: '',
        pemilik: '',
      });
      setShowForm(false);
      fetchVehicles();
    } catch (err) {
      alert('Gagal tambah kendaraan: ' + err.message);
    }
  };

  const handleDeleteVehicle = async (id) => {
    if (confirm('Yakin ingin hapus kendaraan ini?')) {
      try {
        await kendaraanAPI.delete(id);
        fetchVehicles();
      } catch (err) {
        alert('Gagal hapus kendaraan: ' + err.message);
      }
    }
  };

  const getVehicleEmoji = (jenis) => {
    switch (jenis) {
      case 'MOTOR':
        return '🏍️';
      case 'TRUCK':
        return '🚚';
      default:
        return '🚗';
    }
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
                <h1 className="text-3xl font-bold text-gray-900">🚗 Kelola Kendaraan</h1>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                >
                  {showForm ? '✕ Batal' : '+ Tambah Kendaraan'}
                </button>
              </div>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  ⚠️ {error}
                </div>
              )}

              {/* Form Tambah Kendaraan */}
              {showForm && (
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                  <h2 className="text-xl font-bold mb-4">Tambah Kendaraan Baru</h2>
                  <form onSubmit={handleAddVehicle} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="No Plat (B 1234 ABC)"
                        value={formData.no_plat}
                        onChange={(e) =>
                          setFormData({ ...formData, no_plat: e.target.value })
                        }
                        className="border border-gray-300 rounded-lg px-4 py-2"
                        required
                      />
                      <select
                        value={formData.jenis_kendaraan}
                        onChange={(e) =>
                          setFormData({ ...formData, jenis_kendaraan: e.target.value })
                        }
                        className="border border-gray-300 rounded-lg px-4 py-2"
                      >
                        <option value="MOBIL">🚗 MOBIL</option>
                        <option value="MOTOR">🏍️ MOTOR</option>
                        <option value="TRUCK">🚚 TRUCK</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Warna"
                        value={formData.warna}
                        onChange={(e) =>
                          setFormData({ ...formData, warna: e.target.value })
                        }
                        className="border border-gray-300 rounded-lg px-4 py-2"
                      />
                      <input
                        type="text"
                        placeholder="Pemilik"
                        value={formData.pemilik}
                        onChange={(e) =>
                          setFormData({ ...formData, pemilik: e.target.value })
                        }
                        className="border border-gray-300 rounded-lg px-4 py-2"
                      />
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

              {/* Table Kendaraan */}
              <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          No Plat
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Jenis
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Warna
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Pemilik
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
                      ) : vehicles.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-4 text-center">
                            Tidak ada data kendaraan
                          </td>
                        </tr>
                      ) : (
                        vehicles.map((vehicle) => (
                          <tr key={vehicle.id_kendaraan} className="hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium">{vehicle.no_plat}</td>
                            <td className="px-6 py-4">
                              <span className="text-lg">
                                {getVehicleEmoji(vehicle.jenis_kendaraan)}{' '}
                                {vehicle.jenis_kendaraan}
                              </span>
                            </td>
                            <td className="px-6 py-4">{vehicle.warna}</td>
                            <td className="px-6 py-4">{vehicle.pemilik}</td>
                            <td className="px-6 py-4">
                              <button
                                onClick={() => handleDeleteVehicle(vehicle.id_kendaraan)}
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
