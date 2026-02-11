'use client';

import { useEffect, useState } from 'react';
import { areaAPI } from '@/services/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import SidebarAdmin from '@/components/SidebarAdmin';

export default function ManageAreaPage() {
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nama_area: '',
    kapasitas: '',
  });
  const [editingAreaId, setEditingAreaId] = useState(null);
  const [editFormData, setEditFormData] = useState({ nama_area: '', kapasitas: '' });

  useEffect(() => {
    fetchAreas();
  }, []);

  const fetchAreas = async () => {
    try {
      setLoading(true);
      const response = await areaAPI.getAll();
      setAreas(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddArea = async (e) => {
    e.preventDefault();
    try {
      await areaAPI.create({
        ...formData,
        kapasitas: parseInt(formData.kapasitas),
      });
      setFormData({ nama_area: '', kapasitas: '' });
      setShowForm(false);
      fetchAreas();
    } catch (err) {
      alert('Gagal tambah area: ' + err.message);
    }
  };

  const handleDeleteArea = async (id) => {
    if (confirm('Yakin ingin hapus area ini?')) {
      try {
        await areaAPI.delete(id);
        fetchAreas();
      } catch (err) {
        alert('Gagal hapus area: ' + err.message);
      }
    }
  };

  const handleEditClick = (area) => {
    setEditingAreaId(area.id_area);
    setEditFormData({ nama_area: area.nama_area || '', kapasitas: area.kapasitas || '' });
    // scroll to top of page so modal/form is visible on smaller screens
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateArea = async (e) => {
    e.preventDefault();
    if (!editingAreaId) return;
    try {
      await areaAPI.update(editingAreaId, {
        nama_area: editFormData.nama_area,
        kapasitas: parseInt(editFormData.kapasitas, 10),
      });
      setEditingAreaId(null);
      setEditFormData({ nama_area: '', kapasitas: '' });
      fetchAreas();
    } catch (err) {
      alert('Gagal update area: ' + err.message);
    }
  };

  const handleCancelEdit = () => {
    setEditingAreaId(null);
    setEditFormData({ nama_area: '', kapasitas: '' });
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
                <h1 className="text-3xl font-bold text-gray-900">🅿️ Kelola Area Parkir</h1>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                >
                  {showForm ? '✕ Batal' : '+ Tambah Area'}
                </button>
              </div>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  ⚠️ {error}
                </div>
              )}

              {/* Form Tambah Area */}
              {showForm && (
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                  <h2 className="text-xl font-bold mb-4">Tambah Area Baru</h2>
                  <form onSubmit={handleAddArea} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Nama Area (A1, B2, etc)"
                        value={formData.nama_area}
                        onChange={(e) =>
                          setFormData({ ...formData, nama_area: e.target.value })
                        }
                        className="border border-gray-300 rounded-lg px-4 py-2"
                        required
                      />
                      <input
                        type="number"
                        placeholder="Kapasitas"
                        value={formData.kapasitas}
                        onChange={(e) =>
                          setFormData({ ...formData, kapasitas: e.target.value })
                        }
                        className="border border-gray-300 rounded-lg px-4 py-2"
                        required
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
                {/* Form Edit Area */}
                {editingAreaId && (
                  <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                    <h2 className="text-xl font-bold mb-4">Edit Area</h2>
                    <form onSubmit={handleUpdateArea} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          placeholder="Nama Area (A1, B2, etc)"
                          value={editFormData.nama_area}
                          onChange={(e) =>
                            setEditFormData({ ...editFormData, nama_area: e.target.value })
                          }
                          className="border border-gray-300 rounded-lg px-4 py-2"
                          required
                        />
                        <input
                          type="number"
                          placeholder="Kapasitas"
                          value={editFormData.kapasitas}
                          onChange={(e) =>
                            setEditFormData({ ...editFormData, kapasitas: e.target.value })
                          }
                          className="border border-gray-300 rounded-lg px-4 py-2"
                          required
                        />
                      </div>
                      <div className="flex gap-3">
                        <button
                          type="submit"
                          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                        >
                          Simpan Perubahan
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="bg-gray-300 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
                        >
                          Batal
                        </button>
                      </div>
                    </form>
                  </div>
                )}

              {/* Grid Areas */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                  <div className="col-span-full text-center py-8">Loading...</div>
                ) : areas.length === 0 ? (
                  <div className="col-span-full text-center py-8">Tidak ada data area</div>
                ) : (
                  areas.map((area) => (
                    <div
                      key={area.id_area}
                      className="bg-white rounded-lg shadow-lg p-6 border-t-4 border-blue-500"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-2xl font-bold text-gray-900">{area.nama_area}</p>
                          <p className="text-sm text-gray-600">Area Parkir</p>
                        </div>
                        <span className="text-3xl">🅿️</span>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between">
                          <span className="text-gray-700">Kapasitas:</span>
                          <span className="font-bold">{area.kapasitas} slot</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-700">Tersedia:</span>
                          <span className="font-bold text-green-600">{area.tersedia || 0} slot</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                          <div
                            className="bg-green-500 h-2 rounded-full"
                            style={{
                              width: `${((area.tersedia || 0) / area.kapasitas) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => handleEditClick(area)}
                          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteArea(area.id_area)}
                          className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition text-sm"
                        >
                          Hapus Area
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
