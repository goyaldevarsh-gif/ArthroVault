import { CheckCircle2, CircleDashed, FileText } from 'lucide-react';
import type { ContentStatus } from '../../types/content';

const MAP: Record<ContentStatus, { label: string; cls: string; Icon: typeof CheckCircle2 }> = {
  complete: { label: 'Complete', cls: 'bg-success/10 text-success', Icon: CheckCircle2 },
  basic: { label: 'Basic', cls: 'bg-teal-light text-navy dark:bg-teal/15 dark:text-teal', Icon: FileText },
  'under-development': { label: 'Under development', cls: 'bg-warn/15 text-[#8a5a12] dark:text-warn', Icon: CircleDashed }
};

export function StatusBadge({ status, compact = false }: { status: ContentStatus; compact?: boolean }) {
  const m = MAP[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${m.cls}`} title={`Content status: ${m.label}`}>
      <m.Icon size={12} strokeWidth={2.25} aria-hidden />
      {!compact && m.label}
      {compact && <span className="sr-only">{m.label}</span>}
    </span>
  );
}

export const PENDING_TEXT = 'Content under development — source verification pending.';

export function PendingNotice({ note }: { note?: string }) {
  return (
    <div className="flex gap-3 rounded-xl border border-dashed border-warn/60 bg-warn/5 p-4 text-[14px]">
      <CircleDashed className="mt-0.5 shrink-0 text-warn" size={18} aria-hidden />
      <div>
        <p className="font-semibold text-ink dark:text-white">{PENDING_TEXT}</p>
        {note && <p className="mt-1 muted">{note}</p>}
      </div>
    </div>
  );
}
