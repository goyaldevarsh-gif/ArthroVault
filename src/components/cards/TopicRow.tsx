import { CheckCircle2, ChevronRight } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useProgress } from '../../services/progress';
import type { Topic } from '../../types/content';
import { topicAccent } from '../../utils/accent';
import { topicFeatures } from '../../utils/features';
import { assetUrl } from '../../utils/format';
import { topicIllustration } from '../../utils/topic';
import { StatusBadge } from '../common/StatusBadge';

export function TopicRow({ t, showGroup = false }: { t: Topic; showGroup?: boolean }) {
  const { revised } = useProgress();
  const f = useMemo(() => topicFeatures(t), [t]);
  const accent = topicAccent(t);
  const done = !!revised[t.id];
  const chips = [f.ot && 'OT card', f.tryIt.length && 'Try it', f.cases && 'Case', f.mcq && `${f.mcq} MCQ`, f.figures && `${f.figures} fig`].filter(Boolean) as string[];
  return (
    <Link to={`/t/${t.id}`} className="card-row">
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl dark:bg-white/90" style={{ background: `${accent}1F` }}>
        <img src={assetUrl(topicIllustration(t))} alt="" aria-hidden className="h-10 w-10 rounded-lg object-cover" loading="lazy" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="text-[15px] font-medium leading-snug">{t.title}</span>
          {done && <CheckCircle2 size={15} className="shrink-0 text-success" aria-label="Revised" />}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-1 text-[12px] muted">
          {showGroup && <span className="mr-1 capitalize">{t.category} · {t.group}</span>}
          {t.contentStatus !== 'basic' || chips.length === 0 ? <StatusBadge status={t.contentStatus} /> : chips.map((c) => (
            <span key={c} className="rounded-full px-1.5 py-px text-[11px] font-semibold" style={{ background: `${accent}14`, color: accent }}>{c}</span>
          ))}
        </span>
      </span>
      <ChevronRight size={18} className="shrink-0 muted" aria-hidden />
    </Link>
  );
}
