import { useEffect, useState } from 'react';
import type { Item } from './catalog';

interface Pic { src: string; page: string; credit: string }
const cache = new Map<string, Promise<Pic[]>>();

// Freely licensed photos from Wikimedia Commons, one search per product type
function search(term: string) {
  let found = cache.get(term);
  if (!found) {
    const params = new URLSearchParams({
      action: 'query', format: 'json', origin: '*', generator: 'search', gsrnamespace: '6',
      gsrsearch: `${term} filetype:bitmap`, gsrlimit: '5', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '500',
    });
    found = fetch(`https://commons.wikimedia.org/w/api.php?${params}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data) => Object.values<any>(data.query?.pages ?? {}).sort((a, b) => a.index - b.index).map((p) => {
        const info = p.imageinfo[0];
        const meta = info.extmetadata ?? {};
        const author = String(meta.Artist?.value ?? '').replace(/<[^>]*>/g, '').trim();
        return { src: info.thumburl, page: info.descriptionurl, credit: [author, meta.LicenseShortName?.value].filter(Boolean).join(', ') };
      }))
      .catch(() => { cache.delete(term); return []; });
    cache.set(term, found);
  }
  return found;
}

export function Photo({ item, className, credit }: { item: Item; className: string; credit?: boolean }) {
  const [pic, setPic] = useState<Pic | null>(null);
  useEffect(() => {
    let live = true;
    setPic(null);
    if (item.photo) search(item.photo).then((list) => live && list.length && setPic(list[(item.variant ?? 0) % list.length]));
    return () => { live = false; };
  }, [item.photo, item.variant]);
  return (
    <>
      <span aria-hidden className={`${className} overflow-hidden flex items-center justify-center bg-[#F2F2F7] dark:bg-[#2C2C2E]`}>
        {pic ? <img src={pic.src} alt="" loading="lazy" className="w-full h-full object-cover" onError={() => setPic(null)} /> : item.emoji}
      </span>
      {credit && pic && <a href={pic.page} target="_blank" rel="noreferrer" className="block text-[12px] text-[#8E8E93] underline break-words">Representative photo: {pic.credit || 'Wikimedia Commons'}</a>}
    </>
  );
}
