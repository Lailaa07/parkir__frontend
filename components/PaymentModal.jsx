'use client';

import { useState } from 'react';
import { transaksiAPI } from '@/services/api';
import { QRCodeSVG as QRCode } from 'qrcode.react';

export default function PaymentModal({ transaction, onClose, onPaymentComplete }) {
  const [paymentMethod, setPaymentMethod] = useState(null); // null, 'cash', 'qris'
  const [cashInput, setCashInput] = useState('');
  const [printAfterPay, setPrintAfterPay] = useState(false);

  const biaya = parseInt(transaction?.biaya_parkir, 10) || 0;
  const cashAmount = parseInt(cashInput, 10) || 0;
  const kembalian = cashAmount - biaya;

  const handleCashPayment = async () => {
    if (cashAmount < biaya) {
      alert(`Uang tidak cukup! Minimal Rp ${biaya.toLocaleString('id-ID')}`);
      return;
    }

    try {
      // Update transaction dengan payment data
      await transaksiAPI.update(transaction.id_transaksi, {
        metode_pembayaran: 'CASH',
        uang_diberikan: cashAmount,
        kembalian: kembalian,
      });

      onPaymentComplete({
        metode: 'CASH',
        uang_diberikan: cashAmount,
        kembalian: kembalian,
      });

      if (printAfterPay) {
        setTimeout(() => {
          window.print();
        }, 500);
      }

      resetForm();
    } catch (err) {
      alert('Gagal menyimpan pembayaran: ' + err.message);
    }
  };

  const handleQrisPayment = async () => {
    try {
      // Update transaction dengan payment QRIS
      await transaksiAPI.update(transaction.id_transaksi, {
        metode_pembayaran: 'QRIS',
        uang_diberikan: biaya,
        kembalian: 0,
      });

      onPaymentComplete({
        metode: 'QRIS',
        uang_diberikan: biaya,
        kembalian: 0,
      });

      resetForm();
    } catch (err) {
      alert('Gagal menyimpan pembayaran: ' + err.message);
    }
  };

  const resetForm = () => {
    setPaymentMethod(null);
    setCashInput('');
    setPrintAfterPay(false);
  };

  const formatCurrency = (amount) => {
    const validAmount = parseInt(amount, 10) || 0;
    return new Intl.NumberFormat('id-ID').format(validAmount);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">💳 Pembayaran</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Info Kendaraan */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-600">Kendaraan Terpilih</p>
          <p className="text-xl font-bold text-gray-900">{transaction.no_plat}</p>
          <div className="text-xs text-gray-600 mt-2 grid grid-cols-2 gap-2">
            <div>Jenis: {transaction.jenis_kendaraan}</div>
            <div>Area: {transaction.area}</div>
          </div>
        </div>

        {/* Total Biaya */}
        <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-300 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-700 mb-1">Total Biaya Parkir</p>
          <p className="text-3xl font-bold text-red-600">Rp {formatCurrency(biaya)}</p>
        </div>

        {/* Metode Pembayaran */}
        {!paymentMethod && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700 mb-3">Pilih Metode Pembayaran:</p>

            {/* Cash Button */}
            <button
              onClick={() => setPaymentMethod('cash')}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-lg font-bold hover:shadow-lg transition flex items-center justify-center gap-2"
            >
              💵 Pembayaran Cash
            </button>

            {/* QRIS Button */}
            <button
              onClick={() => setPaymentMethod('qris')}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white py-3 rounded-lg font-bold hover:shadow-lg transition flex items-center justify-center gap-2"
            >
              📱 QRIS / DANA
            </button>
          </div>
        )}

        {/* CASH Form */}
        {paymentMethod === 'cash' && (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
              <p className="text-xs text-amber-700">Masukkan jumlah uang yang diberikan pelanggan</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Uang yang Diberikan
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700 font-bold">
                  Rp
                </span>
                <input
                  type="number"
                  value={cashInput}
                  onChange={(e) => setCashInput(e.target.value)}
                  placeholder="0"
                  className="w-full border-2 border-gray-300 rounded-lg pl-10 pr-4 py-3 text-lg font-bold focus:outline-none focus:border-green-500"
                />
              </div>
            </div>

            {/* Calculation */}
            {cashAmount > 0 && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Tagihan</span>
                  <span className="font-semibold">Rp {formatCurrency(biaya)}</span>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between text-lg">
                    <span className="font-bold text-gray-900">Kembalian</span>
                    <span className={`font-bold ${kembalian >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      Rp {formatCurrency(Math.abs(kembalian))}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Checkbox Print */}
            <label className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <input
                type="checkbox"
                checked={printAfterPay}
                onChange={(e) => setPrintAfterPay(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm text-gray-700">Cetak struk setelah pembayaran</span>
            </label>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setPaymentMethod(null)}
                className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg font-semibold hover:bg-gray-400 transition"
              >
                ← Kembali
              </button>
              <button
                onClick={handleCashPayment}
                disabled={cashAmount < biaya}
                className={`flex-1 py-2 rounded-lg font-semibold transition ${
                  cashAmount >= biaya
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                ✓ Bayar Cash
              </button>
            </div>
          </div>
        )}

        {/* QRIS Form */}
        {paymentMethod === 'qris' && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-700">Silakan arahkan kamera ke QR Code untuk membayar</p>
            </div>

            {/* QR Code Display */}
            <div className="bg-white border-2 border-blue-300 rounded-lg p-6 flex justify-center">
              <QRCode
                value={`PARKIR:${transaction.id_transaksi}:${formatCurrency(biaya)}`}
                size={220}
                level="H"
                includeMargin={true}
              />
            </div>

            {/* Nominal Display */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
              <p className="text-xs text-gray-600 mb-1">Jumlah Pembayaran</p>
              <p className="text-2xl font-bold text-gray-900">Rp {formatCurrency(biaya)}</p>
            </div>

            {/* Instruksi */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
              <p className="mb-2 font-semibold">📱 Langkah pembayaran:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Buka aplikasi QRIS atau DANA</li>
                <li>Arahkan ke QR Code di atas</li>
                <li>Selesaikan pembayaran</li>
                <li>Struk otomatis tercetak</li>
              </ol>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setPaymentMethod(null)}
                className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg font-semibold hover:bg-gray-400 transition"
              >
                ← Kembali
              </button>
              <button
                onClick={handleQrisPayment}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                ✓ Pembayaran Selesai
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
