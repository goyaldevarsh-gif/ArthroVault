import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { LiteratureItem } from '../../types/content';

export function LiteratureRow({ l }: { l: LiteratureItem }) {
  return (
    <Link to={`/papers/${l.id}`} className="card-row items-start">
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium leading-snug">{l.shortTitle ? <><strong className="font-semibold">{l.shortTitle}</strong> — {l.title}</> : l.title}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2 text-[12px] muted">
          <span>{l.organization}</span>
          {l.year && <span>· {l.year}</span>}
          <span>· {l.topic}</span>
          {l.verification !== 'metadata+findings' && l.kind !== 'portal' && <span className="font-semibold text-[#8a5a12] dark:text-warn">· Summary pending</span>}
        </span>
      </span>
      <ChevronRight size={18} className="mt-1 shrink-0 muted" aria-hidden />
    </Link>
  );
}
