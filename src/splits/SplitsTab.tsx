import { useState, type ReactNode } from 'react';
import * as S from './data';
import { hapticLight, hapticMedium, hapticSuccess, hapticWarning } from '../utils/haptics';
import { formatCurrency, getTodayISO } from '../utils/format';
import type { CurrencyCode } from '../types/expense';

export interface Draft { amount: string; title: string; date?: string; categoryId?: string; onSaved?: () => void }
interface Props {
  currency: CurrencyCode;
  draft: Draft | null;
  onDraftDone: () => void;
  onLog: (amount: number, title: string, date: string, categoryId?: string) => string;
  onUnlog: (id: string) => void;
}
const card = 'rounded-[18px] bg-white dark:bg-[#1C1C1E] p-4 space-y-3';
const input = 'w-full min-h-[44px] rounded-[12px] bg-[#F2F2F7] dark:bg-[#2C2C2E] px-3 text-[16px]';
const primary = 'w-full min-h-[48px] rounded-[14px] bg-[#10B981] text-white font-semibold';
const link = 'text-[14px] font-semibold text-[#059669] dark:text-[#30D158]';
const chip = (on: boolean) => `px-3 min-h-[36px] rounded-full text-[14px] font-medium ${on ? 'bg-[#10B981] text-white' : 'bg-[#F2F2F7] dark:bg-[#2C2C2E]'}`;

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/40 animate-fade-in" onClick={onClose} />
      <div className="relative w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-[24px] bg-white dark:bg-[#1C1C1E] p-4 pb-8 space-y-3 animate-sheet-up">
        <div className="flex justify-between"><h2 className="text-[20px] font-bold">{title}</h2><button className={link} onClick={onClose}>Close</button></div>
        {children}
      </div>
    </div>
  );
}

export function SplitsTab({ currency, draft, onDraftDone, onLog, onUnlog }: Props) {
  const [data, setData] = useState(S.load);
  const [form, setForm] = useState<Draft | null>(null);
  const [friendForm, setFriendForm] = useState<S.Friend | null>(null);
  const [groupForm, setGroupForm] = useState<S.Group | null>(null);
  const [settle, setSettle] = useState<{ title: string; list: [S.Transfer, string?][] } | null>(null);
  const [toast, setToast] = useState('');
  const commit = (next: S.SplitData) => { S.save(next); setData(next); };
  const money = (p: number) => formatCurrency(p / 100, currency);
  const name = (id: string) => (id === S.ME ? 'You' : data.friends.find((f) => f.id === id)?.name ?? 'Removed');
  const say = (t: string) => { setToast(t); window.setTimeout(() => setToast(''), 2200); };
  const line = (t: S.Transfer) => `${name(t.from)} ${t.from === S.ME ? 'pay' : 'pays'} ${name(t.to)} ${money(t.amount)}`;
  const share = async (title: string, lines: string[]) => {
    const text = [`*${title}*`, ...(lines.length ? lines.map((l) => l.replace(/\bYou\b/g, 'Me').replace('Me pay ', 'I pay ')) : ['All settled up'])].join('\n');
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); say('Summary copied'); }
    } catch (e) { if ((e as Error).name !== 'AbortError') say('Could not share'); }
  };
  const record = ([t, groupId]: [S.Transfer, string?]) => {
    const next = { ...data, splits: [S.settlement(t, getTodayISO(), groupId), ...data.splits] };
    commit(next);
    const other = t.from === S.ME ? t.to : t.from;
    const clear = groupId ? !S.transfers(next, groupId).length : !S.balance(next, other);
    if (clear) { hapticSuccess(); say('✅ All settled up'); } else { hapticMedium(); say('Payment recorded'); }
    setSettle(null);
  };
  const remove = (s: S.Split) => {
    hapticWarning();
    if (!window.confirm(`Delete "${s.title}"?`)) return;
    if (s.expenseId) onUnlog(s.expenseId);
    commit({ ...data, splits: data.splits.filter((x) => x.id !== s.id) });
  };

  const balances = data.friends.map((f) => ({ f, v: S.balance(data, f.id) }));
  const owed = balances.reduce((a, b) => a + Math.max(b.v, 0), 0);
  const owe = balances.reduce((a, b) => a - Math.min(b.v, 0), 0);
  const active = form ?? draft;
  const closeForm = () => { setForm(null); onDraftDone(); };

  return (
    <div className="space-y-4">
      <h1 className="text-[28px] font-bold tracking-tight pt-1">Splits</h1>
      <div className={card}>
        <div className="flex justify-between gap-2">
          <p className="text-[#248A3D] dark:text-[#30D158]">You are owed<br /><b className="text-[24px] tabular-nums">{money(owed)}</b></p>
          <p className="text-right text-[#FF3B30]">You owe<br /><b className="text-[24px] tabular-nums">{money(owe)}</b></p>
        </div>
        <button className={primary} onClick={() => { hapticLight(); if (data.friends.length) setForm({ amount: '', title: '' }); else setFriendForm({ id: '', name: '', emoji: '🙂' }); }}>
          {data.friends.length ? 'Add split expense' : 'Add your first friend'}
        </button>
      </div>

      <div className={card}>
        <div className="flex justify-between"><h2 className="font-bold">Friends</h2><button className={link} onClick={() => setFriendForm({ id: '', name: '', emoji: '🙂' })}>Add friend</button></div>
        {balances.map(({ f, v }) => (
          <div key={f.id} className="flex items-center gap-2">
            <button className="flex-1 min-w-0 text-left" onClick={() => setFriendForm(f)}>
              {f.emoji} {f.name}
              <span className={`block text-[13px] ${v > 0 ? 'text-[#248A3D]' : v < 0 ? 'text-[#FF3B30]' : 'text-[#8E8E93]'}`}>{v ? `${v > 0 ? 'owes you' : 'you owe'} ${money(Math.abs(v))}` : 'settled up'}</span>
            </button>
            <button className={link} onClick={() => share(`You and ${f.name}`, v ? [line({ from: v > 0 ? f.id : S.ME, to: v > 0 ? S.ME : f.id, amount: Math.abs(v) })] : [])}>Share</button>
            {!!v && <button className={chip(true)} onClick={() => {
              hapticMedium();
              const list = [undefined, ...data.groups.map((g) => g.id)].flatMap((g) => {
                const b = S.balanceIn(data, f.id, g);
                return b ? [[{ from: b > 0 ? f.id : S.ME, to: b > 0 ? S.ME : f.id, amount: Math.abs(b) }, g] as [S.Transfer, string?]] : [];
              });
              setSettle({ title: `Settle with ${f.name}`, list });
            }}>Settle up</button>}
          </div>
        ))}
      </div>

      <div className={card}>
        <div className="flex justify-between"><h2 className="font-bold">Groups</h2><button className={link} onClick={() => setGroupForm({ id: '', name: '', members: [] })}>New group</button></div>
        {data.groups.map((g) => {
          const t = S.transfers(data, g.id);
          return (
            <div key={g.id} className="space-y-1 border-t border-black/5 dark:border-white/10 pt-2">
              <div className="flex justify-between"><button className="font-semibold" onClick={() => setGroupForm(g)}>{g.name}</button><button className={link} onClick={() => share(g.name, t.map(line))}>Share summary</button></div>
              {t.length ? t.map((x, i) => (
                <div key={i} className="flex justify-between items-center text-[14px]"><span>{line(x)}</span><button className={link} onClick={() => { hapticMedium(); setSettle({ title: 'Settle up', list: [[x, g.id]] }); }}>Settle up</button></div>
              )) : <p className="text-[13px] text-[#8E8E93]">Settled up</p>}
            </div>
          );
        })}
      </div>

      {!!data.splits.length && (
        <div className={card}>
          <h2 className="font-bold">Activity</h2>
          {data.splits.map((s) => (
            <div key={s.id} className="flex justify-between gap-2 text-[14px]">
              <span>{s.title}<span className="block text-[12px] text-[#8E8E93]">{s.date}, {Object.keys(s.paid).map(name).join(' and ')} paid {money(Object.values(s.paid).reduce((a, b) => a + b, 0))}</span></span>
              <button className="text-[#FF3B30] font-semibold" onClick={() => remove(s)}>Delete</button>
            </div>
          ))}
        </div>
      )}

      {active && (
        <SplitForm data={data} draft={active} name={name} money={money} onClose={closeForm}
          onSave={(split, logAmount) => {
            const expenseId = logAmount ? onLog(logAmount / 100, split.title, split.date, active.categoryId) : undefined;
            commit({ ...data, splits: [{ ...split, expenseId }, ...data.splits] });
            active.onSaved?.(); hapticMedium(); closeForm();
          }} />
      )}
      {friendForm && (
        <Sheet title={friendForm.id ? 'Edit friend' : 'Add friend'} onClose={() => setFriendForm(null)}>
          <input className={input} placeholder="Name" value={friendForm.name} onChange={(e) => setFriendForm({ ...friendForm, name: e.target.value })} />
          <input className={input} aria-label="Emoji" value={friendForm.emoji} onChange={(e) => setFriendForm({ ...friendForm, emoji: e.target.value })} />
          <button className={primary} disabled={!friendForm.name.trim()} onClick={() => {
            const f = { ...friendForm, id: friendForm.id || S.uid(), name: friendForm.name.trim() };
            commit({ ...data, friends: [...data.friends.filter((x) => x.id !== f.id), f] }); setFriendForm(null);
          }}>Save friend</button>
          {friendForm.id && <button className="w-full text-[#FF3B30] font-semibold" onClick={() => {
            hapticWarning();
            if (data.splits.some((s) => friendForm.id in s.paid || friendForm.id in s.owed)) return say('Delete their splits first');
            commit({ ...data, friends: data.friends.filter((x) => x.id !== friendForm.id), groups: data.groups.map((g) => ({ ...g, members: g.members.filter((m) => m !== friendForm.id) })) });
            setFriendForm(null);
          }}>Remove friend</button>}
        </Sheet>
      )}
      {groupForm && (
        <Sheet title={groupForm.id ? 'Edit group' : 'New group'} onClose={() => setGroupForm(null)}>
          <input className={input} placeholder="PG Roommates" value={groupForm.name} onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })} />
          <div className="flex flex-wrap gap-2">{data.friends.map((f) => {
            const on = groupForm.members.includes(f.id);
            return <button key={f.id} aria-pressed={on} className={chip(on)} onClick={() => { hapticLight(); setGroupForm({ ...groupForm, members: on ? groupForm.members.filter((m) => m !== f.id) : [...groupForm.members, f.id] }); }}>{f.emoji} {f.name}</button>;
          })}</div>
          <button className={primary} disabled={!groupForm.name.trim() || !groupForm.members.length} onClick={() => {
            const g = { ...groupForm, id: groupForm.id || S.uid() };
            commit({ ...data, groups: [...data.groups.filter((x) => x.id !== g.id), g] }); setGroupForm(null);
          }}>Save group</button>
          {groupForm.id && <button className="w-full text-[#FF3B30] font-semibold" onClick={() => {
            hapticWarning();
            if (data.splits.some((s) => s.groupId === groupForm.id)) return say('Delete its splits first');
            commit({ ...data, groups: data.groups.filter((x) => x.id !== groupForm.id) }); setGroupForm(null);
          }}>Remove group</button>}
        </Sheet>
      )}
      {settle && (
        <Sheet title={settle.title} onClose={() => setSettle(null)}>
          {settle.list.map((item, i) => <button key={i} className={primary} onClick={() => record(item)}>Record: {line(item[0])}{item[1] ? ` (${data.groups.find((g) => g.id === item[1])?.name})` : ''}</button>)}
        </Sheet>
      )}
      {toast && <div role="status" className="fixed inset-x-0 top-16 z-[60] flex justify-center pointer-events-none">
        <span className="rounded-full bg-[#1C1C1E] text-white px-4 py-2 animate-pop">{toast}</span>
        {toast.startsWith('✅') && Array.from({ length: 18 }, (_, i) => <i key={i} className="confetti" style={{ left: `${5 + i * 5}%`, background: ['#10B981', '#FF9500', '#007AFF'][i % 3], animationDelay: `${(i % 5) * 0.07}s` }} />)}
      </div>}
    </div>
  );
}

function SplitForm({ data, draft, name, money, onClose, onSave }: {
  data: S.SplitData; draft: Draft; name: (id: string) => string; money: (p: number) => string;
  onClose: () => void; onSave: (s: S.Split, logAmount: number) => void;
}) {
  const everyone = [S.ME, ...data.friends.map((f) => f.id)];
  const [title, setTitle] = useState(draft.title);
  const [amount, setAmount] = useState(draft.amount);
  const [date, setDate] = useState(draft.date ?? getTodayISO());
  const [groupId, setGroupId] = useState('');
  const [payers, setPayers] = useState<string[]>([S.ME]);
  const [paidVal, setPaidVal] = useState<Record<string, string>>({});
  const [who, setWho] = useState(everyone);
  const [mode, setMode] = useState<S.Mode>('equal');
  const [val, setVal] = useState<Record<string, string>>({});
  const [onlyShare, setOnlyShare] = useState(true);
  const group = data.groups.find((g) => g.id === groupId);
  const people = group ? [S.ME, ...group.members] : everyone;
  const total = Math.round(Number(amount) * 100) || 0;
  const split = S.divide(total, who, mode, val);
  const paid = payers.length === 1 ? { owed: { [payers[0]]: total }, error: '' } : S.divide(total, payers, 'exact', paidVal);
  const error = total <= 0 ? 'Enter an amount' : paid.error ? `Payers: ${paid.error}` : split.error;
  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const logAmount = onlyShare ? split.owed[S.ME] ?? 0 : paid.owed[S.ME] ?? 0;

  return (
    <Sheet title="Add split" onClose={onClose}>
      <input className={input} inputMode="decimal" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <input className={input} placeholder="What was it for?" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input className={input} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <select className={input} value={groupId} onChange={(e) => {
        const g = data.groups.find((x) => x.id === e.target.value);
        setGroupId(e.target.value); setWho(g ? [S.ME, ...g.members] : everyone); setPayers([S.ME]);
      }}>
        <option value="">No group</option>
        {data.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select>
      <p className="font-semibold">Who paid</p>
      <div className="flex flex-wrap gap-2">{people.map((id) => <button key={id} aria-pressed={payers.includes(id)} className={chip(payers.includes(id))} onClick={() => { hapticLight(); const n = toggle(payers, id); if (n.length) setPayers(n); }}>{name(id)}</button>)}</div>
      {payers.length > 1 && payers.map((id) => <input key={id} className={input} inputMode="decimal" placeholder={`${name(id)} paid`} value={paidVal[id] ?? ''} onChange={(e) => setPaidVal({ ...paidVal, [id]: e.target.value })} />)}
      <div className="flex justify-between"><p className="font-semibold">Split between</p><button className={link} onClick={() => { hapticLight(); setWho(people); }}>Select all</button></div>
      <div className="grid grid-cols-4 gap-1">{(['equal', 'exact', 'percent', 'shares'] as const).map((m) => <button key={m} className={chip(mode === m)} onClick={() => { hapticLight(); setMode(m); setVal({}); }}>{{ equal: 'Equal', exact: 'Exact', percent: '%', shares: 'Shares' }[m]}</button>)}</div>
      {people.map((id) => (
        <div key={id} className="flex items-center gap-2">
          <label className="flex-1 flex items-center gap-2 min-h-[40px]"><input type="checkbox" className="w-5 h-5 accent-[#10B981]" checked={who.includes(id)} onChange={() => { hapticLight(); setWho(toggle(who, id)); }} />{name(id)}</label>
          {who.includes(id) && <>
            {mode !== 'equal' && <input className={`${input} !w-24`} inputMode="decimal" aria-label={`${name(id)} value`} placeholder={mode === 'shares' ? '1' : '0'} value={val[id] ?? ''} onChange={(e) => setVal({ ...val, [id]: e.target.value })} />}
            <span className="w-24 text-right tabular-nums">{money(split.owed[id] ?? 0)}</span>
          </>}
        </div>
      ))}
      <label className="flex gap-2 text-[14px]"><input type="checkbox" checked={onlyShare} onChange={() => { hapticLight(); setOnlyShare(!onlyShare); }} />Log only my share in my budget (off logs what I paid)</label>
      {error && <p role="alert" className="text-[#FF3B30] text-[14px]">{error}</p>}
      <button className={`${primary} ${error ? 'opacity-50' : ''}`} onClick={() => {
        if (error) return hapticWarning();
        onSave({ id: S.uid(), title: title.trim() || 'Expense', date: date || getTodayISO(), groupId: groupId || undefined, paid: paid.owed, owed: split.owed }, logAmount);
      }}>Save split</button>
    </Sheet>
  );
}
