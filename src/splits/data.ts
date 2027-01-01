// All amounts are integer paise. load/save are the only storage calls, so they can be swapped for Supabase.
export type Money = Record<string, number>;
export interface Friend { id: string; name: string; emoji: string }
export interface Group { id: string; name: string; members: string[] }
export interface Split { id: string; title: string; date: string; groupId?: string; paid: Money; owed: Money; settlement?: boolean; expenseId?: string }
export interface SplitData { friends: Friend[]; groups: Group[]; splits: Split[] }
export type Mode = 'equal' | 'exact' | 'percent' | 'shares';
export const ME = 'me';
export const KEY = 'expense_tracker_splits_v1';
export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export function load(): SplitData {
  try { return { friends: [], groups: [], splits: [], ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; }
  catch { return { friends: [], groups: [], splits: [] }; }
}
export const save = (d: SplitData) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* quota */ } };

const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
export function divide(total: number, ids: string[], mode: Mode, val: Record<string, string>): { owed: Money; error: string } {
  const n = ids.map((id) => (mode === 'equal' ? 1 : Number(val[id] || (mode === 'shares' ? 1 : 0))));
  let error = '';
  if (!ids.length) error = 'Pick at least one participant';
  else if (n.some((x) => !(x >= 0))) error = 'Values cannot be negative';
  else if (mode === 'exact') {
    const left = total - sum(n.map((x) => Math.round(x * 100)));
    if (left) error = `₹${(Math.abs(left) / 100).toFixed(2)} ${left > 0 ? 'left to assign' : 'over the total'}`;
    return { owed: Object.fromEntries(ids.map((id, i) => [id, Math.round(n[i] * 100)])), error };
  } else if (mode === 'percent' && Math.abs(sum(n) - 100) > 0.001) error = `${+(100 - sum(n)).toFixed(2)}% remaining`;
  else if (!sum(n)) error = 'Enter at least one share';
  const parts = n.map((x) => Math.floor((total * x) / (sum(n) || 1)));
  let rest = total - sum(parts);
  for (let i = 0; rest > 0 && i < parts.length; i++) if (n[i] > 0) { parts[i]++; rest--; }
  return { owed: Object.fromEntries(ids.map((id, i) => [id, parts[i]])), error };
}

export interface Transfer { from: string; to: string; amount: number }
const nets = (list: Split[]) => {
  const net: Money = {};
  for (const s of list) {
    for (const [id, v] of Object.entries(s.paid)) net[id] = (net[id] ?? 0) + v;
    for (const [id, v] of Object.entries(s.owed)) net[id] = (net[id] ?? 0) - v;
  }
  return net;
};
// Greedy: match the biggest debtor with the biggest creditor (at most n-1 payments)
function simplify(net: Money): Transfer[] {
  const left = Object.entries(net).filter(([, v]) => v);
  const out: Transfer[] = [];
  while (left.length > 1) {
    left.sort((a, b) => a[1] - b[1]);
    const low = left[0], high = left[left.length - 1];
    const amount = Math.min(-low[1], high[1]);
    if (amount <= 0) break;
    out.push({ from: low[0], to: high[0], amount });
    low[1] += amount; high[1] -= amount;
  }
  return out;
}
// Groups are simplified as a whole; non-group splits stay between the people in each one
export const transfers = (d: SplitData, groupId?: string): Transfer[] => {
  const list = d.splits.filter((s) => s.groupId === groupId);
  return groupId ? simplify(nets(list)) : list.flatMap((s) => simplify(nets([s])));
};
/** Positive: the friend owes you */
export const balanceIn = (d: SplitData, friend: string, groupId?: string) =>
  sum(transfers(d, groupId).map((t) => (t.from === friend && t.to === ME ? t.amount : t.from === ME && t.to === friend ? -t.amount : 0)));
export const balance = (d: SplitData, friend: string) =>
  sum([undefined, ...d.groups.map((g) => g.id)].map((g) => balanceIn(d, friend, g)));
export const settlement = (t: Transfer, date: string, groupId?: string): Split =>
  ({ id: uid(), title: 'Settlement', date, groupId, settlement: true, paid: { [t.from]: t.amount }, owed: { [t.to]: t.amount } });
