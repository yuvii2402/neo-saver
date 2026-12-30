import { useState } from 'react';
import { Check, Pencil } from 'lucide-react';
import type { AppSettings, Category, Expense } from '../types/expense';
import {
  formatCurrency,
  formatMonthLabel,
  getCurrencySymbol,
  getMonthKeyFromDate,
} from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface BudgetsTabProps {
  monthKey: string;
  expenses: Expense[];
  categories: Category[];
  settings: AppSettings;
  onUpdateMonthlyBudget: (limit: number) => void;
  onUpdateCategoryBudget: (categoryId: string, limit: number) => void;
}

export function BudgetsTab({
  monthKey,
  expenses,
  categories,
  settings,
  onUpdateMonthlyBudget,
  onUpdateCategoryBudget,
}: BudgetsTabProps) {
  const [editingOverall, setEditingOverall] = useState(false);
  const [overallInput, setOverallInput] = useState(String(settings.monthlyBudget));

  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catBudgetInput, setCatBudgetInput] = useState('');

  const monthExpenses = expenses.filter(
    (e) => getMonthKeyFromDate(e.date) === monthKey
  );
  const totalSpent = monthExpenses.reduce((s, e) => s + e.amount, 0);

  const catTotals = new Map<string, number>();
  for (const exp of monthExpenses) {
    catTotals.set(exp.categoryId, (catTotals.get(exp.categoryId) ?? 0) + exp.amount);
  }

  const symbol = getCurrencySymbol(settings.currency);
  const overallRatio =
    settings.monthlyBudget > 0 ? totalSpent / settings.monthlyBudget : 0;
  const overallPct = Math.round(overallRatio * 100);
  const overallColor =
    overallRatio >= 1 ? '#FF3B30' : overallRatio >= 0.8 ? '#FF9500' : '#34C759';

  const saveOverall = () => {
    const val = parseFloat(overallInput);
    if (Number.isFinite(val) && val >= 0) {
      onUpdateMonthlyBudget(Math.round(val));
    }
    setEditingOverall(false);
  };

  const saveCatBudget = (catId: string) => {
    const val = parseFloat(catBudgetInput);
    if (Number.isFinite(val) && val >= 0) {
      onUpdateCategoryBudget(catId, Math.round(val));
    }
    setEditingCatId(null);
  };

  return (
    <div className="space-y-4">
      <div className="pt-1">
        <h1 className="text-[28px] font-bold tracking-tight text-[#1C1C1E] dark:text-white">
          Budgets
        </h1>
        <p className="text-[13px] text-[#8E8E93] mt-0.5">
          {formatMonthLabel(monthKey)} spending limits
        </p>
      </div>

      {/* Overall Monthly Limit Card */}
      <section className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-5 shadow-xs border border-black/[0.04] dark:border-white/[0.06]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[12px] font-semibold uppercase tracking-wider text-[#8E8E93]">
              Overall Monthly Limit
            </span>
            {editingOverall ? (
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-[20px] font-bold text-[#8E8E93]">{symbol}</span>
                <input
                  id="overall-budget-input"
                  type="number"
                  inputMode="numeric"
                  value={overallInput}
                  onChange={(e) => setOverallInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && saveOverall()}
                  autoFocus
                  className="w-32 px-2.5 py-1.5 rounded-xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[20px] font-bold tabular-nums text-[#1C1C1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#10B981]"
                />
                <button
                  type="button"
                  id="save-overall-budget-btn"
                  onClick={saveOverall}
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-[#10B981] text-white flex items-center justify-center"
                >
                  <Check className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-[28px] font-bold tabular-nums text-[#1C1C1E] dark:text-white">
                  {formatCurrency(settings.monthlyBudget, settings.currency)}
                </span>
              </div>
            )}
          </div>

          {!editingOverall && (
            <button
              type="button"
              id="edit-overall-budget-btn"
              onClick={() => {
                setOverallInput(String(settings.monthlyBudget));
                setEditingOverall(true);
              }}
              className="min-h-[44px] px-3.5 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13px] font-semibold text-[#10B981] dark:text-[#30D158] inline-flex items-center gap-1.5"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit
            </button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-[13px] mb-1.5">
            <span className="font-medium text-[#1C1C1E] dark:text-white tabular-nums">
              {formatCurrency(totalSpent, settings.currency)} spent
            </span>
            <span
              className="font-semibold tabular-nums"
              style={{ color: overallColor }}
            >
              {overallPct}%
              {overallRatio >= 1 ? ' · Over Budget' : overallRatio >= 0.8 ? ' · Near Limit' : ''}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.max(0, overallPct))}%`,
                backgroundColor: overallColor,
              }}
            />
          </div>
        </div>
      </section>

      {/* Category Limits */}
      <section className="space-y-2.5">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#8E8E93] px-1">
          Category Limits
        </h2>

        <div className="space-y-2.5">
          {categories.map((cat) => {
            const spent = catTotals.get(cat.id) ?? 0;
            const limit = cat.budget;
            const ratio = limit > 0 ? spent / limit : 0;
            const pct = limit > 0 ? Math.round(ratio * 100) : 0;
            const isOver = limit > 0 && ratio >= 1;
            const isNear = limit > 0 && ratio >= 0.8 && ratio < 1;
            const barColor = isOver ? '#FF3B30' : isNear ? '#FF9500' : '#34C759';
            const isEditing = editingCatId === cat.id;

            return (
              <div
                key={cat.id}
                className="bg-white dark:bg-[#1C1C1E] rounded-[20px] p-4 shadow-xs border border-black/[0.04] dark:border-white/[0.06]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon icon={cat.icon} color={cat.color} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                          {cat.name}
                        </p>
                        {isOver && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FF3B30]/12 text-[#FF3B30] dark:text-[#FF453A] shrink-0">
                            Over Budget
                          </span>
                        )}
                        {isNear && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FF9500]/15 text-[#B25000] dark:text-[#FFB340] shrink-0">
                            {pct}%
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-[#8E8E93] tabular-nums mt-0.5">
                        {formatCurrency(spent, settings.currency)} of{' '}
                        {limit > 0
                          ? formatCurrency(limit, settings.currency)
                          : 'No limit'}
                      </p>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        inputMode="numeric"
                        value={catBudgetInput}
                        onChange={(e) => setCatBudgetInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && saveCatBudget(cat.id)}
                        autoFocus
                        className="w-24 px-2.5 py-1.5 rounded-xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold tabular-nums text-[#1C1C1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#10B981]"
                      />
                      <button
                        type="button"
                        onClick={() => saveCatBudget(cat.id)}
                        className="min-w-[40px] min-h-[40px] rounded-xl bg-[#10B981] text-white flex items-center justify-center"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(cat.id);
                        setCatBudgetInput(String(cat.budget));
                      }}
                      className="min-h-[44px] px-3 rounded-xl text-[13px] font-semibold text-[#059669] dark:text-[#30D158] hover:bg-[#10B981]/10 transition-colors shrink-0"
                    >
                      {limit > 0 ? `${pct}%` : 'Set'}
                    </button>
                  )}
                </div>

                {limit > 0 && (
                  <div className="mt-3 h-2 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, Math.max(spent > 0 ? 3 : 0, pct))}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
