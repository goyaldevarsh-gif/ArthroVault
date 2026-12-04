import { Brain, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { topicMcqs } from '../../data/quiz';
import type { Topic } from '../../types/content';
import { sortedSections } from '../../utils/topic';
import { Blocks } from '../content/BlockRenderer';
import { McqCard } from './McqCard';

/** End-of-topic check: the topic's own MCQs, or its pearls one at a time when it has none. */
export function TopicViva({ t }: { t: Topic }) {
  const qs = topicMcqs(t.id).slice(0, 3);
  const pearls = sortedSections(t).flatMap((s) => s.blocks.filter((b) => b.type === 'pearl' || b.type === 'warning').map((b) => ({ b, s })));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  if (!qs.length && !pearls.length) return null;

  const head = (
    <h3 className="mb-2 flex items-center gap-2 px-1 text-[13px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">
      <Brain size={16} aria-hidden /> {qs.length ? 'Viva me' : 'Pearls to say in the viva'}
    </h3>
  );

  if (!qs.length) {
    const p = pearls[i % pearls.length];
    return (
      <section id="viva" className="mt-6 scroll-mt-20">
        {head}
        <div className="card p-3">
          <div key={i} className="animate-rise"><Blocks blocks={[p.b]} /></div>
          <div className="mt-2 flex items-center gap-2">
            <Link to={`/t/${t.id}/${p.s.id}`} className="min-w-0 flex-1 truncate px-1 text-[12.5px] font-semibold text-teal-dark dark:text-teal">{p.s.title}</Link>
            <span className="text-[12px] muted">{(i % pearls.length) + 1}/{pearls.length}</span>
            <button type="button" className="icon-btn" aria-label="Previous pearl" onClick={() => setI((n) => (n - 1 + pearls.length) % pearls.length)}><ChevronLeft size={20} /></button>
            <button type="button" className="icon-btn" aria-label="Next pearl" onClick={() => setI((n) => n + 1)}><ChevronRight size={20} /></button>
          </div>
        </div>
      </section>
    );
  }

  const done = i >= qs.length;
  return (
    <section id="viva" className="mt-6 scroll-mt-20">
      {head}
      {done ? (
        <div className="card p-5 text-center animate-rise">
          <p className="text-[40px] font-bold text-navy dark:text-white">{score}/{qs.length}</p>
          <p className="mt-1 text-[14px] muted">{score === qs.length ? 'Viva-ready on this one.' : 'Wrong ones come back in your daily revision.'}</p>
          <button type="button" className="btn-ghost mt-3 w-full border border-slate-200 dark:border-white/10" onClick={() => { setI(0); setPicked(null); setScore(0); }}>Try again</button>
        </div>
      ) : (
        <>
          <div className="mb-2 flex gap-1.5 px-1" aria-hidden>
            {qs.map((_, k) => <span key={k} className={`h-1.5 flex-1 rounded-full ${k < i ? 'bg-teal' : k === i ? 'bg-teal/50' : 'bg-slate-200 dark:bg-white/10'}`} />)}
          </div>
          <McqCard key={qs[i].id} x={qs[i]} picked={picked} readLink={false} onPick={(k) => { setPicked(k); if (k === qs[i].answer) setScore((n) => n + 1); }} />
          {picked !== null && (
            <button type="button" className="btn-primary mt-3 w-full" onClick={() => { setI(i + 1); setPicked(null); }}>
              {i + 1 < qs.length ? 'Next question' : 'See score'}
            </button>
          )}
        </>
      )}
    </section>
  );
}
