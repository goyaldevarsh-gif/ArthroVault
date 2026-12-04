import { Brain, CheckCircle2, ChevronRight, Circle, Hammer, NotebookPen, Sparkles, Stethoscope } from 'lucide-react';
import { TopicViva } from '../../components/quiz/TopicViva';
import { cases } from '../../data/cases';
import { toggleRevised, touchStreak, useProgress } from '../../services/progress';
import { topicAccent } from '../../utils/accent';
import { topicFeatures } from '../../utils/features';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookmarkButton } from '../../components/common/BookmarkButton';
import { EmptyState } from '../../components/common/EmptyState';
import { ShareButton } from '../../components/common/ShareButton';
import { PendingNotice, StatusBadge } from '../../components/common/StatusBadge';
import { Blocks } from '../../components/content/BlockRenderer';
import { makeRefCtx, RefContext } from '../../components/content/RefContext';
import { SECTION_ICON } from '../../components/content/sectionIcons';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { allTopics, getTopic } from '../../data/registry';
import { addRecent, db } from '../../services/database/db';
import { useLiveQuery } from '../../hooks/useLiveQuery';
import { assetUrl, cap, formatDate } from '../../utils/format';
import { sortedSections, topicIllustration } from '../../utils/topic';
import { FileQuestion } from 'lucide-react';

export default function TopicOverview() {
  const { topicId = '' } = useParams();
  const t = getTopic(topicId);
  const { data: notes } = useLiveQuery(() => db.notes.where('linkId').equals(topicId).toArray(), [topicId], []);

  const { revised } = useProgress();
  useEffect(() => {
    if (t) touchStreak();
    if (t) addRecent({ key: `topic:${t.id}`, title: t.title, subtitle: `${cap(t.category)} · ${t.group}`, path: `/t/${t.id}` });
  }, [t]);

  if (!t)
    return (
      <>
        <PageHeader title="Topic not found" />
        <EmptyState icon={FileQuestion} title="This topic does not exist" text="It may have been renamed." action={<Link className="btn-primary" to="/topics">Browse all topics</Link>} />
      </>
    );

  const sections = sortedSections(t);
  const ov = sections.find((x) => x.kind === 'overview');
  const keyBlock = ov?.blocks.find((b) => b.type === 'bullets');
  const f = topicFeatures(t);
  const accent = topicAccent(t);
  const isRevised = !!revised[t.id];
  const tech = sections.find((x) => x.kind === 'technique');
  const clin = sections.find((x) => x.kind === 'clinical');
  const intents = [
    (f.ot || tech) && { to: f.ot ? `/ot/${t.id}` : `/t/${t.id}/${tech!.id}`, label: 'Before OT', sub: f.ot ? 'OT card' : 'Technique', Icon: Hammer },
    clin && { to: `/t/${t.id}/${clin.id}`, label: 'In OPD', sub: 'Exam & work-up', Icon: Stethoscope },
    { to: '#viva', label: 'Viva me', sub: f.mcq ? `${Math.min(f.mcq, 3)} questions` : 'Pearls', Icon: Brain }
  ].filter(Boolean) as { to: string; label: string; sub: string; Icon: typeof Hammer }[];
  const topicCases = cases.filter((c) => c.topicIds.includes(t.id));
  const chips = [f.ot && 'OT card', f.cases && `${f.cases} case${f.cases > 1 ? 's' : ''}`, f.mcq && `${f.mcq} MCQ${f.mcq > 1 ? 's' : ''}`, f.figures && `${f.figures} figure${f.figures > 1 ? 's' : ''}`, f.flows && `${f.flows} flowchart${f.flows > 1 ? 's' : ''}`].filter(Boolean) as string[];
  const related = allTopics.filter((x) => x.id !== t.id && x.joint === t.joint && x.contentStatus !== 'under-development').slice(0, 4);

  return (
    <RefContext.Provider value={makeRefCtx(t.references)}>
      <PageHeader
        title={t.shortTitle}
        subtitle={`${cap(t.category)} · ${t.group}`}
        actions={
          <>
            <BookmarkButton key={t.id} kind="topic" targetId={t.id} title={t.title} subtitle={`${cap(t.category)} · ${t.group}`} path={`/t/${t.id}`} />
            <ShareButton title={t.title} text={t.description} />
          </>
        }
      />
      <Page>
        <section className="overflow-hidden rounded-3xl border-t-4 bg-gradient-to-br from-white to-white dark:from-[#12303D] dark:to-[#0E2430]" style={{ borderTopColor: accent, backgroundImage: `linear-gradient(135deg, ${accent}1F, transparent 70%)` }}>
          <div className="flex items-center gap-4 p-5">
            <div className="min-w-0 flex-1">
              {t.contentStatus === 'under-development' ? <StatusBadge status={t.contentStatus} /> : (
                <span className="flex flex-wrap gap-1.5">
                  {isRevised && <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-bold text-success"><CheckCircle2 size={12} aria-hidden /> Revised</span>}
                  {chips.map((c) => <span key={c} className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: `${accent}1A`, color: accent }}>{c}</span>)}
                </span>
              )}
              <h2 className="mt-2 text-[22px] font-bold leading-tight tracking-tight text-navy dark:text-white">{t.title}</h2>
              {t.description && <p className="mt-2 text-[14.5px] leading-relaxed text-ink dark:text-slate-300">{t.description}</p>}
              {t.lastReviewed && <p className="mt-2 text-[12px] muted">Last reviewed {formatDate(t.lastReviewed)}</p>}
            </div>
            <img src={assetUrl(topicIllustration(t))} alt={`Illustration: ${t.title}`} className="h-16 w-24 shrink-0 rounded-xl bg-white object-contain p-1 sm:h-32 sm:w-48 dark:bg-white/90" />
          </div>
        </section>

        {t.contentStatus === 'under-development' ? (
          <div className="mt-5 space-y-4">
            <PendingNotice note="This topic is listed so you can find it, bookmark it and keep notes. Clinical content will be added only after it is written from verified sources." />
            {related.length > 0 && (
              <>
                <h3 className="h-sec px-1">Related topics with content</h3>
                <Blocks blocks={[{ type: 'related', topicIds: related.map((r) => r.id) }]} />
              </>
            )}
          </div>
        ) : (
          <>
            <nav aria-label="Use this topic for" className="mt-4 grid grid-cols-3 gap-2">
              {intents.map(({ to, label, sub, Icon }) => {
                const cls = 'flex flex-col items-center gap-1 rounded-2xl bg-white p-3 text-center shadow-card transition active:scale-[0.97] dark:bg-[#12303D]';
                const inner = (
                  <>
                    <span className="grid size-10 place-items-center rounded-xl text-white" style={{ background: accent }}><Icon size={20} aria-hidden /></span>
                    <span className="text-[14px] font-bold leading-tight">{label}</span>
                    <span className="text-[11.5px] leading-tight muted">{sub}</span>
                  </>
                );
                return to.startsWith('#') ? (
                  <button key={label} type="button" className={cls} onClick={() => document.getElementById('viva')?.scrollIntoView({ behavior: 'smooth' })}>{inner}</button>
                ) : (
                  <Link key={label} to={to} className={cls}>{inner}</Link>
                );
              })}
            </nav>

            {keyBlock && keyBlock.type === 'bullets' && (
              <section className="mt-5" aria-label="Key points">
                <h3 className="mb-2 px-1 text-[13px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">Key points</h3>
                <Blocks blocks={[{ ...keyBlock, title: undefined }]} />
                <Link to={`/quick/${t.id}`} className="mt-2 inline-flex items-center gap-1 px-1 text-[13px] font-semibold text-teal-dark dark:text-teal">
                  Pearls and warnings from this topic <ChevronRight size={15} aria-hidden />
                </Link>
              </section>
            )}

            {(f.tryIt.length > 0 || topicCases.length > 0) && (
              <div className="mt-4 space-y-2">
                {f.tryIt.map((x) => (
                  <Link key={`${x.sectionId}-${x.index}`} to={`/t/${t.id}/${x.sectionId}?b=${x.index}`} className="flex items-center gap-3 rounded-2xl border-2 border-dashed p-3.5" style={{ borderColor: `${accent}66` }}>
                    <Sparkles size={22} className="shrink-0" style={{ color: accent }} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11.5px] font-bold uppercase tracking-wider" style={{ color: accent }}>Try it</span>
                      <span className="block text-[15px] font-semibold leading-tight">{x.title}</span>
                    </span>
                    <ChevronRight size={18} className="muted" aria-hidden />
                  </Link>
                ))}
                {topicCases.map((c) => (
                  <Link key={c.id} to={`/cases/${c.id}`} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-[#12303D]">
                    <Stethoscope size={22} className="shrink-0 text-teal-dark dark:text-teal" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11.5px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">OPD case</span>
                      <span className="block text-[15px] font-semibold leading-tight">{c.title}</span>
                    </span>
                    <ChevronRight size={18} className="muted" aria-hidden />
                  </Link>
                ))}
              </div>
            )}

            <h3 className="mb-2 mt-6 px-1 text-[13px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">Read in full</h3>
            <nav aria-label="Topic sections" className="grid grid-cols-2 gap-2">
              {sections.map((s) => {
                const Icon = SECTION_ICON[s.kind];
                const pending = s.status === 'under-development';
                return (
                  <Link key={s.id} to={`/t/${t.id}/${s.id}`} className={`flex items-center gap-2.5 rounded-2xl bg-white p-3 shadow-card transition active:scale-[0.97] dark:bg-[#12303D] ${pending ? 'opacity-60' : ''}`}>
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ background: `${accent}1A`, color: accent }}><Icon size={18} strokeWidth={1.9} aria-hidden /></span>
                    <span className="min-w-0 flex-1 text-[13.5px] font-semibold leading-tight">{s.title}</span>
                  </Link>
                );
              })}
            </nav>

            <TopicViva t={t} />

            <button
              type="button"
              onClick={() => toggleRevised(t.id)}
              className={`mt-6 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-[15px] font-bold transition active:scale-[0.98] ${isRevised ? 'bg-success/15 text-success' : 'bg-navy text-white'}`}
              aria-pressed={isRevised}
            >
              {isRevised ? <CheckCircle2 size={20} className="animate-pop" aria-hidden /> : <Circle size={20} aria-hidden />}
              {isRevised ? 'Revised. Tap to undo' : 'Mark this topic as revised'}
            </button>
            {t.contentStatus === 'basic' && (
              <p className="mt-4 px-1 text-[12px] leading-relaxed muted">
                <strong>Basic content:</strong> an original educational summary of established material, referenced at topic level. Sections marked <em>under development</em> are awaiting source verification.
              </p>
            )}
          </>
        )}

        {notes.length > 0 && (
          <section className="mt-5" aria-label="Your notes">
            <h3 className="mb-2 px-1 text-[13px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">Your notes on this topic</h3>
            <div className="card divide-y divide-slate-100 dark:divide-white/5">
              {notes.map((n) => (
                <Link key={n.id} to={`/notes/${n.id}`} className="block px-4 py-3">
                  <span className="block text-[15px] font-semibold leading-snug">{n.title || 'Untitled note'}</span>
                  <span className="mt-0.5 line-clamp-2 block text-[13.5px] muted">{n.body}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
        <Link to={`/notes/new?kind=topic&id=${t.id}`} className="btn-ghost mt-5 w-full border border-slate-200 dark:border-white/10">
          <NotebookPen size={18} /> Add a personal note to this topic
        </Link>
      </Page>
    </RefContext.Provider>
  );
}
