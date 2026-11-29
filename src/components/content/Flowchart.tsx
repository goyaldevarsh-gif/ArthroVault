import { useState } from 'react';
import type { FlowNode } from '../../types/content';
import { RichText } from './RichText';

const TONE: Record<NonNullable<FlowNode['tone']>, string> = {
  default: 'border-slate-200 bg-white dark:border-white/10 dark:bg-[#12303D]',
  decision: 'border-warn/50 bg-warn/10',
  action: 'border-teal/50 bg-teal-light dark:bg-teal/15',
  stop: 'border-slate-300 bg-slate-100 dark:border-white/10 dark:bg-white/5'
};

function Node({ node }: { node: FlowNode }) {
  return (
    <div className="flex flex-col items-center">
      <div className={`max-w-[18rem] rounded-xl border px-3 py-2 text-center text-[14px] font-medium ${TONE[node.tone ?? 'default']}`}>
        <RichText text={node.label} />
        {node.note && <span className="mt-0.5 block text-[12px] font-normal leading-snug muted"><RichText text={node.note} /></span>}
      </div>
      {node.branches && node.branches.length > 0 && (
        <>
          <div className="h-4 w-px bg-slate-300 dark:bg-white/20" aria-hidden />
          {node.branches.length > 1 && (
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide muted sm:hidden">{node.branches.length} possible paths</span>
          )}
          <div className={node.branches.length > 1 ? 'grid w-full gap-2.5 sm:flex sm:flex-row sm:items-start sm:justify-center sm:gap-3' : 'flex w-full flex-col'}>
            {node.branches.map((b, i) => (
              <div
                key={i}
                className={`flex flex-1 flex-col items-center ${node.branches!.length > 1 ? 'rounded-xl border border-dashed border-slate-300 p-2 dark:border-white/15 sm:border-0 sm:p-0' : ''}`}
              >
                <span className="mb-1 rounded-full bg-navy px-2 py-0.5 text-center text-[11px] font-semibold text-white dark:bg-teal dark:text-navy-2">{b.label}</span>
                <div className="h-3 w-px bg-slate-300 dark:bg-white/20" aria-hidden />
                <Node node={b.node} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const hasChoice = (n: FlowNode): boolean => (n.branches ?? []).length > 1 || (n.branches ?? []).some((b) => hasChoice(b.node));

function Walk({ root }: { root: FlowNode }) {
  const [path, setPath] = useState<{ node: FlowNode; answer?: string }[]>([{ node: root }]);
  const cur = path[path.length - 1].node;
  const branches = cur.branches ?? [];
  const go = (i: number) => setPath((p) => [...p.slice(0, -1), { node: cur, answer: branches[i].label }, { node: branches[i].node }]);
  return (
    <div className="space-y-3">
      {path.length > 1 && (
        <ol className="space-y-1.5">
          {path.slice(0, -1).map((s, i) => (
            <li key={i} className="flex items-start gap-2 text-[13px]">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[11px] font-bold dark:bg-white/10">{i + 1}</span>
              <span className="min-w-0">
                <span className="muted"><RichText text={s.node.label} /></span>
                {s.answer && <span className="ml-1 font-semibold text-teal-dark dark:text-teal">→ {s.answer}</span>}
              </span>
            </li>
          ))}
        </ol>
      )}
      <div className={`rounded-2xl border-2 p-4 ${TONE[cur.tone ?? 'default']}`}>
        <p className="text-[11px] font-bold uppercase tracking-wider muted">{branches.length > 1 ? 'Decide' : branches.length === 1 ? 'Do this' : 'End point'}</p>
        <p className="mt-1 text-[16px] font-semibold leading-snug"><RichText text={cur.label} /></p>
        {cur.note && <p className="mt-1 text-[13.5px] leading-snug muted"><RichText text={cur.note} /></p>}
      </div>
      {branches.length > 0 && (
        <div className={branches.length > 1 ? 'grid gap-2' : ''}>
          {branches.map((b, i) => (
            <button key={i} type="button" onClick={() => go(i)} className="w-full rounded-xl border border-teal/50 bg-white px-4 py-3 text-left text-[14.5px] font-semibold text-navy shadow-sm active:scale-[0.99] dark:bg-[#12303D] dark:text-white">
              {branches.length === 1 && /^(then|next|and)$/i.test(b.label.trim()) ? 'Next step →' : b.label}
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        {path.length > 1 && (
          <button type="button" onClick={() => setPath((p) => { const q = p.slice(0, -1); q[q.length - 1] = { node: q[q.length - 1].node }; return q; })} className="btn-ghost flex-1 border border-slate-200 !py-2 text-[13px] dark:border-white/10">← Back</button>
        )}
        {path.length > 1 && (
          <button type="button" onClick={() => setPath([{ node: root }])} className="btn-ghost flex-1 border border-slate-200 !py-2 text-[13px] dark:border-white/10">Start again</button>
        )}
      </div>
    </div>
  );
}

export function Flowchart({ title, root, source }: { title: string; root: FlowNode; source?: string }) {
  const interactive = hasChoice(root);
  const [mode, setMode] = useState<'walk' | 'map'>(interactive ? 'walk' : 'map');
  return (
    <figure className="my-5 rounded-2xl border border-slate-200 bg-bg p-4 dark:border-white/10 dark:bg-white/[0.03]">
      <figcaption className="mb-3 flex items-center gap-2">
        <span className="flex-1 text-[14px] font-semibold">{title}</span>
        {interactive && (
          <span className="flex shrink-0 rounded-full bg-slate-100 p-0.5 text-[12px] font-semibold dark:bg-white/5" role="tablist">
            {(['walk', 'map'] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`rounded-full px-2.5 py-1 ${mode === m ? 'bg-white text-navy shadow-sm dark:bg-teal dark:text-navy-2' : 'muted'}`}>
                {m === 'walk' ? 'Step by step' : 'Full chart'}
              </button>
            ))}
          </span>
        )}
      </figcaption>
      {mode === 'walk' ? <Walk root={root} /> : <div className="overflow-x-auto"><Node node={root} /></div>}
      {source && <span className="mt-3 block text-[12px] muted"><RichText text={source} /></span>}
    </figure>
  );
}
