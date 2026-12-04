// Content validator. Run with `npm run validate-content`.
// Checks that every topic, classification, literature and library file is
// well-formed and that every citation, internal link and related topic resolves.
// It does not judge clinical accuracy: that is the reviewer's job.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data');
const errors = [];
const warnings = [];
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const files = (dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((f) => f.endsWith('.json')).map((f) => join(root, dir, f)) : []);

const catalog = read(join(root, 'catalog.json'));
const catalogIds = new Set(Object.values(catalog).flat().flatMap((g) => g.topics.map((t) => t.id)));
const topics = [...files('arthroplasty'), ...files('arthroscopy')].map((p) => ({ p, t: read(p) }));
const topicIds = new Set([...catalogIds, ...topics.map(({ t }) => t.id)]);
const classifications = files('classifications').map((p) => ({ p, c: read(p) }));
const classIds = new Set(classifications.map(({ c }) => c.id));
const literature = [...files('guidelines'), ...files('papers')].flatMap((p) => read(p).map((l) => ({ p, l })));
const litIds = new Set(literature.map(({ l }) => l.id));
const library = files('library').flatMap((p) => read(p).map((e) => ({ p, e })));
const libIds = new Set(library.map(({ e }) => `${e.kind}/${e.id}`));

const STATUSES = ['complete', 'basic', 'under-development'];
const refIdsIn = (obj) =>
  [...JSON.stringify(obj).matchAll(/\[ref:([^\]]+)\]/g)].flatMap((m) => m[1].split(',').map((x) => x.split('|')[0].trim()));

function checkShape(where, b) {
  if (b.type === 'steps') b.steps.forEach((st, i) => { if (!st.title || ('text' in st && !('detail' in st))) errors.push(`${where}: steps[${i}] needs title and "detail" (not "text")`); });
  if (b.type === 'rehab') b.phases.forEach((ph, i) => ['goals', 'exercises', 'criteria'].forEach((k) => { if (k in ph && !Array.isArray(ph[k])) errors.push(`${where}: rehab phase ${i} "${k}" must be an array`); }));
  if (b.type === 'table') b.rows.forEach((r, i) => { if (r.length !== b.headers.length) errors.push(`${where}: table row ${i} has ${r.length} cells for ${b.headers.length} headers`); });
  if (['pearl', 'warning', 'paragraph', 'heading'].includes(b.type) && typeof (b.text ?? '') !== 'string') errors.push(`${where}: ${b.type} text must be a string`);
}

function checkLinks(where, blocks) {
  for (const b of blocks ?? []) {
    checkShape(where, b);
    if (b.type === 'related') b.topicIds.forEach((id) => topicIds.has(id) || errors.push(`${where}: related topic "${id}" does not exist`));
    if (b.type === 'link' && b.url.startsWith('#/')) {
      const [, kind, id, sub] = b.url.split('/');
      const ok =
        (kind === 't' && topicIds.has(id)) ||
        (kind === 'classifications' && (!id || classIds.has(id))) ||
        (kind === 'papers' && (!id || litIds.has(id))) ||
        (kind === 'library' && libIds.has(`${id}/${sub}`)) ||
        ['search', 'atlas', 'topics'].includes(kind);
      if (!ok) errors.push(`${where}: internal link "${b.url}" does not resolve`);
    }
    if (b.type === 'link' && /^https?:\/\//.test(b.url) === false && !b.url.startsWith('#/')) errors.push(`${where}: link "${b.url}" is neither https nor internal`);
    if (b.type === 'image' && b.kind === 'illustrative' && !b.src) errors.push(`${where}: illustrative image without src`);
  }
}

function checkRefs(where, obj, refs) {
  const known = new Set(refs.map((r) => r.id));
  for (const id of refIdsIn(obj)) if (!known.has(id)) errors.push(`${where}: cites [ref:${id}] but it is not in references`);
  for (const r of refs) {
    if (!r.id || !r.citation || typeof r.verified !== 'boolean') errors.push(`${where}: reference ${r.id ?? '?'} is missing id, citation or verified`);
    if (r.doi && !/^10\.\d{4,9}\/\S+$/.test(r.doi)) errors.push(`${where}: reference ${r.id} has a malformed DOI`);
  }
}

for (const { p, t } of topics) {
  const w = p.replace(root, '');
  if (!catalogIds.has(t.id)) warnings.push(`${w}: topic "${t.id}" is not listed in catalog.json`);
  for (const k of ['id', 'title', 'shortTitle', 'category', 'joint', 'group', 'sections', 'references', 'contentStatus', 'tags'])
    if (t[k] === undefined) errors.push(`${w}: missing "${k}"`);
  if (!STATUSES.includes(t.contentStatus)) errors.push(`${w}: bad contentStatus`);
  const sids = new Set();
  for (const s of t.sections ?? []) {
    if (sids.has(s.id)) errors.push(`${w}: duplicate section id ${s.id}`);
    sids.add(s.id);
    if (!s.blocks?.length) errors.push(`${w}: section ${s.id} has no blocks`);
    checkLinks(`${w}#${s.id}`, s.blocks);
    for (const b of s.blocks) if (b.type === 'evidence' && b.refIds) b.refIds.forEach((id) => t.references.some((r) => r.id === id) || errors.push(`${w}#${s.id}: evidence refId "${id}" not in references`));
  }
  checkRefs(w, t.sections, t.references ?? []);
}

for (const { p, c } of classifications) {
  const w = p.replace(root, '');
  if (!c.reference) errors.push(`${w}: classification has no reference`);
  if (!c.grades?.length) errors.push(`${w}: classification has no grades`);
  (c.relatedTopicIds ?? []).forEach((id) => topicIds.has(id) || errors.push(`${w}: related topic "${id}" does not exist`));
}

const seenLit = new Set();
for (const { p, l } of literature) {
  const w = `${p.replace(root, '')}:${l.id}`;
  if (seenLit.has(l.id)) errors.push(`${w}: duplicate literature id`);
  seenLit.add(l.id);
  if (!/^https:\/\//.test(l.url)) errors.push(`${w}: url must be https`);
  if (l.doi && !/^10\.\d{4,9}\/\S+$/.test(l.doi)) errors.push(`${w}: malformed DOI`);
  if (l.verification !== 'metadata+findings' && (l.keyMessage || l.design)) errors.push(`${w}: findings shown but verification is "${l.verification}"`);
  (l.relatedTopicIds ?? []).forEach((id) => topicIds.has(id) || errors.push(`${w}: related topic "${id}" does not exist`));
}

for (const { p, e } of library) {
  const w = `${p.replace(root, '')}:${e.id}`;
  checkLinks(w, e.blocks);
  checkRefs(w, e.blocks, e.references ?? []);
  (e.relatedTopicIds ?? []).forEach((id) => topicIds.has(id) || errors.push(`${w}: related topic "${id}" does not exist`));
}


// Cases: citations must resolve against the references of the topics they draw on.
const topicById = new Map(topics.map(({ t }) => [t.id, t]));
const cases = files('cases').map((p) => ({ p, c: read(p) }));
for (const { p, c } of cases) {
  const where = `cases/${c.id}`;
  if (!c.id || !c.title || !c.vignette || !c.flow) errors.push(`${where}: needs id, title, vignette and flow`);
  const known = new Set((c.refTopics ?? []).flatMap((id) => {
    const t = topicById.get(id);
    if (!t) errors.push(`${where}: refTopics has unknown topic ${id}`);
    return t ? t.references.map((r) => r.id) : [];
  }));
  for (const id of refIdsIn(c)) if (!known.has(id)) errors.push(`${where}: cites [ref:${id}] but no refTopic lists it`);
  for (const id of c.topicIds ?? []) if (!topicIds.has(id)) errors.push(`${where}: links unknown topic ${id}`);
}

// Quiz: every question needs a valid answer and its citations must resolve against its topic.
const mcqPath = join(root, 'quiz', 'mcq.json');
const mcq = existsSync(mcqPath) ? read(mcqPath) : [];
const seenQ = new Set();
for (const x of mcq) {
  const where = `quiz/${x.id}`;
  if (seenQ.has(x.id)) errors.push(`${where}: duplicate id`);
  seenQ.add(x.id);
  const t = topicById.get(x.topicId);
  if (!t) { errors.push(`${where}: unknown topic ${x.topicId}`); continue; }
  if (!Array.isArray(x.options) || x.options.length < 2 || !(x.answer >= 0 && x.answer < x.options.length)) errors.push(`${where}: bad options or answer`);
  if (!refIdsIn(x).length) errors.push(`${where}: explanation has no citation`);
  const known = new Set(t.references.map((r) => r.id));
  for (const id of refIdsIn(x)) if (!known.has(id)) errors.push(`${where}: cites [ref:${id}] not in ${t.id}`);
}

const written = topics.length;
console.log(`Topics with content: ${written} of ${catalogIds.size} in the catalog`);
console.log(`Cases: ${cases.length} · Quiz questions: ${mcq.length}`);
console.log(`Classifications: ${classifications.length} · Literature: ${literature.length} · Library: ${library.length}`);
warnings.forEach((m) => console.warn('warn  ' + m));
errors.forEach((m) => console.error('error ' + m));
if (errors.length) {
  console.error(`\n${errors.length} error(s)`);
  process.exit(1);
}
console.log('Content OK');
