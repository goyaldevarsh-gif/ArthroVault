import { Brain, CheckCircle2, ChevronRight, Image as ImageIcon, RotateCcw, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { makeRefCtx, RefContext } from '../../components/content/RefContext';
import { RichText } from '../../components/content/RichText';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import mcqJson from '../../data/quiz/mcq.json';
import { allTopics, getTopic } from '../../data/registry';
import { figureSrc } from '../../utils/figures';
import { assetUrl } from '../../utils/format';

type Mcq = { id: string; area: string; topicId: string; q: string; options: string[]; answer: number; why: string; img?: string };
const MCQ = mcqJson as Mcq[];

const AREAS: { id: string; title: string }[] = [
  { id: 'hip', title: 'Hip arthroplasty' },
  { id: 'knee-arthroplasty', title: 'Knee arthroplasty' },
  { id: 'knee-arthroscopy', title: 'Knee arthroscopy' },
  { id: 'shoulder', title: 'Shoulder arthroscopy' }
];

// ---- Spaced revision (Leitner boxes), kept on this device only ----
const SRS_KEY = 'av-srs';
const INTERVAL_DAYS = [0, 1, 3, 7, 16, 35];
type Srs = Record<string, { box: number; due: number }>;
const loadSrs = (): Srs => {
  try { return JSON.parse(localStorage.getItem(SRS_KEY) ?? '{}'); } catch { return {}; }
};
const saveSrs = (s: Srs) => {
  try { localStorage.setItem(SRS_KEY, JSON.stringify(s)); } catch { /* ignore */ }
};
const isDue = (s: Srs, id: string) => !s[id] || s[id].due <= Date.now();
function record(id: string, right: boolean) {
  const s = loadSrs();
  const box = right ? Math.min((s[id]?.box ?? 0) + 1, INTERVAL_DAYS.length - 1) : 0;
  s[id] = { box, due: Date.now() + INTERVAL_DAYS[box] * 86400000 };
  saveSrs(s);
}

// ---- Picture quiz built from the book figures and their own captions ----
// Figures whose printed book text could not be cropped away would give the answer, so they are left out.
const QUIZ_SKIP = new Set(['figures/book/campbell-hip-3-141.webp', 'figures/book/campbell-hip-3-166.webp']);
const cleanCap = (c: string) =>
  c.replace(/\[ref:[^\]]+\]/g, '').replace(/^(Campbell\s+)?Fig(ure)?\.?\s*[\w.-]+\.?\s*/i, '').replace(/\*\*/g, '').trim();

function imageQuestions(): Mcq[] {
  const pool: { topicId: string; cat: string; src: string; cap: string; raw: string }[] = [];
  allTopics.forEach((t) =>
    t.sections.forEach((s) =>
      s.blocks.forEach((b) => {
        if (b.type === 'image' && b.kind === 'book' && b.src && !QUIZ_SKIP.has(b.src)) {
          const cap = cleanCap(b.caption);
          if (cap.length > 12 && cap.length < 160) pool.push({ topicId: t.id, cat: t.category, src: b.src, cap, raw: b.caption });
        }
      })
    )
  );
  return pool.map((p, i) => {
    const others = pool.filter((o) => o.cat === p.cat && o.topicId !== p.topicId && o.cap !== p.cap);
    const picks: string[] = [];
    let seed = i * 7919;
    while (picks.length < 3 && others.length) {
      seed = (seed * 9301 + 49297) % 233280;
      const c = others[seed % others.length].cap;
      if (!picks.includes(c)) picks.push(c);
    }
    const answer = (i * 13) % (picks.length + 1);
    const options = [...picks];
    options.splice(answer, 0, p.cap);
    const ref = p.raw.match(/\[ref:[^\]]+\]/)?.[0] ?? '';
    return { id: `img:${p.src}`, area: 'image', topicId: p.topicId, q: 'What does this picture show?', options, answer, why: `${p.cap} ${ref}`, img: p.src };
  });
}

function shuffle<T>(a: T[]) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function Session({ questions, onExit }: { questions: Mcq[]; onExit: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= questions.length;
  if (done)
    return (
      <div className="card p-5 text-center">
        <p className="text-[13px] font-bold uppercase tracking-wider muted">Session done</p>
        <p className="mt-2 text-[40px] font-bold text-navy dark:text-white">{score}/{questions.length}</p>
        <p className="mt-1 text-[14px] muted">Wrong answers come back tomorrow; right ones come back later and later.</p>
        <button type="button" onClick={onExit} className="btn-primary mt-4 w-full">Back to self-test</button>
      </div>
    );
  const x = questions[i];
  const t = getTopic(x.topicId);
  const answered = picked !== null;
  const choose = (k: number) => {
    if (answered) return;
    setPicked(k);
    const right = k === x.answer;
    if (right) setScore((s) => s + 1);
    record(x.id, right);
  };
  return (
    <RefContext.Provider value={makeRefCtx(t?.references ?? [])}>
      <div className="mb-3 flex items-center gap-3">
        <div className="h-2 flex-1 rounded-full bg-slate-100 dark:bg-white/10"><div className="h-2 rounded-full bg-teal transition-all" style={{ width: `${(i / questions.length) * 100}%` }} /></div>
        <span className="text-[13px] font-semibold muted">{i + 1}/{questions.length}</span>
      </div>
      <section className="card p-4">
        {x.img && <img src={assetUrl(figureSrc(x.img))} alt="Quiz figure" className="mb-3 max-h-[300px] w-full rounded-xl bg-white object-contain" />}
        <p className="text-[17px] font-bold leading-snug text-navy dark:text-white">{x.q}</p>
        <div className="mt-3 space-y-2">
          {x.options.map((o, k) => {
            const state = !answered ? '' : k === x.answer ? 'border-success bg-success/10' : k === picked ? 'border-danger bg-danger/10' : 'opacity-60';
            return (
              <button key={k} type="button" onClick={() => choose(k)} disabled={answered} className={`flex w-full items-start gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 text-left text-[15px] leading-snug dark:border-white/10 ${state}`}>
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-100 text-[12px] font-bold dark:bg-white/10">{String.fromCharCode(65 + k)}</span>
                <span className="flex-1">{o}</span>
                {answered && k === x.answer && <CheckCircle2 size={18} className="shrink-0 text-success" aria-hidden />}
                {answered && k === picked && k !== x.answer && <XCircle size={18} className="shrink-0 text-danger" aria-hidden />}
              </button>
            );
          })}
        </div>
        {answered && (
          <div className="mt-3 rounded-xl bg-slate-50 p-3 dark:bg-white/5">
            <p className="text-[12px] font-bold uppercase tracking-wider" style={{ color: picked === x.answer ? '#1BA39C' : '#E5484D' }}>{picked === x.answer ? 'Correct' : 'Not quite'}</p>
            <p className="mt-1 text-[14.5px] leading-relaxed"><RichText text={x.why} /></p>
            {t && <Link to={`/t/${t.id}`} className="mt-2 inline-flex items-center gap-1 text-[13.5px] font-semibold text-teal-dark dark:text-teal">Read: {t.shortTitle} <ChevronRight size={14} aria-hidden /></Link>}
          </div>
        )}
      </section>
      {answered && (
        <button type="button" onClick={() => { setI(i + 1); setPicked(null); }} className="btn-primary mt-3 w-full">
          {i + 1 < questions.length ? 'Next question' : 'See score'}
        </button>
      )}
    </RefContext.Provider>
  );
}

export default function SelfTest() {
  const [session, setSession] = useState<Mcq[] | null>(null);
  const [tick, setTick] = useState(0);
  const images = useMemo(imageQuestions, []);
  const srs = useMemo(loadSrs, [tick]);
  const due = MCQ.filter((x) => isDue(srs, x.id));
  const seen = MCQ.filter((x) => srs[x.id]).length;
  const start = (qs: Mcq[]) => setSession(shuffle(qs).slice(0, 10));

  if (session)
    return (
      <>
        <PageHeader title="Self-test" subtitle={`${session.length} questions`} back="/test" />
        <Page><Session key={session.map((q) => q.id).join()} questions={session} onExit={() => { setSession(null); setTick(tick + 1); }} /></Page>
      </>
    );

  return (
    <>
      <PageHeader title="Self-test" subtitle="MCQs, picture quiz, spaced revision" back="/" />
      <Page>
        <button type="button" onClick={() => start(due.length ? due : MCQ)} className="flex w-full items-center gap-3 rounded-2xl bg-navy p-4 text-left text-white">
          <span className="grid size-11 place-items-center rounded-xl bg-white/10"><Brain size={22} aria-hidden /></span>
          <span className="flex-1">
            <span className="block text-[16px] font-bold">Today's revision</span>
            <span className="block text-[13px] text-white/75">{due.length} due · {seen} of {MCQ.length} seen · 10 per round</span>
          </span>
          <ChevronRight size={20} aria-hidden />
        </button>
        <h2 className="mb-2 mt-5 px-1 text-[13px] font-bold uppercase tracking-wider muted">By area</h2>
        <div className="grid grid-cols-2 gap-2">
          {AREAS.map((a) => {
            const qs = MCQ.filter((x) => x.area === a.id);
            return (
              <button key={a.id} type="button" onClick={() => start(qs)} className="card p-3 text-left">
                <span className="block text-[14.5px] font-semibold leading-tight">{a.title}</span>
                <span className="mt-1 block text-[12.5px] muted">{qs.length} questions</span>
              </button>
            );
          })}
        </div>
        <button type="button" onClick={() => start(images)} className="card mt-3 flex w-full items-center gap-3 p-4 text-left">
          <span className="grid size-10 place-items-center rounded-xl bg-teal/15 text-teal-dark dark:text-teal"><ImageIcon size={20} aria-hidden /></span>
          <span className="flex-1">
            <span className="block text-[15px] font-semibold">Picture quiz</span>
            <span className="block text-[12.5px] muted">{images.length} book figures: X-ray, approach and arthroscopy views</span>
          </span>
          <ChevronRight size={18} className="muted" aria-hidden />
        </button>
        <button type="button" onClick={() => { saveSrs({}); setTick(tick + 1); }} className="mt-4 inline-flex items-center gap-1.5 px-1 text-[13px] font-semibold muted">
          <RotateCcw size={14} aria-hidden /> Reset revision progress
        </button>
        <p className="mt-3 px-1 text-[12.5px] leading-relaxed muted">Every answer is explained with its book page. Spaced revision: a right answer comes back after 1, 3, 7, 16, then 35 days; a wrong one comes back the same day. Progress stays on this phone.</p>
      </Page>
    </>
  );
}
