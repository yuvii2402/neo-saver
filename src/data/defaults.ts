import type { AppSettings, Category, Expense } from '../types/expense';
import { getCurrentMonthKey, shiftMonth } from '../utils/format';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & Dining', icon: 'Utensils', color: '#FF9500', budget: 5000 },
  { id: 'groceries', name: 'Groceries', icon: 'ShoppingBasket', color: '#34C759', budget: 4500 },
  { id: 'transport', name: 'Transport', icon: 'TrainFront', color: '#007AFF', budget: 2000 },
  { id: 'rent', name: 'Rent / PG', icon: 'Home', color: '#5856D6', budget: 15000 },
  { id: 'shopping', name: 'Shopping', icon: 'ShoppingBag', color: '#FF2D55', budget: 3500 },
  { id: 'entertainment', name: 'Entertainment', icon: 'Film', color: '#AF52DE', budget: 2000 },
  { id: 'bills', name: 'Bills & Recharge', icon: 'Zap', color: '#FF9F0A', budget: 2500 },
  { id: 'other', name: 'Other', icon: 'MoreHorizontal', color: '#8E8E93', budget: 1500 },
];

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'INR',
  theme: 'system',
  monthlyBudget: 35000,
};

export const AVAILABLE_ICON_NAMES = [
  'Utensils',
  'ShoppingBasket',
  'TrainFront',
  'Home',
  'ShoppingBag',
  'Film',
  'Zap',
  'Coffee',
  'HeartPulse',
  'GraduationCap',
  'Plane',
  'Smartphone',
  'Gift',
  'Dumbbell',
  'MoreHorizontal',
];

export const AVAILABLE_COLORS = [
  '#007AFF',
  '#34C759',
  '#FF9500',
  '#FF2D55',
  '#5856D6',
  '#AF52DE',
  '#00C7BE',
  '#FF3B30',
  '#8E8E93',
];

export function generateDemoExpenses(): Expense[] {
  const curMonth = getCurrentMonthKey();
  const prevMonth = shiftMonth(curMonth, -1);
  const nowDay = new Date().getDate();

  const clampDay = (d: number) => String(Math.min(d, nowDay)).padStart(2, '0');
  const d = (day: number) => `${curMonth}-${clampDay(day)}`;
  const pd = (day: number) => `${prevMonth}-${String(day).padStart(2, '0')}`;

  const items: Omit<Expense, 'id' | 'createdAt'>[] = [
    { amount: 14500, categoryId: 'rent', note: 'Monthly PG Rent', date: d(1), paymentMethod: 'UPI' },
    { amount: 1240, categoryId: 'groceries', note: 'BigBasket Weekly', date: d(2), paymentMethod: 'UPI' },
    { amount: 420, categoryId: 'food', note: 'Masala Dosa & Filter Coffee', date: d(3), paymentMethod: 'UPI' },
    { amount: 899, categoryId: 'bills', note: 'Jio Fiber Wi-Fi', date: d(5), paymentMethod: 'Card' },
    { amount: 180, categoryId: 'transport', note: 'Metro Card Top-up', date: d(6), paymentMethod: 'UPI' },
    { amount: 2499, categoryId: 'shopping', note: 'Running Shoes', date: d(8), paymentMethod: 'Card' },
    { amount: 680, categoryId: 'food', note: 'Swiggy Dinner Bowl', date: d(10), paymentMethod: 'UPI' },
    { amount: 1650, categoryId: 'groceries', note: 'Fruits, Milk & Pantry', date: d(12), paymentMethod: 'UPI' },
    { amount: 740, categoryId: 'entertainment', note: 'IMAX Movie + Popcorn', date: d(14), paymentMethod: 'Card' },
    { amount: 140, categoryId: 'transport', note: 'Auto to Office', date: d(15), paymentMethod: 'Cash' },
    { amount: 1320, categoryId: 'food', note: 'Weekend Brunch with Friends', date: d(17), paymentMethod: 'UPI' },
    { amount: 1150, categoryId: 'bills', note: 'Electricity Bill', date: d(19), paymentMethod: 'UPI' },
    { amount: 1490, categoryId: 'shopping', note: 'Uniqlo Cotton Tee', date: d(21), paymentMethod: 'Card' },
    { amount: 980, categoryId: 'groceries', note: 'Blinkit Express Order', date: d(23), paymentMethod: 'UPI' },
    { amount: 1550, categoryId: 'food', note: 'Biryani & Kebabs', date: d(25), paymentMethod: 'UPI' },
    { amount: 199, categoryId: 'entertainment', note: 'Spotify & Apple One', date: d(26), paymentMethod: 'Card' },
    { amount: 1120, categoryId: 'transport', note: 'Uber Airport Drop', date: d(27), paymentMethod: 'UPI' },
    { amount: 520, categoryId: 'other', note: 'Pharmacy & Vitamins', date: d(Math.max(1, nowDay - 2)), paymentMethod: 'Cash' },
    { amount: 890, categoryId: 'food', note: 'Zomato Lunch', date: d(Math.max(1, nowDay - 1)), paymentMethod: 'UPI' },
    { amount: 340, categoryId: 'transport', note: 'Metro & Auto', date: d(nowDay), paymentMethod: 'UPI' },
    { amount: 460, categoryId: 'food', note: 'Cold Brew & Sandwich', date: d(nowDay), paymentMethod: 'Card' },
    // Previous month history
    { amount: 14500, categoryId: 'rent', note: 'Monthly PG Rent', date: pd(1), paymentMethod: 'UPI' },
    { amount: 3800, categoryId: 'groceries', note: 'Monthly Ration', date: pd(6), paymentMethod: 'UPI' },
    { amount: 4100, categoryId: 'food', note: 'Dining & Takeout', date: pd(14), paymentMethod: 'Card' },
    { amount: 1750, categoryId: 'transport', note: 'Metro & Cabs', date: pd(20), paymentMethod: 'UPI' },
    { amount: 2100, categoryId: 'bills', note: 'Wi-Fi & Electricity', date: pd(24), paymentMethod: 'UPI' },
  ];

  const baseTs = Date.now();
  return items.map((item, idx) => ({
    ...item,
    id: `demo_${idx}_${baseTs}`,
    createdAt: baseTs - idx * 1000 * 60 * 60,
  }));
}
