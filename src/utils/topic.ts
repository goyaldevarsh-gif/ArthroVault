import type { Block, Section, Topic } from '../types/content';

export const DEFAULT_ILLUSTRATION: Record<string, string> = {
  knee: 'illustrations/knee-anatomy.svg',
  hip: 'illustrations/tha.svg',
  shoulder: 'illustrations/shoulder-arthroscopy.svg',
  ankle: 'illustrations/arthroscopy-knee.svg',
  elbow: 'illustrations/arthroscopy-knee.svg',
  wrist: 'illustrations/arthroscopy-knee.svg',
  general: 'illustrations/knee-anatomy.svg'
};

export const topicIllustration = (t: Topic) => t.illustration ?? DEFAULT_ILLUSTRATION[t.joint];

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
