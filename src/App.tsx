import { useState } from 'react';
import { Plus } from 'lucide-react';
import { BottomTabBar } from './components/BottomTabBar';
import { BudgetsTab } from './components/BudgetsTab';
import { ExpenseSheet } from './components/ExpenseSheet';
import { OverviewTab } from './components/OverviewTab';
import { SettingsTab } from './components/SettingsTab';
import { TransactionsTab } from './components/TransactionsTab';
import { useExpenseStore } from './hooks/useExpenseStore';
import type { Expense, TabId } from './types/expense';
import { getCurrentMonthKey, shiftMonth } from './utils/format';

export function App() {
  const {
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
  } = useExpenseStore();

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [monthKey, setMonthKey] = useState<string>(getCurrentMonthKey);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const openQuickAdd = () => {
    setEditingExpense(null);
    setSheetOpen(true);
  };

  const openEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setSheetOpen(true);
  };

  const handleSaveExpense = (
    data: Omit<Expense, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      updateExpense(existingId, data);
    } else {
      addExpense(data);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F2F7] dark:bg-black text-[#1C1C1E] dark:text-white pt-safe">
      <main className="mx-auto max-w-md px-4 pt-3 pb-32">
        {activeTab === 'overview' && (
          <OverviewTab
            monthKey={monthKey}
            onChangeMonth={(delta) => setMonthKey((m) => shiftMonth(m, delta))}
            expenses={expenses}
            categories={categories}
            settings={settings}
            onOpenAdd={openQuickAdd}
            onEditExpense={openEditExpense}
            onViewAllTransactions={() => setActiveTab('transactions')}
            onViewBudgets={() => setActiveTab('budgets')}
            onLoadDemo={loadDemoData}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsTab
            expenses={expenses}
            categories={categories}
            currency={settings.currency}
            onEditExpense={openEditExpense}
            onDeleteExpense={deleteExpense}
          />
        )}

        {activeTab === 'budgets' && (
          <BudgetsTab
            monthKey={monthKey}
            expenses={expenses}
            categories={categories}
            settings={settings}
            onUpdateMonthlyBudget={(limit) =>
              updateSettings({ monthlyBudget: limit })
            }
            onUpdateCategoryBudget={(catId, limit) =>
              updateCategory(catId, { budget: limit })
            }
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            settings={settings}
            categories={categories}
            expenseCount={expenses.length}
            onUpdateSettings={updateSettings}
            onAddCategory={addCategory}
            onUpdateCategory={updateCategory}
            onDeleteCategory={deleteCategory}
            onExportCSV={exportCSV}
            onLoadDemo={loadDemoData}
            onResetAll={resetAllData}
          />
        )}
      </main>

      {/* Floating Quick Add (+) Button */}
      <button
        type="button"
        id="quick-add-fab"
        onClick={openQuickAdd}
        aria-label="Add Expense"
        className="fixed right-5 bottom-[84px] sm:right-[calc(50%-210px)] z-30 w-14 h-14 rounded-full bg-[#10B981] dark:bg-[#30D158] text-white dark:text-[#052E16] shadow-lg shadow-[#10B981]/35 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
        style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <Plus className="w-7 h-7 stroke-[2.5]" />
      </button>

      <BottomTabBar activeTab={activeTab} onSelectTab={setActiveTab} />

      <ExpenseSheet
        isOpen={sheetOpen}
        editingExpense={editingExpense}
        categories={categories}
        currency={settings.currency}
        onClose={() => setSheetOpen(false)}
        onSave={handleSaveExpense}
        onDelete={deleteExpense}
      />
    </div>
  );
}

export default App;
