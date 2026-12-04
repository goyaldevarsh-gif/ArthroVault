import { Bell, Brain, ChevronRight, Clock, Flame, Hammer, Lightbulb, PlayCircle, Search, Sparkles, Stethoscope } from 'lucide-react';
import { useState } from 'react';

const TOOLS = [
  { to: '/ot', title: 'OT cards', sub: 'Night before OT', Icon: Hammer },
  { to: '/cases', title: 'OPD cases', sub: 'Decide step by step', Icon: Stethoscope },
  { to: '/test', title: 'Self-test', sub: 'MCQ + picture quiz', Icon: Brain }
];
import { Link, useNavigate } from 'react-router-dom';
import { LogoLockup } from '../../components/common/Logo';
import { useLiveQuery } from '../../hooks/useLiveQuery';
import { pillars, pillarTopics } from '../../data/registry';
import { Blocks } from '../../components/content/BlockRenderer';
import { makeRefCtx, RefContext } from '../../components/content/RefContext';
import { McqCard } from '../../components/quiz/McqCard';
import { isDue, loadSrs, MCQ } from '../../data/quiz';
import { dayNo, useProgress } from '../../services/progress';
import { ACCENT } from '../../utils/accent';
import { mcqOfDay, pearlOfDay } from '../../utils/daily';
import { db } from '../../services/database/db';
import { PILLAR_ART } from '../../utils/pillar';
import { assetUrl, greeting } from '../../utils/format';

const SECONDARY = [
  { to: '/classifications', title: 'Classifications', sub: 'Scores · Grading', icon: 'classifications' },
  { to: '/papers', title: 'Guidelines & Papers', sub: 'AAOS · ICM · ESSKA', icon: 'papers' }
];

const TINT: Record<string, string> = {
  'hip-arthroplasty': 'border-sky-200 from-sky-50 to-sky-100/70 dark:border-sky-400/20 dark:from-sky-400/10 dark:to-sky-400/5',
  'knee-arthroplasty': 'border-indigo-200 from-indigo-50 to-indigo-100/70 dark:border-indigo-400/20 dark:from-indigo-400/10 dark:to-indigo-400/5',
  'knee-arthroscopy': 'border-teal-200 from-teal-50 to-emerald-100/70 dark:border-teal-400/20 dark:from-teal-400/10 dark:to-teal-400/5',
  'shoulder-arthroscopy': 'border-amber-200 from-amber-50 to-orange-100/70 dark:border-amber-400/20 dark:from-amber-400/10 dark:to-amber-400/5',
  default: 'border-teal-200 from-teal-50 to-teal-100/70'
};

const QOTD = 'av-qotd';
function useQotd() {
  const [picked, setPicked] = useState<number | null>(() => {
    try {
      const v = JSON.parse(localStorage.getItem(QOTD) ?? 'null');
      return v && v.day === dayNo() ? v.picked : null;
    } catch {
      return null;
    }
  });
  const pick = (k: number) => {
    setPicked(k);
    try { localStorage.setItem(QOTD, JSON.stringify({ day: dayNo(), picked: k })); } catch { /* ignore */ }
  };
  return [picked, pick] as const;
}

function TodayPearl() {
  const p = pearlOfDay();
  if (!p) return null;
  const warn = p.block.type === 'warning';
  return (
    <section className="card overflow-hidden p-0">
      <div className="flex items-center gap-2 px-4 pt-3.5">
        <Lightbulb size={16} className={warn ? 'text-warn' : 'text-teal-dark dark:text-teal'} aria-hidden />
        <p className="flex-1 text-[12px] font-bold uppercase tracking-wider muted">{warn ? 'Watch out today' : 'Pearl of the day'}</p>
      </div>
      <div className="px-3 pb-1 pt-2">
        <RefContext.Provider value={makeRefCtx(p.topic.references)}>
          <Blocks blocks={[p.block]} />
        </RefContext.Provider>
      </div>
      <Link to={`/t/${p.topic.id}/${p.sectionId}`} className="flex items-center gap-1 border-t border-slate-100 px-4 py-2.5 text-[13px] font-semibold text-teal-dark dark:border-white/5 dark:text-teal">
        <span className="min-w-0 flex-1 truncate">From {p.topic.shortTitle} · {p.sectionTitle}</span>
        <ChevronRight size={15} aria-hidden />
      </Link>
    </section>
  );
}

export default function Home() {
  const nav = useNavigate();
  const { data: recent } = useLiveQuery(() => db.recent.orderBy('viewedAt').reverse().limit(6).toArray(), [], []);
  const { revised, streak } = useProgress();
  const [qPicked, qPick] = useQotd();
  const q = mcqOfDay();
  const srs = loadSrs();
  const started = Object.keys(srs).length > 0;
  const due = MCQ.filter((x) => isDue(srs, x.id)).length;
  const last = recent[0];

  return (
    <div className="mx-auto max-w-3xl px-4 pb-6 sm:px-6">
      <header className="sticky top-0 z-20 -mx-4 flex items-center justify-between border-b border-slate-200/70 bg-bg px-4 pb-3 pt-[calc(env(safe-area-inset-top)+22px)] dark:border-white/5 dark:bg-[#0B1C26] sm:-mx-6 sm:px-6 lg:hidden">
        <LogoLockup />
        <Link to="/settings" className="icon-btn" aria-label="Settings and updates"><Bell size={22} className="text-navy dark:text-white" /></Link>
      </header>
      <section className="mt-3 rounded-3xl bg-gradient-to-br from-navy to-navy-2 p-5 text-white lg:mt-6">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="text-[22px] font-bold tracking-tight">{greeting()}</h1>
            <p className="mt-0.5 text-[14px] text-white/70">Hip · Knee · Shoulder. From OPD to OT.</p>
          </div>
          <Link to="/test" className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-bold ${streak.count ? 'bg-amber-400/20 text-amber-300' : 'bg-white/10 text-white/80'}`} aria-label={streak.count ? `${streak.count} day streak` : 'Start a streak today'}>
            <Flame size={16} className={streak.count ? 'fill-amber-400 text-amber-400' : ''} aria-hidden />
            {streak.count ? `${streak.count} day${streak.count > 1 ? 's' : ''}` : 'Day 1?'}
          </Link>
        </div>
        <button
          onClick={() => nav('/search')}
          className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left text-[15px] text-ink-muted shadow-sm"
          aria-label="Open search"
        >
          <Search size={20} className="text-navy" aria-hidden />
          Search topics, tests, portals
        </button>
      </section>

      {last && (
        <Link to={last.path} className="mt-3 flex items-center gap-3 rounded-2xl border border-teal/30 bg-white p-3.5 shadow-card animate-rise dark:bg-[#12303D]">
          <PlayCircle size={30} className="shrink-0 text-teal" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-[11.5px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">Continue</span>
            <span className="block truncate text-[15px] font-semibold leading-tight">{last.title}</span>
            {last.subtitle && <span className="block truncate text-[12.5px] muted">{last.subtitle}</span>}
          </span>
          <ChevronRight size={18} className="muted" aria-hidden />
        </Link>
      )}

      <nav aria-label="Study tools" className="mt-3 grid grid-cols-3 gap-2">
        {TOOLS.map(({ to, title, sub, Icon }) => (
          <Link key={to} to={to} className="card relative flex flex-col items-center gap-1.5 p-3 text-center transition active:scale-[0.97]">
            {to === '/test' && started && due > 0 && <span className="absolute right-2 top-2 rounded-full bg-danger px-1.5 text-[11px] font-bold leading-[18px] text-white">{due}</span>}
            <span className="grid size-10 place-items-center rounded-xl bg-teal/15 text-teal-dark dark:text-teal"><Icon size={20} aria-hidden /></span>
            <span className="text-[14px] font-semibold leading-tight">{title}</span>
            <span className="text-[11.5px] leading-tight muted">{sub}</span>
          </Link>
        ))}
      </nav>

      <section className="mt-6 space-y-3" aria-labelledby="today-h">
        <h2 id="today-h" className="px-1 text-[16px] font-semibold">Today</h2>
        <TodayPearl />
        {q && (
          <div className="card p-4">
            <p className="mb-2 flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider muted"><Brain size={15} className="text-teal-dark dark:text-teal" aria-hidden /> Question of the day</p>
            <McqCard bare x={q} picked={qPicked} onPick={qPick} />
            {qPicked !== null && <Link to="/test" className="btn-primary mt-3 w-full">{started ? `Keep going: ${due} due for revision` : 'Start your first 10-question round'}</Link>}
          </div>
        )}
      </section>

      <h2 className="mb-2 mt-6 px-1 text-[16px] font-semibold">Your four areas</h2>
      <nav aria-label="Main areas" className="grid grid-cols-2 gap-3">
        {pillars.map((p) => {
          const ts = pillarTopics(p).filter((t) => t.contentStatus !== 'under-development');
          const done = ts.filter((t) => revised[t.id]).length;
          const col = ACCENT[p.id] ?? '#14B8A6';
          return (
          <Link key={p.id} to={`/p/${p.id}`} className={`group flex flex-col items-center rounded-2xl border bg-gradient-to-b px-3 py-3 text-center shadow-card transition active:scale-[0.98] ${TINT[p.id] ?? TINT.default}`}>
            <span className="block aspect-[16/9] w-full overflow-hidden rounded-xl bg-white dark:bg-[#EEF5F7]">
              <img src={assetUrl(PILLAR_ART[p.icon])} alt="" aria-hidden className="h-full w-full object-cover" />
            </span>
            <span className="mt-2.5 text-[15px] font-semibold leading-tight text-navy dark:text-white">{p.title}</span>
            <span className="mt-1 text-[12px] leading-snug muted">{p.subtitle}</span>
            <span className="mt-2.5 block h-1.5 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10" aria-hidden>
              <span className="block h-full rounded-full transition-all" style={{ width: `${Math.max(4, (done / Math.max(ts.length, 1)) * 100)}%`, background: col }} />
            </span>
            <span className="mt-1 text-[11.5px] font-semibold" style={{ color: col }}>{done}/{ts.length} revised</span>
          </Link>
          );
        })}
      </nav>
      <Link to="/ask" className="mt-3 flex items-center gap-3 rounded-2xl border border-teal/30 bg-gradient-to-r from-teal-light/70 to-white p-3.5 shadow-card dark:from-teal/10 dark:to-transparent">
        <span className="grid size-10 place-items-center rounded-xl bg-navy text-white"><Sparkles size={20} aria-hidden /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold leading-tight">Ask ArthroVault</span>
          <span className="block text-[12px] muted">AI that answers only from your topics, with the book page</span>
        </span>
        <ChevronRight size={18} className="muted" aria-hidden />
      </Link>
      <nav aria-label="Reference" className="mt-3 grid grid-cols-2 gap-3">
        {SECONDARY.map(({ to, title, sub, icon }) => (
          <Link key={to} to={to} className="card flex items-center gap-3 p-3">
            <img src={assetUrl(`brand/tile-${icon}.webp`)} alt="" aria-hidden width={36} height={36} className="h-9 w-9 object-contain dark:hidden" />
            <img src={assetUrl(`brand/tile-${icon}-dark.webp`)} alt="" aria-hidden width={36} height={36} className="hidden h-9 w-9 object-contain dark:block" />
            <span className="min-w-0"><span className="block text-[14px] font-semibold leading-tight">{title}</span><span className="block truncate text-[12px] muted">{sub}</span></span>
          </Link>
        ))}
      </nav>

      {recent.length !== 1 && (
      <section className="mt-7" aria-labelledby="recent-h">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="recent-h" className="text-[16px] font-semibold">Recently viewed</h2>
          <Link to="/topics" className="text-[13px] font-semibold text-teal-dark dark:text-teal">All topics</Link>
        </div>
        {recent.length > 1 ? (
          <div className="card divider overflow-hidden">
            {recent.slice(1).map((r) => (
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
      )}

    </div>
  );
}
