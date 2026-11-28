import type { Block, Section, Topic } from '../types/content';
import { figureThumb } from './figures';

export const DEFAULT_ILLUSTRATION: Record<string, string> = {
  knee: 'illustrations/knee-anatomy.svg',
  hip: 'illustrations/tha.svg',
  shoulder: 'illustrations/shoulder-arthroscopy.svg',
  ankle: 'brand/onboarding-arthroscopy.webp',
  elbow: 'brand/onboarding-arthroscopy.webp',
  wrist: 'brand/onboarding-arthroscopy.webp',
  general: 'illustrations/knee-anatomy.svg'
};

function pickIllustration(t: Topic) {
  if (t.illustration) return t.illustration;
  if (t.joint === 'knee' && t.category === 'arthroplasty') return 'illustrations/tka.svg';
  return DEFAULT_ILLUSTRATION[t.joint];
}

/** Small, label-free version for lists and topic headers (labelled diagrams are used in the content itself). */
export const topicIllustration = (t: Topic) => {
  const s = pickIllustration(t);
  const f = figureThumb(s);
  return f !== s ? f : s.replace(/^(illustrations\/[\w-]+)\.svg$/, '$1-thumb.svg');
};

export const sortedSections = (t: Topic) => [...t.sections].sort((a, b) => a.order - b.order);

const refsIn = (s: string) => [...s.matchAll(/\[ref:([^\]]+)\]/g)].flatMap((m) => m[1].split(',').map((x) => x.split('|')[0].trim()));

export function citedRefIds(section: Section): string[] {
  const json = JSON.stringify(section.blocks);
  const ids = new Set(refsIn(json));
  section.blocks.forEach((b: Block) => {
    if (b.type === 'evidence' && b.refIds) b.refIds.forEach((id) => ids.add(id));
  });
  return [...ids];
}

export const headingsIn = (s: Section) =>
  s.blocks
    .map((b, i) => ({ b, i }))
    .filter(({ b }) => b.type === 'heading')
    .map(({ b, i }) => ({ id: `h-${i}`, text: (b as { text: string }).text, index: i }));
