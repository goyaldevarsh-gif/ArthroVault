import MiniSearch, { type SearchResult } from 'minisearch';
import { allTopics, classifications, library, literature } from '../../data/registry';
import { cases } from '../../data/cases';
import { OT_IDS } from '../../data/ot';
import type { FlowNode } from '../../types/content';
import type { Block, Topic } from '../../types/content';
import { cap } from '../../utils/format';

export type ResultType =
  | 'Topic'
  | 'Section'
  | 'Clinical test'
  | 'Complication'
  | 'Procedure step'
  | 'Classification'
  | 'Guideline'
  | 'Paper'
  | 'Consensus'
  | 'Anatomy'
  | 'Implant'
  | 'Portal'
  | 'Case'
  | 'OT card'
  | 'Tool';

export interface SearchDoc {
  id: string;
  type: ResultType;
  title: string;
  context: string; // shown beside the result, e.g. "Arthroplasty · Knee"
  path: string;
  text: string;
  tags: string;
  boost?: number;
}

// Common abbreviations clinicians type, expanded at query time.
const SYNONYMS: Record<string, string[]> = {
  tkr: ['tka', 'total knee'],
  tka: ['tkr', 'total knee'],
  thr: ['tha', 'total hip'],
  tha: ['thr', 'total hip'],
  ukr: ['uka', 'unicompartmental'],
  pkr: ['uka', 'unicompartmental'],
  uka: ['ukr', 'unicompartmental'],
  rsa: ['reverse'],
  rtsa: ['reverse'],
  stiff: ['stiffness', 'arthrofibrosis', 'manipulation'],
  stiffness: ['stiff', 'arthrofibrosis'],
  mua: ['manipulation', 'anaesthesia'],
  pji: ['infection', 'periprosthetic'],
  infection: ['pji'],
  acl: ['anterior cruciate'],
  pcl: ['posterior cruciate'],
  mpfl: ['medial patellofemoral'],
  oa: ['osteoarthritis'],
  apm: ['meniscectomy'],
  slap: ['superior labrum'],
  fai: ['femoroacetabular', 'impingement'],
  vte: ['thromboembolism', 'dvt'],
  dvt: ['thromboembolism', 'vte'],
  ppf: ['periprosthetic', 'fracture'],
  rcr: ['rotator cuff'],
  cuff: ['rotator'],
  kl: ['kellgren', 'lawrence'],
  referencing: ['femoral sizing', 'notching', 'posterior condylar offset'],
  notching: ['referencing', 'anterior femoral'],
  pco: ['posterior condylar offset']
};

export const expandQuery = (q: string) => {
  const words = q.toLowerCase().split(/[\s,/]+/).filter(Boolean);
  const extra = words.flatMap((w) => SYNONYMS[w] ?? []);
  return [...words, ...extra].join(' ');
};

const blockText = (b: Block): string => {
  switch (b.type) {
    case 'paragraph':
    case 'heading':
    case 'pearl':
    case 'warning':
      return b.text;
    case 'bullets':
    case 'numbered':
      return [b.title ?? '', ...b.items].join(' ');
    case 'table':
      return [b.caption ?? '', ...b.headers, ...b.rows.flat()].join(' ');
    case 'steps':
      return b.steps.map((s) => `${s.title} ${s.detail ?? ''}`).join(' ');
    case 'tests':
      return b.tests.map((t) => `${t.name} ${t.purpose}`).join(' ');
    case 'complications':
      return b.items.map((c) => `${c.name} ${c.definition ?? ''}`).join(' ');
    case 'rehab':
      return b.phases.map((p) => p.phase).join(' ');
    case 'evidence':
      return `${b.source} ${b.text}`;
    case 'flowchart':
      return `${b.title} ${flowText(b.root)}`;
    case 'explain':
      return `${b.title ?? ''} ${b.text} ${(b.points ?? []).join(' ')}`;
    case 'gapExplorer':
      return `gap balancing explorer tight loose ${Object.values(b.cells).map((c) => c.fix).join(' ')}`;
    case 'glenoidTrack':
      return `glenoid track calculator on-track off-track Hill-Sachs interval ${b.groups.join(' ')}`;
    case 'scoreCalc':
      return `${b.title} score calculator ${b.items.map((i) => i.label).join(' ')}`;
    default:
      return '';
  }
};

const flowText = (n: FlowNode): string => `${n.label} ${n.note ?? ''} ${(n.branches ?? []).map((br) => `${br.label} ${flowText(br.node)}`).join(' ')}`;

const clean = (s: string) => s.replace(/\[ref:[^\]]+\]/g, '').replace(/\*\*/g, '');

const topicContext = (t: Topic) => `${cap(t.category)} · ${t.group}`;

function buildDocs(): SearchDoc[] {
  const docs: SearchDoc[] = [];
  for (const t of allTopics) {
    docs.push({
      id: `topic:${t.id}`,
      type: 'Topic',
      title: t.title,
      context: topicContext(t),
      path: `/t/${t.id}`,
      text: clean(`${t.shortTitle} ${t.description} ${t.sections.map((s) => s.title).join(' ')}`),
      tags: t.tags.join(' '),
      boost: 3
    });
    for (const s of t.sections) {
      const path = `/t/${t.id}/${s.id}`;
      docs.push({
        id: `section:${t.id}:${s.id}`,
        type: 'Section',
        title: `${t.shortTitle} — ${s.title}`,
        context: topicContext(t),
        path,
        text: clean(s.blocks.map(blockText).join(' ')),
        tags: t.tags.join(' ')
      });
      s.blocks.forEach((b, bi) => {
        if (b.type === 'tests')
          b.tests.forEach((x, i) =>
            docs.push({
              id: `test:${t.id}:${s.id}:${bi}:${i}`,
              type: 'Clinical test',
              title: x.name,
              context: t.shortTitle,
              path,
              text: clean(`${x.purpose} ${x.positive} ${x.significance}`),
              tags: t.tags.join(' '),
              boost: 2
            })
          );
        if (b.type === 'complications')
          b.items.forEach((x, i) =>
            docs.push({
              id: `comp:${t.id}:${s.id}:${bi}:${i}`,
              type: 'Complication',
              title: x.name,
              context: t.shortTitle,
              path,
              text: clean(`${x.definition ?? ''} ${(x.riskFactors ?? []).join(' ')} ${(x.management ?? []).join(' ')}`),
              tags: t.tags.join(' '),
              boost: 2
            })
          );
        if (b.type === 'steps' && s.kind === 'management')
          b.steps.forEach((x, i) =>
            docs.push({
              id: `step:${t.id}:${s.id}:${bi}:${i}`,
              type: 'Procedure step',
              title: x.title,
              context: t.shortTitle,
              path,
              text: clean(x.detail ?? ''),
              tags: t.tags.join(' ')
            })
          );
      });
    }
  }
  for (const c of cases)
    docs.push({
      id: `case:${c.id}`,
      type: 'Case',
      title: c.title,
      context: `OPD case · ${cap(c.joint)}`,
      path: `/cases/${c.id}`,
      text: clean(`${c.vignette} ${c.ask} ${flowText(c.flow)} ${c.takeaways.join(' ')}`),
      tags: `${c.tags.join(' ')} case scenario`,
      boost: 2
    });
  for (const t of allTopics)
    if (OT_IDS.has(t.id))
      docs.push({
        id: `ot:${t.id}`,
        type: 'OT card',
        title: `OT card: ${t.shortTitle}`,
        context: 'Night before OT',
        path: `/ot/${t.id}`,
        text: `${t.title} operation steps pitfalls sizing`,
        tags: `${t.tags.join(' ')} ot card operation surgery`,
        boost: 1.5
      });
  for (const c of classifications)
    docs.push({
      id: `class:${c.id}`,
      type: 'Classification',
      title: c.name,
      context: c.appliesTo,
      path: `/classifications/${c.id}`,
      text: clean(`${c.shortName ?? ''} ${c.clinicalUse} ${c.grades.map((g) => `${g.grade} ${g.definition}`).join(' ')}`),
      tags: c.tags.join(' '),
      boost: 2
    });
  for (const l of literature)
    docs.push({
      id: `lit:${l.id}`,
      type: l.kind === 'guideline' || l.kind === 'portal' ? 'Guideline' : l.kind === 'consensus' ? 'Consensus' : 'Paper',
      title: l.shortTitle ? `${l.shortTitle} — ${l.title}` : l.title,
      context: `${l.organization}${l.year ? ` · ${l.year}` : ''}`,
      path: `/papers/${l.id}`,
      text: clean(`${l.topic} ${l.summary ?? ''} ${l.keyMessage ?? ''}`),
      tags: l.tags.join(' '),
      boost: 1.5
    });
  const libType = { tests: 'Clinical test', anatomy: 'Anatomy', implants: 'Implant', portals: 'Portal' } as const;
  for (const e of library)
    docs.push({
      id: `lib:${e.id}`,
      type: libType[e.kind],
      title: e.title,
      context: `Library · ${cap(e.joint)}`,
      path: `/library/${e.kind}/${e.id}`,
      text: clean(`${e.summary} ${e.blocks.map(blockText).join(' ')}`),
      tags: e.tags.join(' '),
      boost: 1.5
    });
  return docs;
}

let index: MiniSearch<SearchDoc> | null = null;
const docMap = new Map<string, SearchDoc>();

function getIndex() {
  if (index) return index;
  index = new MiniSearch<SearchDoc>({
    fields: ['title', 'tags', 'text'],
    storeFields: ['id'],
    searchOptions: { boost: { title: 4, tags: 3, text: 1 }, prefix: true, fuzzy: 0.2, combineWith: 'OR' }
  });
  const docs = buildDocs();
  docs.forEach((d) => docMap.set(d.id, d));
  index.addAll(docs);
  return index;
}

export interface Hit extends SearchDoc {
  score: number;
}

export function search(query: string, limit = 40): Hit[] {
  const q = query.trim();
  if (!q) return [];
  const idx = getIndex();
  const results: SearchResult[] = idx.search(expandQuery(q), {
    boostDocument: (id) => docMap.get(String(id))?.boost ?? 1
  });
  // Prefer documents that match every typed word.
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return results
    .map((r) => {
      const d = docMap.get(String(r.id))!;
      const hay = `${d.title} ${d.tags}`.toLowerCase();
      const allWords = words.every((w) => hay.includes(w) || (SYNONYMS[w] ?? []).some((s) => hay.includes(s)));
      return { ...d, score: r.score * (allWords ? 2 : 1) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export const searchDocCount = () => {
  getIndex();
  return docMap.size;
};
