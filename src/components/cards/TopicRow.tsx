import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Topic } from '../../types/content';
import { assetUrl } from '../../utils/format';
import { topicIllustration } from '../../utils/topic';
import { StatusBadge } from '../common/StatusBadge';

export function TopicRow({ t, showGroup = false }: { t: Topic; showGroup?: boolean }) {
  return (
    <Link to={`/t/${t.id}`} className="card-row">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-teal-light dark:bg-white/90">
        <img src={assetUrl(topicIllustration(t))} alt="" aria-hidden className="h-10 w-10 rounded-lg object-cover" loading="lazy" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium leading-snug">{t.title}</span>
        <span className="mt-0.5 flex items-center gap-2 text-[12px] muted">
          {showGroup && <span className="capitalize">{t.category} · {t.group}</span>}
          <StatusBadge status={t.contentStatus} />
        </span>
      </span>
      <ChevronRight size={18} className="shrink-0 muted" aria-hidden />
    </Link>
  );
}
