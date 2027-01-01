import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Mail,
  Monitor,
  Moon,
  Plus,
  Share,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { AVAILABLE_COLORS, AVAILABLE_ICON_NAMES } from '../data/defaults';
import type { AppSettings, Category, CurrencyCode, ThemeMode } from '../types/expense';
import { getCurrencyOptions } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface SettingsTabProps {
  settings: AppSettings;
  categories: Category[];
  expenseCount: number;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onAddCategory: (cat: Omit<Category, 'id'>) => void;
  onUpdateCategory: (id: string, patch: Partial<Omit<Category, 'id'>>) => void;
  onDeleteCategory: (id: string) => void;
  onExportCSV: () => void;
  onResetAll: () => void;
}

export function SettingsTab({
  settings,
  categories,
  expenseCount,
  onUpdateSettings,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onExportCSV,
  onResetAll,
}: SettingsTabProps) {
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState(AVAILABLE_ICON_NAMES[7]);
  const [newCatColor, setNewCatColor] = useState(AVAILABLE_COLORS[0]);
  const [newCatBudget, setNewCatBudget] = useState('2000');

  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState('');

  const flashFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 2500);
  };

  const handleCreateCategory = () => {
    if (!newCatName.trim()) return;
    onAddCategory({
      name: newCatName.trim(),
      icon: newCatIcon,
      color: newCatColor,
      budget: Math.max(0, parseInt(newCatBudget, 10) || 0),
    });
    setNewCatName('');
    setNewCatBudget('2000');
    setShowAddCat(false);
    flashFeedback('Category added');
  };

  const handleSaveEditCategory = () => {
    if (!editingCat || !editingCat.name.trim()) return;
    onUpdateCategory(editingCat.id, {
      name: editingCat.name.trim(),
      icon: editingCat.icon,
      color: editingCat.color,
      budget: editingCat.budget,
    });
    setEditingCat(null);
    flashFeedback('Category updated');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between pt-1">
        <h1 className="text-[28px] font-bold tracking-tight text-[#1C1C1E] dark:text-white">
          Settings
        </h1>
        {feedback && (
          <span className="px-3 py-1 rounded-full bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158] text-[12px] font-semibold animate-fade-in">
            {feedback}
          </span>
        )}
      </div>

      {/* Appearance */}
      <section className="space-y-2">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#8E8E93] px-1">
          Appearance
        </h2>
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[20px] p-4 shadow-xs border border-black/[0.04] dark:border-white/[0.06]">
          <div className="grid grid-cols-3 p-1 bg-[#F2F2F7] dark:bg-[#2C2C2E] rounded-[13px]">
            {(
              [
                { id: 'system', label: 'System', icon: Monitor },
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'dark', label: 'Dark', icon: Moon },
              ] as { id: ThemeMode; label: string; icon: typeof Sun }[]
            ).map(({ id, label, icon: Icon }) => {
              const active = settings.theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  id={`theme-${id}-btn`}
                  onClick={() => onUpdateSettings({ theme: id })}
                  className={`min-h-[44px] rounded-[10px] text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    active
                      ? 'bg-white dark:bg-[#3A3A3C] text-[#1C1C1E] dark:text-white shadow-xs'
                      : 'text-[#8E8E93]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Currency */}
      <section className="space-y-2">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#8E8E93] px-1">
          Currency
        </h2>
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[20px] px-4 py-1 shadow-xs border border-black/[0.04] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.07]">
          {getCurrencyOptions().map((opt) => {
            const selected = settings.currency === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                id={`currency-${opt.code}-btn`}
                onClick={() => onUpdateSettings({ currency: opt.code as CurrencyCode })}
                className="w-full min-h-[48px] flex items-center justify-between text-left"
              >
                <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white">
                  {opt.label}
                </span>
                {selected && (
                  <Check className="w-5 h-5 text-[#10B981] dark:text-[#30D158]" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Manage Categories */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#8E8E93]">
            Categories
          </h2>
          <button
            type="button"
            id="add-category-toggle-btn"
            onClick={() => setShowAddCat((v) => !v)}
            className="min-h-[36px] px-2.5 text-[13px] font-semibold text-[#10B981] dark:text-[#30D158] inline-flex items-center gap-1"
          >
            {showAddCat ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showAddCat ? 'Cancel' : 'Add'}
          </button>
        </div>

        {showAddCat && (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-[20px] p-4 shadow-xs border border-[#10B981]/30 space-y-3 animate-scale-in">
            <input
              type="text"
              placeholder="Category name (e.g. Coffee, Gym)"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-medium text-[#8E8E93] w-24">
                Monthly Limit
              </span>
              <input
                type="number"
                inputMode="numeric"
                value={newCatBudget}
                onChange={(e) => setNewCatBudget(e.target.value)}
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] tabular-nums text-[#1C1C1E] dark:text-white focus:outline-none"
              />
            </div>

            {/* Icon Picker */}
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_ICON_NAMES.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setNewCatIcon(ic)}
                  className={`p-1 rounded-xl border-2 transition-all ${
                    newCatIcon === ic
                      ? 'border-[#10B981]'
                      : 'border-transparent opacity-70'
                  }`}
                >
                  <CategoryIcon icon={ic} color={newCatColor} size="sm" />
                </button>
              ))}
            </div>

            {/* Color Picker */}
            <div className="flex items-center gap-2.5 pt-1">
              {AVAILABLE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setNewCatColor(c)}
                  className={`w-7 h-7 rounded-full transition-transform ${
                    newCatColor === c ? 'scale-115 ring-2 ring-offset-2 ring-[#10B981]' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleCreateCategory}
              className="w-full min-h-[46px] rounded-[14px] bg-[#10B981] text-white text-[15px] font-semibold"
            >
              Save Category
            </button>
          </div>
        )}

        <div className="bg-white dark:bg-[#1C1C1E] rounded-[20px] px-4 py-1 shadow-xs border border-black/[0.04] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.07]">
          {categories.map((cat) => {
            const isEditingThis = editingCat?.id === cat.id;
            if (isEditingThis && editingCat) {
              return (
                <div key={cat.id} className="py-3 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editingCat.name}
                      onChange={(e) =>
                        setEditingCat({ ...editingCat, name: e.target.value })
                      }
                      className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-medium text-[#1C1C1E] dark:text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveEditCategory}
                      className="min-w-[40px] min-h-[40px] rounded-xl bg-[#10B981] text-white flex items-center justify-center"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCat(null)}
                      className="min-w-[40px] min-h-[40px] rounded-xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#8E8E93] flex items-center justify-center"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {AVAILABLE_ICON_NAMES.map((ic) => (
                      <button
                        key={ic}
                        type="button"
                        onClick={() => setEditingCat({ ...editingCat, icon: ic })}
                        className={`p-0.5 rounded-lg border-2 ${
                          editingCat.icon === ic
                            ? 'border-[#10B981]'
                            : 'border-transparent opacity-65'
                        }`}
                      >
                        <CategoryIcon icon={ic} color={editingCat.color} size="sm" />
                      </button>
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={cat.id}
                className="min-h-[54px] py-2 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => setEditingCat(cat)}
                  className="flex items-center gap-3 flex-1 min-w-0 text-left"
                >
                  <CategoryIcon icon={cat.icon} color={cat.color} size="sm" />
                  <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                    {cat.name}
                  </span>
                </button>
                {cat.id !== 'other' && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteCategory(cat.id);
                      flashFeedback('Category removed');
                    }}
                    aria-label={`Delete ${cat.name}`}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#8E8E93] hover:text-[#FF3B30]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Data & Backup */}
      <section className="space-y-2">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#8E8E93] px-1">
          Data & Backup
        </h2>
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[20px] px-4 py-1 shadow-xs border border-black/[0.04] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.07]">
          <button
            type="button"
            id="export-csv-btn"
            onClick={() => {
              onExportCSV();
              flashFeedback('CSV exported');
            }}
            disabled={expenseCount === 0}
            className="w-full min-h-[52px] flex items-center justify-between text-left disabled:opacity-40"
          >
            <div className="flex items-center gap-3">
              <Download className="w-5 h-5 text-[#10B981] dark:text-[#30D158]" />
              <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white">
                Export All Data as CSV
              </span>
            </div>
            <span className="text-[13px] text-[#8E8E93] tabular-nums">
              {expenseCount} rows
            </span>
          </button>

          <button
            type="button"
            id="reset-data-btn"
            onClick={() => setConfirmReset(true)}
            className="w-full min-h-[52px] flex items-center gap-3 text-left text-[#FF3B30] dark:text-[#FF453A]"
          >
            <Trash2 className="w-5 h-5" />
            <span className="text-[15px] font-medium">Clear / Reset All Data</span>
          </button>
        </div>
      </section>

      {/* Feedback */}
      <section className="space-y-2">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#8E8E93] px-1">
          Feedback
        </h2>
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[20px] px-4 py-1 shadow-xs border border-black/[0.04] dark:border-white/[0.06]">
          <div className="min-h-[58px] py-2 flex items-center justify-between gap-2">
            <a
              href="mailto:yuvrajranveer15@gmail.com?subject=Neo%20Saver%20Feedback"
              id="contact-creator-link"
              className="flex items-center gap-3 flex-1 min-w-0 text-left"
            >
              <Mail className="w-5 h-5 text-[#10B981] dark:text-[#30D158] shrink-0" />
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-[#1C1C1E] dark:text-white">
                  Contact Creator
                </p>
                <p className="text-[12px] text-[#8E8E93] truncate">
                  yuvrajranveer15@gmail.com
                </p>
              </div>
            </a>
            <button
              type="button"
              id="copy-creator-email-btn"
              onClick={() => {
                navigator.clipboard?.writeText('yuvrajranveer15@gmail.com');
                flashFeedback('Email copied');
              }}
              aria-label="Copy creator email"
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#8E8E93] hover:text-[#10B981] dark:hover:text-[#30D158] transition-colors shrink-0"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Home screen tip */}
      <section className="bg-white/70 dark:bg-[#1C1C1E]/70 rounded-[20px] p-4 border border-black/[0.04] dark:border-white/[0.06] flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#10B981]/10 text-[#059669] dark:text-[#30D158] flex items-center justify-center shrink-0">
          <Share className="w-5 h-5" />
        </div>
        <div>
          <p className="text-[14px] font-semibold text-[#1C1C1E] dark:text-white">
            Download app: iPhone / Android
          </p>
          <p className="text-[12px] text-[#8E8E93] mt-0.5 leading-relaxed">
            <strong className="text-[#1C1C1E] dark:text-white">iPhone:</strong> open this link in Safari, tap the Share button, then <strong className="text-[#1C1C1E] dark:text-white">Add to Home Screen</strong>.<br />
            <strong className="text-[#1C1C1E] dark:text-white">Android:</strong> open this link in Chrome, tap the ⋮ menu, then <strong className="text-[#1C1C1E] dark:text-white">Add to Home screen</strong> or <strong className="text-[#1C1C1E] dark:text-white">Install app</strong>.
          </p>
        </div>
      </section>

      {/* Confirmation Dialog */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setConfirmReset(false)}
          />
          <div className="relative z-10 w-full max-w-xs bg-white dark:bg-[#1C1C1E] rounded-[24px] p-5 text-center shadow-2xl animate-scale-in">
            <h3 className="text-[17px] font-bold text-[#1C1C1E] dark:text-white">
              Reset All Data?
            </h3>
            <p className="text-[13px] text-[#8E8E93] mt-1.5">
              This permanently deletes all logged expenses, custom categories, and resets your budget limits.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 min-h-[44px] rounded-[13px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] font-semibold text-[#1C1C1E] dark:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-reset-btn"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  flashFeedback('All data cleared');
                }}
                className="flex-1 min-h-[44px] rounded-[13px] bg-[#FF3B30] text-[15px] font-semibold text-white"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
