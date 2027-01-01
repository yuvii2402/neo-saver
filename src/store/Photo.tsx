import { useEffect, useState } from 'react';
import type { Item } from './catalog';

// First matching word decides which Wikipedia article supplies the picture
const ARTICLES: [RegExp, string][] = `earbuds|earphone=Headphones;headphone|headset=Headphones;watch|band=Smartwatch;phone tripod=Tripod (photography);microphone=Microphone;phone=Smartphone;power bank=Battery charger;charg|cable=USB-C;laptop stand|cooling=Laptop cooler;gaming pc|gaming laptop=Gaming computer;laptop=Laptop;tablet=Tablet computer;monitor=Computer monitor;printer=Printer (computing);speaker|soundbar|theatre=Loudspeaker;mouse=Computer mouse;keyboard=Computer keyboard;webcam=Webcam;drive|ssd=Solid-state drive;ring light=Ring flash;camera=Camera;sneaker|shoes=Sneakers;t-shirt=T-shirt;polo=Polo shirt;hoodie|sweatshirt=Hoodie;shirt=Dress shirt;jeans=Jeans;pants|chinos=Trousers;kurta=Kurta;saree=Sari;lehenga=Lehenga;dress|co-ord=Dress;jacket|windcheater=Jacket;blazer=Blazer;backpack=Backpack;trolley=Suitcase;bag=Handbag;cap=Baseball cap;belt=Belt (clothing);sunglasses=Sunglasses;wallet=Wallet;lip=Lip gloss;sunscreen=Sunscreen;perfume=Perfume;trimmer=Hair clipper;hair dryer=Hair dryer;biryani=Biryani;pizza=Pizza;pasta=Pasta;garlic bread=Garlic bread;burger=Hamburger;fries=French fries;wrap=Wrap (food);samosa=Samosa;momo=Momo (food);paneer=Paneer;65=Chicken 65;dosa=Dosa (food);idli=Idli;pav bhaji=Pav bhaji;chole=Chole bhature;thali=Thali;brownie=Chocolate brownie;ice cream=Ice cream;cheesecake=Cheesecake;cake=Chocolate cake;gulab=Gulab jamun;cold coffee=Iced coffee;coffee mug=Mug;coffee=Indian filter coffee;bubble tea=Bubble tea;mango=Milkshake;lime=Limeade;chips=Potato chip;popcorn=Popcorn;chocolate=Chocolate;dry fruit=Dried fruit;snack=Snack;console|handheld=Video game console;gamepad|controller=Gamepad;wheel=Racing wheel;chair=Gaming chair;card=Playing card;chess=Chess;board game=Board game;block=Toy block;tennis=Table tennis;keychain=Keychain;poster=Poster;mug=Mug;figure=Action figure;lamp|lights|led=Lamp (electrical component);succulent=Succulent plant;money plant=Epipremnum aureum;bonsai=Bonsai;plant|planter=Houseplant;frame|canvas|wall clock=Picture frame;mirror=Mirror;cushion|pillow=Pillow;bed|comforter|blanket=Bedding;shelves|bookshelf=Bookcase;table=Table (furniture);bean=Bean bag chair;lounge=Chair;candle=Candle;diffuser=Aroma compound;dream=Dreamcatcher;vase|showpiece=Vase;rack|wardrobe|organiser|basket|boxes=Shelf (storage);kettle=Kettle;sandwich=Pie iron;mixer=Blender;air fryer=Air fryer;gokarna=Gokarna, India;pondicherry=Pondicherry;goa=Goa;kerala=Kerala backwaters;andaman=Andaman Islands;coorg=Kodagu district;ooty=Ooty;manali=Manali, Himachal Pradesh;kashmir=Dal Lake;ladakh=Ladakh;mysuru=Mysore Palace;hampi=Hampi;jaipur=Jaipur;udaipur=Udaipur;varanasi=Varanasi;sri lanka=Sri Lanka;thailand=Thailand;bali=Bali;dubai=Dubai;japan=Japan;movie=Movie theater;bowling=Ten-pin bowling;theme park=Amusement park;concert=Concert;comedy=Stand-up comedy;kart=Kart racing;rafting=Rafting;scuba=Scuba diving;paragliding=Paragliding;balloon=Hot air balloon;massage=Massage;salon=Beauty salon;resort|staycation=Resort;pottery=Pottery;paint=Painting;dance=Dance;cooking=Cooking;photography=Photography;gaming=Video game`
  .split(';').map((pair) => { const [words, title] = pair.split('='); return [new RegExp(words, 'i'), title]; });

interface Pic { src: string; page: string }
const cache = new Map<string, Promise<Pic | null>>();

function find(title: string) {
  let found = cache.get(title);
  if (!found) {
    const params = new URLSearchParams({ action: 'query', format: 'json', origin: '*', redirects: '1', prop: 'pageimages', piprop: 'thumbnail', pithumbsize: '500', titles: title });
    found = fetch(`https://en.wikipedia.org/w/api.php?${params}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data) => {
        const src = (Object.values(data.query?.pages ?? {})[0] as { thumbnail?: { source: string } })?.thumbnail?.source;
        return src ? { src, page: `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}` } : null;
      })
      .catch(() => { cache.delete(title); return null; });
    cache.set(title, found);
  }
  return found;
}

export function Photo({ item, className, credit }: { item: Item; className: string; credit?: boolean }) {
  const [pic, setPic] = useState<Pic | null>(null);
  useEffect(() => {
    let live = true;
    setPic(null);
    const title = item.custom ? undefined : ARTICLES.find(([words]) => words.test(item.name))?.[1];
    if (title) find(title).then((p) => live && setPic(p));
    return () => { live = false; };
  }, [item.name, item.custom]);
  return (
    <>
      <span aria-hidden className={`${className} overflow-hidden flex items-center justify-center bg-[#FDEAF0] dark:bg-[#2C2C2E]`}>
        {pic ? <img src={pic.src} alt="" loading="lazy" className="w-full h-full object-cover" onError={() => setPic(null)} /> : item.emoji}
      </span>
      {credit && pic && <a href={pic.page} target="_blank" rel="noreferrer" className="block text-[12px] text-[#8E8E93] underline">Representative picture from Wikipedia (author and licence there)</a>}
    </>
  );
}
