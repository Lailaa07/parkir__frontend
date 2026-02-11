'use client';

import { useState, useEffect } from 'react';
import { transaksiAPI } from '@/services/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import SidebarPetugas from '@/components/SidebarPetugas';
import { formatDateTimeNoSeconds, toLocaleStringJakarta } from '@/utils/timeUtils';

export default function TransaksiPage() {
  const [formData, setFormData] = useState({
    no_plat: '',
    jenis_kendaraan: 'MOBIL',
    area: '',
  });
  const [areas, setAreas] = useState([]); // State untuk data area
  const [loadingAreas, setLoadingAreas] = useState(true); // Loading state untuk area
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [lastTransaction, setLastTransaction] = useState(null);

  // Fetch data area parkir saat component mount
  useEffect(() => {
    fetchAreas();
  }, []);

  const fetchAreas = async () => {
    try {
      setLoadingAreas(true);
      const response = await transaksiAPI.getAreas();
      setAreas(response.data || []);
    } catch (err) {
      console.error('Error fetching areas:', err);
      setMessage('⚠️ Gagal memuat data area parkir');
    } finally {
      setLoadingAreas(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleMasuk = async (e) => {
    e.preventDefault();
    
    // Validasi area tidak kosong
    if (!formData.area) {
      setMessage('❌ Pilih area parkir terlebih dahulu');
      return;
    }

    // Cari data area yang dipilih
    const selectedArea = areas.find(a => a.id_area === parseInt(formData.area));
    
    // Validasi area tidak penuh
    if (selectedArea && selectedArea.tersedia <= 0) {
      setMessage(`❌ Area ${selectedArea.nama_area} sudah PENUH (kapasitas ${selectedArea.kapasitas})`);
      return;
    }

    setLoading(true);
    try {
      const response = await transaksiAPI.create({
        ...formData,
        area: selectedArea.nama_area, // Kirim nama area, bukan ID
        waktu_masuk: new Date().toISOString(),
      });
      const created = response.data || null;
      setLastTransaction(created);
      setMessage('✅ Kendaraan berhasil masuk! (Struk tersedia di bawah)');
      setFormData({ no_plat: '', jenis_kendaraan: 'MOBIL', area: '' });
      
      // Refresh data area setelah transaksi berhasil
      setTimeout(() => {
        fetchAreas();
        setMessage('');
      }, 2000);
    } catch (err) {
      setMessage('❌ Gagal: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handlePrintMasuk = (transaction) => {
    if (!transaction) return;
    const formattedMasuk = transaction.waktu_masuk ? formatDateTimeNoSeconds(transaction.waktu_masuk) : '-';
    const tglCetak = toLocaleStringJakarta(new Date());

    const printContent = `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>STRUK MASUK - ${transaction.no_plat}</title>
        <style>
          @media print { body { -webkit-print-color-adjust: exact !important; } }
          * { box-sizing: border-box; }
          body { 
            font-family: 'Courier New', monospace; 
            width: 80mm; 
            margin: 0; 
            padding: 0; 
            color: #000;
            background: #fff;
          }
          .container {
            border: 2px dashed #333;
            padding: 10px;
            margin: 0;
            background: #fff;
          }
          .header {
            text-align: center;
            margin-bottom: 8px;
            padding-bottom: 6px;
            border-bottom: 1px solid #333;
          }
          .header h1 {
            margin: 0;
            font-size: 16px;
            font-weight: bold;
          }
          .header .subtitle {
            font-size: 11px;
            color: #333;
            margin-top: 2px;
          }
          .info-section {
            margin: 8px 0;
            padding: 4px 0;
          }
          .row {
            display: flex;
            justify-content: space-between;
            font-size: 12px;
            margin: 4px 0;
            line-height: 1.4;
          }
          .label { 
            font-weight: bold;
            width: 50%;
          }
          .value {
            width: 50%;
            text-align: right;
          }
          .divider {
            border-top: 1px dashed #666;
            margin: 6px 0;
          }
          .highlight {
            background-color: #fff3cd;
            padding: 4px;
            margin: 6px 0;
            border: 1px solid #ffc107;
            text-align: center;
            font-weight: bold;
            font-size: 13px;
          }
          .footer {
            text-align: center;
            margin-top: 8px;
            font-size: 10px;
            line-height: 1.6;
          }
          .footer-text {
            margin: 3px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header -->
          <div class="header">
            <h1>🅿️ STRUK MASUK 🅿️</h1>
            <div class="subtitle">SISTEM PARKIR MODERN</div>
          </div>

          <!-- Status -->
          <div class="highlight">KENDARAAN TERDAFTAR</div>

          <!-- Info Kendaraan -->
          <div class="info-section">
            <div class="row">
              <div class="label">No. Plat</div>
              <div class="value" style="font-weight: bold; font-size: 13px;">${transaction.no_plat}</div>
            </div>
            <div class="row">
              <div class="label">Jenis</div>
              <div class="value">${transaction.jenis_kendaraan}</div>
            </div>
            <div class="row">
              <div class="label">Area</div>
              <div class="value">${transaction.area}</div>
            </div>
          </div>

          <div class="divider"></div>

          <!-- Waktu Masuk -->
          <div class="info-section">
            <div class="row">
              <div class="label">Waktu Masuk</div>
              <div class="value" style="font-size: 11px;">${formattedMasuk}</div>
            </div>
          </div>

          <!-- Footer -->
          <div class="footer">
            <div class="footer-text" style="font-weight: bold; margin: 6px 0; font-size: 11px;">SIMPAN STRUK INI</div>
            <div class="footer-text">Diperlukan saat kendaraan keluar</div>
            <div class="footer-text">Terima kasih telah parkir bersama kami</div>
            <div style="margin-top: 6px; font-size: 9px;">Dicetak: ${tglCetak}</div>
          </div>
        </div>
      </body>
      </html>
    `;

    const w = window.open('', '', 'width=400,height=600');
    w.document.write(printContent);
    w.document.close();
    setTimeout(() => w.print(), 250);
  };

  return (
    <ProtectedRoute requiredRole="PETUGAS">
      <div className="flex flex-col h-screen bg-gray-50">
        <Navbar />

        <div className="flex flex-1 overflow-hidden">
          <SidebarPetugas />

          <main className="flex-1 overflow-auto md:ml-0">
            <div className="p-4 md:p-8 max-w-2xl">
              <h1 className="text-3xl font-bold text-gray-900 mb-8">
                🚗 Input Transaksi Parkir
              </h1>

              {message && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  {message}
                </div>
              )}

              <div className="bg-white rounded-lg shadow-lg p-6">
                <form onSubmit={handleMasuk} className="space-y-6">
                  {/* No Plat */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nomor Plat Kendaraan
                    </label>
                    <input
                      type="text"
                      name="no_plat"
                      value={formData.no_plat}
                      onChange={handleInputChange}
                      placeholder="Contoh: B 1234 ABC"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500"
                      required
                    />
                  </div>

                  {/* Jenis Kendaraan */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Jenis Kendaraan
                    </label>
                    <select
                      name="jenis_kendaraan"
                      value={formData.jenis_kendaraan}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500"
                    >
                      <option value="MOBIL">🚗 Mobil</option>
                      <option value="MOTOR">🏍️ Motor</option>
                      <option value="TRUCK">🚚 Truck</option>
                    </select>
                  </div>

                  {/* Area Parkir - Dropdown */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Area Parkir
                    </label>
                    {loadingAreas ? (
                      <div className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-100 text-gray-500">
                        ⏳ Memuat area parkir...
                      </div>
                    ) : (
                      <select
                        name="area"
                        value={formData.area}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        required
                      >
                        <option value="">-- Pilih Area Parkir --</option>
                        {areas.length > 0 ? (
                          areas.map((area) => {
                            const isDisabled = area.tersedia <= 0;
                            const statusText = isDisabled 
                              ? `(PENUH)` 
                              : `(Sisa ${area.tersedia} / ${area.kapasitas})`;
                            
                            return (
                              <option
                                key={area.id_area}
                                value={area.id_area}
                                disabled={isDisabled}
                                className={isDisabled ? 'text-gray-400' : ''}
                              >
                                {area.nama_area} {statusText} {isDisabled ? '❌' : '✓'}
                              </option>
                            );
                          })
                        ) : (
                          <option disabled>Tidak ada area yang tersedia</option>
                        )}
                      </select>
                    )}
                    
                    {/* Tampilkan info area yang dipilih */}
                    {formData.area && areas.length > 0 && (
                      <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        {(() => {
                          const selectedArea = areas.find(a => a.id_area === parseInt(formData.area));
                          if (!selectedArea) return null;
                          
                          return (
                            <div className="text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-700"><strong>Area:</strong> {selectedArea.nama_area}</span>
                                <span className="font-bold text-gray-900">
                                  {selectedArea.tersedia}/{selectedArea.kapasitas} slot
                                </span>
                              </div>
                              {selectedArea.tersedia <= 0 && (
                                <div className="text-red-600 font-bold mt-1">
                                  ⚠️ Area ini sudah PENUH - Pilih area lain
                                </div>
                              )}
                              {selectedArea.tersedia <= 3 && selectedArea.tersedia > 0 && (
                                <div className="text-orange-600 font-bold mt-1">
                                  ⚠️ Area hampir penuh - Hanya {selectedArea.tersedia} slot tersisa
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  {/* Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition disabled:opacity-50"
                  >
                    {loading ? 'Memproses...' : '✓ Kendaraan Masuk'}
                  </button>
                </form>
              </div>

              {/* Struk Masuk - tampil setelah berhasil input */}
              {lastTransaction && (
                <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-xl font-bold mb-2">Struk Masuk</h2>
                  <div className="text-sm text-gray-700">
                    <div className="flex justify-between py-1">
                      <span>No Plat</span>
                      <span className="font-bold">{lastTransaction.no_plat}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span>Jenis</span>
                      <span>{lastTransaction.jenis_kendaraan}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span>Area</span>
                      <span>{lastTransaction.area}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span>Waktu Masuk</span>
                      <span className="font-bold">{new Date(lastTransaction.waktu_masuk).toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={() => handlePrintMasuk(lastTransaction)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                      🖨️ Cetak Struk Masuk
                    </button>
                    <button
                      onClick={() => setLastTransaction(null)}
                      className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              )}

              {/* Info */}
              <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>💡 Catatan:</strong> Data akan disimpan otomatis dengan waktu masuk saat ini.
                  User dapat mengupdate status keluar dari menu Cetak Struk.
                </p>
              </div>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
