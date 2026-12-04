import { ChevronRight, Hammer, NotebookPen } from 'lucide-react';
import { OT_IDS } from '../../data/ot';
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

  useEffect(() => {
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
        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-teal-light to-white dark:from-[#12303D] dark:to-[#0E2430]">
          <div className="flex items-center gap-4 p-5">
            <div className="min-w-0 flex-1">
              <StatusBadge status={t.contentStatus} />
              <h2 className="mt-2 text-[22px] font-bold leading-tight tracking-tight text-navy dark:text-white">{t.title}</h2>
              {t.description && <p className="mt-2 text-[15px] leading-relaxed text-ink dark:text-slate-300">{t.description}</p>}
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
            {keyBlock && keyBlock.type === 'bullets' && (
              <section className="mt-5" aria-label="Key points">
                <h3 className="mb-2 px-1 text-[13px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">Key points</h3>
                <Blocks blocks={[{ ...keyBlock, title: undefined }]} />
                <Link to={`/quick/${t.id}`} className="mt-2 inline-flex items-center gap-1 px-1 text-[13px] font-semibold text-teal-dark dark:text-teal">
                  Pearls and warnings from this topic <ChevronRight size={15} aria-hidden />
                </Link>
              </section>
            )}
            {OT_IDS.has(t.id) && (
              <Link to={`/ot/${t.id}`} className="mt-4 flex items-center gap-3 rounded-2xl border border-teal/30 bg-teal/5 p-3.5">
                <span className="grid size-9 place-items-center rounded-xl bg-navy text-white"><Hammer size={18} aria-hidden /></span>
                <span className="flex-1">
                  <span className="block text-[15px] font-semibold leading-tight">OT card</span>
                  <span className="block text-[12.5px] muted">Night before OT: plan, steps, sizing, pitfalls</span>
                </span>
                <ChevronRight size={18} className="muted" aria-hidden />
              </Link>
            )}
            <nav aria-label="Topic sections" className="card divider mt-5 overflow-hidden" >
              {sections.map((s) => {
                const Icon = SECTION_ICON[s.kind];
                return (
                  <Link key={s.id} to={`/t/${t.id}/${s.id}`} className="card-row py-3.5">
                    <Icon size={20} strokeWidth={1.8} className="shrink-0 text-navy dark:text-teal" aria-hidden />
                    <span className="flex-1 text-[15px] font-medium">{s.title}</span>
                    {s.status === 'under-development' && <StatusBadge status="under-development" compact />}
                    <ChevronRight size={18} className="muted" aria-hidden />
                  </Link>
                );
              })}
            </nav>
            {t.contentStatus === 'basic' && (
              <p className="mt-4 rounded-xl bg-white p-3 text-[13px] leading-relaxed shadow-card dark:bg-[#12303D]">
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
