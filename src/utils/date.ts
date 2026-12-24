import { LOCALE_META } from '../config/locales';
import type { CodeStatus, Locale } from '../types';

const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

export function isNewCode(firstSeenAt: string, nowMs = Date.now()): boolean {
  const seen = Date.parse(firstSeenAt);
  if (Number.isNaN(seen)) return false;
  const diff = nowMs - seen;
  return diff >= -HOUR_MS && diff <= 3 * DAY_MS;
}

export function isCodeExpiredByClock(
  entry: { status: CodeStatus; permanent: boolean; expiresAt: string | null },
  nowMs: number
): boolean {
  if (entry.status === 'expired') return true;
  if (entry.permanent || !entry.expiresAt) return false;
  const expMs = Date.parse(entry.expiresAt);
  return Number.isFinite(expMs) && expMs <= nowMs;
}

export function getExpiryInfo(
  expiresAt: string | null,
  nowMs = Date.now()
): { isSoon: boolean; hoursLeft: number | null; daysLeft: number | null } {
  if (!expiresAt) return { isSoon: false, hoursLeft: null, daysLeft: null };
  const expMs = Date.parse(expiresAt);
  if (Number.isNaN(expMs)) return { isSoon: false, hoursLeft: null, daysLeft: null };
  const diff = expMs - nowMs;
  if (diff <= 0) return { isSoon: true, hoursLeft: 0, daysLeft: 0 };
  const hours = Math.ceil(diff / HOUR_MS);
  const days = Math.ceil(diff / DAY_MS);
  return {
    isSoon: diff <= DAY_MS * 2,
    hoursLeft: hours,
    daysLeft: days,
  };
}

export function formatDateShort(iso: string | null, locale: Locale): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(LOCALE_META[locale].intlTag, {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatDateOnly(iso: string | null, locale: Locale): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(LOCALE_META[locale].intlTag, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function formatMonthDay(iso: string | null, locale: Locale): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(LOCALE_META[locale].intlTag, {
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}
