import type { Topic } from '../types/content';

/** One accent colour per pillar, so each joint feels like its own place. */
export const ACCENT: Record<string, string> = {
  'hip-arthroplasty': '#0284C7',
  'knee-arthroplasty': '#6366F1',
  'knee-arthroscopy': '#059669',
  'shoulder-arthroscopy': '#D97706'
};
export const DEFAULT_ACCENT = '#14B8A6';

export function topicAccent(t: Pick<Topic, 'category' | 'joint'>) {
  if (t.joint === 'shoulder') return ACCENT['shoulder-arthroscopy'];
  if (t.joint === 'hip') return ACCENT['hip-arthroplasty'];
  if (t.joint === 'knee') return t.category === 'arthroscopy' ? ACCENT['knee-arthroscopy'] : ACCENT['knee-arthroplasty'];
  return DEFAULT_ACCENT;
}
