import { AlertTriangle, ChevronRight, ExternalLink, ImageIcon, Lightbulb, Maximize2, Scale, ShieldCheck, Users } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { getTopic } from '../../data/registry';
import type { Block, ComplicationItem, EvidenceKind, RehabPhase, SpecialTest } from '../../types/content';
import { assetUrl } from '../../utils/format';
import { figureSrc } from '../../utils/figures';
import { PendingNotice } from '../common/StatusBadge';
import { Flowchart } from './Flowchart';
import { GapExplorer } from './GapExplorer';
import { GlenoidTrack } from './GlenoidTrack';
import { ScoreCalc } from './ScoreCalc';
import { Lightbox } from './Lightbox';
import { ReferenceList } from './ReferenceList';
import { RichText } from './RichText';
import { useRefs } from './RefContext';

const isFig = (b: Block) => b.type === 'image' && !!b.src && b.kind !== 'placeholder';

function FigureGroup({ run }: { run: Block[] }) {
  const [open, setOpen] = useState(run.length < 3);
  const figs = run as any[];
  return (
    <section className="space-y-3 rounded-2xl border border-teal/30 bg-teal-light/40 p-3 dark:bg-teal/5">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 text-left">
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold">Figures ({run.length})</span>
          <span className="block text-[12.5px] muted">
            {open ? 'In the order the book presents them. Tap a figure to enlarge.' : 'Tap to show the pictures. The steps and tables are below.'}
          </span>
        </span>
        {!open && (
          <span className="flex shrink-0 -space-x-3" aria-hidden>
            {figs.slice(0, 3).map((f, k) => (
              <img key={k} src={assetUrl(figureSrc(f.src))} alt="" loading="lazy" className="h-12 w-12 rounded-lg border-2 border-white bg-white object-cover dark:border-[#12303D]" />
            ))}
          </span>
        )}
        <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold text-teal-dark shadow-sm dark:bg-white/10 dark:text-teal">{open ? 'Hide' : 'Show'}</span>
      </button>
      {open &&
        figs.map((b, k) => <ImageBlock key={k} src={b.src} alt={b.alt} caption={b.caption} kind={b.kind} badge={`Figure ${k + 1} of ${run.length}`} />)}
    </section>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  const out: ReactNode[] = [];
  let i = 0;
  while (i < blocks.length) {
    if (isFig(blocks[i])) {
      let j = i;
      while (j < blocks.length && isFig(blocks[j])) j++;
      const run = blocks.slice(i, j);
      if (run.length >= 2) {
        out.push(<FigureGroup key={i} run={run} />);
        i = j;
        continue;
      }
    }
    out.push(<BlockView key={i} block={blocks[i]} />);
    i++;
  }
  return <div className="reader space-y-4">{out}</div>;
}

const EVIDENCE: Record<EvidenceKind, { label: string; cls: string; Icon: typeof Scale }> = {
  guideline: { label: 'Guideline recommendation', cls: 'border-success/40 bg-success/5', Icon: ShieldCheck },
  evidence: { label: 'Research evidence', cls: 'border-teal/40 bg-teal-light/60 dark:bg-teal/10', Icon: Scale },
  consensus: { label: 'Consensus statement', cls: 'border-navy/30 bg-slate-50 dark:bg-white/5', Icon: Users },
  'expert-opinion': { label: 'Expert opinion', cls: 'border-slate-300 bg-white dark:bg-white/5', Icon: Users }
};

function StepsBlock({ title, steps }: { title?: string; steps: { title: string; detail?: string }[] }) {
  const key = `av-steps:${steps[0]?.title ?? ''}:${steps.length}`;
  const [check, setCheck] = useState(false);
  const [done, setDone] = useState<boolean[]>(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem(key) ?? '[]');
      return steps.map((_, i) => !!v[i]);
    } catch {
      return steps.map(() => false);
    }
  });
  const toggle = (i: number) =>
    setDone((d) => {
      const n = d.map((x, k) => (k === i ? !x : x));
      try {
        sessionStorage.setItem(key, JSON.stringify(n));
      } catch {
        /* ignore */
      }
      return n;
    });
  const reset = () => {
    const n = steps.map(() => false);
    setDone(n);
    try {
      sessionStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  };
  const count = done.filter(Boolean).length;
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <h4 className="flex-1 text-[15px] font-semibold">{title ?? 'Steps'}</h4>
        {steps.length >= 3 && (
          <button type="button" onClick={() => setCheck((c) => !c)} aria-pressed={check} className={`rounded-full border px-3 py-1 text-[12.5px] font-semibold ${check ? 'border-teal bg-teal text-navy-2' : 'border-slate-300 text-ink-muted dark:border-white/20 dark:text-slate-300'}`}>
            {check ? `Checklist ${count}/${steps.length}` : 'Use as checklist'}
          </button>
        )}
        {check && count > 0 && (
          <button type="button" onClick={reset} className="text-[12.5px] font-semibold text-danger">Clear</button>
        )}
      </div>
      <ol className="relative space-y-2.5">
        {steps.map((s, i) => (
          <li key={i} className={`relative flex gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-[#12303D] ${check && done[i] ? 'opacity-60' : ''}`}>
            {check ? (
              <button type="button" onClick={() => toggle(i)} role="checkbox" aria-checked={done[i]} aria-label={`Step ${i + 1} done`} className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-[13px] font-bold ${done[i] ? 'border-teal bg-teal text-navy-2' : 'border-slate-300 text-ink-muted dark:border-white/30'}`}>
                {done[i] ? '✓' : i + 1}
              </button>
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy to-teal-dark text-[13px] font-bold text-white dark:from-teal dark:to-teal-dark dark:text-navy-2">{i + 1}</span>
            )}
            <div className="min-w-0 pt-0.5">
              <p className={`font-semibold leading-snug ${check && done[i] ? 'line-through' : ''}`}><RichText text={s.title.replace(/^(step\s*)?\d+[.:)]\s*/i, '')} /></p>
              {s.detail && <p className="mt-1 text-[14.5px] leading-relaxed muted"><RichText text={s.detail} /></p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function BlockView({ block: b }: { block: Block }) {
  const { refs } = useRefs();
  switch (b.type) {
    case 'paragraph':
      return <p><RichText text={b.text} /></p>;
    case 'heading':
      return <h3 className="flex items-center gap-2 pt-3 text-[18px] font-bold text-navy dark:text-teal"><span className="h-5 w-1 rounded-full bg-teal" aria-hidden />{b.text}</h3>;
    case 'bullets':
      return (
        <div>
          {b.title && <h4 className="mb-2 text-[15px] font-bold text-navy dark:text-teal">{b.title}</h4>}
          <ul className="space-y-2 rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-card dark:border-white/5 dark:bg-[#12303D] dark:shadow-none">
            {b.items.map((it, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-teal" aria-hidden />
                <span><RichText text={it} /></span>
              </li>
            ))}
          </ul>
        </div>
      );
    case 'numbered':
      return (
        <div>
          {b.title && <h4 className="mb-1.5 text-[15px] font-semibold">{b.title}</h4>}
          <ol className="list-decimal space-y-1.5 pl-6 marker:font-semibold marker:text-teal-dark">
            {b.items.map((it, i) => (
              <li key={i}><RichText text={it} /></li>
            ))}
          </ol>
        </div>
      );
    case 'table':
      return (
        <figure className="my-2">
          {b.caption && <figcaption className="mb-2 text-[14px] font-semibold"><RichText text={b.caption} /></figcaption>}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-card dark:border-white/10 dark:shadow-none">
            <table className="w-full border-collapse text-left text-[14px]">
              <thead className="bg-navy text-white dark:bg-teal/20 dark:text-teal">
                <tr>{b.headers.map((h) => <th key={h} scope="col" className="px-3 py-2 font-semibold">{h}</th>)}</tr>
              </thead>
              <tbody className="bg-white dark:bg-[#12303D]">
                {b.rows.map((r, i) => (
                  <tr key={i} className="border-t border-slate-100 align-top odd:bg-white even:bg-slate-50/70 dark:border-white/5 dark:odd:bg-transparent dark:even:bg-white/[0.03]">
                    {r.map((c, j) => (
                      <td key={j} className={`px-3 py-2 leading-snug ${j === 0 ? 'font-semibold text-navy dark:text-teal' : ''}`}><RichText text={c} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {b.note && <p className="mt-1.5 text-[12px] muted"><RichText text={b.note} /></p>}
        </figure>
      );
    case 'image':
      return <ImageBlock src={b.src} alt={b.alt} caption={b.caption} kind={b.kind} search={(b as { search?: string }).search} />;
    case 'pearl':
      return (
        <aside className="flex gap-3 rounded-2xl border border-teal/30 border-l-4 border-l-teal bg-gradient-to-r from-teal-light to-white p-4 shadow-card dark:from-teal/15 dark:to-transparent dark:shadow-none" aria-label="Clinical pearl">
          <Lightbulb size={19} className="mt-0.5 shrink-0 text-teal-dark dark:text-teal" aria-hidden />
          <div className="text-[15px] leading-relaxed">
            <p className="text-[12px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">{b.title ?? 'Clinical pearl'}</p>
            <p><RichText text={b.text} /></p>
          </div>
        </aside>
      );
    case 'warning':
      return (
        <aside className="flex gap-3 rounded-2xl border border-danger/25 border-l-4 border-l-danger bg-gradient-to-r from-danger/10 to-white p-4 shadow-card dark:to-transparent dark:shadow-none" role="note" aria-label="Warning">
          <AlertTriangle size={19} className="mt-0.5 shrink-0 text-danger" aria-hidden />
          <div className="text-[15px] leading-relaxed">
            <p className="text-[12px] font-bold uppercase tracking-wider text-danger">{b.title ?? 'Important'}</p>
            <p><RichText text={b.text} /></p>
          </div>
        </aside>
      );
    case 'flowchart':
      return <Flowchart title={b.title} root={b.root} source={b.source} />;
    case 'gapExplorer':
      return <GapExplorer title={b.title} note={b.note} cells={b.cells} />;
    case 'glenoidTrack':
      return <GlenoidTrack title={b.title} note={b.note} groups={b.groups} />;
    case 'scoreCalc':
      return <ScoreCalc title={b.title} intro={b.intro} items={b.items} bands={b.bands} note={b.note} />;
    case 'explain':
      return (
        <aside className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-4 shadow-card dark:border-indigo-400/20 dark:from-indigo-400/10 dark:to-transparent dark:shadow-none" aria-label="In plain words">
          <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300"><Lightbulb size={14} aria-hidden /> {b.title ?? 'In plain words'}</p>
          <p className="mt-1.5 text-[15.5px] leading-relaxed"><RichText text={b.text} /></p>
          {b.points && b.points.length > 0 && (
            <ul className="mt-2.5 space-y-1.5">
              {b.points.map((pt, i) => (
                <li key={i} className="flex gap-2 text-[14.5px] leading-relaxed">
                  <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" aria-hidden />
                  <span><RichText text={pt} /></span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      );
    case 'steps':
      return <StepsBlock title={b.title} steps={b.steps} />;
    case 'tests':
      return <div className="space-y-3">{b.tests.map((t) => <TestCard key={t.name} t={t} />)}</div>;
    case 'complications':
      return <div className="space-y-3">{b.items.map((c) => <ComplicationCard key={c.name} c={c} />)}</div>;
    case 'rehab':
      return <RehabTimeline phases={b.phases} />;
    case 'evidence': {
      const e = EVIDENCE[b.kind];
      return (
        <aside className={`rounded-xl border p-4 ${e.cls}`}>
          <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-ink-muted dark:text-slate-300">
            <e.Icon size={14} aria-hidden /> {e.label}
          </p>
          <p className="mt-0.5 text-[13px] font-semibold">{b.source}</p>
          <p className="mt-1.5"><RichText text={b.text} /></p>
        </aside>
      );
    }
    case 'citation':
      return <ReferenceList refs={refs} filter={b.refIds} />;
    case 'link':
      if (b.url.startsWith('#/'))
        return (
          <Link to={b.url.slice(1)} className="card flex items-center gap-3 p-4 hover:ring-1 hover:ring-teal">
            <ChevronRight size={18} className="shrink-0 text-teal-dark dark:text-teal" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{b.label}</span>
              {b.note && <span className="block text-[13px] muted">{b.note}</span>}
            </span>
          </Link>
        );
      return (
        <a href={b.url} target="_blank" rel="noopener noreferrer" className="card flex items-center gap-3 p-4 hover:ring-1 hover:ring-teal">
          <ExternalLink size={18} className="shrink-0 text-teal-dark dark:text-teal" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{b.label}</span>
            {b.note && <span className="block text-[13px] muted">{b.note}</span>}
          </span>
        </a>
      );
    case 'related':
      return (
        <div className="card divider overflow-hidden">
          {b.topicIds.map((id) => {
            const t = getTopic(id);
            if (!t) return null;
            return (
              <Link key={id} to={`/t/${id}`} className="card-row">
                <span className="flex-1 text-[15px] font-medium">{t.title}</span>
                <ChevronRight size={18} className="muted" aria-hidden />
              </Link>
            );
          })}
        </div>
      );
    case 'pending':
      return <PendingNotice note={b.note} />;
  }
}

function ImageBlock({ src, alt, caption, kind, badge, search }: { src?: string; alt: string; caption: string; kind: 'illustrative' | 'placeholder' | 'book'; badge?: string; search?: string }) {
  const [open, setOpen] = useState(false);
  if (!src || kind === 'placeholder')
    return (
      <figure className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-white px-4 py-8 text-center dark:border-white/10 dark:bg-white/[0.03]">
        <ImageIcon size={28} className="muted" aria-hidden />
        <figcaption className="text-[14px] font-medium">{caption}</figcaption>
        {search ? (
          <>
            <a href={`https://radiopaedia.org/search?lang=us&q=${encodeURIComponent(search)}`} target="_blank" rel="noopener noreferrer" className="btn-primary !py-2 text-[13px]">
              See real cases on Radiopaedia <ExternalLink size={14} aria-hidden />
            </a>
            <p className="text-[11.5px] muted">Opens in your browser (needs internet). Radiopaedia cases are shared under CC BY-NC-SA 3.0; credit the contributor named on each case. Not copied into this app.</p>
          </>
        ) : (
          <p className="text-[12px] muted">Image placeholder. No patient images are shown here.</p>
        )}
      </figure>
    );
  const url = assetUrl(figureSrc(src));
  return (
    <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10">
      <button onClick={() => setOpen(true)} className="group relative block w-full" aria-label={`Enlarge: ${alt}`}>
        <img src={url} alt={alt} loading="lazy" className="mx-auto max-h-96 max-w-full object-contain p-3" />
        {badge && <span className="absolute left-2 top-2 rounded-full bg-navy/80 px-2 py-0.5 text-[11px] font-semibold text-white">{badge}</span>}
        <span className="absolute right-2 top-2 rounded-full bg-navy/80 p-1.5 text-white opacity-80 group-hover:opacity-100"><Maximize2 size={14} /></span>
      </button>
      <figcaption className="border-t border-slate-100 px-4 py-2.5 text-[13px] dark:border-white/5 dark:bg-[#12303D]">
        <RichText text={caption} />
        <span className="mt-0.5 block text-[11px] muted">{kind === 'book' ? 'Figure reproduced from the cited book for personal reference.' : 'Illustration — not to scale, not a patient image.'}</span>
      </figcaption>
      {open && <Lightbox src={url} alt={alt} caption={caption} onClose={() => setOpen(false)} />}
    </figure>
  );
}

function Field({ label, children, tone }: { label: string; children: React.ReactNode; tone?: 'danger' }) {
  return (
    <div>
      <dt className={`text-[12px] font-bold uppercase tracking-wider ${tone === 'danger' ? 'text-danger' : 'text-ink-muted dark:text-slate-400'}`}>{label}</dt>
      <dd className="mt-0.5 text-[15px] leading-relaxed">{children}</dd>
    </div>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1">
      {items.map((x, i) => (
        <li key={i} className="flex gap-2"><span className="mt-[0.65em] h-1 w-1 shrink-0 rounded-full bg-slate-400" aria-hidden /><span><RichText text={x} /></span></li>
      ))}
    </ul>
  );
}

function TestCard({ t }: { t: SpecialTest }) {
  return (
    <details className="card group overflow-hidden" open>
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-semibold">
        <span className="flex-1">{t.name}</span>
        <ChevronRight size={18} className="muted transition-transform group-open:rotate-90" aria-hidden />
      </summary>
      <dl className="grid gap-3 border-t border-slate-100 px-4 py-3 dark:border-white/5 sm:grid-cols-2">
        <Field label="Purpose"><RichText text={t.purpose} /></Field>
        <Field label="How to perform"><RichText text={t.howTo} /></Field>
        <Field label="Positive finding"><RichText text={t.positive} /></Field>
        <Field label="Clinical significance"><RichText text={t.significance} /></Field>
        {t.limitations && <Field label="Limitations"><RichText text={t.limitations} /></Field>}
      </dl>
    </details>
  );
}

function ComplicationCard({ c }: { c: ComplicationItem }) {
  return (
    <details className="card group overflow-hidden">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3">
        <AlertTriangle size={17} className="shrink-0 text-danger" aria-hidden />
        <span className="flex-1 font-semibold">{c.name}</span>
        <ChevronRight size={18} className="muted transition-transform group-open:rotate-90" aria-hidden />
      </summary>
      <dl className="grid gap-3 border-t border-slate-100 px-4 py-3 dark:border-white/5 sm:grid-cols-2">
        {c.definition && <Field label="Definition"><RichText text={c.definition} /></Field>}
        {c.riskFactors && <Field label="Risk factors"><List items={c.riskFactors} /></Field>}
        {c.presentation && <Field label="Clinical presentation"><List items={c.presentation} /></Field>}
        {c.diagnosis && <Field label="Diagnosis"><List items={c.diagnosis} /></Field>}
        {c.prevention && <Field label="Prevention"><List items={c.prevention} /></Field>}
        {c.management && <Field label="Management" tone="danger"><List items={c.management} /></Field>}
        {c.revision && <Field label="Revision considerations"><List items={c.revision} /></Field>}
        {c.evidence && <Field label="Relevant evidence"><RichText text={c.evidence} /></Field>}
      </dl>
    </details>
  );
}

function RehabTimeline({ phases }: { phases: RehabPhase[] }) {
  return (
    <div>
      <ol className="relative space-y-4 border-l-2 border-teal/40 pl-5">
        {phases.map((p) => (
          <li key={p.phase} className="relative">
            <span className="absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full border-2 border-teal bg-white dark:bg-[#0B1C26]" aria-hidden />
            <p className="font-semibold">{p.phase}{p.timing && <span className="ml-2 text-[13px] font-medium text-teal-dark dark:text-teal">{p.timing}</span>}</p>
            <dl className="mt-1.5 space-y-2">
              {p.goals && <Field label="Goals"><List items={p.goals} /></Field>}
              {p.weightBearing && <Field label="Weight-bearing"><RichText text={p.weightBearing} /></Field>}
              {p.rom && <Field label="Range of motion"><RichText text={p.rom} /></Field>}
              {p.exercises && <Field label="Exercises"><List items={p.exercises} /></Field>}
              {p.criteria && <Field label="Criteria to progress"><List items={p.criteria} /></Field>}
            </dl>
          </li>
        ))}
      </ol>
      <aside className="mt-4 rounded-xl bg-warn/10 p-3 text-[13px]">
        <strong>Surgeon-specific instructions and individual patient factors take precedence.</strong> Timelines are typical ranges from cited sources, not a prescription.
      </aside>
    </div>
  );
}
