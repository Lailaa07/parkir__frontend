'use client';

import { useEffect, useState } from 'react';
import { transaksiAPI } from '@/services/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import SidebarPetugas from '@/components/SidebarPetugas';
import PaymentModal from '@/components/PaymentModal';
import { formatDateTimeNoSeconds, formatTimeOnly, parseToDateJakarta } from '@/utils/timeUtils';
import { hitungDurasi, hitungDurasiJam } from '@/utils/durationUtils';
import { hitungBiayaParkir } from '@/utils/tarifUtils';

export default function CetakStrukPage() {
  const [transactions, setTransactions] = useState([]);
  const [completedTransactions, setCompletedTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [waktuKeluar, setWaktuKeluar] = useState('');
  const [searchPlat, setSearchPlat] = useState('');
  const [activeTab, setActiveTab] = useState('process'); // 'process' atau 'history'
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [transactionForPayment, setTransactionForPayment] = useState(null);
  const [tarifs, setTarifs] = useState({}); // Cache for tariffs
  const [nowTick, setNowTick] = useState(Date.now());
  const [showDebugTimestamps, setShowDebugTimestamps] = useState(false);

  useEffect(() => {
    fetchTransactions();
    fetchTarifs();
  }, []);

  // Tick untuk memperbarui durasi live setiap 30 detik
  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  // Fetch tarif data untuk estimation (PER JAM)
  const fetchTarifs = async () => {
    try {
      const response = await transaksiAPI.getAll();
      // Set tarif per JAM (bukan per hari)
      setTarifs({
        MOBIL: 5000,      // 5.000/jam
        MOTOR: 2000,      // 2.000/jam
        TRUCK: 10000      // 10.000/jam
      });
    } catch (err) {
      console.error('Gagal fetch tarif:', err);
      // Set default tarifs per JAM
      setTarifs({
        MOBIL: 5000,      // 5.000/jam
        MOTOR: 2000,      // 2.000/jam
        TRUCK: 10000      // 10.000/jam
      });
    }
  };

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await transaksiAPI.getAll();
      const allTransactions = response.data || [];
      
      // Pisahkan transaksi yang masih parkir dan yang sudah keluar
      const open = allTransactions.filter((t) => !t.waktu_keluar);
      const completed = allTransactions.filter((t) => t.waktu_keluar);
      
      setTransactions(open);
      setCompletedTransactions(completed.sort((a, b) => new Date(b.waktu_keluar) - new Date(a.waktu_keluar)));
    } catch (err) {
      setError(err.message || 'Gagal mengambil data transaksi');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // menggunakan util yang diimport di atas

  const handleKeluar = async () => {
    if (!selectedTransaction || !waktuKeluar) {
      alert('Pilih transaksi dan waktu keluar');
      return;
    }

    try {
      // kirim waktu_keluar sebagai ISO string
      // Backend akan auto-calculate biaya_parkir berdasarkan durasi + jenis_kendaraan
      const waktuKeluarISO = new Date(waktuKeluar).toISOString();
      await transaksiAPI.update(selectedTransaction.id_transaksi, {
        waktu_keluar: waktuKeluarISO,
        // Jangan kirim biaya_parkir - backend akan menghitung otomatis
      });

      // Ambil kembali transaksi yg sudah diupdate supaya berisi waktu_keluar & biaya
      const updatedResp = await transaksiAPI.getById(selectedTransaction.id_transaksi);
      const updated = updatedResp.data || updatedResp;

      // Tampilkan modal pembayaran
      setTransactionForPayment(updated);
      setShowPaymentModal(true);

      // refresh list dan reset form
      setSelectedTransaction(null);
      setWaktuKeluar('');
      fetchTransactions();

    } catch (err) {
      alert('Gagal: ' + err.message);
    }
  };

  const handlePaymentComplete = (paymentData) => {
    // Update transaksi dengan metode pembayaran
    console.log('Pembayaran selesai:', paymentData);
    
    // Trigger print struk dengan info pembayaran
    if (transactionForPayment) {
      handlePrintStruk(transactionForPayment, paymentData);
    }

    setShowPaymentModal(false);
    setTransactionForPayment(null);
    fetchTransactions();
  };

  const handlePrintStruk = (transaction, paymentData = null) => {
    const durasi = hitungDurasi(
      transaction.waktu_masuk,
      transaction.waktu_keluar || new Date()
    );
    const biaya = parseInt(transaction.biaya_parkir, 10) || 0;
    const formattedMasuk = formatDateTimeNoSeconds(transaction.waktu_masuk);
    const formattedKeluar = formatDateTimeNoSeconds(transaction.waktu_keluar);
    const formattedBiaya = biaya ? new Intl.NumberFormat('id-ID').format(biaya) : '0';
    const tglCetak = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date());

    const metodeText = paymentData?.metode || transaction.metode_pembayaran || 'BELUM DIBAYAR';
    const kembalianText = (paymentData?.kembalian || transaction.kembalian) ? new Intl.NumberFormat('id-ID').format(paymentData?.kembalian || transaction.kembalian) : '0';
    const noReferensi = transaction.no_referensi || 'REF-PENDING';

    const printContent = `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>STRUK PARKIR - ${transaction.no_plat}</title>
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
          .section {
            margin: 6px 0;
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
          .info-section {
            margin: 8px 0;
            padding: 4px 0;
          }
          .total-section {
            border-top: 1px solid #333;
            border-bottom: 1px solid #333;
            padding: 6px 0;
            margin: 8px 0;
          }
          .total {
            display: flex;
            justify-content: space-between;
            font-weight: bold;
            font-size: 14px;
          }
          .payment-section {
            margin: 8px 0;
            padding: 6px 0;
            border: 1px solid #333;
          }
          .payment-row {
            display: flex;
            justify-content: space-between;
            font-size: 11px;
            margin: 3px 0;
            padding: 0 4px;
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
            <h1>🅿️ STRUK PARKIR 🅿️</h1>
            <div class="subtitle">SISTEM PARKIR MODERN</div>
          </div>

          <!-- Nomor Referensi -->
          <div class="info-section" style="margin: 6px 0; padding: 4px; background: #f0f0f0; border-radius: 3px;">
            <div class="row">
              <div class="label">No Referensi</div>
              <div class="value" style="font-weight: bold; font-size: 12px;">${noReferensi}</div>
            </div>
          </div>

          <div class="divider"></div>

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

          <!-- Waktu & Durasi -->
          <div class="info-section">
            <div class="row">
              <div class="label">Waktu Masuk</div>
              <div class="value" style="font-size: 11px;">${formattedMasuk}</div>
            </div>
            <div class="row">
              <div class="label">Waktu Keluar</div>
              <div class="value" style="font-size: 11px;">${formattedKeluar}</div>
            </div>
            <div class="row">
              <div class="label">Durasi Parkir</div>
              <div class="value">${durasi.hours}j ${durasi.minutes}m</div>
            </div>
          </div>

          <div class="divider"></div>

          <!-- Total Biaya -->
          <div class="total-section">
            <div class="total">
              <div>TOTAL BIAYA</div>
              <div>Rp ${formattedBiaya}</div>
            </div>
          </div>

          <!-- Metode Pembayaran -->
          <div class="payment-section">
            <div class="payment-row">
              <strong>Metode:</strong>
              <strong>${metodeText}</strong>
            </div>
            ${(paymentData?.uang_diberikan || transaction.uang_diberikan) ? `
            <div class="payment-row">
              <span>Uang Diberikan:</span>
              <span>Rp ${new Intl.NumberFormat('id-ID').format(paymentData?.uang_diberikan || transaction.uang_diberikan)}</span>
            </div>
            <div class="payment-row" style="border-top: 1px dashed #999; padding-top: 3px; margin-top: 3px;">
              <strong>KEMBALIAN:</strong>
              <strong>Rp ${kembalianText}</strong>
            </div>
            ` : ''}
          </div>

          <!-- Footer -->
          <div class="footer">
            <div class="footer-text" style="font-weight: bold; margin: 6px 0; font-size: 11px;">PEMBAYARAN SELESAI</div>
            <div class="footer-text">Terima kasih telah menggunakan</div>
            <div class="footer-text">layanan parkir kami</div>
            <div style="margin-top: 6px; font-size: 9px;">Dicetak: ${tglCetak}</div>
          </div>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '', 'width=400,height=600');
    printWindow.document.write(printContent);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  // Cetak dengan opsi pembayaran: jika belum dibayar, buka PaymentModal
  const handleCetakWithPayment = (transaction) => {
    if (!transaction.metode_pembayaran || transaction.metode_pembayaran === 'Belum Bayar') {
      setTransactionForPayment(transaction);
      setShowPaymentModal(true);
    } else {
      handlePrintStruk(transaction);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
    }).format(amount || 0);
  };

  // Hapus transaksi dengan konfirmasi
  const handleDelete = async (trans) => {
    const ok = typeof window !== 'undefined' ? window.confirm(`Hapus transaksi ${trans.no_plat} (${trans.id_transaksi})?`) : true;
    if (!ok) return;
    try {
      await transaksiAPI.delete(trans.id_transaksi);
      alert('Transaksi berhasil dihapus');
      fetchTransactions();
    } catch (err) {
      console.error(err);
      alert('Gagal menghapus transaksi: ' + (err.message || err));
    }
  };

  // Edit transaksi sederhana via prompt (biaya dan metode)
  const handleEdit = async (trans) => {
    try {
      const biayaInput = window.prompt('Masukkan biaya baru (angka, tanpa pemisah):', String(trans.biaya_parkir || ''));
      if (biayaInput === null) return; // cancel
      const biayaNum = parseInt(biayaInput.toString().replace(/\D/g, ''), 10) || 0;

      const metodeInput = window.prompt('Masukkan metode pembayaran (mis. CASH, QR) atau kosongkan:', trans.metode_pembayaran || '');
      if (metodeInput === null) return;

      await transaksiAPI.update(trans.id_transaksi, {
        biaya_parkir: biayaNum,
        metode_pembayaran: metodeInput || null,
      });

      alert('Transaksi berhasil diperbarui');
      fetchTransactions();
    } catch (err) {
      console.error(err);
      alert('Gagal memperbarui transaksi: ' + (err.message || err));
    }
  };

  const filteredCompleted = searchPlat
    ? completedTransactions.filter((t) =>
        t.no_plat.toLowerCase().includes(searchPlat.toLowerCase())
      )
    : completedTransactions;

  return (
    <ProtectedRoute requiredRole="PETUGAS">
      <div className="flex flex-col h-screen bg-gray-50">
        <Navbar />

        <div className="flex flex-1 overflow-hidden">
          <SidebarPetugas />

          <main className="flex-1 overflow-auto md:ml-0">
            <div className="p-4 md:p-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-8">
                🖨️ Cetak Struk Parkir
              </h1>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  ⚠️ {error}
                </div>
              )}

              {/* Tab Navigation */}
              <div className="mb-6 flex gap-2 border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('process')}
                  className={`px-6 py-3 font-semibold transition-colors ${
                    activeTab === 'process'
                      ? 'border-b-2 border-green-600 text-green-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  📋 Proses Keluar
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`px-6 py-3 font-semibold transition-colors ${
                    activeTab === 'history'
                      ? 'border-b-2 border-green-600 text-green-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  📜 Riwayat Struk
                </button>
              </div>

              {/* TAB 1: PROCESS KELUAR */}
              {activeTab === 'process' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* List Transaksi Parkir */}
                  <div className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold">🚗 Kendaraan Sedang Parkir</h2>
                      <button
                        onClick={() => setShowDebugTimestamps((s) => !s)}
                        className="text-sm text-gray-600 hover:text-gray-900 underline"
                      >
                        {showDebugTimestamps ? 'Sembunyikan Debug' : 'Tampilkan Debug Waktu'}
                      </button>
                    </div>
                    <div className="space-y-3">
                      {loading ? (
                        <div className="bg-white rounded-lg p-6 text-center text-gray-600">
                          Loading...
                        </div>
                      ) : transactions.length === 0 ? (
                        <div className="bg-white rounded-lg p-6 text-center text-gray-600">
                          ✓ Tidak ada kendaraan yang sedang parkir
                        </div>
                      ) : (

                        transactions.map((trans) => {
                          // Untuk transaksi yang sudah keluar: hitung antara masuk dan keluar
                          // Untuk transaksi masih parkir: hitung antara masuk dan waktu sekarang (live)
                          let durasi;
                          if (trans.waktu_keluar) {
                            durasi = hitungDurasi(trans.waktu_masuk, trans.waktu_keluar);
                          } else {
                            durasi = hitungDurasi(trans.waktu_masuk, new Date(nowTick).toISOString());
                          }

                          console.log('TRANS DATA:', {
                            id: trans.id_transaksi,
                            waktu_masuk: trans.waktu_masuk,
                            jenis_kendaraan: trans.jenis_kendaraan,
                            durasi,
                            biaya_parkir: trans.biaya_parkir
                          });
                          return (
                            <div
                              key={trans.id_transaksi}
                              onClick={() => {
                                setSelectedTransaction(trans);
                                setWaktuKeluar('');
                              }}
                              className={`bg-white rounded-lg p-4 cursor-pointer transition border-2 ${
                                selectedTransaction?.id_transaksi === trans.id_transaksi
                                  ? 'border-green-500 bg-green-50 shadow-lg'
                                  : 'border-gray-200 hover:border-green-300'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <p className="font-bold text-lg text-gray-900">{trans.no_plat}</p>
                                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mt-2">
                                    <div>
                                      <span className="text-gray-500">Jenis:</span> {trans.jenis_kendaraan}
                                    </div>
                                    <div>
                                      <span className="text-gray-500">Area:</span> {trans.area}
                                    </div>
                                  </div>
                                  <p className="text-xs text-gray-500 mt-2">
                                    Masuk: {formatDateTimeNoSeconds(trans.waktu_masuk)}
                                  </p>
                                  {showDebugTimestamps && (
                                    <div className="mt-2 text-xs text-red-600">
                                      <div>Raw: {String(trans.waktu_masuk)}</div>
                                      <div>Parsed (parser): {parseToDateJakarta(trans.waktu_masuk) ? new Date(parseToDateJakarta(trans.waktu_masuk)).toISOString() : 'invalid'}</div>
                                      <div>Parsed (native): {(() => { const d = new Date(trans.waktu_masuk); return isNaN(d.getTime()) ? 'invalid' : d.toISOString(); })()}</div>
                                    </div>
                                  )}
                                  <p className="text-sm font-semibold text-blue-600 mt-1">
                                    Durasi: {durasi.hours}j {durasi.minutes}m
                                  </p>
                                </div>
                                <div className="ml-4 flex flex-col items-center gap-2">
                                  <div className="text-4xl">🚗</div>
                                  <div className="flex gap-2 mt-2">
                                    <button
                                      onClick={(e) => { e.stopPropagation(); handleDelete(trans); }}
                                      className="inline-flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition"
                                    >
                                      🗑️ Hapus
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Form Keluar */}
                  <div>
                    <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
                      <h2 className="text-lg font-bold mb-4">🚪 Input Keluar</h2>

                      {selectedTransaction ? (
                        <div className="space-y-4">
                          <div className="p-4 bg-blue-50 rounded-lg border border-blue-300">
                            <p className="text-xs text-gray-600 font-semibold">Kendaraan Terpilih</p>
                            <p className="text-2xl font-bold text-gray-900">
                              {selectedTransaction.no_plat}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              {selectedTransaction.jenis_kendaraan} • Area {selectedTransaction.area}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              Masuk: {formatDateTimeNoSeconds(selectedTransaction.waktu_masuk)}
                            </p>
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Waktu Keluar
                            </label>
                            <input
                              type="datetime-local"
                              value={waktuKeluar}
                              onChange={(e) => setWaktuKeluar(e.target.value)}
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                          </div>

                          {waktuKeluar && (
                            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                              <p className="text-xs text-gray-600 mb-1">Estimasi Biaya:</p>
                              <p className="text-lg font-bold text-green-600">
                                {formatCurrency(
                                  (hitungBiayaParkir(
                                    selectedTransaction.jenis_kendaraan,
                                    selectedTransaction.waktu_masuk,
                                    waktuKeluar
                                  )?.biaya) || 0
                                )}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                Tarif: {formatCurrency(tarifs[selectedTransaction.jenis_kendaraan] || 0)}/jam
                              </p>
                            </div>
                          )}

                          <button
                            onClick={handleKeluar}
                            disabled={!waktuKeluar}
                            className="w-full bg-green-600 text-white py-2 rounded-lg font-bold hover:bg-green-700 transition disabled:bg-gray-400"
                          >
                            ✓ Kendaraan Keluar
                          </button>

                          <button
                            onClick={() => setSelectedTransaction(null)}
                            className="w-full bg-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-400 transition"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <p className="text-center text-gray-600 py-8">
                          ☝️ Pilih kendaraan untuk melanjutkan
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: RIWAYAT STRUK */}
              {activeTab === 'history' && (
                <div>
                  <div className="mb-6 flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Cari No Plat..."
                      value={searchPlat}
                      onChange={(e) => setSearchPlat(e.target.value)}
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                    <span className="text-sm text-gray-600 font-semibold">
                      Total: {filteredCompleted.length}
                    </span>
                  </div>

                  {loading ? (
                    <div className="bg-white rounded-lg p-6 text-center text-gray-600">
                      Loading...
                    </div>
                  ) : filteredCompleted.length === 0 ? (
                    <div className="bg-white rounded-lg p-6 text-center text-gray-600">
                      Belum ada riwayat struk
                    </div>
                  ) : (
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gradient-to-r from-green-600 to-green-700 text-white">
                            <tr>
                              <th className="px-6 py-3 text-left text-sm font-semibold">No Plat</th>
                              <th className="px-6 py-3 text-left text-sm font-semibold">Jenis</th>
                              <th className="px-6 py-3 text-left text-sm font-semibold">Area</th>
                              <th className="px-6 py-3 text-left text-sm font-semibold">Waktu Masuk</th>
                              <th className="px-6 py-3 text-left text-sm font-semibold">Waktu Keluar</th>
                              <th className="px-6 py-3 text-left text-sm font-semibold">Durasi</th>
                              <th className="px-6 py-3 text-right text-sm font-semibold">Biaya</th>
                              <th className="px-6 py-3 text-center text-sm font-semibold">Metode</th>
                              <th className="px-6 py-3 text-center text-sm font-semibold">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {filteredCompleted.map((trans, idx) => {
                              const durasi = hitungDurasi(trans.waktu_masuk, trans.waktu_keluar);
                              const metodeColor = trans.metode_pembayaran === 'CASH' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700';
                              return (
                                <tr key={trans.id_transaksi} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                  <td className="px-6 py-4 font-bold text-gray-900">{trans.no_plat}</td>
                                  <td className="px-6 py-4 text-sm text-gray-600">{trans.jenis_kendaraan}</td>
                                  <td className="px-6 py-4 text-sm text-gray-600">{trans.area}</td>
                                  <td className="px-6 py-4 text-sm text-gray-600">
                                      {formatDateTimeNoSeconds(trans.waktu_masuk)}
                                  </td>
                                  <td className="px-6 py-4 text-sm text-gray-600">
                                      {formatDateTimeNoSeconds(trans.waktu_keluar)}
                                  </td>
                                  <td className="px-6 py-4 text-sm font-medium text-gray-700">
                                    {durasi.hours}j {durasi.minutes}m
                                  </td>
                                  <td className="px-6 py-4 text-right font-bold text-green-600">
                                    {formatCurrency(trans.biaya_parkir)}
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${metodeColor}`}>
                                      {trans.metode_pembayaran || 'Belum Bayar'}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <div className="inline-flex gap-2 items-center justify-center">
                                        <button
                                          onClick={() => handleCetakWithPayment(trans)}
                                          className="inline-flex items-center gap-2 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition"
                                        >
                                          🖨️ Cetak
                                        </button>
                                        <button
                                          onClick={() => handleDelete(trans)}
                                          className="inline-flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition"
                                        >
                                          🗑️ Hapus
                                        </button>
                                      </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </main>
        </div>

        {/* Payment Modal */}
        {showPaymentModal && transactionForPayment && (
          <PaymentModal
            transaction={transactionForPayment}
            onClose={() => {
              setShowPaymentModal(false);
              setTransactionForPayment(null);
            }}
            onPaymentComplete={handlePaymentComplete}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}
