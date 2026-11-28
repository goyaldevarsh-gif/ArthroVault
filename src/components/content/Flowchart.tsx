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

export function Flowchart({ title, root, source }: { title: string; root: FlowNode; source?: string }) {
  return (
    <figure className="my-5 rounded-2xl border border-slate-200 bg-bg p-4 dark:border-white/10 dark:bg-white/[0.03]">
      <figcaption className="mb-3 text-[14px] font-semibold">{title}</figcaption>
      <div className="overflow-x-auto">
        <Node node={root} />
      </div>
      {source && <span className="mt-3 block text-[12px] muted"><RichText text={source} /></span>}
    </figure>
  );
}
