import { Bone, Bookmark, BookOpen, ClipboardList, Home, LayoutGrid, NotebookPen, Search, Settings } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LogoLockup } from '../common/Logo';
import { UpdatePrompt } from '../common/UpdatePrompt';
import { pillars } from '../../data/registry';

const NAV = [
  { to: '/', label: 'Home', Icon: Home, end: true },
  { to: '/search', label: 'Search', Icon: Search },
  { to: '/saved', label: 'Saved', Icon: Bookmark },
  { to: '/notes', label: 'Notes', Icon: NotebookPen },
  { to: '/more', label: 'More', Icon: LayoutGrid }
];

const SIDE_EXTRA = [
  ...pillars.map((p) => ({ to: `/p/${p.id}`, label: p.title, Icon: Bone })),
  { to: '/classifications', label: 'Classifications', Icon: ClipboardList },
  { to: '/papers', label: 'Guidelines & Papers', Icon: BookOpen },
  { to: '/settings', label: 'Settings', Icon: Settings }
];

export function AppShell({ children }: { children: ReactNode }) {
  const loc = useLocation();
  const hideBottom = /^\/t\/[^/]+\/[^/]+/.test(loc.pathname) || loc.pathname.startsWith('/notes/');
  return (
    <div className="min-h-[100dvh] lg:flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-2">
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-[100dvh] w-64 shrink-0 flex-col border-r border-slate-200/70 bg-white px-3 py-5 dark:border-white/5 dark:bg-[#0E2430] lg:flex">
        <NavLink to="/" className="mb-6 px-3" aria-label="ArthroVault home">
          <LogoLockup />
        </NavLink>
        <nav aria-label="Primary" className="flex flex-col gap-0.5">
          {NAV.map((n) => (
            <SideLink key={n.to} {...n} />
          ))}
          <p className="h-sec mb-1 mt-5 px-3 text-[11px]">Browse</p>
          {SIDE_EXTRA.map((n) => (
            <SideLink key={n.to} {...n} />
          ))}
        </nav>
        <p className="mt-auto px-3 text-[11px] leading-snug muted">
          Educational reference. Not a substitute for clinical judgement or institutional protocols.
        </p>
      </aside>
      {/* Solid strip under the iOS status bar so content never shows (blurred) behind it. */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[env(safe-area-inset-top)] bg-bg dark:bg-[#0B1C26]" />
      <main id="main" className={`min-w-0 flex-1 ${hideBottom ? '' : 'pb-[calc(72px+env(safe-area-inset-bottom))] lg:pb-0'}`}>
        {children}
      </main>
      {!hideBottom && (
        <nav
          aria-label="Primary"
          className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white dark:border-white/5 dark:bg-[#0E2430] lg:hidden"
        >
          <ul className="mx-auto flex max-w-lg justify-around">
            {NAV.map(({ to, label, Icon, end }) => (
              <li key={to} className="flex-1">
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex flex-col items-center gap-0.5 pb-2 pt-2.5 text-[11px] font-medium ${
                      isActive ? 'text-teal-dark dark:text-teal' : 'text-ink-muted dark:text-slate-400'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={22} strokeWidth={isActive ? 2.25 : 1.75} aria-hidden />
                      {label}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <UpdatePrompt />
    </div>
  );
}

function SideLink({ to, label, Icon, end }: { to: string; label: string; Icon: React.ElementType; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium ${
          isActive ? 'bg-teal-light text-navy dark:bg-teal/15 dark:text-teal' : 'text-ink hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5'
        }`
      }
    >
      <Icon size={19} strokeWidth={1.9} />
      {label}
    </NavLink>
  );
}
