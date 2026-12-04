import { useEffect, useState } from 'react';

/** Personal progress (revised topics, daily streak), kept on this device only. */
const K_REV = 'av-revised';
const K_STREAK = 'av-streak';
const EVT = 'av-progress';

const read = <T,>(k: string, d: T): T => {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; }
};
const write = (k: string, v: unknown) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ }
  window.dispatchEvent(new Event(EVT));
};

/** Local calendar day as a number of days, so a streak follows the user's own midnight. */
export const dayNo = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);

export type Streak = { last: number; count: number; best: number };

export function getStreak(): Streak {
  const s = read<Streak>(K_STREAK, { last: 0, count: 0, best: 0 });
  // A streak is alive if the last study day was today or yesterday.
  return dayNo() - s.last > 1 ? { ...s, count: 0 } : s;
}

/** Call when the user studies something (opens a topic, answers a question). */
export function touchStreak() {
  const s = read<Streak>(K_STREAK, { last: 0, count: 0, best: 0 });
  const today = dayNo();
  if (s.last === today) return;
  const count = today - s.last === 1 ? s.count + 1 : 1;
  write(K_STREAK, { last: today, count, best: Math.max(s.best, count) });
}

export const getRevised = () => read<Record<string, number>>(K_REV, {});
export function toggleRevised(id: string) {
  const r = getRevised();
  if (r[id]) delete r[id];
  else r[id] = Date.now();
  write(K_REV, r);
  if (r[id]) touchStreak();
}

/** Re-renders when progress changes anywhere in the app. */
export function useProgress() {
  const [, set] = useState(0);
  useEffect(() => {
    const f = () => set((n) => n + 1);
    window.addEventListener(EVT, f);
    window.addEventListener('storage', f);
    return () => { window.removeEventListener(EVT, f); window.removeEventListener('storage', f); };
  }, []);
  return { revised: getRevised(), streak: getStreak() };
}
