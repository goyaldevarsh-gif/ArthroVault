import { ChevronRight } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { TopicRow } from '../../components/cards/TopicRow';
import { SECTION_ICON } from '../../components/content/sectionIcons';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { chapters, getPillar, pillarTopics } from '../../data/registry';
import { assetUrl } from '../../utils/format';
import { chapterContent, PILLAR_ART } from '../../utils/pillar';

export default function Pillar() {
  const { pillarId } = useParams();
  const p = getPillar(pillarId);
  if (!p) return <Navigate to="/" replace />;
  const topics = pillarTopics(p);
  const withContent = topics.filter((t) => t.contentStatus !== 'under-development');
  const rest = topics.filter((t) => t.contentStatus === 'under-development');
  const chap = chapters.map((c) => ({ c, n: chapterContent(p, c).count }));

  return (
    <>
      <PageHeader title={p.title} subtitle={p.subtitle} back="/" />
      <Page wide>
        <section className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-navy to-navy-2 p-5 text-white">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5">
            <img src={assetUrl(PILLAR_ART[p.icon])} alt="" aria-hidden className="h-full w-full rounded-xl object-cover" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[20px] font-bold leading-tight">{p.title}</h2>
            <p className="mt-0.5 text-[13px] text-white/70">{p.subtitle}</p>
            <p className="mt-2 text-[12px] font-semibold uppercase tracking-wider text-teal-light/90">
              {withContent.length} topics with content · {rest.length} in development
            </p>
          </div>
        </section>

        <h2 className="h-sec mb-2 mt-6 px-1">A to Z: pick a chapter</h2>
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

        <h2 className="h-sec mb-2 mt-7 px-1">Topics</h2>
        <div className="card divider overflow-hidden">
          {[...withContent, ...rest].map((t) => <TopicRow key={t.id} t={t} />)}
        </div>
        <Link to="/search" className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-[14px] font-medium dark:border-white/10">
          Search inside {p.short}<ChevronRight size={18} className="muted" aria-hidden />
        </Link>
      </Page>
    </>
  );
}
