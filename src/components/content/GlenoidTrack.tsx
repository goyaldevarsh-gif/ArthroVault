import { useState } from 'react';
import { RichText } from './RichText';

type Props = { title?: string; note?: string; groups: string[] };

function Num({ label, hint, value, set }: { label: string; hint: string; value: string; set: (v: string) => void }) {
  return (
    <label className="block">
      <span className="text-[13px] font-bold muted">{label}</span>
      <div className="mt-1 flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 dark:border-white/10 dark:bg-white/5">
        <input inputMode="decimal" value={value} onChange={(e) => set(e.target.value.replace(/[^0-9.]/g, ''))} className="w-full bg-transparent py-2 text-[16px] font-semibold outline-none" aria-label={label} />
        <span className="text-[13px] muted">mm</span>
      </div>
      <span className="mt-0.5 block text-[11.5px] leading-snug muted">{hint}</span>
    </label>
  );
}

export function GlenoidTrack({ title, note, groups }: Props) {
  const [D, setD] = useState('26');
  const [d, setd] = useState('4');
  const [hs, setHs] = useState('12');
  const [bb, setBb] = useState('6');
  const n = (s: string) => (s === '' || isNaN(Number(s)) ? null : Number(s));
  const vD = n(D), vd = n(d), vhs = n(hs), vbb = n(bb);
  const ready = vD !== null && vD > 0 && vd !== null && vhs !== null && vbb !== null && vd < vD;
  const gt = ready ? 0.83 * vD! - vd! : 0;
  const hsi = ready ? vhs! + vbb! : 0;
  const pct = ready ? (vd! / vD!) * 100 : 0;
  const off = hsi > gt;
  const big = pct >= 25;
  const group = big ? (off ? 4 : 3) : off ? 2 : 1;
  const max = Math.max(gt, hsi, 1) * 1.1;

  return (
    <section className="rounded-2xl border-2 border-teal/40 bg-white p-4 shadow-card dark:bg-[#12303D]">
      <p className="text-[12px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">Try it</p>
      <h4 className="text-[17px] font-bold leading-snug">{title ?? 'Glenoid track calculator'}</h4>
      <p className="mt-1 text-[13.5px] muted">Enter the 3D CT (or calibrated probe) measurements. It tells you on-track or off-track and the matching group.</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Num label="D" hint="Normal inferior glenoid diameter" value={D} set={setD} />
        <Num label="d" hint="Width of glenoid bone loss" value={d} set={setd} />
        <Num label="HS" hint="Width of the Hill-Sachs lesion" value={hs} set={setHs} />
        <Num label="BB" hint="Bone bridge: cuff footprint to HSL" value={bb} set={setBb} />
      </div>
      {ready ? (
        <>
          <div className="mt-4 space-y-2">
            {[
              { k: 'Glenoid track  GT = 0.83 × D − d', v: gt, c: '#1BA39C' },
              { k: 'Hill-Sachs interval  HSI = HS + BB', v: hsi, c: off ? '#E5484D' : '#5B7A8C' },
            ].map((r) => (
              <div key={r.k}>
                <div className="flex justify-between text-[12.5px]"><span className="muted">{r.k}</span><b>{r.v.toFixed(1)} mm</b></div>
                <div className="mt-1 h-3 rounded-full bg-slate-100 dark:bg-white/10"><div className="h-3 rounded-full transition-all" style={{ width: `${(r.v / max) * 100}%`, background: r.c }} /></div>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 p-2 dark:bg-white/5"><p className="text-[11.5px] uppercase tracking-wider muted">Glenoid loss</p><p className="text-[18px] font-bold" style={{ color: big ? '#E5484D' : undefined }}>{pct.toFixed(0)}%</p></div>
            <div className="rounded-xl bg-slate-50 p-2 dark:bg-white/5"><p className="text-[11.5px] uppercase tracking-wider muted">Hill-Sachs</p><p className="text-[18px] font-bold" style={{ color: off ? '#E5484D' : '#1BA39C' }}>{off ? 'Off-track' : 'On-track'}</p></div>
          </div>
          <div className="mt-3 rounded-xl bg-teal/10 p-3">
            <p className="text-[12px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">Group {group}</p>
            <p className="mt-1 text-[15px] font-semibold leading-snug"><RichText text={groups[group - 1] ?? ''} /></p>
          </div>
        </>
      ) : (
        <p className="mt-3 text-[14px] muted">Enter all four numbers (d must be smaller than D).</p>
      )}
      {note && <p className="mt-2 text-[12px] muted"><RichText text={note} /></p>}
    </section>
  );
}
