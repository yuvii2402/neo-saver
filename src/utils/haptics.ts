const KEY = 'neo_fx';
export const fxEnabled = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export function setFx(on: boolean) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* ignore */ }
  document.documentElement.classList.toggle('no-fx', !on);
}
const buzz = (p: number | number[]) => { try { if (fxEnabled()) navigator.vibrate?.(p); } catch { /* unsupported */ } };
export const hapticLight = () => buzz(10);
export const hapticMedium = () => buzz(20);
export const hapticSuccess = () => buzz([15, 40, 25]);
export const hapticWarning = () => buzz([30, 50, 30]);
