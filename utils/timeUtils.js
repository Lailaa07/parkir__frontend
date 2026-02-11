// Frontend time utilities (no external deps)
// Use Intl.DateTimeFormat with Asia/Jakarta timezone to avoid offset issues

const TIMEZONE = 'Asia/Jakarta';

export function formatDateTimeNoSeconds(dateString) {
  if (!dateString) return '-';
  try {
    let d = null;
    
    if (dateString instanceof Date) {
      d = dateString;
    } else if (typeof dateString === 'string') {
      // Try ISO format first (dengan T dan timezone)
      d = new Date(dateString);
      
      // Jika invalid, coba format YYYY-MM-DD HH:mm:ss (plain)
      if (isNaN(d.getTime())) {
        const plainFormat = dateString.replace(' ', 'T');
        d = new Date(plainFormat);
      }
    }
    
    if (!d || isNaN(d.getTime())) {
      return '-';
    }
    
    return formatFull(d);
  } catch (e) {
    console.error('formatDateTimeNoSeconds error', e);
    return '-';
  }
}

function formatFull(dateObj) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit', 
    month: 'short', 
    year: 'numeric',
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false,
    timeZone: TIMEZONE
  }).format(dateObj);
}

export function formatTimeOnly(dateString) {
  if (!dateString) return '-';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) {
      const alt = new Date(dateString.replace(' ', 'T'));
      if (isNaN(alt.getTime())) return '-';
      return formatHour(alt);
    }
    return formatHour(d);
  } catch (e) {
    console.error('formatTimeOnly error', e);
    return '-';
  }
}

function formatHour(dateObj) {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TIMEZONE
  }).format(dateObj).replace(/\./g, '');
}

export function toLocaleStringJakarta(date = new Date()) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
    timeZone: TIMEZONE
  }).format(new Date(date));
}

/**
 * Parse various datetime string formats into a Date object consistently.
 * - If string has timezone info (T + Z/offset), use Date native directly (already UTC absolute).
 * - If string is plain YYYY-MM-DD HH:mm:ss (no timezone), assume Asia/Jakarta local time.
 */
export function parseToDateJakarta(dateString) {
  if (!dateString) return null;
  if (dateString instanceof Date) return dateString;

  const s = String(dateString).trim();

  // If already has timezone info (T + Z/offset), use Date native directly
  // Examples: "2026-02-05T04:42:11.000Z", "2026-02-05T11:42:11+07:00"
  if ((s.includes('T') && /Z$/.test(s)) || /[+-]\d{2}:?\d{2}$/.test(s)) {
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  // Try patterns like 'YYYY-MM-DD HH:mm[:ss]' (plain, no timezone)
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (m) {
    const year = parseInt(m[1], 10);
    const month = parseInt(m[2], 10);
    const day = parseInt(m[3], 10);
    const hour = parseInt(m[4], 10);
    const minute = parseInt(m[5], 10);
    const second = parseInt(m[6] || '0', 10);

    // Treat this as local Asia/Jakarta time (UTC+7).
    // Compute UTC by subtracting 7 hours from the nominal UTC time.
    const jakartaOffsetMs = 7 * 60 * 60 * 1000;
    const utcMs = Date.UTC(year, month - 1, day, hour, minute, second) - jakartaOffsetMs;
    return new Date(utcMs);
  }

  // Fallback to Date constructor
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}
