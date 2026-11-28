import { chapters, getPillar, pillarClassifications, pillarLibrary, pillarLiterature, pillarTopics, type ChapterDef, type PillarDef } from '../data/registry';
import type { Section, Topic } from '../types/content';
import { sortedSections } from './topic';

export const PILLAR_ART: Record<string, string> = {
  tha: 'figures/tha-hero-sq.webp',
  tka: 'figures/tka-hero-sq.webp',
  'knee-scope': 'figures/knee-anatomy-sq.webp',
  'shoulder-scope': 'figures/shoulder-scope-sq.webp'
};

export interface ChapterContent {
  sections: { topic: Topic; section: Section }[];
  library: ReturnType<typeof pillarLibrary>;
  classifications: ReturnType<typeof pillarClassifications>;
  literature: ReturnType<typeof pillarLiterature>;
  count: number;
}

/** Gathers everything in a pillar that belongs to one A-to-Z chapter. */
export function chapterContent(p: PillarDef, c: ChapterDef): ChapterContent {
  const sections = pillarTopics(p).flatMap((topic) =>
    sortedSections(topic)
      .filter((s) => c.kinds.includes(s.kind) && !(s.status === 'under-development' && s.blocks.length === 0))
      .map((section) => ({ topic, section }))
  );
  const library = c.library ? pillarLibrary(p).filter((e) => c.library!.includes(e.kind)) : [];
  const classifications = c.classifications ? pillarClassifications(p) : [];
  const literature = c.literature ? pillarLiterature(p) : [];
  return { sections, library, classifications, literature, count: sections.length + library.length + classifications.length + literature.length };
}

export { chapters, getPillar };
