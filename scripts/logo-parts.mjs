// Single source for the ArthroVault mark: letter "A" whose right limb is a
// femur–tibia knee silhouette, with teal curved accents.
export const markPaths = (fg = '#FFFFFF', accent = '#14B8A6', soft = '#CFF3EE') => `
  <path fill="${accent}" d="M4 104c10-24 40-37 70-33.5-27 2-49 13.5-63 35.5z"/>
  <path fill="${fg}" d="M51 10h16L38 106H17z"/>
  <path fill="${fg}" d="M58 10h13l11.5 40c6.2 1.4 10.6 6.4 10 12.4-.5 4.8-5 7.3-9.3 5.6-2.6 3.8-8 4.9-12 2.4-4-2.5-5-7.6-2.4-12z"/>
  <path fill="${fg}" d="M67.5 75c8-3 21.5-3 29.5 0 1.2 3.6-1.2 6.4-5.4 7.6L93 106H79.5l-1.5-23.6c-5.6-1-10-3.5-10.5-7.4z"/>
  <path fill="${soft}" d="M96.2 86h4.6l1.5 20h-4.8z"/>
  <path fill="${accent}" d="M75 4c20 4.5 31 21 28 43-2.3-16-11-30-28-43z"/>
`;
export const markSvg = (opts = {}) => {
  const { bg = null, fg, accent, soft, size = 120, pad = 0, radius = 0 } = opts;
  const vb = 120 + pad * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${vb} ${vb}" width="${size}" height="${size}" role="img" aria-label="ArthroVault">${
    bg ? `<rect x="${-pad}" y="${-pad}" width="${vb}" height="${vb}" rx="${radius}" fill="${bg}"/>` : ''
  }${markPaths(fg, accent, soft)}</svg>`;
};
