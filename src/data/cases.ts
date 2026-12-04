import type { FlowNode, Joint } from '../types/content';

export interface CaseStudy {
  id: string;
  title: string;
  joint: Joint;
  tags: string[];
  /** Topics whose reference lists the case cites from. */
  refTopics: string[];
  vignette: string;
  ask: string;
  flow: FlowNode;
  takeaways: string[];
  topicIds: string[];
}

const mods = import.meta.glob('./cases/*.json', { eager: true }) as Record<string, { default: CaseStudy }>;
export const cases: CaseStudy[] = Object.values(mods).map((m) => m.default);
export const getCase = (id: string) => cases.find((c) => c.id === id);
