import { CategoryConfig } from '@/types/cafe';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_VOUCHERS,
  PromoVoucher,
  SpecialHoliday,
} from './cafeTypes';

export const DAY_NAMES_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function checkIsWithinOperatingHours(
  openTime: string,
  closeTime: string,
  currentMinutes: number | null
): boolean {
  if (currentMinutes === null) return true;

  const [openH, openM] = openTime.split(':').map(Number);
  const [closeH, closeM] = closeTime.split(':').map(Number);
  if ([openH, openM, closeH, closeM].some((n) => Number.isNaN(n))) return true;

  const openMinutes = openH * 60 + openM;
  const closeMinutes = closeH * 60 + closeM;

  if (openMinutes === closeMinutes) return true;
  if (closeMinutes > openMinutes) {
    return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
  }
  return currentMinutes >= openMinutes || currentMinutes < closeMinutes;
}

export function formatLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function checkTodayHoliday(
  weeklyHolidays: number[],
  specialHolidays: SpecialHoliday[],
  todayInfo: { isoDate: string; dayIndex: number } | null
): { isHoliday: boolean; reason?: string } {
  if (!todayInfo) return { isHoliday: false };

  const specialMatch = specialHolidays.find((h) => h.date === todayInfo.isoDate);
  if (specialMatch) {
    return {
      isHoliday: true,
      reason: specialMatch.reason?.trim()
        ? `Hari Ini Libur (${specialMatch.reason.trim()})`
        : 'Hari Ini Libur Khusus',
    };
  }

  if (weeklyHolidays.includes(todayInfo.dayIndex)) {
    return {
      isHoliday: true,
      reason: `Libur Rutin Setiap Hari ${DAY_NAMES_ID[todayInfo.dayIndex]}`,
    };
  }

  return { isHoliday: false };
}

export function parseWeeklyHolidays(raw: unknown): number[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6);
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6)
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function parseSpecialHolidays(raw: unknown): SpecialHoliday[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.filter(
      (x): x is SpecialHoliday =>
        Boolean(x) && typeof x === 'object' && typeof (x as SpecialHoliday).date === 'string'
    );
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter(
            (x): x is SpecialHoliday =>
              Boolean(x) && typeof x === 'object' && typeof (x as SpecialHoliday).date === 'string'
          )
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function parseHeroBanners(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.filter((item): item is string => typeof item === 'string' && item.length > 0);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
      } catch {
        return [trimmed];
      }
    }
    return [trimmed];
  }
  return [];
}

export function parseStringList(raw: unknown, fallback: string[]): string[] {
  if (!raw) return fallback;
  if (Array.isArray(raw)) {
    const cleaned = raw.filter((x): x is string => typeof x === 'string' && x.trim().length > 0);
    return cleaned.length > 0 ? cleaned : fallback;
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter((x): x is string => typeof x === 'string' && x.trim().length > 0);
        return cleaned.length > 0 ? cleaned : fallback;
      }
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export function parseCategories(raw: unknown): CategoryConfig[] {
  if (!raw) return DEFAULT_CATEGORIES;
  if (Array.isArray(raw) && raw.length > 0) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  }
  return DEFAULT_CATEGORIES;
}

export function parseVouchers(raw: unknown): PromoVoucher[] {
  const normalizeList = (list: unknown[]): PromoVoucher[] =>
    list
      .filter((item): item is PromoVoucher => Boolean(item) && typeof item === 'object')
      .map((v) => ({
        ...v,
        imageUrl: typeof v.imageUrl === 'string' ? v.imageUrl : '',
      }));

  if (!raw) return DEFAULT_VOUCHERS;
  if (Array.isArray(raw)) return normalizeList(raw);
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? normalizeList(parsed) : DEFAULT_VOUCHERS;
    } catch {
      return DEFAULT_VOUCHERS;
    }
  }
  return DEFAULT_VOUCHERS;
}

export function calculateVoucherDiscount(
  vouchers: PromoVoucher[],
  rawCode: string | undefined,
  subtotal: number
): { valid: boolean; voucher?: PromoVoucher; discountAmount: number; message: string } {
  const code = rawCode?.trim().toUpperCase();
  if (!code) {
    return { valid: false, discountAmount: 0, message: 'Masukkan kode voucher.' };
  }

  const found = vouchers.find((v) => v.code.trim().toUpperCase() === code);
  if (!found || !found.active) {
    return { valid: false, discountAmount: 0, message: 'Kode voucher tidak ditemukan atau tidak aktif.' };
  }

  if (subtotal < (found.minOrder || 0)) {
    return {
      valid: false,
      voucher: found,
      discountAmount: 0,
      message: `Minimal belanja Rp ${found.minOrder.toLocaleString('id-ID')} untuk memakai voucher ini.`,
    };
  }

  const rawDiscount =
    found.discountType === 'percent'
      ? Math.round((subtotal * found.discountValue) / 100)
      : found.discountValue;

  const discountAmount = Math.min(subtotal, Math.max(0, rawDiscount));
  return {
    valid: true,
    voucher: found,
    discountAmount,
    message: `Voucher ${found.code} berhasil dipakai (-Rp ${discountAmount.toLocaleString('id-ID')})`,
  };
}

export function parseJsonArray<T>(raw: unknown): T[] | undefined {
  if (!raw) return undefined;
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : undefined;
    } catch {
      return undefined;
    }
  }
  return undefined;
}

export function normalizeMenuImages(primaryImage: string, rawImages: unknown): string[] {
  const parsed = parseJsonArray<string>(rawImages) || [];
  const combined = [primaryImage, ...parsed].filter(
    (url): url is string => typeof url === 'string' && url.trim().length > 0
  );
  return Array.from(new Set(combined));
}

export function formatOrderDate(rawDate?: unknown, rawCreatedAt?: unknown): string | undefined {
  if (typeof rawDate === 'string' && rawDate.trim().length > 0) {
    return rawDate.trim();
  }
  if (rawCreatedAt) {
    const parsed = new Date(String(rawCreatedAt));
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
  }
  return undefined;
}