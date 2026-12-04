import { ChevronRight, Lightbulb, Stethoscope } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { BookmarkButton } from '../../components/common/BookmarkButton';
import { Blocks } from '../../components/content/BlockRenderer';
import { Flowchart } from '../../components/content/Flowchart';
import { makeRefCtx, RefContext } from '../../components/content/RefContext';
import { ReferenceList } from '../../components/content/ReferenceList';
import { RichText } from '../../components/content/RichText';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { cases, getCase, type CaseStudy } from '../../data/cases';
import { getTopic } from '../../data/registry';
import type { Reference } from '../../types/content';

const JOINTS: { joint: string; title: string }[] = [
  { joint: 'knee', title: 'Knee' },
  { joint: 'hip', title: 'Hip' },
  { joint: 'shoulder', title: 'Shoulder' }
];

function refsFor(c: CaseStudy): Reference[] {
  const seen = new Map<string, Reference>();
  c.refTopics.forEach((id) => getTopic(id)?.references.forEach((r) => !seen.has(r.id) && seen.set(r.id, r)));
  const cited = new Set([...JSON.stringify(c).matchAll(/\[ref:([^\]|]+)/g)].map((m) => m[1].trim()));
  return [...seen.values()].filter((r) => cited.has(r.id));
}

function CaseView({ c }: { c: CaseStudy }) {
  const [started, setStarted] = useState(false);
  const refs = refsFor(c);
  return (
    <RefContext.Provider value={makeRefCtx(refs)}>
      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-300/20 dark:bg-amber-300/5">
        <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300"><Stethoscope size={14} aria-hidden /> In the OPD</p>
        <p className="mt-2 text-[16px] leading-relaxed">{c.vignette}</p>
        <p className="mt-3 text-[16px] font-bold leading-snug text-navy dark:text-white">{c.ask}</p>
      </section>
      {!started ? (
        <button type="button" onClick={() => setStarted(true)} className="mt-4 w-full rounded-2xl bg-navy py-3.5 text-[15px] font-semibold text-white dark:bg-teal dark:text-navy-2">
          Think first, then walk through it
        </button>
      ) : (
        <>
          <Flowchart title="Decide step by step" root={c.flow} />
          <section className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 dark:border-indigo-400/20 dark:bg-indigo-400/10">
            <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300"><Lightbulb size={14} aria-hidden /> Take home</p>
            <ul className="mt-2 space-y-1.5">
              {c.takeaways.map((t) => <li key={t} className="text-[15px] leading-snug">• <RichText text={t} /></li>)}
            </ul>
          </section>
          <h3 className="mb-2 mt-5 px-1 text-[13px] font-bold uppercase tracking-wider muted">Read more</h3>
          <Blocks blocks={[{ type: 'related', topicIds: c.topicIds }]} />
          <h3 className="mb-2 mt-5 px-1 text-[13px] font-bold uppercase tracking-wider muted">References</h3>
          <ReferenceList refs={refs} />
        </>
      )}
    </RefContext.Provider>
  );
}

export default function Cases() {
  const { id } = useParams();
  if (id) {
    const c = getCase(id);
    if (!c) return <Navigate to="/cases" replace />;
    return (
      <>
        <PageHeader title={c.title} subtitle="Case" back="/cases" actions={<BookmarkButton kind="case" targetId={c.id} title={c.title} subtitle="OPD case" path={`/cases/${c.id}`} />} />
        <Page><CaseView key={c.id} c={c} /></Page>
      </>
    );
  }
  return (
    <>
      <PageHeader title="OPD cases" subtitle="Think it through, step by step" back="/" />
      <Page>
        <p className="mb-4 text-[14px] leading-relaxed muted">Real-life OPD scenarios. Read the case, decide what you would do, then walk through the decision one step at a time. Every step carries its book page.</p>
        <div className="space-y-5">
          {JOINTS.map(({ joint, title }) => {
            const list = cases.filter((c) => c.joint === joint);
            if (!list.length) return null;
            return (
              <section key={joint}>
                <h2 className="mb-2 px-1 text-[13px] font-bold uppercase tracking-wider muted">{title}</h2>
                <div className="card divide-y divide-slate-100 dark:divide-white/5">
                  {list.map((c) => (
                    <Link key={c.id} to={`/cases/${c.id}`} className="flex items-center gap-3 px-4 py-3">
                      <Stethoscope size={17} className="shrink-0 text-amber-600 dark:text-amber-300" aria-hidden />
                      <span className="flex-1">
                        <span className="block text-[15px] font-semibold leading-snug">{c.title}</span>
                        <span className="block text-[12.5px] muted">{c.tags.join(' · ')}</span>
                      </span>
                      <ChevronRight size={17} className="muted" aria-hidden />
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </Page>
    </>
  );
}
