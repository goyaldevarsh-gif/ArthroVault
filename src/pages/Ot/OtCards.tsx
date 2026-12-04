import { AlertTriangle, ChevronDown, ChevronRight, ClipboardList, Hammer, Layers, ListOrdered, Route as RouteIcon, ShieldAlert } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { BookmarkButton } from '../../components/common/BookmarkButton';
import { Blocks } from '../../components/content/BlockRenderer';
import { makeRefCtx, RefContext } from '../../components/content/RefContext';
import { RichText } from '../../components/content/RichText';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { getTopic } from '../../data/registry';
import type { Block, Topic } from '../../types/content';
import { sortedSections } from '../../utils/topic';
import { OT_GROUPS } from '../../data/ot';

/** Where the approach or portals for each joint are described in full. */
const APPROACH_TOPIC: Record<string, string> = {
  hip: 'hip-surgical-approaches',
  knee: 'knee-surgical-approaches',
  shoulder: 'diagnostic-shoulder-arthroscopy'
};

const SETUP = /position|set-?up|approach|exposure|portal/i;
const SIZING = /siz|implant|graft|anchor|stem|cup|liner|tunnel|length|fixation|insert|component|augment|defect/i;
const PITFALL = /pitfall|danger|avoid|complication/i;

type Card = {
  plan?: Block;
  setup: Block[];
  steps: { title: string; detail?: string; from: string }[];
  sizing: Block[];
  pitfalls: Block[];
  complications: string[];
  keyBlocks: Block[];
};

function capOf(b: Block) {
  return b.type === 'table' ? `${b.caption ?? ''} ${b.headers.join(' ')}` : '';
}

export function buildCard(t: Topic): Card {
  const secs = sortedSections(t);
  const ov = secs.find((s) => s.kind === 'overview');
  const plan = ov?.blocks.find((b) => b.type === 'explain') ?? ov?.blocks.find((b) => b.type === 'paragraph');
  const tech = secs.filter((s) => s.kind === 'technique');
  const card: Card = { plan, setup: [], steps: [], sizing: [], pitfalls: [], complications: [], keyBlocks: [] };

  // Set-up and approach: everything under a technique heading about position/approach/portals, plus portal/position tables anywhere.
  tech.forEach((s) => {
    let inSetup = false;
    s.blocks.forEach((b) => {
      if (b.type === 'heading') inSetup = SETUP.test(b.text);
      else if (inSetup && b.type !== 'image' && b.type !== 'steps') card.setup.push(b);
    });
  });
  secs.forEach((s) =>
    s.blocks.forEach((b) => {
      if (b.type === 'table' && SETUP.test(b.caption ?? '') && !card.setup.includes(b)) card.setup.push(b);
    })
  );

  // Key steps: every steps list in the technique section (management as a fallback).
  const stepSecs = tech.some((s) => s.blocks.some((b) => b.type === 'steps')) ? tech : secs.filter((s) => s.kind === 'management');
  stepSecs.forEach((s) => {
    let head = s.title;
    s.blocks.forEach((b) => {
      if (b.type === 'heading') head = b.text;
      if (b.type === 'steps') b.steps.forEach((st) => card.steps.push({ ...st, from: b.title ?? head }));
    });
  });

  // Implants and sizing.
  secs.forEach((s) =>
    s.blocks.forEach((b) => {
      if (b.type !== 'table' || card.setup.includes(b)) return;
      if (s.kind === 'implants' || ((s.kind === 'technique' || s.kind === 'management') && SIZING.test(capOf(b)) && !PITFALL.test(capOf(b)))) card.sizing.push(b);
    })
  );

  // Pitfalls: warnings from technique/management/complications, technique pearls, and pitfall tables.
  secs.forEach((s) =>
    s.blocks.forEach((b) => {
      if (b.type === 'warning' && ['technique', 'management', 'complications', 'implants'].includes(s.kind)) card.pitfalls.push(b);
      else if (b.type === 'pearl' && s.kind === 'technique') card.pitfalls.push(b);
      else if (b.type === 'table' && s.kind === 'technique' && /pitfall/i.test(b.caption ?? '')) card.pitfalls.push(b);
    })
  );

  secs.forEach((s) =>
    s.blocks.forEach((b) => {
      if (b.type === 'complications') b.items.forEach((c) => card.complications.push(c.name));
    })
  );
  // No step lists: show the technique (or management) text itself, minus what is already on the card.
  if (card.steps.length === 0) {
    const used = new Set<Block>([...card.setup, ...card.sizing, ...card.pitfalls]);
    const src = tech.length ? tech : secs.filter((s) => s.kind === 'management');
    src.forEach((s) => s.blocks.forEach((b) => {
      if (!used.has(b) && ['heading', 'bullets', 'numbered', 'paragraph', 'table', 'flowchart'].includes(b.type)) card.keyBlocks.push(b);
    }));
  }
  return card;
}

function Part({ icon, title, count, open: initial = true, children }: { icon: ReactNode; title: string; count?: number; open?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(initial);
  return (
    <section className="card overflow-hidden">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-2.5 px-4 py-3 text-left">
        <span className="text-teal-dark dark:text-teal">{icon}</span>
        <h3 className="flex-1 text-[16px] font-bold text-navy dark:text-white">{title}</h3>
        {count !== undefined && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[12px] font-semibold muted dark:bg-white/10">{count}</span>}
        <ChevronDown size={18} className={`muted transition ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && <div className="border-t border-slate-100 px-4 pb-4 pt-3 dark:border-white/5">{children}</div>}
    </section>
  );
}

function StepList({ steps }: { steps: Card['steps'] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  let last = '';
  return (
    <ol className="space-y-1">
      {steps.map((s, i) => {
        const header = s.from !== last ? s.from : null;
        last = s.from;
        return (
          <li key={i}>
            {header && <p className="mb-1 mt-3 text-[12px] font-bold uppercase tracking-wider muted first:mt-0"><RichText text={header} /></p>}
            <button type="button" onClick={() => setOpenIdx(openIdx === i ? null : i)} className="flex w-full items-start gap-2.5 rounded-lg px-1 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-white/5" aria-expanded={openIdx === i}>
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal/15 text-[11.5px] font-bold text-teal-dark dark:text-teal">{i + 1}</span>
              <span className="flex-1 text-[15px] font-semibold leading-snug"><RichText text={s.title} /></span>
              {s.detail && <ChevronDown size={16} className={`mt-1 shrink-0 muted transition ${openIdx === i ? 'rotate-180' : ''}`} aria-hidden />}
            </button>
            {openIdx === i && s.detail && <p className="ml-8 pb-1 text-[14px] leading-relaxed muted"><RichText text={s.detail} /></p>}
          </li>
        );
      })}
    </ol>
  );
}

function OtCard({ t }: { t: Topic }) {
  const c = buildCard(t);
  const approach = APPROACH_TOPIC[t.joint];
  return (
    <RefContext.Provider value={makeRefCtx(t.references)}>
      <div className="space-y-3">
        {c.plan && (
          <Part icon={<ClipboardList size={18} />} title="The plan in one look">
            <Blocks blocks={[c.plan]} />
          </Part>
        )}
        <Part icon={<RouteIcon size={18} />} title="Set-up, approach, portals" count={c.setup.length || undefined} open={c.setup.length > 0 && c.setup.length < 4}>
          {c.setup.length > 0 && <Blocks blocks={c.setup} />}
          {approach && approach !== t.id && (
            <Link to={`/t/${approach}`} className="mt-2 inline-flex items-center gap-1 text-[14px] font-semibold text-teal-dark dark:text-teal">
              Full {t.category === 'arthroscopy' && t.joint === 'shoulder' ? 'shoulder portals' : `${t.joint} approaches`} <ChevronRight size={15} aria-hidden />
            </Link>
          )}
          {t.joint === 'knee' && t.category === 'arthroscopy' && t.id !== 'knee-arthroscopy-portals' && (
            <Link to="/t/knee-arthroscopy-portals" className="ml-4 mt-2 inline-flex items-center gap-1 text-[14px] font-semibold text-teal-dark dark:text-teal">
              Knee portals <ChevronRight size={15} aria-hidden />
            </Link>
          )}
        </Part>
        {c.steps.length > 0 && (
          <Part icon={<ListOrdered size={18} />} title="Key steps" count={c.steps.length}>
            <p className="mb-2 text-[12.5px] muted">Tap a step for its detail.</p>
            <StepList steps={c.steps} />
          </Part>
        )}
        {c.keyBlocks.length > 0 && (
          <Part icon={<ListOrdered size={18} />} title="Key steps and decisions">
            <Blocks blocks={c.keyBlocks} />
          </Part>
        )}
        {c.sizing.length > 0 && (
          <Part icon={<Layers size={18} />} title="Implants, grafts and sizing" count={c.sizing.length} open={false}>
            <Blocks blocks={c.sizing} />
          </Part>
        )}
        {c.pitfalls.length > 0 && (
          <Part icon={<ShieldAlert size={18} />} title="Pitfalls and pearls" count={c.pitfalls.length}>
            <Blocks blocks={c.pitfalls} />
          </Part>
        )}
        {c.complications.length > 0 && (
          <Part icon={<AlertTriangle size={18} />} title="Consent and watch for" count={c.complications.length} open={false}>
            <ul className="flex flex-wrap gap-1.5">
              {c.complications.map((n) => (
                <li key={n} className="rounded-full bg-slate-100 px-2.5 py-1 text-[13px] font-medium dark:bg-white/10">{n}</li>
              ))}
            </ul>
            <Link to={`/t/${t.id}/complications`} className="mt-2 inline-flex items-center gap-1 text-[14px] font-semibold text-teal-dark dark:text-teal">
              Details <ChevronRight size={15} aria-hidden />
            </Link>
          </Part>
        )}
        <p className="px-1 text-[12.5px] leading-relaxed muted">
          Built from this topic's own text, in the same words and with the same citations. Open the{' '}
          <Link to={`/t/${t.id}`} className="font-semibold text-teal-dark underline dark:text-teal">full topic</Link> for figures and evidence.
        </p>
      </div>
    </RefContext.Provider>
  );
}

export default function OtCards() {
  const { id } = useParams();
  if (id) {
    const t = getTopic(id);
    if (!t || t.contentStatus === 'under-development') return <Navigate to="/ot" replace />;
    return (
      <>
        <PageHeader title={t.shortTitle} subtitle="OT card" back="/ot" actions={<BookmarkButton kind="ot" targetId={t.id} title={`OT card: ${t.shortTitle}`} subtitle="OT card" path={`/ot/${t.id}`} />} />
        <Page>
          <OtCard t={t} />
        </Page>
      </>
    );
  }
  return (
    <>
      <PageHeader title="OT cards" subtitle="Night before the operation" back="/" />
      <Page>
        <p className="mb-4 text-[14px] leading-relaxed muted">One screen per operation: the plan, set-up and approach, key steps, implants and sizing, pitfalls, and what to consent for.</p>
        <div className="space-y-5">
          {OT_GROUPS.map((g) => (
            <section key={g.title}>
              <h2 className="mb-2 px-1 text-[13px] font-bold uppercase tracking-wider muted">{g.title}</h2>
              <div className="card divide-y divide-slate-100 dark:divide-white/5">
                {g.ids.map(getTopic).filter((t): t is Topic => !!t && t.contentStatus !== 'under-development').map((t) => {
                  const c = buildCard(t);
                  return (
                    <Link key={t.id} to={`/ot/${t.id}`} className="flex items-center gap-3 px-4 py-3">
                      <Hammer size={17} className="shrink-0 text-teal-dark dark:text-teal" aria-hidden />
                      <span className="flex-1">
                        <span className="block text-[15px] font-semibold leading-snug">{t.title}</span>
                        <span className="block text-[12.5px] muted">{c.steps.length ? `${c.steps.length} steps` : 'Key decisions'}{c.pitfalls.length ? ` · ${c.pitfalls.length} pitfalls` : ''}</span>
                      </span>
                      <ChevronRight size={17} className="muted" aria-hidden />
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </Page>
    </>
  );
}
