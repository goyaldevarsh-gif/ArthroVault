import { Bell, Bookmark, ChevronRight, Clock, NotebookPen, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { LogoLockup } from '../../components/common/Logo';
import { useLiveQuery } from '../../hooks/useLiveQuery';
import { pillars } from '../../data/registry';
import { db } from '../../services/database/db';
import { PILLAR_ART } from '../../utils/pillar';
import { assetUrl, greeting } from '../../utils/format';

const SECONDARY = [
  { to: '/classifications', title: 'Classifications', sub: 'Scores · Grading', icon: 'classifications' },
  { to: '/papers', title: 'Guidelines & Papers', sub: 'AAOS · ICM · ESSKA', icon: 'papers' }
];

export default function Home() {
  const nav = useNavigate();
  const { data: recent } = useLiveQuery(() => db.recent.orderBy('viewedAt').reverse().limit(5).toArray(), [], []);
  const { data: counts } = useLiveQuery(async () => ({ b: await db.bookmarks.count(), n: await db.notes.count() }), [], { b: 0, n: 0 });

  return (
    <div className="mx-auto max-w-3xl px-4 pb-6 sm:px-6">
      <header className="sticky top-0 z-20 -mx-4 flex items-center justify-between border-b border-slate-200/70 bg-bg px-4 pb-3 pt-[calc(env(safe-area-inset-top)+12px)] dark:border-white/5 dark:bg-[#0B1C26] sm:-mx-6 sm:px-6 lg:hidden">
        <LogoLockup />
        <Link to="/settings" className="icon-btn" aria-label="Settings and updates"><Bell size={22} className="text-navy dark:text-white" /></Link>
      </header>
      <section className="mt-3 rounded-3xl bg-gradient-to-br from-navy to-navy-2 p-5 text-white lg:mt-6">
        <h1 className="text-[22px] font-bold tracking-tight">{greeting()}</h1>
        <p className="mt-0.5 text-[14px] text-white/70">Search a condition, procedure, implant or topic</p>
        <button
          onClick={() => nav('/search')}
          className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-left text-[15px] text-ink-muted shadow-sm"
          aria-label="Open search"
        >
          <Search size={20} className="text-navy" aria-hidden />
          Search a condition, procedure, implant or topic...
        </button>
      </section>

      <nav aria-label="Main areas" className="mt-5 grid grid-cols-2 gap-3">
        {pillars.map((p) => (
          <Link key={p.id} to={`/p/${p.id}`} className="group flex flex-col items-center rounded-2xl bg-teal-light px-3 py-4 text-center transition hover:shadow-card dark:bg-[#12303D]">
            <span className="block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-white dark:bg-[#EEF5F7]">
              <img src={assetUrl(PILLAR_ART[p.icon])} alt="" aria-hidden className="h-full w-full object-cover" />
            </span>
            <span className="mt-2.5 text-[15px] font-semibold leading-tight text-navy dark:text-white">{p.title}</span>
            <span className="mt-1 text-[12px] leading-snug muted">{p.subtitle}</span>
            <span className="mt-2.5 h-1 w-6 rounded-full bg-teal transition-all group-hover:w-10" aria-hidden />
          </Link>
        ))}
      </nav>
      <nav aria-label="Reference" className="mt-3 grid grid-cols-2 gap-3">
        {SECONDARY.map(({ to, title, sub, icon }) => (
          <Link key={to} to={to} className="card flex items-center gap-3 p-3">
            <img src={assetUrl(`brand/tile-${icon}.webp`)} alt="" aria-hidden width={36} height={36} className="h-9 w-9 object-contain dark:hidden" />
            <img src={assetUrl(`brand/tile-${icon}-dark.webp`)} alt="" aria-hidden width={36} height={36} className="hidden h-9 w-9 object-contain dark:block" />
            <span className="min-w-0"><span className="block text-[14px] font-semibold leading-tight">{title}</span><span className="block truncate text-[12px] muted">{sub}</span></span>
          </Link>
        ))}
      </nav>

      <section className="mt-7" aria-labelledby="recent-h">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="recent-h" className="text-[16px] font-semibold">Recently viewed</h2>
          <Link to="/topics" className="text-[13px] font-semibold text-teal-dark dark:text-teal">All topics</Link>
        </div>
        {recent.length ? (
          <div className="card divider overflow-hidden">
            {recent.map((r) => (
              <Link key={r.key} to={r.path} className="card-row">
                <Clock size={17} className="shrink-0 muted" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{r.title}</span>
                  {r.subtitle && <span className="block truncate text-[12px] muted">{r.subtitle}</span>}
                </span>
                <ChevronRight size={18} className="muted" aria-hidden />
              </Link>
            ))}
          </div>
        ) : (
          <div className="card p-4 text-[14px] muted">Topics you open will appear here. Try <Link className="font-semibold text-teal-dark dark:text-teal" to="/t/primary-tka">Primary TKA</Link> or <Link className="font-semibold text-teal-dark dark:text-teal" to="/t/acl-reconstruction">ACL Reconstruction</Link>.</div>
        )}
      </section>

      <section className="mt-7 grid grid-cols-2 gap-3" aria-label="Quick access">
        <Link to="/saved" className="card flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-light text-navy dark:bg-teal/15 dark:text-teal"><Bookmark size={20} /></span>
          <span><span className="block font-semibold">Bookmarks</span><span className="text-[12px] muted">{counts.b} saved</span></span>
        </Link>
        <Link to="/notes" className="card flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-light text-navy dark:bg-teal/15 dark:text-teal"><NotebookPen size={20} /></span>
          <span><span className="block font-semibold">Notes</span><span className="text-[12px] muted">{counts.n} notes</span></span>
        </Link>
      </section>
    </div>
  );
}
