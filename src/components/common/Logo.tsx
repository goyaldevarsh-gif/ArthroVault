import { assetUrl } from '../../utils/format';

// Brand mark from the ArthroVault brand sheet (public/brand/mark-*.webp).
interface MarkProps {
  size?: number;
  /** 'white' for navy/dark backgrounds, 'navy' for light backgrounds, 'auto' follows the theme. */
  tone?: 'white' | 'navy' | 'auto';
  className?: string;
}

export function LogoMark({ size = 40, tone = 'white', className = '' }: MarkProps) {
  const img = (t: 'white' | 'navy', extra = '') => (
    <img
      src={assetUrl(`brand/mark-${t}.webp`)}
      width={size}
      height={size}
      alt=""
      aria-hidden
      className={`object-contain ${extra} ${className}`}
      style={{ width: size, height: size }}
    />
  );
  if (tone !== 'auto') return img(tone);
  return (
    <>
      {img('navy', 'dark:hidden')}
      {img('white', 'hidden dark:block')}
    </>
  );
}

export function AppIcon({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <img src={assetUrl('icons/icon-192.png')} alt="" aria-hidden width={size} height={size} className={`rounded-[22%] ${className ?? ''}`} />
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

export function LogoLockup({ dark = false, size = 36 }: { dark?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark size={size} tone={dark ? 'white' : 'auto'} />
      <Wordmark dark={dark} />
    </span>
  );
}
