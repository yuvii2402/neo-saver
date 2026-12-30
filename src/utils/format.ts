import type { CurrencyCode } from '../types/expense';

const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { locale: string; symbol: string; label: string }
> = {
  INR: { locale: 'en-IN', symbol: '₹', label: 'Indian Rupee (₹)' },
  USD: { locale: 'en-US', symbol: '$', label: 'US Dollar ($)' },
  EUR: { locale: 'de-DE', symbol: '€', label: 'Euro (€)' },
  GBP: { locale: 'en-GB', symbol: '£', label: 'British Pound (£)' },
};

export function getCurrencySymbol(currency: CurrencyCode): string {
  return CURRENCY_CONFIG[currency]?.symbol ?? '₹';
}

export function getCurrencyOptions(): { code: CurrencyCode; label: string; symbol: string }[] {
  return (Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map((code) => ({
    code,
    label: CURRENCY_CONFIG[code].label,
    symbol: CURRENCY_CONFIG[code].symbol,
  }));
}

export function formatCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  const cfg = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.INR;
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getMonthKeyFromDate(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function formatMonthLabel(monthKey: string): string {
  const [yStr, mStr] = monthKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr) - 1;
  const date = new Date(y, m, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shiftMonth(monthKey: string, delta: number): string {
  const [yStr, mStr] = monthKey.split('-');
  const d = new Date(Number(yStr), Number(mStr) - 1 + delta, 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getDaysInMonth(monthKey: string): number {
  const [yStr, mStr] = monthKey.split('-');
  return new Date(Number(yStr), Number(mStr), 0).getDate();
}

export function getDaysRemainingInMonth(monthKey: string): number {
  const currentMonth = getCurrentMonthKey();
  const totalDays = getDaysInMonth(monthKey);

  if (monthKey < currentMonth) {
    return 0;
  }
  if (monthKey > currentMonth) {
    return totalDays;
  }
  const todayDate = new Date().getDate();
  return Math.max(1, totalDays - todayDate + 1);
}

export function formatDateGroupLabel(dateStr: string): string {
  const today = getTodayISO();
  if (dateStr === today) return 'Today';

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yStr = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;
  if (dateStr === yStr) return 'Yesterday';

  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  const currentYear = new Date().getFullYear();
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(y !== currentYear ? { year: 'numeric' } : {}),
  });
}

export function formatShortDate(dateStr: string): string {
  const today = getTodayISO();
  if (dateStr === today) return 'Today';
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function isDateInCurrentWeek(dateStr: string): boolean {
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = (today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays < 7;
}
