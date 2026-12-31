import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function Sheet({ title, onClose, children }: { title: string; onClose?: () => void; children: ReactNode }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-black/45 animate-fade-in" onClick={onClose} />
      <div className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-[#1C1C1E] pb-safe animate-sheet-up">
        <div className="flex items-center justify-between px-5 pt-3">
          <h2 className="text-[18px] font-semibold">{title}</h2>
          {onClose && (
            <button type="button" onClick={onClose} aria-label="Close" className="w-11 h-11 -mr-2 flex items-center justify-center text-[#8E8E93]"><X className="w-5 h-5" /></button>
          )}
        </div>
        <div className="p-5 space-y-3">{children}</div>
      </div>
    </div>
  );
}
