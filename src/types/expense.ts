export type PaymentMethod = 'UPI' | 'Card' | 'Cash';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type ThemeMode = 'system' | 'light' | 'dark';

export type TabId = 'overview' | 'transactions' | 'budgets' | 'splits' | 'store' | 'settings';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  budget: number;
}

export interface Expense {
  id: string;
  amount: number;
  categoryId: string;
  note: string;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  createdAt: number;
}

export interface AppSettings {
  currency: CurrencyCode;
  theme: ThemeMode;
  monthlyBudget: number;
}
