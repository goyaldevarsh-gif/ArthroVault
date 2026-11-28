import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface Props {
  title: string;
  subtitle?: string;
  back?: boolean | string;
  actions?: ReactNode;
  children?: ReactNode;
}

/** Sticky page header with a working back button (falls back to Home when there is no history). */
export function PageHeader({ title, subtitle, back = true, actions, children }: Props) {
  const nav = useNavigate();
  const goBack = () => {
    // Go to the screen the user actually came from; the string (or Home) is only the fallback for a fresh launch.
    if (window.history.state && window.history.state.idx > 0) nav(-1);
    else nav(typeof back === 'string' ? back : '/');
  };
  return (
    <header className="safe-top sticky top-0 z-20 border-b border-slate-200/70 bg-bg dark:border-white/5 dark:bg-[#0B1C26]">
      <div className="mx-auto flex max-w-5xl items-center gap-1 px-2 py-2 sm:px-4">
        {back && (
          <button className="icon-btn shrink-0" onClick={goBack} aria-label="Go back">
            <ArrowLeft size={22} />
          </button>
        )}
        <div className={`min-w-0 flex-1 ${back ? '' : 'pl-2'}`}>
          <h1 className="truncate text-[17px] font-semibold leading-tight">{title}</h1>
          {subtitle && <p className="truncate text-[12px] muted">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center">{actions}</div>}
      </div>
      {children}
    </header>
  );
}

export function Page({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <div className={`mx-auto w-full ${wide ? 'max-w-5xl' : 'max-w-3xl'} px-4 py-4 sm:px-6`}>{children}</div>;
}
