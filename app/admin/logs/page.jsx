'use client';

import { useEffect, useState } from 'react';
import { logAPI } from '@/services/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import SidebarAdmin from '@/components/SidebarAdmin';

export default function LogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await logAPI.getAll();
      setLogs(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (aktivitas) => {
    const activity = aktivitas?.toLowerCase() || '';
    if (activity.includes('login')) return '🔓';
    if (activity.includes('logout')) return '🔒';
    if (activity.includes('tambah') || activity.includes('create')) return '➕';
    if (activity.includes('hapus') || activity.includes('delete')) return '🗑️';
    if (activity.includes('ubah') || activity.includes('update')) return '✏️';
    return '📝';
  };

  return (
    <ProtectedRoute requiredRole="ADMIN">
      <div className="flex flex-col h-screen bg-gray-50">
        <Navbar />

        <div className="flex flex-1 overflow-hidden">
          <SidebarAdmin />

          <main className="flex-1 overflow-auto md:ml-0">
            <div className="p-4 md:p-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-8">📋 Log Aktivitas User</h1>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  ⚠️ {error}
                </div>
              )}

              {/* Timeline Log */}
              <div className="space-y-4">
                {loading ? (
                  <div className="text-center py-8">Loading...</div>
                ) : logs.length === 0 ? (
                  <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                    <p className="text-gray-600">Belum ada log aktivitas</p>
                  </div>
                ) : (
                  logs.map((log, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-lg shadow-lg p-4 border-l-4 border-blue-500 hover:shadow-xl transition"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">
                              {getActivityIcon(log.aktivitas)}
                            </span>
                            <div>
                              <p className="font-semibold text-gray-900">
                                User ID: {log.id_user}
                              </p>
                              <p className="text-sm text-gray-700 mt-1">{log.aktivitas}</p>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">
                            {new Date(log.waktu).toLocaleString('id-ID')}
                          </p>
                        </div>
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
