import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { TopicRow } from '../../components/cards/TopicRow';
import { SECTION_ICON } from '../../components/content/sectionIcons';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { chapters, getPillar, pillarTopics } from '../../data/registry';
import { assetUrl } from '../../utils/format';
import { useProgress } from '../../services/progress';
import { ACCENT } from '../../utils/accent';
import { chapterContent, PILLAR_ART } from '../../utils/pillar';

export default function Pillar() {
  const { pillarId } = useParams();
  const p = getPillar(pillarId);
  const [view, setViewState] = useState<'topics' | 'chapters'>(() => {
    try {
      return localStorage.getItem('av-pillar-view') === 'chapters' ? 'chapters' : 'topics';
    } catch {
      return 'topics';
    }
  });
  const setView = (v: 'topics' | 'chapters') => {
    setViewState(v);
    try {
      localStorage.setItem('av-pillar-view', v);
    } catch {
      /* ignore */
    }
  };
  const { revised } = useProgress();
  if (!p) return <Navigate to="/" replace />;
  const topics = pillarTopics(p);
  const withContent = topics.filter((t) => t.contentStatus !== 'under-development');
  const rest = topics.filter((t) => t.contentStatus === 'under-development');
  const grouped = new Set<string>();
  const topicGroups = (p.topicGroups ?? []).map((g) => ({
    title: g.title,
    blurb: g.blurb,
    topics: g.ids.map((id) => topics.find((t) => t.id === id)).filter((t): t is NonNullable<typeof t> => !!t)
  }));
  topicGroups.forEach((g) => g.topics.forEach((t) => grouped.add(t.id)));
  const leftovers = topics.filter((t) => !grouped.has(t.id));
  if (leftovers.length || topicGroups.length === 0) topicGroups.push({ title: topicGroups.length ? 'More topics' : 'Topics', blurb: '', topics: leftovers });
  const done = withContent.filter((t) => revised[t.id]).length;
  const accent = ACCENT[p.id] ?? '#14B8A6';
  const R = 26;
  const C = 2 * Math.PI * R;
  const chap = chapters.map((c) => ({ c, n: chapterContent(p, c).count }));

  return (
    <>
      <PageHeader title={p.title} subtitle={p.subtitle} back="/" />
      <Page wide>
        <section className="flex items-center gap-3 rounded-3xl border-b-4 bg-gradient-to-br from-navy to-navy-2 p-4 text-white" style={{ borderBottomColor: accent }}>
          <span className="block h-16 w-24 shrink-0 overflow-hidden rounded-2xl bg-white">
            <img src={assetUrl(PILLAR_ART[p.icon])} alt="" aria-hidden className="h-full w-full object-cover" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[18px] font-bold leading-tight">{p.title}</h2>
            <p className="mt-0.5 text-[13px] text-white/70">{p.subtitle}</p>
            <p className="mt-2 text-[12px] font-semibold uppercase tracking-wider text-teal-light/90">
              {withContent.length} topics{rest.length ? ` · ${rest.length} in development` : ''}
            </p>
          </div>
          <div className="relative ml-auto grid shrink-0 place-items-center" aria-label={`${done} of ${withContent.length} topics revised`}>
            <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden>
              <circle cx="32" cy="32" r={R} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="6" />
              <circle cx="32" cy="32" r={R} fill="none" stroke={accent} strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - done / Math.max(withContent.length, 1))} transform="rotate(-90 32 32)" style={{ transition: 'stroke-dashoffset .6s' }} />
            </svg>
            <span className="absolute text-center leading-none"><span className="block text-[16px] font-bold">{done}</span><span className="text-[9.5px] text-white/60">revised</span></span>
          </div>
        </section>

        <Link to={`/quick/${p.id}`} className="card mt-4 flex items-center gap-3 p-4 transition hover:shadow-card">
          <span className="flex-1">
            <span className="block text-[16px] font-bold text-navy dark:text-white">Quick revision</span>
            <span className="block text-[13px] muted">Key points, pearls and warnings from every topic on one page. For the night before the OT list.</span>
          </span>
          <ChevronRight size={20} className="muted" aria-hidden />
        </Link>

        <div role="tablist" aria-label="Browse by" className="mt-5 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-white/5">
          {([['topics', 'By topic'], ['chapters', 'By chapter (A to Z)']] as const).map(([k, label]) => (
            <button key={k} role="tab" aria-selected={view === k} onClick={() => setView(k)} className={`rounded-xl px-3 py-2 text-[14px] font-semibold transition ${view === k ? 'bg-white text-navy shadow-sm dark:bg-[#12303D] dark:text-white' : 'text-ink-muted dark:text-slate-400'}`}>
              {label}
            </button>
          ))}
        </div>
        {view === 'chapters' ? (
          <>
        <p className="mb-2 mt-1 px-1 text-[13px] muted">Every topic grouped by what you need: examination, imaging, management, technique, rehab.</p>
        <nav aria-label={`${p.title} chapters`} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {chap.map(({ c, n }, i) => {
            const Icon = SECTION_ICON[c.kinds[0] as keyof typeof SECTION_ICON] ?? SECTION_ICON.overview;
            const empty = n === 0;
            return (
              <Link
                key={c.id}
                to={`/p/${p.id}/${c.id}`}
                className={`card flex flex-col gap-2 p-3.5 transition hover:shadow-card ${empty ? 'opacity-70' : ''}`}
              >
                <span className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-light text-navy dark:bg-teal/15 dark:text-teal"><Icon size={19} aria-hidden /></span>
                  <span className="text-[11px] font-semibold muted">{String(i + 1).padStart(2, '0')}</span>
                </span>
                <span className="text-[14px] font-semibold leading-snug">{c.title}</span>
                <span className="text-[12px] leading-snug muted">{c.blurb}</span>
                <span className={`mt-auto text-[12px] font-semibold ${empty ? 'text-[#8a5a12] dark:text-warn' : 'text-teal-dark dark:text-teal'}`}>
                  {empty ? 'Under development' : `${n} ${n === 1 ? 'item' : 'items'}`}
                </span>
              </Link>
            );
          })}
        </nav>

          </>
        ) : (
          <>
        {topicGroups.map((g) => (
          <section key={g.title} className="mt-5">
            <h2 className="h-sec px-1">{g.title}</h2>
            <p className="mb-2 px-1 text-[12px] muted">{g.blurb}</p>
            <div className="card divider overflow-hidden">
              {g.topics.map((t) => <TopicRow key={t.id} t={t} />)}
            </div>
          </section>
        ))}
          </>
        )}
        <Link to="/search" className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-[14px] font-medium dark:border-white/10">
          Search inside {p.short}<ChevronRight size={18} className="muted" aria-hidden />
        </Link>
      </Page>
    </>
  );
}
