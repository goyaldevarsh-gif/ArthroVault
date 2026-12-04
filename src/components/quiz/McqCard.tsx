import { CheckCircle2, ChevronRight, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { type Mcq, record } from '../../data/quiz';
import { getTopic } from '../../data/registry';
import { touchStreak } from '../../services/progress';
import { figureSrc } from '../../utils/figures';
import { assetUrl } from '../../utils/format';
import { makeRefCtx, RefContext } from '../content/RefContext';
import { RichText } from '../content/RichText';

/** One MCQ with instant feedback. The parent owns `picked` so it can persist or reset it. */
export function McqCard({ x, picked, onPick, readLink = true, bare = false }: { x: Mcq; picked: number | null; onPick: (k: number) => void; readLink?: boolean; bare?: boolean }) {
  const t = getTopic(x.topicId);
  const answered = picked !== null;
  const choose = (k: number) => {
    if (answered) return;
    record(x.id, k === x.answer);
    touchStreak();
    if (navigator.vibrate) try { navigator.vibrate(k === x.answer ? 15 : [30, 40, 30]); } catch { /* ignore */ }
    onPick(k);
  };
  return (
    <RefContext.Provider value={makeRefCtx(t?.references ?? [])}>
      <section className={bare ? '' : 'card p-4'}>
        {x.img && <img src={assetUrl(figureSrc(x.img))} alt="Quiz figure" className="mb-3 max-h-[300px] w-full rounded-xl bg-white object-contain" />}
        <p className="text-[17px] font-bold leading-snug text-navy dark:text-white">{x.q}</p>
        <div className="mt-3 space-y-2">
          {x.options.map((o, k) => {
            const state = !answered ? 'active:scale-[0.99]' : k === x.answer ? 'border-success bg-success/10 animate-pop' : k === picked ? 'border-danger bg-danger/10 animate-shake' : 'opacity-60';
            return (
              <button key={k} type="button" onClick={() => choose(k)} disabled={answered} className={`flex w-full items-start gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 text-left text-[15px] leading-snug transition dark:border-white/10 ${state}`}>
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
            {readLink && t && <Link to={`/t/${t.id}`} className="mt-2 inline-flex items-center gap-1 text-[13.5px] font-semibold text-teal-dark dark:text-teal">Read: {t.shortTitle} <ChevronRight size={14} aria-hidden /></Link>}
          </div>
        )}
      </section>
    </RefContext.Provider>
  );
}
