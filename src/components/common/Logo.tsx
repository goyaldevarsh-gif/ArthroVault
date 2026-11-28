// Inline version of the ArthroVault mark (kept in sync with scripts/logo-parts.mjs).
interface MarkProps {
  size?: number;
  fg?: string;
  accent?: string;
  soft?: string;
  className?: string;
}

export function LogoMark({ size = 40, fg = '#FFFFFF', accent = '#14B8A6', soft = '#CFF3EE', className }: MarkProps) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
      <path fill={accent} d="M4 104c10-24 40-37 70-33.5-27 2-49 13.5-63 35.5z" />
      <path fill={fg} d="M51 10h16L38 106H17z" />
      <path fill={fg} d="M58 10h13l11.5 40c6.2 1.4 10.6 6.4 10 12.4-.5 4.8-5 7.3-9.3 5.6-2.6 3.8-8 4.9-12 2.4-4-2.5-5-7.6-2.4-12z" />
      <path fill={fg} d="M67.5 75c8-3 21.5-3 29.5 0 1.2 3.6-1.2 6.4-5.4 7.6L93 106H79.5l-1.5-23.6c-5.6-1-10-3.5-10.5-7.4z" />
      <path fill={soft} d="M96.2 86h4.6l1.5 20h-4.8z" />
      <path fill={accent} d="M75 4c20 4.5 31 21 28 43-2.3-16-11-30-28-43z" />
    </svg>
  );
}

export function AppIcon({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[22%] bg-gradient-to-br from-navy to-navy-2 ${className ?? ''}`}
      style={{ width: size, height: size }}
    >
      <LogoMark size={size * 0.8} />
    </span>
  );
}

/** Wordmark: "Arthro" in navy (white on dark), "Vault" in teal. */
export function Wordmark({ dark = false, size = 'md' }: { dark?: boolean; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const cls = { sm: 'text-lg', md: 'text-xl', lg: 'text-3xl', xl: 'text-[40px]' }[size];
  return (
    <span className={`${cls} font-bold tracking-tight`}>
      <span className={dark ? 'text-white' : 'text-navy dark:text-white'}>Arthro</span>
      <span className="text-teal">Vault</span>
    </span>
  );
}

export function LogoLockup({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark size={34} fg={dark ? '#FFFFFF' : '#0B3D4A'} soft={dark ? '#CFF3EE' : '#9FD9D1'} className={dark ? '' : 'dark:hidden'} />
      {!dark && <LogoMark size={34} className="hidden dark:block" />}
      <Wordmark dark={dark} />
    </span>
  );
}
