import { MCQ } from '../data/quiz';
import { allTopics } from '../data/registry';
import { dayNo } from '../services/progress';
import type { Block, Topic } from '../types/content';
import { sortedSections } from './topic';

export type PearlPick = { topic: Topic; sectionId: string; sectionTitle: string; block: Extract<Block, { type: 'pearl' | 'warning' }> };

let cache: PearlPick[] | null = null;
export function allPearls(): PearlPick[] {
  if (cache) return cache;
  cache = [];
  allTopics
    .filter((t) => t.contentStatus !== 'under-development')
    .forEach((t) =>
      sortedSections(t).forEach((s) =>
        s.blocks.forEach((b) => {
          if ((b.type === 'pearl' || b.type === 'warning') && !/source|protocol|pending|verif/i.test(`${b.title ?? ''} ${b.text.slice(0, 60)}`)) cache!.push({ topic: t, sectionId: s.id, sectionTitle: s.title, block: b });
        })
      )
    );
  return cache;
}

/** Same pick all day, a new one tomorrow. Spread with a prime so neighbours differ. */
const pick = <T,>(a: T[], salt: number) => a[(dayNo() * salt) % a.length];
export const pearlOfDay = () => pick(allPearls(), 7919);
export const mcqOfDay = () => pick(MCQ, 31);
