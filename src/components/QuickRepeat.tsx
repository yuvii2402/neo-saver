import { useEffect, useRef, useState, type FormEvent } from 'react';
import { formatCurrency } from '../utils/format';
import type { CurrencyCode } from '../types/expense';

interface Quick { id: string; label: string; amount: number; emoji: string }
const KEY = 'spendly_quick_v1';
const DEFAULTS: Quick[] = [
  { id: 'chai', label: 'Chai', amount: 20, emoji: '☕' },
  { id: 'coffee', label: 'Cold coffee', amount: 40, emoji: '🥤' },
  { id: 'chocopie', label: 'Lotte Choco Pie', amount: 10, emoji: '🍪' },
  { id: 'fivestar', label: '5 Star', amount: 10, emoji: '🍫' },
];
const field = 'min-w-0 min-h-[44px] rounded-[12px] bg-[#F2F2F7] dark:bg-[#2C2C2E] px-3 text-[16px]';

function load(): Quick[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '');
    return Array.isArray(value) ? value : DEFAULTS;
  } catch { return DEFAULTS; }
}

type Props = { currency: CurrencyCode; onAdd: (label: string, amount: number) => string; onUndo: (id: string) => void };

export function QuickRepeat({ currency, onAdd, onUndo }: Props) {
  const [items, setItems] = useState(load);
  const [editing, setEditing] = useState(false);
  const [last, setLast] = useState<{ id: string; text: string } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* quota */ } }, [items]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const tap = (q: Quick) => {
    const id = onAdd(q.label, q.amount);
    setLast({ id, text: `Added ${q.label}, ${formatCurrency(q.amount, currency)}` });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLast(null), 6000);
  };
  const addButton = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const label = String(data.get('label')).trim();
    const amount = Number(data.get('amount'));
    if (!label || !(amount > 0)) return;
    setItems((list) => [...list, { id: `q${Date.now()}`, label, amount, emoji: '🔁' }]);
    form.reset();
  };

  return (
    <section aria-label="One-tap add">
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar rounded-full bg-white dark:bg-[#1C1C1E] p-1.5 border border-black/[0.04] dark:border-white/[0.06]">
        {items.map((q) => (
          <button key={q.id} type="button" aria-label={editing ? `Remove ${q.label}` : `Add ${q.label}, ${formatCurrency(q.amount, currency)}`} onClick={() => (editing ? setItems((l) => l.filter((x) => x.id !== q.id)) : tap(q))} className="shrink-0 min-h-[44px] rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] px-3 flex items-center gap-1.5 text-[13px] active:scale-90 transition-transform">
            <span className="text-[18px]">{q.emoji}</span>
            <span className="font-medium">{q.label}</span>
            <span className={editing ? 'text-[#FF3B30] font-bold' : 'text-[#8E8E93]'}>{editing ? '✕' : formatCurrency(q.amount, currency)}</span>
          </button>
        ))}
        <button type="button" onClick={() => setEditing(!editing)} aria-label={editing ? 'Done editing' : 'Edit one-tap buttons'} className="shrink-0 min-h-[44px] min-w-[44px] rounded-full px-2 text-[14px] font-semibold text-[#059669] dark:text-[#30D158]">{editing ? 'Done' : '✎'}</button>
      </div>
      {editing && (
        <form onSubmit={addButton} className="flex gap-2 mt-3">
          <input name="label" required maxLength={30} placeholder="Item" aria-label="Item name" className={`${field} flex-1`} />
          <input name="amount" required type="number" min="1" step="0.01" inputMode="decimal" placeholder="Price" aria-label="Price" className={`${field} w-24`} />
          <button type="submit" className="min-h-[44px] px-4 rounded-[12px] bg-[#10B981] text-white font-semibold">Add</button>
        </form>
      )}
      {last && (
        <div role="status" className="flex items-center justify-between mt-2 text-[14px]">
          <span>{last.text}</span>
          <button type="button" className="min-h-[44px] px-3 font-semibold text-[#007AFF]" onClick={() => { onUndo(last.id); setLast(null); }}>Undo</button>
        </div>
      )}
    </section>
  );
}
