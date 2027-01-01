import { LayoutGrid, ListOrdered, PieChart, Settings, ShoppingBag, Users } from 'lucide-react';
import type { TabId } from '../types/expense';

interface BottomTabBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'transactions', label: 'Transactions', icon: ListOrdered },
  { id: 'budgets', label: 'Budgets', icon: PieChart },
  { id: 'splits', label: 'Splits', icon: Users },
  { id: 'store', label: 'Store', icon: ShoppingBag },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function BottomTabBar({ activeTab, onSelectTab }: BottomTabBarProps) {
  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 inset-x-0 z-30 border-t border-black/[0.08] dark:border-white/[0.1] bg-white/85 dark:bg-[#1C1C1E]/85 backdrop-blur-xl pb-safe"
    >
      <div className="mx-auto max-w-md flex items-center justify-around px-1 pt-1.5 pb-1">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              id={`tab-${id}`}
              onClick={() => onSelectTab(id)}
              className={`flex-1 min-w-0 min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 transition-colors active:scale-95 ${
                isActive
                  ? 'text-[#059669] dark:text-[#30D158]'
                  : 'text-[#8E8E93] dark:text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white'
              }`}
            >
              <Icon className={`w-[22px] h-[22px] ${isActive ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
              <span className={`text-[10px] leading-tight tracking-tighter ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
