// Maps the older SVG schematics to the illustrated figure set in public/figures.
const MAP: Record<string, string> = {
  tha: 'tha-hero',
  tka: 'tka-hero',
  'tka-labelled': 'tka-hero',
  'knee-anatomy': 'knee-anatomy',
  'knee-portals': 'knee-portals',
  'meniscus-tears': 'meniscus-tears',
  acl: 'acl-recon',
  'shoulder-arthroscopy': 'shoulder-scope',
  vancouver: 'vancouver'
};

const base = (src: string) => src.match(/^illustrations\/([\w-]+?)(-thumb)?\.svg$/)?.[1];

/** Full-size figure path (falls back to the original file if there is no illustrated version). */
export const figureSrc = (src: string) => {
  const b = base(src);
  return b && MAP[b] ? `figures/${MAP[b]}.webp` : src;
};

/** Square thumbnail path for lists and headers. */
export const figureThumb = (src: string) => {
  const b = base(src);
  return b && MAP[b] ? `figures/${MAP[b]}-sq.webp` : src;
};
