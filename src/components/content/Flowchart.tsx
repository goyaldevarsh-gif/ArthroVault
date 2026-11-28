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
        {node.note && <p className="mt-0.5 text-[12px] font-normal muted"><RichText text={node.note} /></p>}
      </div>
      {node.branches && node.branches.length > 0 && (
        <>
          <div className="h-4 w-px bg-slate-300 dark:bg-white/20" aria-hidden />
          <div className={`flex w-full flex-col gap-3 ${node.branches.length > 1 ? 'sm:flex-row sm:items-start sm:justify-center' : ''}`}>
            {node.branches.map((b, i) => (
              <div key={i} className="flex flex-1 flex-col items-center">
                <span className="mb-1 rounded-full bg-navy px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-teal dark:text-navy-2">{b.label}</span>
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
      {source && <p className="mt-3 text-[12px] muted"><RichText text={source} /></p>}
    </figure>
  );
}
