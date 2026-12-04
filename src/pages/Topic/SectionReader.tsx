import { ArrowLeft, ChevronLeft, ChevronRight, List, NotebookPen } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { SectionBody } from '../../components/content/SectionBody';
import { touchStreak } from '../../services/progress';
import { topicAccent } from '../../utils/accent';
import { BookmarkButton } from '../../components/common/BookmarkButton';
import { ShareButton } from '../../components/common/ShareButton';
import { PendingNotice } from '../../components/common/StatusBadge';
import { makeRefCtx, RefContext } from '../../components/content/RefContext';
import { ReferenceList } from '../../components/content/ReferenceList';
import { SECTION_ICON } from '../../components/content/sectionIcons';
import { getTopic } from '../../data/registry';
import { useLiveQuery } from '../../hooks/useLiveQuery';
import { addRecent, db } from '../../services/database/db';
import { cap } from '../../utils/format';
import { citedRefIds, sortedSections } from '../../utils/topic';

export default function SectionReader() {
  const { topicId = '', sectionId = '' } = useParams();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const focus = params.get('b') !== null ? Number(params.get('b')) : undefined;
  const t = getTopic(topicId);
  const tabsRef = useRef<HTMLDivElement>(null);
  const sections = t ? sortedSections(t) : [];
  const idx = sections.findIndex((s) => s.id === sectionId);
  const s = sections[idx];

  const { data: notes } = useLiveQuery(
    () => db.notes.where('linkId').equals(topicId).filter((n) => n.linkSectionId === sectionId).toArray(),
    [topicId, sectionId],
    []
  );

  useEffect(() => {
    if (t && s) touchStreak();
    if (t && s) addRecent({ key: `topic:${t.id}`, title: t.title, subtitle: `${cap(t.category)} · ${s.title}`, path: `/t/${t.id}/${s.id}` });
    tabsRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [t, s]);

  if (!t) return <Navigate to="/topics" replace />;
  if (!s) return <Navigate to={`/t/${t.id}`} replace />;

  const prev = sections[idx - 1];
  const next = sections[idx + 1];
  const refs = s.kind === 'evidence' ? t.references.map((r) => r.id) : citedRefIds(s);
  const Icon = SECTION_ICON[s.kind];

  return (
    <RefContext.Provider value={makeRefCtx(t.references)}>
      <header className="safe-top sticky top-0 z-20 border-b border-slate-200/70 bg-bg dark:border-white/5 dark:bg-[#0B1C26]">
        <div className="mx-auto flex max-w-5xl items-center gap-1 px-2 py-2 sm:px-4">
          <button className="icon-btn" onClick={() => (window.history.state && window.history.state.idx > 0 ? nav(-1) : nav(`/t/${t.id}`))} aria-label={`Back to ${t.shortTitle} overview`}>
            <ArrowLeft size={22} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-medium muted">{t.shortTitle}</p>
            <h1 className="truncate text-[16px] font-semibold leading-tight">{s.title}</h1>
          </div>
          <BookmarkButton key={s.id} kind="section" targetId={t.id} sectionId={s.id} title={`${t.shortTitle} — ${s.title}`} subtitle={t.title} path={`/t/${t.id}/${s.id}`} />
          <ShareButton title={`${t.title}: ${s.title}`} />
        </div>
        <div ref={tabsRef} className="no-scrollbar mx-auto flex max-w-5xl gap-1.5 overflow-x-auto px-4 pb-2.5 lg:hidden" role="navigation" aria-label="Sections">
          {sections.map((x) => (
            <Link key={x.id} to={`/t/${t.id}/${x.id}`} replace aria-current={x.id === s.id ? 'page' : undefined} className={`chip ${x.id === s.id ? 'chip-active' : ''}`}>
              {x.title}
            </Link>
          ))}
        </div>
      </header>

      <div className="mx-auto flex max-w-5xl gap-8 px-4 py-5 sm:px-6">
        <aside className="sticky top-20 hidden h-fit w-56 shrink-0 lg:block" aria-label="Table of contents">
          <p className="h-sec mb-2 flex items-center gap-1.5 text-[11px]"><List size={13} /> Contents</p>
          <nav className="flex flex-col">
            {sections.map((x) => {
              const XI = SECTION_ICON[x.kind];
              return (
                <Link key={x.id} to={`/t/${t.id}/${x.id}`} replace aria-current={x.id === s.id ? 'page' : undefined} className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] ${x.id === s.id ? 'bg-teal-light font-semibold text-navy dark:bg-teal/15 dark:text-teal' : 'text-ink hover:bg-white dark:text-slate-300 dark:hover:bg-white/5'}`}>
                  <XI size={15} aria-hidden /> {x.title}
                </Link>
              );
            })}
          </nav>
        </aside>

        <article className="min-w-0 max-w-3xl flex-1 pb-28">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: `${topicAccent(t)}1A`, color: topicAccent(t) }}><Icon size={19} /></span>
            <h2 className="text-[21px] font-bold tracking-tight text-navy dark:text-white">{s.title}</h2>
          </div>

          {s.status === 'under-development' && s.blocks.length === 0 ? <PendingNotice /> : <SectionBody key={s.id} blocks={s.blocks} accent={topicAccent(t)} focus={focus} />}

          {refs.length > 0 && (
            <section className="mt-8" aria-labelledby="refs-h">
              <h3 id="refs-h" className="h-sec mb-3">{s.kind === 'evidence' ? 'All references for this topic' : 'References cited in this section'}</h3>
              <ReferenceList refs={t.references} filter={refs} />
            </section>
          )}

          <section className="mt-8 rounded-2xl border border-slate-200 p-4 dark:border-white/10" aria-labelledby="notes-h">
            <div className="flex items-center justify-between">
              <h3 id="notes-h" className="flex items-center gap-2 font-semibold"><NotebookPen size={17} /> My notes</h3>
              <Link to={`/notes/new?kind=section&id=${t.id}&sec=${s.id}`} className="text-[13px] font-semibold text-teal-dark dark:text-teal">+ Add note</Link>
            </div>
            {notes.length === 0 ? (
              <p className="mt-1 text-[13px] muted">No notes on this section yet.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {notes.map((n) => (
                  <li key={n.id}>
                    <Link to={`/notes/${n.id}`} className="block rounded-xl bg-white p-3 text-[14px] shadow-card dark:bg-[#12303D]">
                      <span className="font-semibold">{n.title || 'Untitled note'}</span>
                      <span className="mt-0.5 line-clamp-2 block muted">{n.body}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <p className="mt-6 text-[12px] muted">Educational reference only. Not a substitute for clinical judgement, institutional protocols or patient-specific decision-making.</p>
        </article>
      </div>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t border-slate-200/80 bg-white dark:border-white/5 dark:bg-[#0E2430] lg:left-64" aria-label="Previous and next section">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2">
          {prev ? (
            <Link to={`/t/${t.id}/${prev.id}`} replace className="btn-ghost min-w-0 flex-1 justify-start">
              <ChevronLeft size={18} className="shrink-0" /><span className="truncate">{prev.title}</span>
            </Link>
          ) : <span className="flex-1" />}
          {next ? (
            <Link to={`/t/${t.id}/${next.id}`} replace className="btn-primary min-w-0 flex-1 justify-end">
              <span className="truncate">{next.title}</span><ChevronRight size={18} className="shrink-0" />
            </Link>
          ) : (
            <Link to={`/t/${t.id}`} className="btn-ghost flex-1 justify-end">Back to overview</Link>
          )}
        </div>
      </nav>
    </RefContext.Provider>
  );
}
