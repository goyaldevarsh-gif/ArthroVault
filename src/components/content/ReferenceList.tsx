import { BadgeCheck, CircleDashed, ExternalLink } from 'lucide-react';
import type { Reference } from '../../types/content';

const TYPE_LABEL: Record<Reference['type'], string> = {
  textbook: 'Textbook',
  guideline: 'Guideline',
  paper: 'Paper',
  website: 'Website',
  consensus: 'Consensus',
  'personal-notes': 'Personal notes'
};

export function ReferenceList({ refs, filter }: { refs: Reference[]; filter?: string[] }) {
  const list = filter ? refs.filter((r) => filter.includes(r.id)) : refs;
  if (!list.length) return null;
  return (
    <ol className="space-y-3">
      {list.map((r) => {
        const n = refs.indexOf(r) + 1;
        const href = r.doi ? `https://doi.org/${r.doi}` : r.url;
        return (
          <li key={r.id} id={`ref-${r.id}`} className="flex scroll-mt-28 gap-3 rounded-xl bg-white p-3 text-[14px] shadow-card dark:bg-[#12303D]">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-light text-[12px] font-bold text-navy dark:bg-teal/15 dark:text-teal">{n}</span>
            <div className="min-w-0 flex-1">
              <p className="leading-snug">{r.citation}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] muted">
                <span>{TYPE_LABEL[r.type]}</span>
                {r.verified ? (
                  <span className="inline-flex items-center gap-1 text-success"><BadgeCheck size={13} /> Details checked</span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#8a5a12] dark:text-warn"><CircleDashed size={13} /> Bibliographic details pending verification</span>
                )}
                {r.doi && <span>DOI {r.doi}</span>}
              </div>
              {r.note && <p className="mt-1 text-[12px] muted">{r.note}</p>}
              {href && (
                <a href={href} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-semibold text-teal-dark hover:underline dark:text-teal">
                  Open source <ExternalLink size={13} />
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
