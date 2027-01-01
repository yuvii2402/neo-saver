import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Sparkles,
  ArrowLeft,
  Plus,
  Trash2,
  ShieldCheck,
  Clock,
  Receipt,
  CheckCircle2
} from 'lucide-react';

const triggerHaptic = (pattern = [15, 30, 10]) => {
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(pattern);
  }
};

export function StorePortal({ isOpen, onClose, dailyAllowance = 500 }) {
  const [activeTab, setActiveTab] = useState('shop'); // 'shop' | 'vault' | 'cart' | 'receipts'
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('store_items') || '[]'));
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('store_cart') || '[]'));
  const [vault, setVault] = useState(() => JSON.parse(localStorage.getItem('store_cooldown_vault') || '[]'));
  const [receipts, setReceipts] = useState(() => JSON.parse(localStorage.getItem('store_receipts') || '[]'));
  const [savedTotal, setSavedTotal] = useState(() => Number(localStorage.getItem('store_saved_total') || 0));

  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [toast, setToast] = useState('');
  const [now, setNow] = useState(Date.now());

  useEffect(() => { localStorage.setItem('store_items', JSON.stringify(items)); }, [items]);
  useEffect(() => { localStorage.setItem('store_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('store_cooldown_vault', JSON.stringify(vault)); }, [vault]);
  useEffect(() => { localStorage.setItem('store_receipts', JSON.stringify(receipts)); }, [receipts]);
  useEffect(() => { localStorage.setItem('store_saved_total', String(savedTotal)); }, [savedTotal]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleAddItem = (destination) => {
    const price = parseFloat(newPrice);
    if (!newName.trim() || isNaN(price) || price <= 0) return;
    const item = {
      id: Date.now(),
      name: newName.trim(),
      price,
      unlockAt: destination === 'vault' ? Date.now() + 48 * 60 * 60 * 1000 : null,
    };
    if (destination === 'vault') {
      setVault((prev) => [item, ...prev]);
      showToast('Locked in 48h Cool-Off Vault');
    } else {
      setItems((prev) => [item, ...prev]);
      showToast('Added to Sandbox Shop');
    }
    triggerHaptic([15, 20]);
    setNewName('');
    setNewPrice('');
  };

  const resistItem = (item, source) => {
    triggerHaptic([20, 40, 20, 40]);
    setSavedTotal((prev) => prev + item.price);
    if (source === 'cart') setCart((prev) => prev.filter((i) => i.id !== item.id));
    if (source === 'vault') setVault((prev) => prev.filter((i) => i.id !== item.id));
    showToast(`Resisted! +₹${item.price.toLocaleString('en-IN')} saved`);
  };

  const handleCheckout = () => {
    if (!cart.length) return;
    const total = cart.reduce((sum, i) => sum + i.price, 0);
    const receipt = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      items: cart,
      total,
      daysEquivalent: dailyAllowance > 0 ? (total / dailyAllowance).toFixed(1) : null,
    };
    setReceipts((prev) => [receipt, ...prev]);
    setCart([]);
    triggerHaptic([30, 50, 30]);
    setActiveTab('receipts');
    showToast('Simulated checkout complete!');
  };

  const formatCountdown = (unlockAt) => {
    const diff = Math.max(0, unlockAt - now);
    if (diff === 0) return 'READY';
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl text-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-y-auto"
      style={{
        clipPath: isOpen
          ? 'circle(150% at calc(100% - 40px) 36px)'
          : 'circle(0% at calc(100% - 40px) 36px)',
        pointerEvents: isOpen ? 'auto' : 'none',
      }}
    >
      <div className="max-w-md mx-auto min-h-screen flex flex-col p-4 pb-12">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6 pt-2">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-semibold text-base leading-tight">Sandbox Store</h1>
              <p className="text-[11px] text-slate-400">Unlimited virtual wallet</p>
            </div>
          </div>

          <button
            onClick={() => { triggerHaptic([10, 20]); onClose(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium transition active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Reality
          </button>
        </div>

        {/* Virtual Money Saved Banner */}
        <div className="mb-5 p-4 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-emerald-500/15 border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-300 font-medium flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Real Money Saved
            </p>
            <p className="text-2xl font-bold text-emerald-400 mt-0.5">
              ₹{savedTotal.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-slate-400">Cart Items</p>
            <p className="text-lg font-semibold">{cart.length}</p>
          </div>
        </div>

        {/* Quick Add Bar */}
        <div className="mb-5 p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Item you're tempted to buy..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
            />
            <input
              type="number"
              placeholder="₹"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="w-24 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleAddItem('shop')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-medium active:scale-95 transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add to Shop
            </button>
            <button
              onClick={() => handleAddItem('vault')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-medium active:scale-95 transition"
            >
              <Clock className="w-3.5 h-3.5" /> 48h Cool-Off
            </button>
          </div>
        </div>

        {/* Internal Tabs */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-white/5 mb-4 text-xs">
          {[
            { id: 'shop', label: 'Shop' },
            { id: 'vault', label: `Vault (${vault.length})` },
            { id: 'cart', label: `Cart (${cart.length})` },
            { id: 'receipts', label: 'Receipts' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => { triggerHaptic([10]); setActiveTab(t.id); }}
              className={`py-1.5 rounded-lg font-medium transition ${
                activeTab === t.id ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Toast */}
        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-emerald-500 text-slate-950 text-xs font-semibold shadow-lg z-50">
            {toast}
          </div>
        )}

        {/* Tab Views */}
        <div className="space-y-3 flex-1">
          {activeTab === 'shop' && (
            items.length === 0 ? (
              <p className="text-center text-slate-500 text-sm py-10">Add an impulse item above to start.</p>
            ) : items.map((item) => (
              <div key={item.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{item.name}</p>
                  <p className="text-xs text-slate-400">₹{item.price.toLocaleString('en-IN')}</p>
                </div>
                <button
                  onClick={() => { setCart((p) => [...p, item]); triggerHaptic([15]); showToast('Added to cart'); }}
                  className="px-3 py-1.5 rounded-xl bg-indigo-500/20 text-indigo-300 text-xs font-medium hover:bg-indigo-500/30 active:scale-95 transition"
                >
                  + Cart
                </button>
              </div>
            ))
          )}

          {activeTab === 'vault' && (
            vault.length === 0 ? (
              <p className="text-center text-slate-500 text-sm py-10">No items cooling off right now.</p>
            ) : vault.map((item) => {
              const countdown = formatCountdown(item.unlockAt);
              const isReady = countdown === 'READY';
              return (
                <div key={item.id} className="p-3.5 rounded-2xl bg-white/5 border border-amber-500/20 space-y-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-slate-400">₹{item.price.toLocaleString('en-IN')}</p>
                    </div>
                    <span className={`text-[11px] font-mono px-2 py-1 rounded-lg ${isReady ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                      {countdown}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => resistItem(item, 'vault')}
                      className="flex-1 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-medium hover:bg-emerald-500/30"
                    >
                      Urge Passed (+Save)
                    </button>
                    {isReady && (
                      <button
                        onClick={() => {
                          setCart((p) => [...p, item]);
                          setVault((p) => p.filter((v) => v.id !== item.id));
                          showToast('Moved to Cart');
                        }}
                        className="flex-1 py-1.5 rounded-xl bg-white/10 text-white text-xs font-medium"
                      >
                        Move to Cart
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {activeTab === 'cart' && (
            cart.length === 0 ? (
              <p className="text-center text-slate-500 text-sm py-10">Your virtual cart is empty.</p>
            ) : (
              <>
                {cart.map((item) => (
                  <div key={item.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-slate-400">₹{item.price.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => resistItem(item, 'cart')}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-medium hover:bg-emerald-500/30"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Resist
                      </button>
                      <button
                        onClick={() => setCart((p) => p.filter((i) => i.id !== item.id))}
                        className="p-1.5 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  onClick={handleCheckout}
                  className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-sm mt-2 active:scale-95 transition"
                >
                  Fake Checkout (₹{cart.reduce((s, i) => s + i.price, 0).toLocaleString('en-IN')})
                </button>
              </>
            )
          )}

          {activeTab === 'receipts' && (
            receipts.length === 0 ? (
              <p className="text-center text-slate-500 text-sm py-10">No fake receipts yet.</p>
            ) : receipts.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="flex items-center gap-1"><Receipt className="w-3.5 h-3.5" /> {r.date}</span>
                  <span className="font-semibold text-white">₹{r.total.toLocaleString('en-IN')}</span>
                </div>
                <div className="border-t border-dashed border-white/15 pt-2 text-[11px] text-emerald-400 flex justify-between">
                  <span>Saved from real bank: ₹{r.total.toLocaleString('en-IN')}</span>
                  {r.daysEquivalent && <span>≈ {r.daysEquivalent} days budget</span>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
