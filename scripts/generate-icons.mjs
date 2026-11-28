// Generates every logo/icon asset from scripts/logo-parts.mjs.
import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'node:fs';
import { markSvg, markPaths } from './logo-parts.mjs';

const NAVY = '#0B3D4A', NAVY2 = '#102A43', TEAL = '#14B8A6';
mkdirSync('public/icons', { recursive: true });
mkdirSync('src/assets/logo', { recursive: true });

const appIcon = (pad, radius) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${120 + 2 * pad} ${120 + 2 * pad}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${NAVY}"/><stop offset="1" stop-color="${NAVY2}"/></linearGradient></defs>
  <rect x="${-pad}" y="${-pad}" width="${120 + 2 * pad}" height="${120 + 2 * pad}" rx="${radius}" fill="url(#g)"/>${markPaths('#FFFFFF', TEAL, '#CFF3EE')}</svg>`;

const wordmark = (arthro, sub) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 120" role="img" aria-label="ArthroVault">
  <g>${markPaths(arthro === '#FFFFFF' ? '#FFFFFF' : NAVY, TEAL, arthro === '#FFFFFF' ? '#CFF3EE' : '#9FD9D1')}</g>
  <text x="128" y="78" font-family="Inter, system-ui, sans-serif" font-size="58" font-weight="700" letter-spacing="-1"><tspan fill="${arthro}">Arthro</tspan><tspan fill="${TEAL}">Vault</tspan></text>
  <text x="131" y="104" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600" letter-spacing="1.9" fill="${sub}">ARTHROPLASTY &amp; ARTHROSCOPY KNOWLEDGE VAULT</text>
</svg>`;

const files = {
  'public/favicon.svg': appIcon(8, 28),
  'public/icons/logo-mark.svg': markSvg({ fg: '#FFFFFF', accent: TEAL, soft: '#CFF3EE' }),
  'src/assets/logo/logo.svg': appIcon(8, 28),
  'src/assets/logo/logo-light.svg': wordmark(NAVY, '#64748B'),
  'src/assets/logo/logo-dark.svg': wordmark('#FFFFFF', '#9FD9D1'),
  'src/assets/logo/favicon.svg': appIcon(8, 28)
};
for (const [p, s] of Object.entries(files)) writeFileSync(p, s);

const png = (svg, size, out) => sharp(Buffer.from(svg)).resize(size, size).png().toFile(out);
await png(appIcon(14, 30), 192, 'public/icons/icon-192.png');
await png(appIcon(14, 30), 512, 'public/icons/icon-512.png');
await png(appIcon(40, 0), 512, 'public/icons/icon-maskable-512.png');
await png(appIcon(18, 0), 180, 'public/apple-touch-icon.png');
console.log('icons generated');
