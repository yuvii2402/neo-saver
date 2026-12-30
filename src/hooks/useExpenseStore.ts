import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, generateDemoExpenses } from '../data/defaults';
import type { AppSettings, Category, Expense } from '../types/expense';

const STORAGE_KEYS = {
  expenses: 'spendly_expenses_v1',
  categories: 'spendly_categories_v1',
  settings: 'spendly_settings_v1',
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useExpenseStore() {
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    readJSON<Expense[]>(STORAGE_KEYS.expenses, [])
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    readJSON<Category[]>(STORAGE_KEYS.categories, DEFAULT_CATEGORIES)
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    readJSON<AppSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
    } catch {
      // ignore quota errors
    }
  }, [expenses]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    } catch {
      // ignore quota errors
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore quota errors
    }
  }, [settings]);

  // Apply theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const isDark =
        settings.theme === 'dark' || (settings.theme === 'system' && media.matches);
      root.classList.toggle('dark', isDark);
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  const addExpense = useCallback(
    (input: Omit<Expense, 'id' | 'createdAt'>) => {
      const newExpense: Expense = {
        ...input,
        id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        createdAt: Date.now(),
      };
      setExpenses((prev) => [newExpense, ...prev]);
      return newExpense;
    },
    []
  );

  const updateExpense = useCallback((id: string, patch: Partial<Omit<Expense, 'id'>>) => {
    setExpenses((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addCategory = useCallback((cat: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...cat,
      id: `cat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };
    setCategories((prev) => [...prev, newCat]);
    return newCat;
  }, []);

  const updateCategory = useCallback((id: string, patch: Partial<Omit<Category, 'id'>>) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, ...patch } : cat))
    );
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
    setExpenses((prev) =>
      prev.map((exp) => (exp.categoryId === id ? { ...exp, categoryId: 'other' } : exp))
    );
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const loadDemoData = useCallback(() => {
    setCategories(DEFAULT_CATEGORIES);
    setSettings((prev) => ({ ...prev, monthlyBudget: 35000 }));
    setExpenses(generateDemoExpenses());
  }, []);

  const resetAllData = useCallback(() => {
    setExpenses([]);
    setCategories(DEFAULT_CATEGORIES);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const exportCSV = useCallback(() => {
    const catMap = new Map(categories.map((c) => [c.id, c.name]));
    const header = ['Date', 'Category', 'Note', 'Payment Method', 'Amount', 'Currency'];
    const rows = [...expenses]
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
      .map((e) => {
        const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
        return [
          e.date,
          escape(catMap.get(e.categoryId) ?? 'Other'),
          escape(e.note || ''),
          e.paymentMethod,
          String(e.amount),
          settings.currency,
        ].join(',');
      });

    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `neo-saver-expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [expenses, categories, settings.currency]);

  return {
    expenses,
    categories,
    settings,
    addExpense,
    updateExpense,
    deleteExpense,
    addCategory,
    updateCategory,
    deleteCategory,
    updateSettings,
    loadDemoData,
    resetAllData,
    exportCSV,
  };
}
