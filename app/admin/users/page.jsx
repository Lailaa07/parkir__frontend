'use client';

import { useEffect, useState } from 'react';
import { userAPI } from '@/services/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import SidebarAdmin from '@/components/SidebarAdmin';

export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    nama_lengkap: '',
    role: 'PETUGAS',
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getAll();
      setUsers(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await userAPI.create(formData);
      setFormData({
        username: '',
        password: '',
        nama_lengkap: '',
        role: 'PETUGAS',
      });
      setShowForm(false);
      fetchUsers();
    } catch (err) {
      alert('Gagal tambah user: ' + err.message);
    }
  };

  const handleDeleteUser = async (id) => {
    if (confirm('Yakin ingin hapus user ini?')) {
      try {
        await userAPI.delete(id);
        fetchUsers();
      } catch (err) {
        alert('Gagal hapus user: ' + err.message);
      }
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
                <h1 className="text-3xl font-bold text-gray-900">👥 Kelola User</h1>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  {showForm ? '✕ Batal' : '+ Tambah User'}
                </button>
              </div>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  ⚠️ {error}
                </div>
              )}

              {/* Form Tambah User */}
              {showForm && (
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                  <h2 className="text-xl font-bold mb-4">Tambah User Baru</h2>
                  <form onSubmit={handleAddUser} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Username"
                        value={formData.username}
                        onChange={(e) =>
                          setFormData({ ...formData, username: e.target.value })
                        }
                        className="border border-gray-300 rounded-lg px-4 py-2"
                        required
                      />
                      <input
                        type="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        className="border border-gray-300 rounded-lg px-4 py-2"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Nama Lengkap"
                        value={formData.nama_lengkap}
                        onChange={(e) =>
                          setFormData({ ...formData, nama_lengkap: e.target.value })
                        }
                        className="border border-gray-300 rounded-lg px-4 py-2"
                        required
                      />
                      <select
                        value={formData.role}
                        onChange={(e) =>
                          setFormData({ ...formData, role: e.target.value })
                        }
                        className="border border-gray-300 rounded-lg px-4 py-2"
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="PETUGAS">PETUGAS</option>
                        <option value="OWNER">OWNER</option>
                      </select>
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

              {/* Table Users */}
              <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Username
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Nama
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Role
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td colSpan="4" className="px-6 py-4 text-center">
                            Loading...
                          </td>
                        </tr>
                      ) : users.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="px-6 py-4 text-center">
                            Tidak ada user
                          </td>
                        </tr>
                      ) : (
                        users.map((user) => (
                          <tr key={user.id_user} className="hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium">{user.username}</td>
                            <td className="px-6 py-4">{user.nama_lengkap}</td>
                            <td className="px-6 py-4">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  user.role === 'ADMIN'
                                    ? 'bg-red-100 text-red-700'
                                    : user.role === 'PETUGAS'
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-blue-100 text-blue-700'
                                }`}
                              >
                                {user.role}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <button
                                onClick={() => handleDeleteUser(user.id_user)}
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
