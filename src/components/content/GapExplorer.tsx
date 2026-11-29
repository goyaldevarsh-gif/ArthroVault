import { useState } from 'react';
import { RichText } from './RichText';

type State = 'tight' | 'ok' | 'loose';
const STATES: State[] = ['tight', 'ok', 'loose'];
const LABEL: Record<State, string> = { tight: 'Tight', ok: 'Balanced', loose: 'Loose' };
const SHORT: Record<State, string> = { tight: 'Tight', ok: 'OK', loose: 'Loose' };
const GAP_H: Record<State, number> = { tight: 10, ok: 18, loose: 32 };
const GAP_COL: Record<State, string> = { tight: '#E5484D', ok: '#1BA39C', loose: '#E8A33D' };

function Knee({ mode, state }: { mode: 'ext' | 'flex'; state: State }) {
  const g = GAP_H[state];
  const tibiaTop = 112;
  const femBottom = tibiaTop - g;
  return (
    <svg viewBox="0 0 150 190" className="h-auto w-full" role="img" aria-label={`${mode === 'ext' ? 'Extension' : 'Flexion'} gap ${LABEL[state]}`}>
      {mode === 'ext' ? (
        <>
          {/* femur shaft vertical, distal cut flat */}
          <path d={`M55 4 H95 V${femBottom - 28} Q118 ${femBottom - 22} 118 ${femBottom} H32 Q32 ${femBottom - 22} 55 ${femBottom - 28} Z`} fill="#E9EEF2" stroke="#33475B" strokeWidth="1.5" />
          <text x="75" y={femBottom - 8} textAnchor="middle" fontSize="9" fill="#33475B">distal femoral cut</text>
        </>
      ) : (
        <>
          {/* femur shaft horizontal (knee at 90), posterior condyle cut faces tibia */}
          <path d={`M146 ${femBottom - 44} V${femBottom - 10} H120 Q118 ${femBottom} 104 ${femBottom} H34 Q20 ${femBottom - 10} 26 ${femBottom - 26} Q36 ${femBottom - 46} 70 ${femBottom - 44} Z`} fill="#E9EEF2" stroke="#33475B" strokeWidth="1.5" />
          <text x="72" y={femBottom - 8} textAnchor="middle" fontSize="9" fill="#33475B">posterior condyle cut</text>
        </>
      )}
      <rect x="32" y={femBottom} width="86" height={g} fill={GAP_COL[state]} opacity="0.85" rx="2" />
      <text x="75" y={femBottom + g / 2 + 3} textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff">{LABEL[state]}</text>
      {/* tibia */}
      <path d={`M30 ${tibiaTop} H120 V${tibiaTop + 16} Q104 ${tibiaTop + 26} 98 ${tibiaTop + 40} V186 H54 V${tibiaTop + 40} Q46 ${tibiaTop + 26} 30 ${tibiaTop + 16} Z`} fill="#F4F6F8" stroke="#33475B" strokeWidth="1.5" />
      <text x="75" y={tibiaTop + 12} textAnchor="middle" fontSize="9" fill="#33475B">tibial cut</text>
    </svg>
  );
}

export function GapExplorer({ title, note, cells }: { title?: string; note?: string; cells: Record<string, { fix: string; why?: string }> }) {
  const [ext, setExt] = useState<State>('tight');
  const [flex, setFlex] = useState<State>('ok');
  const cell = cells[`${ext}|${flex}`];
  const Picker = ({ label, value, set }: { label: string; value: State; set: (s: State) => void }) => (
    <div>
      <p className="mb-1 text-[12px] font-bold uppercase tracking-wider muted">{label}</p>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/5">
        {STATES.map((s) => (
          <button key={s} type="button" aria-pressed={value === s} onClick={() => set(s)} className={`rounded-lg py-1.5 text-[13px] font-semibold ${value === s ? 'bg-white shadow-sm dark:bg-[#12303D]' : 'muted'}`} style={value === s ? { color: GAP_COL[s] } : undefined}>
            {SHORT[s]}
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <section className="rounded-2xl border-2 border-teal/40 bg-white p-4 shadow-card dark:bg-[#12303D]">
      <p className="text-[12px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">Try it</p>
      <h4 className="text-[17px] font-bold leading-snug">{title ?? 'Gap balancing explorer'}</h4>
      <p className="mt-1 text-[13.5px] muted">Set what you feel with the spacer in extension and at 90° of flexion. The fix appears below.</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <Picker label="Extension (0°)" value={ext} set={setExt} />
          <Knee mode="ext" state={ext} />
        </div>
        <div>
          <Picker label="Flexion (90°)" value={flex} set={setFlex} />
          <Knee mode="flex" state={flex} />
        </div>
      </div>
      <div className={`mt-2 rounded-xl p-3.5 ${ext === 'ok' && flex === 'ok' ? 'bg-success/10' : 'bg-teal-light/60 dark:bg-teal/10'}`}>
        <p className="text-[12px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">What to do</p>
        {cell ? (
          <>
            <p className="mt-1 text-[15px] font-semibold leading-snug"><RichText text={cell.fix} /></p>
            {cell.why && <p className="mt-1.5 text-[13.5px] leading-relaxed muted"><RichText text={cell.why} /></p>}
          </>
        ) : (
          <p className="mt-1 text-[14px] muted">No rule for this combination in the sources used here.</p>
        )}
      </div>
      {note && <p className="mt-2 text-[12px] muted"><RichText text={note} /></p>}
    </section>
  );
}
