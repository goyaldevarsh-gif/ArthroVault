import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-light text-navy dark:bg-teal/15 dark:text-teal">
        <Icon size={26} strokeWidth={1.75} aria-hidden />
      </span>
      <p className="text-[16px] font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-[14px] muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
