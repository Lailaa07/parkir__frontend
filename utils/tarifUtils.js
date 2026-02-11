// Frontend tarif utilities - mirror backend logic

import { hitungDurasiJam, hitungDurasiHari } from './durationUtils';

const TARIF_PER_JAM = { MOTOR: 2000, MOBIL: 5000, TRUCK: 10000 };
const TARIF_PER_HARI = { MOTOR: 15000, MOBIL: 20000, TRUCK: 80000 };

export function hitungBiayaParkir(jenisKendaraan, waktuMasuk, waktuKeluar) {
  if (!jenisKendaraan || !waktuMasuk || !waktuKeluar) {
    return { biaya: 0, error: 'Data tidak lengkap', breakdown: 'Data tidak lengkap' };
  }

  const jenis = String(jenisKendaraan).toUpperCase();
  const tarifJam = TARIF_PER_JAM[jenis];
  const tarifHari = TARIF_PER_HARI[jenis];
  if (!tarifJam) return { biaya: 0, error: 'Jenis kendaraan tidak dikenal', breakdown: 'Jenis tidak dikenal' };

  const durasiJam = hitungDurasiJam(waktuMasuk, waktuKeluar);
  const durasiHari = hitungDurasiHari(waktuMasuk, waktuKeluar);

  if (!durasiJam) return { biaya: 0, error: 'Gagal menghitung durasi' };

  let biaya = 0;
  let breakdown = '';

  if (durasiJam < 24) {
    // gunakan floor untuk jam penuh, minimal 1 jam jika <1 jam
    let jam_dibulatkan = Math.floor(durasiJam);
    if (jam_dibulatkan < 1) jam_dibulatkan = 1;
    biaya = jam_dibulatkan * tarifJam;
    breakdown = `${jam_dibulatkan} jam × Rp ${tarifJam.toLocaleString('id-ID')} = Rp ${biaya.toLocaleString('id-ID')}`;
  } else {
    // Hitung hari + jam sisa: jam_sisa sebagai floor, jika ada sisa fractional <1 jam maka dihitung 1 jam
    const hari = durasiHari.hari;
    const total_jam = durasiHari.total_jam;
    let jam_sisa = Math.floor(total_jam - hari * 24);
    const fractional = total_jam - hari * 24 - jam_sisa;
    if (fractional > 0 && jam_sisa === 0) jam_sisa = 1;

    const biaya_hari = hari * tarifHari;
    const biaya_jam = jam_sisa * tarifJam;
    biaya = biaya_hari + biaya_jam;
    if (jam_sisa > 0) {
      breakdown = `${hari} hari (Rp ${tarifHari.toLocaleString('id-ID')}) + ${jam_sisa} jam (Rp ${tarifJam.toLocaleString('id-ID')}) = Rp ${biaya.toLocaleString('id-ID')}`;
    } else {
      breakdown = `${hari} hari × Rp ${tarifHari.toLocaleString('id-ID')} = Rp ${biaya.toLocaleString('id-ID')}`;
    }
  }

  return { biaya, durasi: { jam: Math.floor(durasiJam), hari: durasiHari.hari, jam_sisa: durasiHari.jam_sisa, total_jam: durasiHari.total_jam }, tarif: { per_jam: tarifJam, per_hari: tarifHari }, breakdown };
}
