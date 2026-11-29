import raw from '../data/glossary.json';
import abbr from '../data/abbreviations.json';
import { classifications } from '../data/registry';

export interface GlossEntry {
  key: string;
  title: string;
  meaning?: string;
  grades?: { grade: string; definition: string }[];
  source?: string;
  classificationIds?: string[];
}

// Words in the text that open a classification card. Order matters: longer phrases first.
const CLASS_ALIASES: Record<string, string[]> = {
  'gruen-delee-charnley': ['Gruen zones', 'DeLee–Charnley', 'DeLee-Charnley', 'Gruen', 'DeLee', 'Charnley zones'],
  paprosky: ['Paprosky', 'Della Valle–Paprosky'],
  dorr: ['Dorr'],
  vancouver: ['Vancouver'],
  crowe: ['Crowe'],
  rorabeck: ['Rorabeck'],
  wera: ['Wera'],
  brooker: ['Brooker'],
  tsukayama: ['Tsukayama'],
  aori: ['AORI'],
  goutallier: ['Goutallier'],
  outerbridge: ['Outerbridge'],
  'kellgren-lawrence': ['Kellgren–Lawrence', 'Kellgren-Lawrence'],
  'snyder-slap': ['Snyder']
};

const entries: GlossEntry[] = [];
const patterns: { re: string; key: string }[] = [];
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

for (const [key, words] of Object.entries(CLASS_ALIASES)) {
  const ids = key === 'paprosky' ? ['paprosky-acetabular', 'paprosky-femoral'] : key === 'gruen-delee-charnley' ? ['gruen-delee-charnley'] : [key];
  const cls = ids.map((id) => classifications.find((c) => c.id === id)).filter(Boolean) as typeof classifications;
  if (!cls.length) continue;
  entries.push({
    key,
    title: cls.map((c) => c.name).join(' / '),
    grades: cls.flatMap((c) => c.grades.map((g) => ({ grade: cls.length > 1 ? `${c.name.includes('acetabular') ? 'Cup' : 'Stem'} ${g.grade}` : g.grade, definition: g.definition }))),
    source: cls[0].reference?.citation,
    classificationIds: ids
  });
  for (const w of words) patterns.push({ re: esc(w), key });
}
for (const g of raw as { id: string; term: string; match: string[]; meaning: string; source: string }[]) {
  entries.push({ key: g.id, title: g.term, meaning: g.meaning, source: g.source });
  for (const m of g.match) patterns.push({ re: m, key: g.id });
}

for (const [a, full] of Object.entries(abbr as Record<string, string>)) {
  entries.push({ key: `abbr:${a}`, title: a, meaning: full });
  patterns.push({ re: esc(a), key: `abbr:${a}` });
}

export const glossary = new Map(entries.map((e) => [e.key, e]));
patterns.sort((a, b) => b.re.length - a.re.length);
const keyByLower = new Map<string, string>();
export const termRegex = new RegExp(`(?<![\\w-])(${patterns.map((p) => p.re).join('|')})(?![\\w])`, 'g');
for (const p of patterns) {
  // plain (non-regex) aliases map by their literal text
  keyByLower.set(p.re.replace(/\\/g, '').toLowerCase(), p.key);
}
export function keyForTerm(t: string): string | undefined {
  const k = keyByLower.get(t.toLowerCase());
  if (k) return k;
  for (const p of patterns) if (new RegExp(`^(?:${p.re})$`, 'i').test(t)) return p.key;
  return undefined;
}
