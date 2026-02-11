// Frontend duration utilities
// Calculate duration safely using Date timestamps (absolute time)

import { parseToDateJakarta } from './timeUtils';

export function hitungDurasi(masuk, keluar) {
  try {
    if (!masuk) return { hours: 0, minutes: 0, totalMinutes: 0, status: 'NO_DATA' };
    // If no keluar provided, caller should pass current time explicitly
    if (!keluar) return { hours: 0, minutes: 0, totalMinutes: 0, status: 'MASUK' };

    let start = parseToDateJakarta(masuk);
    let end = parseToDateJakarta(keluar);

    if (!start || !end) return { hours: 0, minutes: 0, totalMinutes: 0, status: 'INVALID' };

    const diffMs = end.getTime() - start.getTime();
    if (diffMs < 0) return { hours: 0, minutes: 0, totalMinutes: 0, status: 'INVALID' };

    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return { hours, minutes, totalMinutes, status: 'KELUAR' };
  } catch (e) {
    console.error('hitungDurasi error', e);
    return { hours: 0, minutes: 0, totalMinutes: 0, status: 'ERROR' };
  }
}

export function hitungDurasiJam(masuk, keluar) {
  try {
    if (!masuk || !keluar) return 0;
    const start = parseToDateJakarta(masuk);
    const end = parseToDateJakarta(keluar);
    if (!start || !end) return 0;
    const diffMs = end.getTime() - start.getTime();
    if (diffMs < 0) return 0;
    return diffMs / (1000 * 60 * 60);
  } catch (e) {
    console.error('hitungDurasiJam error', e);
    return 0;
  }
}

export function hitungDurasiHari(masuk, keluar) {
  try {
    if (!masuk || !keluar) return { hari: 0, jam_sisa: 0, total_jam: 0 };
    const total_jam = hitungDurasiJam(masuk, keluar); // desimal
    let hari = Math.floor(total_jam / 24);
    let sisa = total_jam - hari * 24;
    let jam_sisa = Math.ceil(sisa);
    if (jam_sisa === 24) { hari += 1; jam_sisa = 0; }
    return { hari, jam_sisa, total_jam };
  } catch (e) {
    console.error('hitungDurasiHari error', e);
    return { hari: 0, jam_sisa: 0, total_jam: 0 };
  }
}
