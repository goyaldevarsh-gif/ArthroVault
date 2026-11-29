import { useState } from 'react';
import { RichText } from './RichText';

type Item = { label: string; points: number; hint?: string };
type Band = { max: number; label: string; text: string; tone?: 'good' | 'mid' | 'bad' };
type Props = { title: string; intro?: string; items: Item[]; bands: Band[]; note?: string };

const TONE = { good: '#1BA39C', mid: '#E8A33D', bad: '#E5484D' };

export function ScoreCalc({ title, intro, items, bands, note }: Props) {
  const [on, setOn] = useState<boolean[]>(() => items.map(() => false));
  const total = items.reduce((s, it, i) => s + (on[i] ? it.points : 0), 0);
  const max = items.reduce((s, it) => s + it.points, 0);
  const band = bands.find((b) => total <= b.max) ?? bands[bands.length - 1];
  const col = TONE[band?.tone ?? 'mid'];

  return (
    <section className="rounded-2xl border-2 border-teal/40 bg-white p-4 shadow-card dark:bg-[#12303D]">
      <p className="text-[12px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">Try it</p>
      <h4 className="text-[17px] font-bold leading-snug">{title}</h4>
      {intro && <p className="mt-1 text-[13.5px] muted"><RichText text={intro} /></p>}
      <ul className="mt-3 space-y-2">
        {items.map((it, i) => (
          <li key={it.label}>
            <button
              type="button"
              aria-pressed={on[i]}
              onClick={() => setOn((a) => a.map((v, j) => (j === i ? !v : v)))}
              className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left ${on[i] ? 'border-teal bg-teal/10' : 'border-slate-200 dark:border-white/10'}`}
            >
              <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[12px] font-bold ${on[i] ? 'border-teal bg-teal text-white' : 'border-slate-300 dark:border-white/20'}`}>{on[i] ? '✓' : ''}</span>
              <span className="flex-1">
                <span className="block text-[14.5px] font-semibold leading-snug">{it.label}</span>
                {it.hint && <span className="mt-0.5 block text-[12.5px] leading-snug muted"><RichText text={it.hint} /></span>}
              </span>
              <span className="shrink-0 text-[13px] font-bold muted">+{it.points}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-3 rounded-xl p-3" style={{ background: `${col}1A` }}>
        <div className="flex items-baseline justify-between">
          <p className="text-[12px] font-bold uppercase tracking-wider" style={{ color: col }}>{band?.label}</p>
          <p className="text-[22px] font-bold" style={{ color: col }}>{total}<span className="text-[13px] muted"> / {max}</span></p>
        </div>
        {band && <p className="mt-1 text-[14.5px] font-semibold leading-snug"><RichText text={band.text} /></p>}
      </div>
      {note && <p className="mt-2 text-[12px] muted"><RichText text={note} /></p>}
    </section>
  );
}
