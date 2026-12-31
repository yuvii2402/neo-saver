export interface Item { id: string; name: string; price: number; category: string; emoji: string; rating?: number; note?: string; description?: string; photo?: string; variant?: number; custom?: boolean }
export interface Line extends Item { qty: number }
export interface Order { id: string; date: number; lines: Line[]; discount: number; total: number }

export const STORE_CATEGORIES = ['Tech & Gadgets', 'Sneakers & Fashion', 'Food & Cravings', 'Gaming', 'Room Decor', 'Travel & Experiences'];
export const EMOJI = ['📱', '👟', '🍔', '🎮', '🪴', '✈️'];

const groups: [number, string, string, [string, number][]][] = [
  [0, "🎧", "Wireless sound for music, calls and commutes.", [["Wired earphones", 299], ["Neckband earphones", 999], ["True wireless earbuds", 1499], ["Over-ear headphones", 2499], ["Noise-cancelling headphones", 7999]]],
  [0, "⌚", "Track steps, sleep and notifications from your wrist.", [["Fitness band", 1299], ["Basic smartwatch", 1799], ["Calling smartwatch", 2499], ["AMOLED smartwatch", 3999], ["GPS sports watch", 8999]]],
  [0, "📱", "An everyday smartphone for apps, photos and video.", [["4G starter phone", 6999], ["Budget 5G phone", 11999], ["Camera phone", 18999], ["Performance 5G phone", 27999], ["Flagship-style phone", 54999]]],
  [0, "🔌", "Keeps your devices charged at home or on the move.", [["USB-C cable", 199], ["20W charger", 599], ["10000mAh power bank", 1199], ["20000mAh power bank", 1899], ["Wireless charging pad", 999]]],
  [0, "💻", "For study, work and streaming.", [["Student laptop", 32999], ["Thin and light laptop", 52999], ["10-inch tablet", 15999], ["24-inch monitor", 8499], ["Wi-Fi printer", 11499]]],
  [0, "🔊", "Room-filling audio in a simple setup.", [["Pocket speaker", 699], ["Party speaker", 3499], ["Soundbar", 5999], ["Smart speaker", 4499], ["Bluetooth home theatre", 8999]]],
  [0, "🖱️", "A handy upgrade for your desk.", [["Wireless mouse", 499], ["Wireless keyboard combo", 1299], ["Laptop stand", 699], ["Full HD webcam", 1799], ["1TB portable drive", 4999]]],
  [0, "📷", "Capture trips, friends and everyday moments.", [["Phone tripod", 599], ["Ring light", 899], ["Instant camera", 6499], ["Action camera", 9999], ["Mirrorless camera", 58999]]],
  [1, "👟", "Cushioned, everyday footwear that goes with most outfits.", [["Canvas sneakers", 799], ["White sneakers", 1299], ["Running shoes", 1999], ["High-top sneakers", 2999], ["Trail shoes", 3999]]],
  [1, "👕", "Soft, comfortable topwear for daily use.", [["Cotton T-shirt", 399], ["Graphic T-shirt", 549], ["Polo T-shirt", 699], ["Casual shirt", 899], ["Hoodie", 1299]]],
  [1, "👖", "A versatile fit for college, work or weekends.", [["Track pants", 599], ["Cargo pants", 1199], ["Slim-fit jeans", 1299], ["Chinos", 1099], ["Baggy jeans", 1499]]],
  [1, "👗", "Easy styles for outings and celebrations.", [["Printed kurta", 699], ["Summer dress", 999], ["Co-ord set", 1299], ["Saree", 1599], ["Lehenga set", 3499]]],
  [1, "🧥", "A layer for cooler evenings and travel.", [["Windcheater", 999], ["Sweatshirt", 899], ["Denim jacket", 1799], ["Puffer jacket", 2299], ["Blazer", 2999]]],
  [1, "👜", "Carry your essentials neatly.", [["Tote bag", 499], ["Sling bag", 799], ["Laptop backpack", 1299], ["Handbag", 1599], ["Cabin trolley bag", 2799]]],
  [1, "🕶️", "A small finishing touch for your look.", [["Cap", 299], ["Belt", 449], ["Sunglasses", 799], ["Analog watch", 1499], ["Leather wallet", 699]]],
  [1, "💄", "Everyday grooming and beauty picks.", [["Lip tint", 299], ["Sunscreen", 449], ["Perfume", 899], ["Beard trimmer", 1199], ["Hair dryer", 1399]]],
  [2, "🍛", "A filling meal, imagined hot at your door.", [["Veg biryani", 199], ["Chicken biryani", 279], ["Paneer rice bowl", 229], ["Butter chicken meal", 349], ["Family biryani bucket", 699]]],
  [2, "🍕", "Cheesy, fresh from the oven in spirit.", [["Margherita pizza", 199], ["Farmhouse pizza", 349], ["Pepperoni pizza", 449], ["White sauce pasta", 249], ["Garlic bread", 149]]],
  [2, "🍔", "Classic fast food for a craving.", [["Veg burger", 129], ["Chicken burger", 179], ["French fries", 119], ["Chicken wrap", 189], ["Burger meal for two", 449]]],
  [2, "🥟", "Quick bites to share or not.", [["Samosa plate", 60], ["Veg momos", 120], ["Chicken momos", 160], ["Chilli paneer", 249], ["Chicken 65", 279]]],
  [2, "🫓", "Comforting Indian favourites.", [["Masala dosa", 120], ["Idli vada plate", 90], ["Pav bhaji", 160], ["Chole bhature", 150], ["South Indian thali", 220]]],
  [2, "🍰", "Something sweet to end the day.", [["Brownie", 129], ["Ice cream tub", 299], ["Cheesecake slice", 219], ["Half-kilo chocolate cake", 499], ["Gulab jamun box", 180]]],
  [2, "☕", "A drink to go with the craving.", [["Filter coffee", 60], ["Cold coffee", 149], ["Bubble tea", 229], ["Mango shake", 129], ["Fresh lime soda", 80]]],
  [2, "🍫", "Snacks for a late-night session.", [["Potato chips pack", 50], ["Popcorn tub", 199], ["Chocolate box", 349], ["Dry fruit mix", 599], ["Snack hamper", 899]]],
  [3, "🎮", "Games and consoles for your downtime.", [["Handheld retro console", 1999], ["Game gift card", 1000], ["New release console game", 3999], ["Home console", 44999], ["Portable gaming PC", 59999]]],
  [3, "🕹️", "Comfortable control for long sessions.", [["Mobile game triggers", 299], ["Wired gamepad", 899], ["Wireless gamepad", 2199], ["Pro controller", 5499], ["Racing wheel", 14999]]],
  [3, "⌨️", "Responsive keys and lights for play.", [["RGB membrane keyboard", 999], ["Mechanical keyboard", 2499], ["Gaming mouse", 899], ["Wireless gaming mouse", 2999], ["XL mouse pad", 399]]],
  [3, "🎧", "Hear footsteps and talk to your squad.", [["Gaming earphones", 699], ["Wired gaming headset", 1499], ["Wireless gaming headset", 4999], ["USB microphone", 2999], ["Stream deck pad", 6999]]],
  [3, "🪑", "Set up a comfortable gaming corner.", [["Controller stand", 399], ["LED strip", 499], ["Gaming desk", 5999], ["Gaming chair", 8999], ["Laptop cooling pad", 1099]]],
  [3, "🖥️", "Smoother visuals and faster machines.", [["27-inch 165Hz monitor", 16999], ["Gaming laptop", 72999], ["Graphics card", 32999], ["Gaming PC", 64999], ["1TB SSD", 6499]]],
  [3, "🎲", "Offline fun for game nights.", [["Playing cards", 99], ["Chess set", 499], ["Board game", 899], ["Building block set", 1999], ["Table tennis set", 799]]],
  [3, "🧸", "Collectibles and merch for your shelf.", [["Keychain", 149], ["Gaming poster", 249], ["Mug", 349], ["Collectible figure", 1499], ["Gaming hoodie", 1299]]],
  [4, "💡", "Warm light that changes the mood of a room.", [["Fairy lights", 249], ["Night lamp", 499], ["Sunset lamp", 699], ["Study lamp", 899], ["Floor lamp", 2499]]],
  [4, "🪴", "A bit of green for your space.", [["Succulent", 199], ["Money plant", 299], ["Plant trio", 599], ["Ceramic planters", 799], ["Bonsai", 1299]]],
  [4, "🖼️", "Fill an empty wall nicely.", [["Poster set", 299], ["Photo frame set", 599], ["Canvas print", 999], ["Wall clock", 799], ["Large mirror", 2199]]],
  [4, "🛏️", "Make the bed and sofa cosier.", [["Cushion covers", 399], ["Bedsheet set", 899], ["Throw blanket", 999], ["Comforter", 1799], ["Memory foam pillow", 1299]]],
  [4, "🛋️", "Furniture for small and shared spaces.", [["Floating shelves", 699], ["Bedside table", 1499], ["Bean bag", 1999], ["Bookshelf", 2999], ["Lounge chair", 6999]]],
  [4, "🕯️", "Small touches that make a room yours.", [["Scented candles", 349], ["Aroma diffuser", 999], ["Dream catcher", 299], ["Vase", 549], ["Table showpiece", 699]]],
  [4, "🧺", "Keep clutter out of sight.", [["Desk organiser", 349], ["Laundry basket", 499], ["Storage boxes", 699], ["Shoe rack", 1199], ["Fabric wardrobe", 1999]]],
  [4, "🍳", "Kitchen helpers for home cooking.", [["Coffee mug set", 499], ["Electric kettle", 899], ["Sandwich maker", 1299], ["Mixer grinder", 2999], ["Air fryer", 4999]]],
  [5, "🏖️", "A beach break. Estimated per person.", [["Gokarna weekend", 6999], ["Pondicherry weekend", 7499], ["Goa getaway", 14999], ["Kerala backwaters", 19999], ["Andaman holiday", 39999]]],
  [5, "🏔️", "Cool air and views. Estimated per person.", [["Coorg weekend", 7999], ["Ooty trip", 8999], ["Manali holiday", 17999], ["Kashmir holiday", 28999], ["Ladakh road trip", 34999]]],
  [5, "🏰", "History, food and old streets. Estimated per person.", [["Mysuru day trip", 1499], ["Hampi weekend", 6499], ["Jaipur trip", 13999], ["Udaipur trip", 15999], ["Varanasi trip", 12999]]],
  [5, "✈️", "An international wishlist trip. Estimated per person.", [["Sri Lanka trip", 44999], ["Thailand trip", 54999], ["Bali trip", 69999], ["Dubai trip", 79999], ["Japan trip", 179999]]],
  [5, "🎢", "A day out worth planning.", [["Movie ticket", 250], ["Bowling session", 450], ["Theme park pass", 1399], ["Concert ticket", 2499], ["Comedy show", 599]]],
  [5, "🪂", "For the adventurous side.", [["Go-karting", 600], ["River rafting", 1200], ["Scuba diving", 4500], ["Paragliding", 3500], ["Hot air balloon ride", 12000]]],
  [5, "💆", "Time to unwind.", [["Head massage", 499], ["Salon session", 999], ["Spa massage", 2499], ["Resort day pass", 2999], ["Luxury staycation", 8999]]],
  [5, "🎨", "Learn something for fun.", [["Pottery class", 999], ["Painting workshop", 799], ["Dance class", 1499], ["Cooking class", 1299], ["Photography walk", 699]]],
];
// Photo search term for each group above, in the same order
const PHOTOS = 'earphones|smartwatch|smartphone|power bank charger|laptop computer|loudspeaker|computer mouse keyboard|digital camera|sneakers shoes|t-shirt|jeans trousers|women dress India|jacket clothing|handbag backpack|sunglasses wristwatch|cosmetics|biryani|pizza|hamburger|samosa momo|masala dosa|cake dessert|coffee drink|snacks chocolate|game console|gamepad controller|gaming keyboard|headset headphones|gaming chair desk|gaming computer monitor|board game chess|collectible figurine|lamp light|indoor potted plant|picture frames wall|bedroom cushions|furniture shelf|scented candle vase|storage basket|kitchen appliance|beach India|hill station India|palace India|international landmark skyline|amusement park concert|paragliding rafting|spa massage|pottery painting class'.split('|');

export const CATALOG: Item[] = groups
  .flatMap(([c, emoji, description, list], g) => list.map(([name, price], variant) => ({ name, price, emoji, description, photo: PHOTOS[g], variant, category: STORE_CATEGORIES[c] })))
  .map((item, i) => ({ ...item, id: `p${i}`, rating: (38 + ((i * 7) % 12)) / 10 }));
