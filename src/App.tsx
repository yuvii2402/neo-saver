import { useState } from 'react';
import { SplitsTab, type Draft } from './splits/SplitsTab';
import { fxEnabled, setFx, hapticLight, hapticMedium, hapticWarning } from './utils/haptics';
import { Plus } from 'lucide-react';
import { Goals } from './components/Goals';
import { BackupCard } from './components/BackupCard';
import { BottomTabBar } from './components/BottomTabBar';
import { BudgetsTab } from './components/BudgetsTab';
import { ExpenseSheet } from './components/ExpenseSheet';
import { QuickRepeat } from './components/QuickRepeat';
import { OverviewTab } from './components/OverviewTab';
import { SettingsTab } from './components/SettingsTab';
import { StoreTab } from './store/StoreTab';
import { TransactionsTab } from './components/TransactionsTab';
import { useExpenseStore } from './hooks/useExpenseStore';
import type { Expense, TabId } from './types/expense';
import { getCurrentMonthKey, getTodayISO, shiftMonth } from './utils/format';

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
    resetAllData,
    exportCSV,
  } = useExpenseStore();

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [monthKey, setMonthKey] = useState<string>(getCurrentMonthKey);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const [prefill, setPrefill] = useState<{ amount: string; note: string; onSaved: () => void } | null>(null);

  const [draft, setDraft] = useState<Draft | null>(null);
  const [fx, setFxState] = useState(() => { setFx(fxEnabled()); return fxEnabled(); });
  const selectTab = (tab: TabId) => { hapticLight(); setActiveTab(tab); };
  const removeExpense = (id: string) => { hapticWarning(); deleteExpense(id); };

  const openQuickAdd = () => {
    hapticLight();
    setPrefill(null);
    setEditingExpense(null);
    setSheetOpen(true);
  };

  const logFromStore = (name: string, price: number, onSaved: () => void) => {
    // Store prices are in rupees, so only fill the amount when the tracker uses INR
    setPrefill({
      amount: settings.currency === 'INR' ? String(Math.round(price * 100) / 100) : '',
      note: name.slice(0, 60),
      onSaved,
    });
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
    hapticMedium();
    if (existingId) {
      updateExpense(existingId, data);
    } else {
      addExpense(data);
      prefill?.onSaved();
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F2F7] dark:bg-black text-[#1C1C1E] dark:text-white pt-safe">
      <main className="mx-auto max-w-md px-4 pt-3 pb-32">
        {activeTab === 'overview' && (
          <OverviewTab
            goals={<Goals currency={settings.currency} />}
            quickAdd={
              <QuickRepeat
                currency={settings.currency}
                onAdd={(label, amount) => {
                  // Record under today and show the current month
                  setMonthKey(getCurrentMonthKey());
                  return addExpense({
                    amount,
                    note: label,
                    date: getTodayISO(),
                    paymentMethod: 'UPI',
                    categoryId: (categories.find((c) => c.id === 'food') ?? categories[0]).id,
                  }).id;
                }}
                onUndo={deleteExpense}
              />
            }
            monthKey={monthKey}
            onChangeMonth={(delta) => setMonthKey((m) => shiftMonth(m, delta))}
            expenses={expenses}
            categories={categories}
            settings={settings}
            onOpenAdd={openQuickAdd}
            onEditExpense={openEditExpense}
            onViewAllTransactions={() => setActiveTab('transactions')}
            onViewBudgets={() => setActiveTab('budgets')}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsTab
            expenses={expenses}
            categories={categories}
            currency={settings.currency}
            onEditExpense={openEditExpense}
            onDeleteExpense={removeExpense}
          />
        )}

        {activeTab === 'budgets' && (
          <>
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
          </>
        )}

        {activeTab === 'splits' && (
          <SplitsTab
            currency={settings.currency}
            draft={draft}
            onDraftDone={() => setDraft(null)}
            onLog={(amount, note, date, categoryId) =>
              addExpense({ amount, note, date, paymentMethod: 'UPI', categoryId: categoryId ?? (categories.find((c) => c.id === 'other') ?? categories[0]).id }).id
            }
            onUnlog={deleteExpense}
          />
        )}

        {activeTab === 'store' && <StoreTab
            monthlyBudget={settings.currency === 'INR' ? settings.monthlyBudget : 0}
            onLogExpense={logFromStore}
          />}

        {activeTab === 'settings' && (
          <>
          <SettingsTab
            settings={settings}
            categories={categories}
            expenseCount={expenses.length}
            onUpdateSettings={updateSettings}
            onAddCategory={addCategory}
            onUpdateCategory={updateCategory}
            onDeleteCategory={deleteCategory}
            onExportCSV={exportCSV}
            onResetAll={resetAllData}
          />
            <label className="flex justify-between items-center rounded-[18px] bg-white dark:bg-[#1C1C1E] p-4 my-4 font-semibold">
              Haptics & Animations
              <input type="checkbox" className="w-6 h-6 accent-[#10B981]" checked={fx} onChange={() => { setFx(!fx); setFxState(!fx); hapticLight(); }} />
            </label>
            <BackupCard />
          </>
        )}
      </main>

      {/* Floating Quick Add (+) Button */}
      {activeTab !== 'store' && activeTab !== 'splits' && (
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
      )}

      <BottomTabBar activeTab={activeTab} onSelectTab={selectTab} />

      <ExpenseSheet
        isOpen={sheetOpen}
        editingExpense={editingExpense}
        categories={categories}
        currency={settings.currency}
        prefill={prefill}
        onClose={() => setSheetOpen(false)}
        onSave={handleSaveExpense}
        onDelete={removeExpense}
        onSplit={(d) => {
          setDraft({ ...d, onSaved: prefill?.onSaved });
          setSheetOpen(false);
          setActiveTab('splits');
        }}
      />
    </div>
  );
}

export default App;
