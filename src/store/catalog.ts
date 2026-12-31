export interface Item { id: string; name: string; price: number; category: string; emoji: string; rating?: number; note?: string; custom?: boolean }
export interface Line extends Item { qty: number }
export interface Order { id: string; date: number; lines: Line[]; discount: number; total: number }

export const STORE_CATEGORIES = ['Tech & Gadgets', 'Sneakers & Fashion', 'Food & Cravings', 'Gaming', 'Room Decor', 'Travel & Experiences'];
export const EMOJI = ['📱', '👟', '🍔', '🎮', '🪴', '✈️'];

const rows: [number, string, number, string, number][] = [
  [0, 'Noise-cancelling headphones', 29990, '🎧', 4.7], [0, 'Smartwatch Pro', 41900, '⌚', 4.6], [0, 'Mirrorless camera', 68990, '📷', 4.8],
  [1, 'Retro high-top sneakers', 11495, '👟', 4.5], [1, 'Oversized denim jacket', 3299, '🧥', 4.3], [1, 'Classic sunglasses', 8990, '🕶️', 4.4],
  [2, 'Loaded biryani feast', 649, '🍛', 4.6], [2, 'Wood-fired pizza night', 899, '🍕', 4.5], [2, 'Artisan dessert box', 1199, '🍰', 4.8],
  [3, 'Next-gen console', 54990, '🎮', 4.9], [3, 'Mechanical keyboard', 7499, '⌨️', 4.6], [3, 'Racing wheel set', 32999, '🏎️', 4.4],
  [4, 'Sunset projector lamp', 1499, '🌅', 4.2], [4, 'Indoor plant trio', 1299, '🪴', 4.5], [4, 'Cloud lounge chair', 18999, '🛋️', 4.3],
  [5, 'Goa weekend escape', 15999, '🏖️', 4.7], [5, 'Japan cherry blossom trip', 189000, '🌸', 4.9], [5, 'Hot air balloon ride', 12500, '🎈', 4.6],
];
export const CATALOG: Item[] = rows.map(([c, name, price, emoji, rating], i) => ({ id: `c${i}`, name, price, emoji, rating, category: STORE_CATEGORIES[c] }));
