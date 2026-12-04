import mcqJson from './quiz/mcq.json';

export type Mcq = { id: string; area: string; topicId: string; q: string; options: string[]; answer: number; why: string; img?: string };
export const MCQ = mcqJson as Mcq[];

// ---- Spaced revision (Leitner boxes), kept on this device only ----
export const SRS_KEY = 'av-srs';
export const INTERVAL_DAYS = [0, 1, 3, 7, 16, 35];
export type Srs = Record<string, { box: number; due: number }>;
export const loadSrs = (): Srs => {
  try { return JSON.parse(localStorage.getItem(SRS_KEY) ?? '{}'); } catch { return {}; }
};
export const saveSrs = (s: Srs) => {
  try { localStorage.setItem(SRS_KEY, JSON.stringify(s)); } catch { /* ignore */ }
};
export const isDue = (s: Srs, id: string) => !s[id] || s[id].due <= Date.now();
export function record(id: string, right: boolean) {
  const s = loadSrs();
  const box = right ? Math.min((s[id]?.box ?? 0) + 1, INTERVAL_DAYS.length - 1) : 0;
  s[id] = { box, due: Date.now() + INTERVAL_DAYS[box] * 86400000 };
  saveSrs(s);
}
export const topicMcqs = (topicId: string) => MCQ.filter((x) => x.topicId === topicId);
