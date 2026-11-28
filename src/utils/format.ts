export const greeting = (d = new Date()) => {
  const h = d.getHours();
  if (h < 12) return 'Good Morning, Doctor';
  if (h < 17) return 'Good Afternoon, Doctor';
  return 'Good Evening, Doctor';
};

export const formatDate = (iso?: string | number) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const assetUrl = (p: string) => (p.startsWith('http') ? p : `${import.meta.env.BASE_URL}${p.replace(/^\//, '')}`);
