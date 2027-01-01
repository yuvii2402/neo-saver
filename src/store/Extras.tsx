import { useState, type FormEvent } from 'react';
import { formatCurrency } from '../utils/format';
import { CATALOG, type Item } from './catalog';
import { Photo } from './Photo';

interface Review { id: number; itemId: string; stars: number; text: string }
const box = 'rounded-[16px] bg-[#FDEAF0] dark:bg-[#2C2C2E] p-3';
const field = 'w-full min-h-[44px] rounded-[12px] bg-white dark:bg-[#1C1C1E] px-3 text-[16px]';

function load(): Review[] {
  try { const v = JSON.parse(localStorage.getItem('sim_reviews') ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}

export function Extras({ item }: { item: Item }) {
  const [reviews, setReviews] = useState(load);
  const [other, setOther] = useState('');
  const similar = CATALOG.filter((i) => i.id !== item.id && i.category === item.category && i.emoji === item.emoji);
  const picked = similar.find((i) => i.id === other);

  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const text = String(d.get('text')).trim();
    if (!text) return;
    const next = [{ id: Date.now(), itemId: item.id, stars: Number(d.get('stars')), text }, ...reviews];
    setReviews(next);
    try { localStorage.setItem('sim_reviews', JSON.stringify(next)); } catch { /* quota */ }
    e.currentTarget.reset();
  };

  return (
    <div className="space-y-3">
      {similar.length > 0 && (
        <section className={box}>
          <h4 className="font-semibold mb-2">Compare before you decide</h4>
          <select value={other} onChange={(e) => setOther(e.target.value)} aria-label="Compare with" className={field}>
            <option value="">Pick a similar item</option>
            {similar.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          {picked && (
            <div className="grid grid-cols-2 gap-2 mt-2 text-center text-[13px]">
              {[item, picked].map((i) => (
                <div key={i.id}>
                  <Photo item={i} className="w-full h-24 rounded-[12px] text-[40px]" />
                  <p className="font-semibold mt-1">{i.name}</p>
                  <p>{formatCurrency(i.price, 'INR')}</p>
                  {i.rating && <p>★ {i.rating}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      <section className={box}>
        <h4 className="font-semibold mb-1">Your notes and reviews</h4>
        {reviews.filter((r) => r.itemId === item.id).map((r) => <p key={r.id} className="text-[14px] break-words">{'★'.repeat(r.stars)} {r.text}</p>)}
        <form onSubmit={add} className="space-y-2 mt-2">
          <select name="stars" aria-label="How much do you want it" className={field} defaultValue="3">
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{'★'.repeat(n)} how much I want it</option>)}
          </select>
          <input name="text" required maxLength={200} placeholder="Why do you want it?" aria-label="Review text" className={field} />
          <button type="submit" className="w-full min-h-[44px] rounded-[12px] bg-[#9D3C62] text-white font-semibold">Save</button>
        </form>
      </section>
    </div>
  );
}
