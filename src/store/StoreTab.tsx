import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Minus, Plus, Search, ShoppingCart, Trash2 } from 'lucide-react';
import { formatCurrency } from '../utils/format';
import { CATALOG, EMOJI, STORE_CATEGORIES, type Item, type Order } from './catalog';
import { Extras } from './Extras';
import { Insights } from './Insights';
import { Photo } from './Photo';
import { Sheet } from './Sheet';
import { useSimStore } from './useSimStore';

const inr = (n: number) => formatCurrency(n, 'INR');
// Made-up list prices for the starter items, so deals look like a real shop
const off = (i: Item) => (i.custom ? 0 : 10 + ((Number(i.id.slice(1)) * 7) % 35));
const mrp = (i: Item) => Math.round(i.price / (1 - off(i) / 100));
function Price({ i }: { i: Item }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
      <strong className="text-[16px]">{inr(i.price)}</strong>
      {off(i) > 0 && <><s className="text-[12px] text-[#8E8E93]">{inr(mrp(i))}</s><span className="text-[12px] font-semibold text-[#9D3C62] dark:text-[#F6A5C0]">{off(i)}% off</span></>}
    </p>
  );
}
const STAGES: [string, number][] = [['Placed', 0], ['Packed', 2], ['Shipped', 10], ['Out for delivery', 30]];
// Pretend tracking, based on minutes since the order
function Tracking({ date }: { date: number }) {
  const mins = (Date.now() - date) / 60000;
  return (
    <ol className="my-2 space-y-1 text-[13px]">
      {STAGES.map(([name, after]) => <li key={name} className={mins >= after ? 'font-semibold text-[#9D3C62] dark:text-[#F6A5C0]' : 'text-[#8E8E93]'}>{mins >= after ? '●' : '○'} {name}</li>)}
      {mins >= 60 && <li className="font-semibold">Never arriving, it was virtual</li>}
    </ol>
  );
}
const card = 'rounded-[24px] bg-white dark:bg-[#1C1C1E]';
const field = 'w-full min-h-[48px] rounded-[14px] bg-[#FDEAF0] dark:bg-[#2C2C2E] px-4 text-[16px] focus:outline-none focus:ring-2 focus:ring-[#9D3C62]';
const primary = 'w-full min-h-[52px] rounded-[16px] bg-[#9D3C62] dark:bg-[#F6A5C0] text-white dark:text-[#3A0F22] font-semibold active:scale-[0.98] transition-transform';
const link = 'min-h-[44px] px-3 text-[14px] font-semibold text-[#9D3C62] dark:text-[#F6A5C0]';
const square = 'w-11 h-11 shrink-0 flex items-center justify-center rounded-full bg-[#FDEAF0] dark:bg-[#2C2C2E]';
const chip = (on: boolean) => `shrink-0 min-h-[44px] px-4 rounded-full text-[14px] font-semibold ${on ? 'bg-[#1C1C1E] text-white dark:bg-white dark:text-black' : 'bg-white dark:bg-[#1C1C1E]'}`;

type Props = { monthlyBudget: number; onLogExpense: (name: string, price: number, onSaved: () => void) => void };

export function StoreTab({ monthlyBudget, onLogExpense }: Props) {
  const sim = useSimStore();
  const [view, setView] = useState<'shop' | 'wait' | 'orders'>('shop');
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState(false);
  const [codeMsg, setCodeMsg] = useState('');
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<Order | null>(null);
  const [product, setProduct] = useState<Item | null>(null);
  const [sort, setSort] = useState('featured');
  const [limit, setLimit] = useState(24);
  const [address, setAddress] = useState<{ text: string }>(() => {
    try { return { text: String(JSON.parse(localStorage.getItem('sim_address') ?? '{}').text ?? '') }; } catch { return { text: '' }; }
  });
  useEffect(() => { try { localStorage.setItem('sim_address', JSON.stringify(address)); } catch { /* quota */ } }, [address]);
  const [, setTick] = useState(0);
  useEffect(() => { const t = window.setInterval(() => setTick((n) => n + 1), 30000); return () => window.clearInterval(t); }, []);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const count = sim.cart.reduce((n, l) => n + l.qty, 0);
  const subtotal = sim.cart.reduce((n, l) => n + l.qty * l.price, 0);
  const discount = applied ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal - discount;
  const items = [...sim.custom, ...CATALOG].filter(
    (i) => (filter === 'All' || i.category === filter) && i.name.toLowerCase().includes(query.trim().toLowerCase())
  ).sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : sort === 'rating' ? (b.rating ?? 0) - (a.rating ?? 0) : 0));
  useEffect(() => setLimit(24), [filter, query, sort]);
  const deals = [...CATALOG].sort((a, b) => off(b) - off(a)).slice(0, 6);

  const applyCode = () => {
    const ok = code.trim().toUpperCase() === 'GUILTFREE';
    setApplied(ok);
    setCodeMsg(ok ? '10% off applied' : 'That code isn’t valid. Try GUILTFREE.');
  };
  const pay = () => {
    if (processing) return;
    setProcessing(true);
    timer.current = window.setTimeout(() => {
      setReceipt(sim.placeOrder(discount, total));
      setProcessing(false); setCartOpen(false); setApplied(false); setCode(''); setCodeMsg('');
    }, 1100);
  };
  const addItem = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name')).trim();
    const price = Math.round(Number(f.get('price')) * 100) / 100;
    const category = String(f.get('category'));
    if (!name || !(price > 0)) return;
    sim.addCustom({ id: `u${Date.now()}`, name, price, category, note: String(f.get('note')).trim(), emoji: EMOJI[STORE_CATEGORIES.indexOf(category)], custom: true });
    setAdding(false); setFilter('All'); setQuery(''); setView('shop');
  };
  const logButtons = (o: Order, after?: () => void) => o.lines.map((l) => (
    <button key={l.id} type="button" className={`${link} w-full text-left`} onClick={() => { after?.(); onLogExpense(l.name, l.price * l.qty * (o.total / (o.total + o.discount)), sim.recordBought); }}>
      Actually bought {o.lines.length > 1 ? l.name : 'this'}? Log to real expenses
    </button>
  ));

  return (
    <div className="space-y-4 -mx-2 px-2 py-3 rounded-[28px] bg-[#FFF5F8] dark:bg-transparent">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-[34px] font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>Store</h1>
          <span className="inline-block rounded-full bg-[#AF52DE]/15 text-[#8944AB] dark:text-[#DA8FFF] px-2.5 py-0.5 text-[12px] font-semibold">Virtual Mode</span>
        </div>
        <button type="button" onClick={() => setCartOpen(true)} aria-label={`Cart, ${count} items`} className={`relative ${card} w-12 h-12 flex items-center justify-center`}>
          <ShoppingCart className="w-6 h-6" />
          {count > 0 && <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#FF3B30] text-white text-[12px] font-bold flex items-center justify-center">{count}</span>}
        </button>
      </header>

      <div className="flex gap-2">
        <button type="button" className={chip(view === 'shop')} onClick={() => setView('shop')}>Shop</button>
        <button type="button" className={chip(view === 'orders')} onClick={() => setView('orders')}>Orders</button>
        <button type="button" className={chip(view === 'wait')} onClick={() => setView('wait')}>Wait-list{sim.waiting.length > 0 ? ` (${sim.waiting.length})` : ''}</button>
      </div>

      {view === 'wait' ? <Insights sim={sim} onLog={onLogExpense} /> : view === 'shop' ? (
        <>
          <label className={`${card} sticky top-2 z-20 flex items-center gap-2 px-4 shadow-md`}>
            <Search className="w-4 h-4 text-[#8E8E93]" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for products" aria-label="Search for products" className="flex-1 min-h-[48px] bg-transparent text-[16px] focus:outline-none" />
          </label>
          <div className="flex gap-3 overflow-x-auto no-scrollbar">
            {['All', ...STORE_CATEGORIES].map((c, n) => (
              <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className="w-[68px] shrink-0 flex flex-col items-center gap-1">
                <span aria-hidden className={`w-14 h-14 rounded-full flex items-center justify-center text-[26px] bg-white dark:bg-[#1C1C1E] ${filter === c ? 'ring-2 ring-[#9D3C62]' : ''}`}>{n === 0 ? '🛍️' : EMOJI[n - 1]}</span>
                <span className="text-[11px] font-medium leading-tight text-center">{c.split(' & ')[0]}</span>
              </button>
            ))}
          </div>
          {filter === 'All' && !query && (
            <>
              <div className="rounded-[28px] p-5 bg-[#F6C1D1] text-[#4A1A2E]">
                <p className="text-[26px] font-bold leading-tight" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>New Year, new wishlist</p>
                <p className="text-[14px]">Extra 10% off with code GUILTFREE</p>
              </div>
              <section className={`${card} p-3`}>
                <h2 className="font-bold mb-2">Deals of the day</h2>
                <div className="flex gap-3 overflow-x-auto no-scrollbar">
                  {deals.map((i) => (
                    <button key={i.id} type="button" onClick={() => setProduct(i)} className="w-28 shrink-0 text-center">
                      <Photo item={i} className="w-full h-20 rounded-[14px] text-[40px]" />
                      <span className="block truncate text-[12px] mt-1">{i.name}</span>
                      <span className="block text-[13px] font-bold text-[#9D3C62] dark:text-[#F6A5C0]">{off(i)}% off</span>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products" className={`${card} w-full min-h-[44px] px-4 text-[14px]`}>
            <option value="featured">Sort: Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
          <button type="button" className={primary} onClick={() => setAdding(true)}>+ Add Custom Item</button>
          {items.length === 0 && <p className="text-center text-[#8E8E93] py-6">No items match. Add it as a custom item.</p>}
          <div className="grid grid-cols-2 gap-3">
            {items.slice(0, limit).map((i: Item) => (
              <article key={i.id} className={`${card} p-3 flex flex-col gap-1`}>
                <button type="button" aria-label={`View ${i.name}`} onClick={() => setProduct(i)} className="rounded-[14px]"><Photo item={i} className="w-full h-28 rounded-[14px] text-[52px]" /></button>
                <h3 className="text-[14px] font-semibold leading-snug break-words">{i.name}</h3>
                <p className="text-[12px] text-[#8E8E93] break-words">{i.custom ? i.note || 'Your temptation' : `★ ${i.rating}`}</p>
                <div className="mt-auto"><Price i={i} /></div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => sim.changeQty(i, 1)} className="flex-1 min-h-[44px] rounded-[12px] bg-[#9D3C62]/15 text-[#9D3C62] dark:text-[#F6A5C0] text-[14px] font-semibold active:scale-95 transition-transform">Add to cart</button>
                  {i.custom && <button type="button" aria-label={`Delete ${i.name}`} className={square} onClick={() => sim.deleteCustom(i.id)}><Trash2 className="w-4 h-4" /></button>}
                </div>
              </article>
            ))}
          </div>
          {items.length > limit && <button type="button" className={`${card} w-full min-h-[48px] font-semibold`} onClick={() => setLimit(limit + 24)}>Show more ({items.length - limit} left)</button>}
        </>
      ) : (
        <>
          <p className="px-1 text-[14px]">Money spent till now: <strong className="tabular-nums">{inr(sim.saved)}</strong></p>
          {sim.orders.length === 0 && <p className={`${card} p-6 text-center text-[#8E8E93]`}>No virtual orders yet. Add something from the shop and check out.</p>}
          {sim.orders.map((o) => (
            <article key={o.date} className={`${card} p-4`}>
              <div className="flex items-center justify-between">
                <div><p className="font-semibold">#{o.id}</p><p className="text-[13px] text-[#8E8E93]">{new Date(o.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>
                <button type="button" aria-label={`Delete order ${o.id}`} className={square} onClick={() => window.confirm('Delete this virtual order?') && sim.deleteOrder(o)}><Trash2 className="w-4 h-4" /></button>
              </div>
              {o.lines.map((l) => <p key={l.id} className="flex justify-between gap-3 text-[14px] py-1"><span>{l.emoji} {l.name} × {l.qty}</span><span className="tabular-nums">{inr(l.price * l.qty)}</span></p>)}
              <p className="flex justify-between font-bold border-t border-black/10 dark:border-white/10 pt-2"><span>Total</span><span>{inr(o.total)}</span></p>
              <Tracking date={o.date} />
              {logButtons(o)}
            </article>
          ))}
          <div className="flex justify-center gap-2">
            {sim.orders.length > 0 && <button type="button" className={link} onClick={() => window.confirm('Clear all virtual order history? Your spent total stays.') && sim.clearHistory()}>Clear history</button>}
            {sim.saved > 0 && <button type="button" className={link} onClick={() => window.confirm('Reset money spent to ₹0?') && sim.resetSaved()}>Reset spent counter</button>}
          </div>
        </>
      )}

      {count > 0 && (
        <button type="button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${count} items`} className="fixed right-5 sm:right-[calc(50%-210px)] bottom-[calc(84px+env(safe-area-inset-bottom,0px))] z-30 w-14 h-14 rounded-full bg-[#9D3C62] dark:bg-[#F6A5C0] text-white dark:text-[#3A0F22] shadow-lg flex items-center justify-center active:scale-95 transition-transform animate-scale-in">
          <ShoppingCart className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 min-w-6 h-6 px-1 rounded-full bg-[#FF3B30] text-white text-[12px] font-bold flex items-center justify-center">{count}</span>
        </button>
      )}

      {cartOpen && (
        <Sheet title="Your Cart" onClose={processing ? undefined : () => setCartOpen(false)}>
          {sim.cart.length === 0 ? <p className="py-8 text-center text-[#8E8E93]">Your cart is empty.</p> : processing ? (
            <div role="status" className="py-12 flex flex-col items-center gap-4"><span className="w-12 h-12 rounded-full border-4 border-[#9D3C62]/25 border-t-[#9D3C62] animate-spin" />Processing payment…</div>
          ) : (
            <>
              {sim.cart.map((l) => (
                <div key={l.id} className="border-b border-black/10 dark:border-white/10 pb-3">
                  <p className="flex justify-between gap-3 text-[15px] font-medium"><span>{l.emoji} {l.name}</span><span className="tabular-nums">{inr(l.price * l.qty)}</span></p>
                  <div className="flex items-center gap-2 mt-2">
                    <button type="button" aria-label="Decrease quantity" className={square} onClick={() => sim.changeQty(l, -1)}><Minus className="w-4 h-4" /></button>
                    <span className="w-6 text-center tabular-nums">{l.qty}</span>
                    <button type="button" aria-label="Increase quantity" className={square} onClick={() => sim.changeQty(l, 1)}><Plus className="w-4 h-4" /></button>
                    <button type="button" className="ml-auto min-h-[44px] px-3 text-[14px] text-[#FF3B30]" onClick={() => sim.removeLine(l.id)}>Remove</button>
                  </div>
                </div>
              ))}
              <div className="flex gap-2">
                <input className={field} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Promo code" aria-label="Promo code" />
                <button type="button" className={link} onClick={applyCode}>Apply</button>
              </div>
              {codeMsg && <p className="text-[13px] text-[#8E8E93]">{codeMsg}</p>}
              <div className="space-y-1 text-[15px]">
                <p className="flex justify-between"><span>Subtotal</span><span>{inr(subtotal)}</span></p>
                {applied && <p className="flex justify-between text-[#9D3C62]"><span>GUILTFREE</span><span>−{inr(discount)}</span></p>}
                <p className="flex justify-between"><span>Free Express Delivery</span><span>₹0</span></p>
                <p className="flex justify-between text-[20px] font-bold pt-1"><span>Grand Total</span><span>{inr(total)}</span></p>
              </div>
              <label className="block text-[14px] font-semibold">Delivery address
                <textarea rows={2} maxLength={200} value={address.text} onChange={(e) => setAddress({ text: e.target.value })} placeholder="Any address, real or imaginary" className={`${field} py-3 mt-1 font-normal`} />
              </label>
              <button type="button" disabled={!address.text.trim()} className={`${primary} disabled:opacity-40`} onClick={pay}>Pay with Unlimited Wallet</button>
              <button type="button" className="w-full min-h-[44px] text-[14px] font-semibold text-[#FF3B30]" onClick={() => sim.cart.forEach((l) => sim.removeLine(l.id))}>Clear cart</button>
            </>
          )}
        </Sheet>
      )}

      {product && (
        <Sheet title="Product details" onClose={() => setProduct(null)}>
          <Photo item={product} className="w-full h-52 rounded-[20px] text-[110px]" credit />
          <h3 className="text-[20px] font-bold break-words">{product.name}</h3>
          <p className="text-[14px] text-[#8E8E93]">{product.category}{product.rating ? `, rated ★ ${product.rating}` : ''}</p>
          <Price i={product} />
          {monthlyBudget > 0 && <p className="rounded-[14px] bg-[#FF9500]/15 px-3 py-2 text-[14px] font-medium">This is {((product.price / monthlyBudget) * 100).toFixed(1)}% of your monthly budget of {inr(monthlyBudget)}.</p>}
          <button type="button" className={`${link} w-full`} onClick={() => { sim.wait(product); setProduct(null); setView('wait'); }}>Wait 48 hours</button>
          {product.description && (
            <div className="space-y-1">
              <h4 className="font-semibold">Description</h4>
              <p className="text-[14px]">{product.name}. {product.description}</p>
              <p className="text-[12px] text-[#8E8E93]">Sample listing. Price and rating are illustrative.</p>
            </div>
          )}
          <Extras key={product.id} item={product} />
          {product.note && <p className="text-[14px] break-words">{product.note}</p>}
          <p className="text-[14px]">Free virtual delivery. No real money is charged.</p>
          <div className="sticky bottom-0 -mx-5 px-5 py-3 flex gap-2 bg-white dark:bg-[#1C1C1E] border-t border-black/10 dark:border-white/10">
            <button type="button" className="flex-1 min-h-[52px] rounded-[16px] bg-[#FDEAF0] dark:bg-[#2C2C2E] font-semibold" onClick={() => { sim.changeQty(product, 1); setProduct(null); }}>Add to cart</button>
            <button type="button" className={`${primary} flex-1`} onClick={() => { if (!sim.cart.some((l) => l.id === product.id)) sim.changeQty(product, 1); setProduct(null); setCartOpen(true); }}>Buy now</button>
          </div>
        </Sheet>
      )}

      {adding && (
        <Sheet title="Add Custom Item" onClose={() => setAdding(false)}>
          <form onSubmit={addItem} className="space-y-3">
            <input name="name" required maxLength={80} placeholder="What’s tempting you?" aria-label="Item name" className={field} />
            <input name="price" required type="number" inputMode="decimal" min="1" step="0.01" placeholder="Price in ₹" aria-label="Price in rupees" className={field} />
            <select name="category" aria-label="Category" className={field}>{STORE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
            <input name="note" maxLength={80} placeholder="Note, e.g. seen on Myntra (optional)" aria-label="Note" className={field} />
            <button type="submit" className={primary}>Add to store</button>
          </form>
        </Sheet>
      )}

      {receipt && (
        <Sheet title="Order Confirmed!" onClose={() => setReceipt(null)}>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-0">
            {Array.from({ length: 28 }, (_, i) => <span key={i} className="confetti" style={{ left: `${(i * 37) % 100}%`, background: ['#9D3C62', '#FF9500', '#007AFF', '#FF2D55', '#AF52DE'][i % 5], animationDelay: `${(i % 7) * 0.08}s` }} />)}
          </div>
          <div className="mx-auto w-20 h-20 rounded-full bg-[#9D3C62] text-white flex items-center justify-center animate-pop"><Check className="w-11 h-11 stroke-[3]" /></div>
          <p className="text-center font-semibold">Order #{receipt.id}</p>
          {receipt.lines.map((l) => <p key={l.id} className="flex justify-between gap-3 text-[14px]"><span>{l.emoji} {l.name} × {l.qty}</span><span>{inr(l.price * l.qty)}</span></p>)}
          <p className="flex justify-between font-bold"><span>Paid virtually</span><span>{inr(receipt.total)}</span></p>
          <p className="text-center text-[14px] text-[#8E8E93]">Estimated delivery: Never, this was a virtual order</p>
          <p className="text-center">Money spent till now<br /><strong className="text-[28px] text-[#9D3C62] dark:text-[#F6A5C0]">{inr(sim.saved)}</strong></p>
          <button type="button" className={primary} onClick={() => setReceipt(null)}>Done</button>
          {logButtons(receipt, () => setReceipt(null))}
        </Sheet>
      )}
    </div>
  );
}
