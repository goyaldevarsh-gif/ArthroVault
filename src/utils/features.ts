import { cases } from '../data/cases';
import { OT_IDS } from '../data/ot';
import { topicMcqs } from '../data/quiz';
import type { Block, Topic } from '../types/content';
import { sortedSections } from './topic';

export const INTERACTIVE = new Set(['gapExplorer', 'glenoidTrack', 'scoreCalc']);

export type TryIt = { sectionId: string; index: number; title: string };

/** What a topic offers beyond reading, so lists can show it instead of a generic badge. */
export function topicFeatures(t: Topic) {
  let figures = 0;
  let flows = 0;
  const tryIt: TryIt[] = [];
  sortedSections(t).forEach((s) =>
    s.blocks.forEach((b: Block, i) => {
      if (b.type === 'image' && b.src && b.kind !== 'placeholder') figures++;
      if (b.type === 'flowchart') flows++;
      if (INTERACTIVE.has(b.type)) {
        const title = 'title' in b && b.title ? b.title : b.type === 'gapExplorer' ? 'Gap balancing explorer' : b.type === 'glenoidTrack' ? 'Glenoid track calculator' : 'Score';
        tryIt.push({ sectionId: s.id, index: i, title });
      }
    })
  );
  return {
    ot: OT_IDS.has(t.id),
    cases: cases.filter((c) => c.topicIds.includes(t.id)).length,
    mcq: topicMcqs(t.id).length,
    figures,
    flows,
    tryIt
  };
}
