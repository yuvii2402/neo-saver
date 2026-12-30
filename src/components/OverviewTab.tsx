import { AlertTriangle, ChevronLeft, ChevronRight, Plus, Sparkles, Wallet } from 'lucide-react';
import type { AppSettings, Category, Expense } from '../types/expense';
import {
  formatCurrency,
  formatMonthLabel,
  formatShortDate,
  getDaysRemainingInMonth,
  getMonthKeyFromDate,
} from '../utils/format';
import { CategoryIcon } from './CategoryIcon';
import { NeoDollarLogo } from './NeoDollarLogo';

interface OverviewTabProps {
  monthKey: string;
  onChangeMonth: (delta: number) => void;
  expenses: Expense[];
  categories: Category[];
  settings: AppSettings;
  onOpenAdd: () => void;
  onEditExpense: (expense: Expense) => void;
  onViewAllTransactions: () => void;
  onViewBudgets: () => void;
  onLoadDemo: () => void;
}

export function OverviewTab({
  monthKey,
  onChangeMonth,
  expenses,
  categories,
  settings,
  onOpenAdd,
  onEditExpense,
  onViewAllTransactions,
  onViewBudgets,
  onLoadDemo,
}: OverviewTabProps) {
  const monthExpenses = expenses
    .filter((e) => getMonthKeyFromDate(e.date) === monthKey)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  const totalSpent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const monthlyLimit = settings.monthlyBudget;
  const remaining = monthlyLimit - totalSpent;
  const daysLeft = getDaysRemainingInMonth(monthKey);
  const dailySafeToSpend =
    daysLeft > 0 && remaining > 0 ? Math.floor(remaining / daysLeft) : 0;

  const rawRatio = monthlyLimit > 0 ? totalSpent / monthlyLimit : 0;
  const clampedProgress = Math.min(1, Math.max(0, rawRatio));
  const pctUsed = Math.round(rawRatio * 100);

  const statusColor =
    rawRatio >= 1 ? '#FF3B30' : rawRatio >= 0.8 ? '#FF9500' : '#34C759';

  // Category breakdown
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const catTotals = new Map<string, number>();
  for (const exp of monthExpenses) {
    catTotals.set(exp.categoryId, (catTotals.get(exp.categoryId) ?? 0) + exp.amount);
  }

  const breakdown = Array.from(catTotals.entries())
    .map(([catId, amount]) => {
      const cat = catMap.get(catId) ?? {
        id: catId,
        name: 'Other',
        icon: 'MoreHorizontal',
        color: '#8E8E93',
        budget: 0,
      };
      return {
        ...cat,
        spent: amount,
        share: totalSpent > 0 ? (amount / totalSpent) * 100 : 0,
      };
    })
    .sort((a, b) => b.spent - a.spent);

  // Budget warnings (overall >= 80% or any category >= 80%)
  const overOrNearCategories = categories.filter((c) => {
    if (c.budget <= 0) return false;
    const spent = catTotals.get(c.id) ?? 0;
    return spent / c.budget >= 0.8;
  });

  const hasCriticalAlert =
    rawRatio >= 1 ||
    overOrNearCategories.some((c) => (catTotals.get(c.id) ?? 0) / c.budget >= 1);
  const hasWarningAlert = rawRatio >= 0.8 || overOrNearCategories.length > 0;

  // SVG Ring geometry
  const ringSize = 112;
  const strokeWidth = 10;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clampedProgress);

  // Donut chart geometry
  const donutSize = 132;
  const donutStroke = 20;
  const donutRadius = (donutSize - donutStroke) / 2;
  const donutCircumference = 2 * Math.PI * donutRadius;

  let cumulativeOffset = 0;
  const donutSegments = breakdown.slice(0, 6).map((item) => {
    const length = totalSpent > 0 ? (item.spent / totalSpent) * donutCircumference : 0;
    const seg = {
      ...item,
      dashArray: `${Math.max(0, length - 2)} ${donutCircumference}`,
      dashOffset: -cumulativeOffset,
    };
    cumulativeOffset += length;
    return seg;
  });

  const recentFive = monthExpenses.slice(0, 5);

  return (
    <div className="space-y-4">
      {/* Neo Saver Brand Header */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2.5">
          <NeoDollarLogo className="w-10 h-6.5 shadow-xs rounded-[6px]" />
          <span className="text-[19px] font-bold tracking-tight text-[#1C1C1E] dark:text-white">
            Neo Saver
          </span>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#10B981]/12 text-[#059669] dark:bg-[#30D158]/15 dark:text-[#30D158]">
          Smart Budget
        </span>
      </div>

      {/* Month Switcher */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          id="prev-month-btn"
          onClick={() => onChangeMonth(-1)}
          aria-label="Previous month"
          className="w-11 h-11 flex items-center justify-center rounded-full bg-white dark:bg-[#1C1C1E] shadow-xs border border-black/[0.04] dark:border-white/[0.06] text-[#1C1C1E] dark:text-white active:scale-95 transition-transform"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <h1 className="text-[20px] font-bold tracking-tight text-[#1C1C1E] dark:text-white">
          {formatMonthLabel(monthKey)}
        </h1>

        <button
          type="button"
          id="next-month-btn"
          onClick={() => onChangeMonth(1)}
          aria-label="Next month"
          className="w-11 h-11 flex items-center justify-center rounded-full bg-white dark:bg-[#1C1C1E] shadow-xs border border-black/[0.04] dark:border-white/[0.06] text-[#1C1C1E] dark:text-white active:scale-95 transition-transform"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Non-intrusive Budget Warning Banner */}
      {hasWarningAlert && (
        <button
          type="button"
          onClick={onViewBudgets}
          className={`w-full text-left rounded-[18px] px-4 py-3 flex items-center gap-3 transition-transform active:scale-[0.99] border ${
            hasCriticalAlert
              ? 'bg-[#FF3B30]/10 dark:bg-[#FF453A]/15 border-[#FF3B30]/25 text-[#D70015] dark:text-[#FF6961]'
              : 'bg-[#FF9500]/10 dark:bg-[#FF9F0A]/15 border-[#FF9500]/25 text-[#B25000] dark:text-[#FFB340]'
          }`}
        >
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold leading-snug">
              {hasCriticalAlert
                ? 'Budget limit exceeded'
                : 'Approaching budget limit'}
            </p>
            <p className="text-[12px] opacity-85 truncate">
              {rawRatio >= 1
                ? `Overall spending is at ${pctUsed}% of your monthly cap.`
                : hasCriticalAlert
                  ? `${overOrNearCategories.filter((c) => (catTotals.get(c.id) ?? 0) / c.budget >= 1).map((c) => c.name).join(', ')} exceeded limit.`
                  : rawRatio >= 0.8
                    ? `You've used ${pctUsed}% of your monthly budget.`
                    : `${overOrNearCategories.length} ${overOrNearCategories.length === 1 ? 'category is' : 'categories are'} near limit.`}
            </p>
          </div>
          <ChevronRight className="w-4 h-4 shrink-0 opacity-70" />
        </button>
      )}

      {/* Main Summary Card */}
      <section className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-5 shadow-xs border border-black/[0.04] dark:border-white/[0.06]">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-[#8E8E93]">Total Spent</p>
            <p className="text-[32px] font-bold tracking-tight tabular-nums text-[#1C1C1E] dark:text-white leading-tight mt-0.5">
              {formatCurrency(totalSpent, settings.currency)}
            </p>
            <p className="text-[13px] text-[#8E8E93] mt-1 tabular-nums">
              of {formatCurrency(monthlyLimit, settings.currency)} budget
            </p>
          </div>

          {/* Animated Progress Ring */}
          <div className="relative flex items-center justify-center shrink-0">
            <svg width={ringSize} height={ringSize} className="-rotate-90">
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-black/[0.06] dark:text-white/[0.08]"
              />
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke={statusColor}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[20px] font-bold tabular-nums text-[#1C1C1E] dark:text-white leading-none">
                {pctUsed}%
              </span>
              <span className="text-[10px] font-medium text-[#8E8E93] mt-0.5">
                used
              </span>
            </div>
          </div>
        </div>

        {/* Sub-metrics */}
        <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
          <div className="bg-[#F2F2F7]/80 dark:bg-[#2C2C2E]/70 rounded-[14px] px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-[#8E8E93] uppercase tracking-wide">
              Remaining
            </p>
            <p
              className={`text-[17px] font-bold tabular-nums mt-0.5 ${
                remaining < 0
                  ? 'text-[#FF3B30] dark:text-[#FF453A]'
                  : 'text-[#1C1C1E] dark:text-white'
              }`}
            >
              {remaining < 0
                ? `-${formatCurrency(Math.abs(remaining), settings.currency)}`
                : formatCurrency(remaining, settings.currency)}
            </p>
          </div>

          <div className="bg-[#F2F2F7]/80 dark:bg-[#2C2C2E]/70 rounded-[14px] px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-[#8E8E93] uppercase tracking-wide">
              Daily Safe-to-Spend
            </p>
            <p
              className={`text-[17px] font-bold tabular-nums mt-0.5 ${
                remaining <= 0 && daysLeft > 0
                  ? 'text-[#FF3B30] dark:text-[#FF453A]'
                  : 'text-[#059669] dark:text-[#30D158]'
              }`}
            >
              {daysLeft > 0
                ? `${formatCurrency(dailySafeToSpend, settings.currency)}/d`
                : 'Month ended'}
            </p>
            {daysLeft > 0 && (
              <p className="text-[11px] text-[#8E8E93] mt-0.5 tabular-nums">
                {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Empty State Onboarding */}
      {expenses.length === 0 && (
        <section className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-6 text-center shadow-xs border border-black/[0.04] dark:border-white/[0.06]">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#059669]/10 dark:bg-[#30D158]/15 text-[#059669] dark:text-[#30D158] flex items-center justify-center mb-3">
            <Wallet className="w-7 h-7" />
          </div>
          <h2 className="text-[17px] font-semibold text-[#1C1C1E] dark:text-white">
            Start tracking your spending
          </h2>
          <p className="text-[14px] text-[#8E8E93] mt-1 max-w-xs mx-auto">
            Tap the + button to log an expense in seconds, or load sample data to explore charts and budget alerts.
          </p>
          <div className="mt-4 flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={onOpenAdd}
              className="min-h-[44px] px-5 rounded-[14px] bg-[#059669] dark:bg-[#30D158] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
            >
              <Plus className="w-4 h-4" />
              Log First Expense
            </button>
            <button
              type="button"
              id="empty-load-demo-btn"
              onClick={onLoadDemo}
              className="min-h-[44px] px-5 rounded-[14px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
            >
              <Sparkles className="w-4 h-4 text-[#FF9500]" />
              Load Demo Data
            </button>
          </div>
        </section>
      )}

      {/* Category Breakdown */}
      {breakdown.length > 0 && (
        <section className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-5 shadow-xs border border-black/[0.04] dark:border-white/[0.06]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-semibold text-[#1C1C1E] dark:text-white">
              Spending Breakdown
            </h2>
            <span className="text-[12px] font-medium text-[#8E8E93]">
              {breakdown.length} {breakdown.length === 1 ? 'category' : 'categories'}
            </span>
          </div>

          <div className="flex items-center gap-5">
            {/* Donut Chart */}
            <div className="relative shrink-0 flex items-center justify-center">
              <svg width={donutSize} height={donutSize} className="-rotate-90">
                <circle
                  cx={donutSize / 2}
                  cy={donutSize / 2}
                  r={donutRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={donutStroke}
                  className="text-black/[0.05] dark:text-white/[0.07]"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.id}
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={donutRadius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={donutStroke}
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    className="transition-all duration-500"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                <span className="text-[11px] font-medium text-[#8E8E93]">Top</span>
                <span className="text-[13px] font-bold text-[#1C1C1E] dark:text-white truncate max-w-[72px]">
                  {breakdown[0]?.name.split(' ')[0]}
                </span>
              </div>
            </div>

            {/* Top Categories List */}
            <div className="flex-1 min-w-0 space-y-2.5">
              {breakdown.slice(0, 4).map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center justify-between text-[13px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-medium text-[#1C1C1E] dark:text-white truncate">
                        {item.name}
                      </span>
                    </div>
                    <span className="font-semibold tabular-nums text-[#1C1C1E] dark:text-white ml-2 shrink-0">
                      {formatCurrency(item.spent, settings.currency)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(4, item.share)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recent Activity */}
      {monthExpenses.length > 0 && (
        <section className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-5 shadow-xs border border-black/[0.04] dark:border-white/[0.06]">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[16px] font-semibold text-[#1C1C1E] dark:text-white">
              Recent Activity
            </h2>
            <button
              type="button"
              onClick={onViewAllTransactions}
              className="min-h-[44px] px-2 -mr-2 text-[14px] font-semibold text-[#059669] dark:text-[#30D158] flex items-center"
            >
              See All
            </button>
          </div>

          <div className="divide-y divide-black/[0.05] dark:divide-white/[0.07]">
            {recentFive.map((exp) => {
              const cat = catMap.get(exp.categoryId) ?? {
                id: 'other',
                name: 'Other',
                icon: 'MoreHorizontal',
                color: '#8E8E93',
                budget: 0,
              };
              return (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => onEditExpense(exp)}
                  className="w-full min-h-[56px] py-2.5 flex items-center gap-3 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.03] -mx-2 px-2 rounded-xl transition-colors"
                >
                  <CategoryIcon icon={cat.icon} color={cat.color} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                      {exp.note || cat.name}
                    </p>
                    <p className="text-[12px] text-[#8E8E93] truncate">
                      {cat.name} · {formatShortDate(exp.date)} · {exp.paymentMethod}
                    </p>
                  </div>
                  <span className="text-[15px] font-semibold tabular-nums text-[#1C1C1E] dark:text-white shrink-0">
                    {formatCurrency(exp.amount, settings.currency)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
