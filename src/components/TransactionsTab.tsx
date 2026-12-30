import React, { useMemo, useState } from 'react';
import { Receipt, Search, Trash2, X } from 'lucide-react';
import type { Category, CurrencyCode, Expense, PaymentMethod } from '../types/expense';
import {
  formatCurrency,
  formatDateGroupLabel,
  getCurrentMonthKey,
  getMonthKeyFromDate,
  isDateInCurrentWeek,
} from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface TransactionsTabProps {
  expenses: Expense[];
  categories: Category[];
  currency: CurrencyCode;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
}

type TimeFilter = 'all' | 'week' | 'month';

interface SwipeableRowProps {
  expense: Expense;
  category: Category;
  currency: CurrencyCode;
  onEdit: () => void;
  onDelete: () => void;
}

function SwipeableTransactionRow({
  expense,
  category,
  currency,
  onEdit,
  onDelete,
}: SwipeableRowProps) {
  const [offsetX, setOffsetX] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartX(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (startX === null) return;
    const diff = e.touches[0].clientX - startX;
    if (diff < 0) {
      setOffsetX(Math.max(-84, diff));
    } else if (offsetX < 0) {
      setOffsetX(Math.min(0, -84 + diff));
    }
  };

  const handleTouchEnd = () => {
    if (offsetX < -42) {
      setOffsetX(-80);
    } else {
      setOffsetX(0);
    }
    setStartX(null);
  };

  return (
    <div className="relative overflow-hidden rounded-xl">
      {/* Revealed Delete Button */}
      {offsetX < 0 && (
        <div className="absolute inset-y-0 right-0 flex items-center">
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete expense"
            className="h-full w-20 bg-[#FF3B30] text-white flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      )}

      {/* Foreground Row */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ transform: `translateX(${offsetX}px)` }}
        className="relative bg-white dark:bg-[#1C1C1E] transition-transform duration-150 ease-out"
      >
        <div className="flex items-center gap-3 py-2.5 px-2 min-h-[58px]">
          <button
            type="button"
            onClick={() => {
              if (offsetX < -10) {
                setOffsetX(0);
                return;
              }
              onEdit();
            }}
            className="flex-1 min-w-0 flex items-center gap-3 text-left"
          >
            <CategoryIcon icon={category.icon} color={category.color} />
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                {expense.note || category.name}
              </p>
              <p className="text-[12px] text-[#8E8E93] truncate">
                {category.name} · {expense.paymentMethod}
              </p>
            </div>
            <span className="text-[15px] font-semibold tabular-nums text-[#1C1C1E] dark:text-white shrink-0">
              {formatCurrency(expense.amount, currency)}
            </span>
          </button>

          {/* Desktop / accessible quick delete */}
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete transaction"
            className="hidden sm:flex w-9 h-9 items-center justify-center rounded-full text-[#8E8E93] hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 transition-colors shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function TransactionsTab({
  expenses,
  categories,
  currency,
  onEditExpense,
  onDeleteExpense,
}: TransactionsTabProps) {
  const [search, setSearch] = useState('');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('month');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | 'all'>('all');

  const catMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const currentMonth = getCurrentMonthKey();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses
      .filter((e) => {
        if (timeFilter === 'month' && getMonthKeyFromDate(e.date) !== currentMonth) {
          return false;
        }
        if (timeFilter === 'week' && !isDateInCurrentWeek(e.date)) {
          return false;
        }
        if (selectedCategory !== 'all' && e.categoryId !== selectedCategory) {
          return false;
        }
        if (selectedMethod !== 'all' && e.paymentMethod !== selectedMethod) {
          return false;
        }
        if (q) {
          const catName = catMap.get(e.categoryId)?.name.toLowerCase() ?? '';
          const note = e.note.toLowerCase();
          if (!note.includes(q) && !catName.includes(q)) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  }, [expenses, search, timeFilter, selectedCategory, selectedMethod, catMap, currentMonth]);

  const grouped = useMemo(() => {
    const map = new Map<string, Expense[]>();
    for (const exp of filtered) {
      const list = map.get(exp.date) ?? [];
      list.push(exp);
      map.set(exp.date, list);
    }
    return Array.from(map.entries()).map(([date, items]) => ({
      date,
      label: formatDateGroupLabel(date),
      subtotal: items.reduce((s, i) => s + i.amount, 0),
      items,
    }));
  }, [filtered]);

  const totalFiltered = filtered.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between pt-1">
        <h1 className="text-[28px] font-bold tracking-tight text-[#1C1C1E] dark:text-white">
          Transactions
        </h1>
        {filtered.length > 0 && (
          <span className="text-[13px] font-semibold tabular-nums text-[#8E8E93]">
            {filtered.length} · {formatCurrency(totalFiltered, currency)}
          </span>
        )}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#8E8E93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          id="transaction-search-input"
          type="text"
          placeholder="Search notes or categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full min-h-[44px] pl-10 pr-10 rounded-[14px] bg-white dark:bg-[#1C1C1E] text-[15px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] border border-black/[0.05] dark:border-white/[0.07] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Clear search"
            className="w-9 h-9 flex items-center justify-center rounded-full text-[#8E8E93] absolute right-1 top-1/2 -translate-y-1/2"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Time Filter Segmented Control */}
      <div className="grid grid-cols-3 p-1 bg-black/[0.05] dark:bg-white/[0.08] rounded-[13px]">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
          ] as { id: TimeFilter; label: string }[]
        ).map((tab) => {
          const active = timeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTimeFilter(tab.id)}
              className={`min-h-[38px] rounded-[10px] text-[13px] font-semibold transition-all ${
                active
                  ? 'bg-white dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white shadow-xs'
                  : 'text-[#8E8E93]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Payment & Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {(['all', 'UPI', 'Card', 'Cash'] as const).map((m) => {
          const active = selectedMethod === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setSelectedMethod(m)}
              className={`min-h-[36px] px-3.5 rounded-full text-[13px] font-medium shrink-0 transition-colors ${
                active
                  ? 'bg-[#10B981] dark:bg-[#30D158] text-white dark:text-[#052E16]'
                  : 'bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white border border-black/[0.06] dark:border-white/[0.08]'
              }`}
            >
              {m === 'all' ? 'All Methods' : m}
            </button>
          );
        })}

        <div className="w-px h-5 bg-black/10 dark:bg-white/10 shrink-0" />

        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`min-h-[36px] px-3.5 rounded-full text-[13px] font-medium shrink-0 transition-colors ${
            selectedCategory === 'all'
              ? 'bg-[#1C1C1E] dark:bg-white text-white dark:text-[#1C1C1E]'
              : 'bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white border border-black/[0.06] dark:border-white/[0.08]'
          }`}
        >
          All Categories
        </button>

        {categories.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(active ? 'all' : cat.id)}
              className={`min-h-[36px] px-3.5 rounded-full text-[13px] font-medium shrink-0 transition-colors ${
                active
                  ? 'bg-[#1C1C1E] dark:bg-white text-white dark:text-[#1C1C1E]'
                  : 'bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white border border-black/[0.06] dark:border-white/[0.08]'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Grouped List */}
      {grouped.length === 0 ? (
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-8 text-center shadow-xs border border-black/[0.04] dark:border-white/[0.06]">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#8E8E93] flex items-center justify-center mb-3">
            <Receipt className="w-6 h-6" />
          </div>
          <p className="text-[16px] font-semibold text-[#1C1C1E] dark:text-white">
            No transactions found
          </p>
          <p className="text-[13px] text-[#8E8E93] mt-1">
            {expenses.length === 0
              ? 'Tap + to add your first expense.'
              : 'Try adjusting your search or filter chips.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map((group) => (
            <section key={group.date} className="space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-[13px] font-semibold text-[#8E8E93] uppercase tracking-wide">
                  {group.label}
                </h2>
                <span className="text-[13px] font-semibold tabular-nums text-[#8E8E93]">
                  {formatCurrency(group.subtotal, currency)}
                </span>
              </div>

              <div className="bg-white dark:bg-[#1C1C1E] rounded-[20px] p-2 shadow-xs border border-black/[0.04] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.07]">
                {group.items.map((exp) => {
                  const cat = catMap.get(exp.categoryId) ?? {
                    id: 'other',
                    name: 'Other',
                    icon: 'MoreHorizontal',
                    color: '#8E8E93',
                    budget: 0,
                  };
                  return (
                    <SwipeableTransactionRow
                      key={exp.id}
                      expense={exp}
                      category={cat}
                      currency={currency}
                      onEdit={() => onEditExpense(exp)}
                      onDelete={() => onDeleteExpense(exp.id)}
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
