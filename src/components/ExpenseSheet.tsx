import React, { useEffect, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type { Category, CurrencyCode, Expense, PaymentMethod } from '../types/expense';
import { getCurrencySymbol, getTodayISO } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface ExpenseSheetProps {
  onSplit: (d: { amount: string; title: string; date: string; categoryId: string }) => void;
  isOpen: boolean;
  editingExpense: Expense | null;
  categories: Category[];
  currency: CurrencyCode;
  prefill?: { amount: string; note: string } | null;
  onClose: () => void;
  onSave: (data: Omit<Expense, 'id' | 'createdAt'>, existingId?: string) => void;
  onDelete: (id: string) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['UPI', 'Card', 'Cash'];

export function ExpenseSheet({
  isOpen,
  editingExpense,
  categories,
  currency,
  prefill,
  onClose,
  onSave,
  onSplit,
  onDelete,
}: ExpenseSheetProps) {
  const [amountStr, setAmountStr] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? 'food');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  const amountInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingExpense) {
      setAmountStr(String(editingExpense.amount));
      setCategoryId(editingExpense.categoryId);
      setNote(editingExpense.note);
      setDate(editingExpense.date);
      setPaymentMethod(editingExpense.paymentMethod);
    } else {
      setAmountStr(prefill?.amount ?? '');
      setCategoryId(
        (prefill && categories.find((c) => c.id === 'shopping')?.id) || (categories[0]?.id ?? 'food')
      );
      setNote(prefill?.note ?? '');
      setDate(getTodayISO());
      setPaymentMethod('UPI');
    }
    setConfirmDelete(false);
    setError('');
    const timer = setTimeout(() => {
      amountInputRef.current?.focus();
    }, 180);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, editingExpense, categories, prefill]);

  if (!isOpen) return null;

  const symbol = getCurrencySymbol(currency);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(amountStr);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Enter an amount greater than 0');
      amountInputRef.current?.focus();
      return;
    }
    onSave(
      {
        amount: Math.round(numeric * 100) / 100,
        categoryId,
        note: note.trim(),
        date: date || getTodayISO(),
        paymentMethod,
      },
      editingExpense?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={editingExpense ? 'Edit Expense' : 'Add Expense'}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative z-10 w-full max-w-md bg-white dark:bg-[#1C1C1E] rounded-t-[28px] sm:rounded-[28px] shadow-2xl pb-safe animate-sheet-up max-h-[92vh] overflow-y-auto">
        {/* Grabber */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1.5 rounded-full bg-black/15 dark:bg-white/20" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-3 pb-2">
          <h2 className="text-[18px] font-semibold tracking-tight text-[#1C1C1E] dark:text-white">
            {editingExpense ? 'Edit Expense' : 'New Expense'}
          </h2>
          <button
            type="button"
            id="close-expense-sheet"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 -mr-2 flex items-center justify-center rounded-full text-[#8E8E93] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 pb-6 space-y-5">
          {/* Large Amount Input */}
          <div className="bg-[#F2F2F7] dark:bg-[#2C2C2E] rounded-[20px] px-4 py-4 flex flex-col items-center">
            <span className="text-[12px] font-medium uppercase tracking-wider text-[#8E8E93] mb-1">
              Amount
            </span>
            <div className="flex items-baseline justify-center gap-1 w-full">
              <span className="text-[32px] font-bold text-[#8E8E93] select-none">{symbol}</span>
              <input
                ref={amountInputRef}
                id="expense-amount-input"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder="0"
                value={amountStr}
                onChange={(e) => {
                  setAmountStr(e.target.value);
                  if (error) setError('');
                }}
                className="w-44 text-center text-[42px] font-bold tracking-tight tabular-nums bg-transparent text-[#1C1C1E] dark:text-white placeholder:text-[#C7C7CC] dark:placeholder:text-[#48484A] focus:outline-none"
              />
            </div>
            {error && (
              <p className="text-[13px] font-medium text-[#FF3B30] mt-1">{error}</p>
            )}
          </div>

          {/* Category Chips */}
          <div>
            <label className="block text-[13px] font-semibold text-[#8E8E93] mb-2.5 px-1">
              Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => {
                const selected = cat.id === categoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`min-h-[48px] flex items-center gap-2.5 px-3 py-2 rounded-[14px] text-left transition-all active:scale-[0.98] border ${
                      selected
                        ? 'bg-[#10B981]/10 dark:bg-[#30D158]/20 border-[#10B981] dark:border-[#30D158] shadow-xs'
                        : 'bg-[#F2F2F7]/70 dark:bg-[#2C2C2E]/70 border-transparent hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E]'
                    }`}
                  >
                    <CategoryIcon icon={cat.icon} color={cat.color} size="sm" />
                    <span
                      className={`text-[14px] truncate ${
                        selected
                          ? 'font-semibold text-[#10B981] dark:text-[#30D158]'
                          : 'font-medium text-[#1C1C1E] dark:text-white'
                      }`}
                    >
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Note & Date */}
          <div className="bg-[#F2F2F7] dark:bg-[#2C2C2E] rounded-[18px] divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            <div className="flex items-center px-4 min-h-[50px] gap-3">
              <label
                htmlFor="expense-note-input"
                className="text-[14px] font-medium text-[#8E8E93] w-14 shrink-0"
              >
                Note
              </label>
              <input
                id="expense-note-input"
                type="text"
                maxLength={60}
                placeholder="e.g. Dinner, Metro, Auto"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="flex-1 bg-transparent text-[15px] text-[#1C1C1E] dark:text-white placeholder:text-[#AEAEB2] dark:placeholder:text-[#636366] focus:outline-none py-2.5"
              />
            </div>
            <div className="flex items-center px-4 min-h-[50px] gap-3">
              <label
                htmlFor="expense-date-input"
                className="text-[14px] font-medium text-[#8E8E93] w-14 shrink-0"
              >
                Date
              </label>
              <input
                id="expense-date-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="flex-1 bg-transparent text-[15px] text-[#1C1C1E] dark:text-white focus:outline-none py-2.5"
              />
            </div>
          </div>

          {/* Payment Method Segmented Control */}
          <div>
            <label className="block text-[13px] font-semibold text-[#8E8E93] mb-2 px-1">
              Payment Method
            </label>
            <div className="grid grid-cols-3 p-1 bg-[#F2F2F7] dark:bg-[#2C2C2E] rounded-[14px]">
              {PAYMENT_METHODS.map((method) => {
                const active = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`min-h-[44px] rounded-[11px] text-[14px] font-semibold transition-all ${
                      active
                        ? 'bg-white dark:bg-[#3A3A3C] text-[#1C1C1E] dark:text-white shadow-sm'
                        : 'text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white'
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-1 flex flex-col gap-2.5">
            <button
              type="submit"
              id="save-expense-btn"
              className="w-full min-h-[52px] rounded-[16px] bg-[#10B981] dark:bg-[#30D158] text-white text-[16px] font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all"
            >
              {editingExpense ? 'Save Changes' : 'Add Expense'}
            </button>

            {!editingExpense && (
              <button type="button" onClick={() => onSplit({ amount: amountStr, title: note, date, categoryId })} className="w-full min-h-[44px] text-[15px] font-semibold text-[#059669] dark:text-[#30D158]">
                Split this expense
              </button>
            )}

            {editingExpense && !confirmDelete && (
              <button
                type="button"
                id="delete-expense-btn"
                onClick={() => setConfirmDelete(true)}
                className="w-full min-h-[46px] rounded-[16px] text-[#FF3B30] text-[15px] font-semibold flex items-center justify-center gap-1.5 hover:bg-[#FF3B30]/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete Expense
              </button>
            )}

            {editingExpense && confirmDelete && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="flex-1 min-h-[46px] rounded-[14px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] font-semibold text-[#1C1C1E] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(editingExpense.id);
                    onClose();
                  }}
                  className="flex-1 min-h-[46px] rounded-[14px] bg-[#FF3B30] text-white text-[15px] font-semibold"
                >
                  Confirm Delete
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
