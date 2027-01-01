import { useEffect, useState, type FormEvent } from 'react';
import { formatCurrency } from '../utils/format';
import type { useSimStore } from './useSimStore';

const inr = (n: number) => formatCurrency(n, 'INR');
const card = 'rounded-[20px] bg-white dark:bg-[#1C1C1E] p-4';
const field = 'w-full min-h-[48px] rounded-[14px] bg-[#FDEAF0] dark:bg-[#2C2C2E] px-4 text-[16px]';
const action = 'flex-1 min-h-[44px] rounded-[12px] bg-[#FDEAF0] dark:bg-[#2C2C2E] text-[13px] font-semibold';

type Props = { sim: ReturnType<typeof useSimStore>; onLog: (name: string, price: number, onSaved: () => void) => void };

export function Insights({ sim, onLog }: Props) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 30000); return () => window.clearInterval(t); }, []);
  const [editing, setEditing] = useState(false);

  const thisMonth = (d: number) => new Date(d).toISOString().slice(0, 7) === new Date().toISOString().slice(0, 7);
  const counts: Record<string, number> = {};
  sim.orders.filter((o) => thisMonth(o.date)).forEach((o) => o.lines.forEach((l) => { counts[l.category] = (counts[l.category] ?? 0) + l.qty; }));
  sim.waiting.filter((w) => thisMonth(w.added)).forEach((w) => { counts[w.item.category] = (counts[w.item.category] ?? 0) + 1; });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const boughtCount = sim.bought.filter(thisMonth).length;
  const { goal } = sim;
  const pct = goal.target > 0 ? Math.min(100, Math.round((goal.progress / goal.target) * 100)) : 0;

  const saveGoal = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const target = Number(f.get('target'));
    if (!(target > 0)) return;
    sim.setGoal({ ...goal, name: String(f.get('name')).trim(), target });
    setEditing(false);
  };

  return (
    <div className="space-y-3">
      <section className={card}>
        <h2 className="font-bold">{goal.name || 'Savings goal'}</h2>
        {goal.target > 0 && !editing ? (
          <>
            <p className="text-[14px] tabular-nums">{inr(goal.progress)} of {inr(goal.target)} ({pct}%)</p>
            <div role="progressbar" aria-label="Goal progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-3 my-2 rounded-full bg-[#FDEAF0] dark:bg-[#2C2C2E] overflow-hidden"><div className="h-full bg-[#9D3C62]" style={{ width: `${pct}%` }} /></div>
            <p className="text-[12px] text-[#8E8E93]">Grows only when you skip a wait-list item. It tracks what you didn’t spend; no money is moved.</p>
            <button type="button" className="min-h-[44px] text-[14px] font-semibold text-[#9D3C62] dark:text-[#F6A5C0]" onClick={() => setEditing(true)}>Edit goal</button>
          </>
        ) : (
          <form onSubmit={saveGoal} className="space-y-2 mt-2">
            <input name="name" required maxLength={40} defaultValue={goal.name} placeholder="Goal, e.g. Goa trip" aria-label="Goal name" className={field} />
            <input name="target" required type="number" min="1" inputMode="decimal" defaultValue={goal.target || ''} placeholder="Target in ₹" aria-label="Target in rupees" className={field} />
            <button type="submit" className="w-full min-h-[48px] rounded-[14px] bg-[#9D3C62] text-white font-semibold">Save goal</button>
          </form>
        )}
      </section>

      <h2 className="font-bold px-1">Wait-list</h2>
      {sim.waiting.length === 0 && <p className={`${card} text-center text-[#8E8E93]`}>Nothing waiting. Open a product and tap “Wait 48 hours”.</p>}
      {sim.waiting.map((w) => {
        const left = w.until - now;
        const mins = Math.ceil(left / 60000);
        return (
          <article key={w.id} className={card}>
            <p className="flex justify-between gap-3 font-semibold"><span>{w.item.emoji} {w.item.name}</span><span>{inr(w.item.price)}</span></p>
            <p className="text-[13px] text-[#8E8E93] mb-2">{left > 0 ? `${Math.floor(mins / 60)}h ${mins % 60}m left to cool off` : 'Time’s up. Do you still want it?'}</p>
            <div className="flex gap-2">
              <button type="button" className={action} onClick={() => sim.skip(w)}>Skip it</button>
              {left > 0
                ? <button type="button" className={action} onClick={() => sim.dropWait(w.id)}>Remove</button>
                : <>
                    <button type="button" className={action} onClick={() => sim.wait(w.item, w.id)}>Wait again</button>
                    <button type="button" className={action} onClick={() => onLog(w.item.name, w.item.price, () => { sim.recordBought(); sim.dropWait(w.id); })}>Bought it</button>
                  </>}
            </div>
          </article>
        );
      })}

      <section className={card}>
        <h2 className="font-bold mb-1">This month’s temptations</h2>
        {top.length === 0 ? <p className="text-[14px] text-[#8E8E93]">Nothing yet this month.</p> : top.map(([name, n]) => <p key={name} className="flex justify-between text-[14px] py-1"><span>{name}</span><span>{n} {n === 1 ? 'item' : 'items'}</span></p>)}
        <p className="text-[14px] mt-2 border-t border-black/10 dark:border-white/10 pt-2">Logged as real purchases: {boughtCount}</p>
      </section>
    </div>
  );
}
