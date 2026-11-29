import { allTopics, getTopic } from '../data/registry';
import { search } from '../services/search';
import type { Topic } from '../types/content';

const SKIP = new Set(['src', 'type', 'tone', 'alt', 'kind', 'id', 'icon']);

function flat(x: unknown, out: string[]) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach((i) => flat(i, out));
  else if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>;
    if (o.type === 'image') {
      if (typeof o.caption === 'string') out.push('Figure: ' + o.caption);
      return;
    }
    if (o.type === 'pending') {
      out.push('(This part is still under development.)');
      return;
    }
    for (const [k, v] of Object.entries(o)) if (!SKIP.has(k)) flat(v, out);
  }
}

/** Picks the topics most relevant to a question and returns them as plain text for the model. */
export function buildAiContext(question: string, max = 3): { topics: Topic[]; context: string } {
  const ids: string[] = [];
  for (const h of search(question, 60)) {
    const m = /^\/t\/([^/]+)/.exec(h.path);
    if (m && !ids.includes(m[1])) ids.push(m[1]);
    if (ids.length >= max) break;
  }
  const topics = ids.map((id) => getTopic(id)).filter((t): t is Topic => !!t && t.sections.length > 0);
  const label = (t: Topic) => new Map(t.references.map((r) => [r.id, r.citation.split('.')[0].slice(0, 60)]));
  const context = topics
    .map((t) => {
      const labels = label(t);
      const parts: string[] = [`### TOPIC: ${t.title}`, t.description];
      for (const s of t.sections) {
        const lines: string[] = [];
        flat(s.blocks, lines);
        parts.push(`Section: ${s.title}`, ...lines);
      }
      const text = parts.join('\n');
      return text.replace(/\[ref:([^\]|,]+)(?:\|([^\]]+))?\]/g, (_m, id: string, loc?: string) => `[${labels.get(id.trim()) ?? id}${loc ? ' ' + loc : ''}]`);
    })
    .join('\n\n')
    .slice(0, 60000);
  return { topics, context };
}

export const AI_SYSTEM = (context: string) => `You are the ArthroVault assistant for an orthopaedic surgeon working on hip and knee arthroplasty and knee and shoulder arthroscopy.
Answer ONLY from the ArthroVault topic text below. Do not use outside knowledge.
- If the answer is not in the text, say: "ArthroVault does not cover this yet." and stop.
- Never invent steps, doses, thresholds or recommendations. Copy numbers exactly as written.
- After each statement, give the source in square brackets exactly as shown in the text, e.g. [Campbell p.278].
- Where sources disagree, show each view with its source.
- If a part of the text says it is under development, say so instead of filling the gap.
- Be brief and practical: short bullet points.
- End with one line: "Reference aid: check the original source and your own judgement."

ArthroVault topic text:
${context || '(no matching topics)'}`;

export const topicCount = () => allTopics.filter((t) => t.sections.length > 0).length;
