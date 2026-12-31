import { useEffect, useState } from 'react';
import type { Item, Line, Order } from './catalog';

function usePersisted<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ } }, [key, value]);
  return [value, setValue] as const;
}

export interface Waiting { id: string; item: Item; added: number; until: number }
export interface Goal { name: string; target: number; progress: number }

export function useSimStore() {
  const [waiting, setWaiting] = usePersisted<Waiting[]>('sim_wishlist', []);
  const [goal, setGoal] = usePersisted<Goal>('sim_goal', { name: '', target: 0, progress: 0 });
  const [bought, setBought] = usePersisted<number[]>('sim_bought', []);
  const [cart, setCart] = usePersisted<Line[]>('sim_cart', []);
  const [orders, setOrders] = usePersisted<Order[]>('sim_orders', []);
  const [custom, setCustom] = usePersisted<Item[]>('sim_custom_items', []);
  const [saved, setSaved] = usePersisted<number>('sim_saved_money', 0);

  const changeQty = (item: Item, delta: number) =>
    setCart((c) => {
      if (!c.some((l) => l.id === item.id)) return delta > 0 ? [...c, { ...item, qty: delta }] : c;
      return c.map((l) => (l.id === item.id ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0);
    });
  const removeLine = (id: string) => setCart((c) => c.filter((l) => l.id !== id));

  const placeOrder = (discount: number, total: number) => {
    const order: Order = { id: `SIM-${Math.floor(10000 + Math.random() * 90000)}`, date: Date.now(), lines: cart, discount, total };
    setOrders((o) => [order, ...o]);
    setSaved((s) => s + total);
    setCart([]);
    return order;
  };
  const deleteOrder = (order: Order) => {
    setOrders((o) => o.filter((x) => x !== order && x.date !== order.date));
    setSaved((s) => Math.max(0, s - order.total));
  };

  const dropWait = (id: string) => setWaiting((w) => w.filter((x) => x.id !== id));
  // Passing an existing id restarts that entry's 48 hours
  const wait = (item: Item, id?: string) =>
    setWaiting((w) => [
      { id: id ?? `w${Date.now()}`, item, added: Date.now(), until: Date.now() + 48 * 3600000 },
      ...w.filter((x) => x.id !== id && x.item.id !== item.id),
    ]);
  const skip = (entry: Waiting) => {
    setGoal((g) => ({ ...g, progress: g.progress + entry.item.price }));
    dropWait(entry.id);
  };

  return {
    waiting, goal, bought, setGoal, wait, skip, dropWait,
    recordBought: () => setBought((b) => [...b, Date.now()]),
    cart, orders, custom, saved, changeQty, removeLine, placeOrder, deleteOrder,
    addCustom: (item: Item) => setCustom((c) => [item, ...c]),
    deleteCustom: (id: string) => { setCustom((c) => c.filter((i) => i.id !== id)); removeLine(id); },
    clearHistory: () => setOrders([]),
    resetSaved: () => setSaved(0),
  };
}
