import { useEffect, useState, type FormEvent } from 'react';
import { formatCurrency, getTodayISO } from '../utils/format';
import type { CurrencyCode } from '../types/expense';

interface Goal { id: string; name: string; target: number; saved: number; due: string }
const KEY = 'spendly_goals_v1';
const field = 'w-full min-w-0 min-h-[44px] rounded-[12px] bg-[#F2F2F7] dark:bg-[#2C2C2E] px-3 text-[16px]';
const button = 'min-h-[44px] px-4 rounded-[12px] bg-[#10B981] text-white font-semibold';

function load(): Goal[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
// Whole days from today to the due date, counting today
const daysLeft = (due: string) => Math.round((Date.parse(due) - Date.parse(getTodayISO())) / 86400000) + 1;

export function Goals({ currency }: { currency: CurrencyCode }) {
  const [goals, setGoals] = useState(load);
  const [adding, setAdding] = useState(false);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(goals)); } catch { /* quota */ } }, [goals]);
  const money = (n: number) => formatCurrency(n, currency);

  const submit = (e: FormEvent<HTMLFormElement>, run: (data: FormData) => void) => {
    e.preventDefault();
    run(new FormData(e.currentTarget));
    e.currentTarget.reset();
  };
  const add = (d: FormData) => {
    const target = Number(d.get('target'));
    const name = String(d.get('name')).trim();
    if (name && target > 0) setGoals((g) => [...g, { id: `g${Date.now()}`, name, target, saved: 0, due: String(d.get('due')) }]);
  };

  return (
    <section className="rounded-[20px] bg-white dark:bg-[#1C1C1E] p-4 space-y-4">
      <h2 className="font-bold">Savings goals</h2>
      {goals.map((g) => {
        const left = Math.max(0, g.target - g.saved);
        const days = daysLeft(g.due);
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        return (
          <article key={g.id} className="space-y-2 border-b border-black/10 dark:border-white/10 pb-3">
            <p className="flex justify-between gap-3 font-semibold"><span>{g.name}</span><span>{pct}%</span></p>
            <div className="h-2 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden"><div className="h-full bg-[#10B981]" style={{ width: `${pct}%` }} /></div>
            <p className="text-[13px] text-[#8E8E93]">{money(g.saved)} of {money(g.target)}, by {g.due}</p>
            <p className="text-[15px] font-semibold">
              {left === 0 ? 'Goal reached' : days > 0 ? `Save ${money(Math.ceil(left / days))} a day for ${days} ${days === 1 ? 'day' : 'days'}` : `Date passed, ${money(left)} still to save`}
            </p>
            <form className="flex gap-2" onSubmit={(e) => submit(e, (d) => { const n = Number(d.get('amount')); if (n) setGoals((list) => list.map((x) => (x.id === g.id ? { ...x, saved: Math.max(0, x.saved + n) } : x))); })}>
              <input name="amount" required type="number" step="0.01" inputMode="decimal" placeholder="Amount saved" aria-label={`Amount saved for ${g.name}`} className={field} />
              <button type="submit" className={button}>Add</button>
              <button type="button" className="min-h-[44px] px-2 text-[13px] text-[#FF3B30]" onClick={() => window.confirm(`Delete ${g.name}?`) && setGoals((list) => list.filter((x) => x.id !== g.id))}>Delete</button>
            </form>
          </article>
        );
      })}
      <button type="button" className="min-h-[44px] text-[14px] font-semibold text-[#059669] dark:text-[#30D158]" onClick={() => setAdding(!adding)}>{adding ? 'Cancel' : '+ Add goal'}</button>
      {adding && (
      <form className="space-y-2" onSubmit={(e) => submit(e, (d) => { add(d); setAdding(false); })}>
        <input name="name" required maxLength={40} placeholder="Goal, e.g. Goa trip or new phone" aria-label="Goal name" className={field} />
        <input name="target" required type="number" min="1" inputMode="decimal" placeholder="Amount needed" aria-label="Amount needed" className={field} />
        <label className="block text-[13px] text-[#8E8E93]">Save it by<input name="due" required type="date" min={getTodayISO()} className={field} /></label>
        <button type="submit" className={`${button} w-full`}>Add goal</button>
      </form>
      )}
    </section>
  );
}
