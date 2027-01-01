import { useState, type ChangeEvent } from 'react';

const isOurs = (k: string) => k.startsWith('spendly_') || k.startsWith('sim_') || k === 'expense_tracker_splits_v1';
const OBJECTS = ['spendly_settings_v1', 'sim_goal', 'sim_address', 'expense_tracker_splits_v1'];

export function BackupCard() {
  const [message, setMessage] = useState('');
  const button = 'w-full min-h-[48px] rounded-[14px] bg-[#F2F2F7] dark:bg-[#2C2C2E] font-semibold flex items-center justify-center cursor-pointer';

  const backup = () => {
    const data = Object.fromEntries(Object.keys(localStorage).filter(isOurs).map((k) => [k, localStorage.getItem(k)]));
    const url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'neo-saver', data })], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `neo-saver-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const restore = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed.app !== 'neo-saver') throw new Error();
      const entries = Object.entries(parsed.data as Record<string, string>).filter(([k]) => isOurs(k));
      // Check every value before touching anything
      for (const [k, v] of entries) {
        const value = JSON.parse(v);
        const ok = k === 'sim_saved_money' ? typeof value === 'number' : OBJECTS.includes(k) ? !!value && typeof value === 'object' && !Array.isArray(value) : Array.isArray(value);
        if (!ok) throw new Error();
      }
      if (!entries.length || !window.confirm('Replace all data on this device with this backup?')) return;
      Object.keys(localStorage).filter(isOurs).forEach((k) => localStorage.removeItem(k));
      entries.forEach(([k, v]) => localStorage.setItem(k, v));
      window.location.reload();
    } catch {
      setMessage('That file couldn’t be restored. Choose a Neo Saver backup file.');
    }
  };

  return (
    <section className="mt-4 rounded-[20px] bg-white dark:bg-[#1C1C1E] p-4 space-y-2">
      <h2 className="font-bold">Backup and restore</h2>
      <p className="text-[13px] text-[#8E8E93]">Saves your expenses, budgets and Store data to a file. Keep it somewhere private.</p>
      <button type="button" className={button} onClick={backup}>Download backup</button>
      <label className={button}>Restore from backup<input type="file" accept=".json,application/json" onChange={restore} className="sr-only" /></label>
      {message && <p role="alert" className="text-[13px] text-[#FF3B30]">{message}</p>}
    </section>
  );
}
