// Custom category icons drawn on Lucide's 24px grid with matching stroke style.
interface P {
  size?: number;
  strokeWidth?: number;
  className?: string;
}
const base = (size = 24, sw = 1.75, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: sw,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className,
  'aria-hidden': true
});

/** Knee prosthesis: femoral component over tibial tray. */
export function ArthroplastyIcon({ size, strokeWidth, className }: P) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <path d="M9 2v5.5c-1.8.4-3 1.8-3 3.5 0 1.4 1.1 2.2 2.4 1.8L12 11.5l3.6 1.3c1.3.4 2.4-.4 2.4-1.8 0-1.7-1.2-3.1-3-3.5V2" />
      <path d="M6 15h12" />
      <path d="M6.5 15c0 1.4 1.4 2.2 3 2.2h5c1.6 0 3-.8 3-2.2" />
      <path d="M12 17.2V22" />
      <path d="M10 22h4" />
    </svg>
  );
}

/** Arthroscopic view: circular field with a probe. */
export function ArthroscopyIcon({ size, strokeWidth, className }: P) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <circle cx="10" cy="12" r="7.5" />
      <path d="M5.5 9.5c2 1.2 3.5 1.2 4.5 0s2.5-1.2 4.5 0" />
      <path d="M9 13.5c.5 1.5.4 3-.5 4.5" />
      <path d="m12 12 9.5-4" />
      <path d="m20 6.5 1.5 1.5-1 1" />
    </svg>
  );
}
