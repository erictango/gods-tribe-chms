import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/** Normalize Tanzanian-style phone numbers: keep digits, prefix country if local. */
export function normalizePhone(raw?: string | number | null): string | null {
  if (raw === null || raw === undefined || raw === '') return null;
  let p = String(raw).replace(/[^\d+]/g, '');
  if (!p) return null;
  if (p.startsWith('+')) return p;
  if (p.startsWith('255')) return '+' + p;
  if (p.startsWith('0')) return '+255' + p.slice(1);
  return '+255' + p;
}

/** Format for display: +255 712 345 678 */
export function formatPhone(raw?: string | null): string {
  const p = normalizePhone(raw);
  if (!p) return '';
  if (p.startsWith('+255') && p.length === 13) {
    return `+255 ${p.slice(4, 7)} ${p.slice(7, 10)} ${p.slice(10)}`;
  }
  return p;
}

/** Parse a variety of date strings into Date or null. Handles "26/1/1998", "22/4", ISO, JS dates. */
export function parseLooseDate(raw: unknown): Date | null {
  if (!raw) return null;
  if (raw instanceof Date) return raw;
  const s = String(raw).trim();
  if (!s) return null;
  // ISO
  const iso = new Date(s);
  if (!isNaN(iso.getTime()) && /^\d{4}-\d{2}-\d{2}/.test(s)) return iso;
  // DD/MM/YYYY
  const m1 = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (m1) {
    let [, d, mo, y] = m1;
    let yr = parseInt(y, 10);
    if (yr < 100) yr += yr > 50 ? 1900 : 2000;
    return new Date(yr, parseInt(mo, 10) - 1, parseInt(d, 10));
  }
  // DD/MM (no year) → return null but caller can preserve raw
  return null;
}

export function age(dob?: Date | null): number | null {
  if (!dob) return null;
  const diff = Date.now() - dob.getTime();
  const a = new Date(diff).getUTCFullYear() - 1970;
  return a >= 0 && a < 130 ? a : null;
}

export function yesish(val: unknown): boolean {
  if (val === true) return true;
  if (typeof val === 'string') return /^(yes|y|true|1)$/i.test(val.trim());
  return false;
}

export function initials(name?: string | null): string {
  if (!name) return '?';
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function fmtDate(d?: Date | string | null, opts?: Intl.DateTimeFormatOptions) {
  if (!d) return '';
  const date = typeof d === 'string' ? new Date(d) : d;
  if (isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', opts ?? { day: 'numeric', month: 'short', year: 'numeric' });
}

export function monthDay(d?: Date | string | null) {
  if (!d) return '';
  const date = typeof d === 'string' ? new Date(d) : d;
  if (isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function pct(num: number, denom: number) {
  if (!denom) return 0;
  return Math.round((num / denom) * 100);
}
