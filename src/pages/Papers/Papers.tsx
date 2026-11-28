import { BookMarked, ExternalLink } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { LiteratureRow } from '../../components/cards/LiteratureRow';
import { EmptyState } from '../../components/common/EmptyState';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { literature } from '../../data/registry';
import textbooks from '../../data/textbooks.json';
import type { LiteratureItem } from '../../types/content';

const TABS = [
  { id: 'guidelines', label: 'Guidelines' },
  { id: 'trials', label: 'Landmark trials' },
  { id: 'reviews', label: 'Systematic reviews' },
  { id: 'consensus', label: 'Consensus' },
  { id: 'books', label: 'Textbooks' },
  { id: 'sources', label: 'Research sources' }
] as const;
const ORGS = ['AAOS', 'AAHKS', 'ESSKA', 'ISAKOS', 'ICM', 'OrthoGuidelines'] as const;
const SOURCES = [
  { label: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/' },
  { label: 'Cochrane Library', url: 'https://www.cochranelibrary.com/' },
  { label: 'Google Scholar', url: 'https://scholar.google.com/' },
  { label: 'OrthoGuidelines (AAOS)', url: 'https://www.orthoguidelines.org/' }
];

export default function Papers() {
  const [p, setP] = useSearchParams();
  const tab = (p.get('tab') as (typeof TABS)[number]['id']) || 'guidelines';
  const org = p.get('org') || 'all';
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(p);
    n.set(k, v);
    if (k === 'tab') n.delete('org');
    setP(n, { replace: true });
  };
  const filter = (fn: (l: LiteratureItem) => boolean) => literature.filter(fn);
  const lists: Record<string, LiteratureItem[]> = {
    guidelines: filter((l) => (l.kind === 'guideline' || l.kind === 'portal') && (org === 'all' || l.org === org)).sort((a, b) => Number(a.kind === 'portal') - Number(b.kind === 'portal')),
    trials: filter((l) => l.kind === 'landmark-trial'),
    reviews: filter((l) => l.kind === 'systematic-review'),
    consensus: filter((l) => l.kind === 'consensus')
  };

  return (
    <>
      <PageHeader title="Guidelines & Papers" subtitle="Original summaries with links to full sources">
        <div className="no-scrollbar mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6" role="tablist">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className={`chip ${tab === t.id ? 'chip-active' : ''}`} onClick={() => set('tab', t.id)}>{t.label}</button>
          ))}
        </div>
      </PageHeader>
      <Page>
        {tab === 'guidelines' && (
          <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4">
            {['all', ...ORGS].map((o) => (
              <button key={o} className={`chip ${org === o ? 'chip-active' : ''}`} aria-pressed={org === o} onClick={() => set('org', o)}>{o === 'all' ? 'All organisations' : o}</button>
            ))}
          </div>
        )}
        {tab in lists &&
          (lists[tab].length ? (
            <div className="card divider overflow-hidden">{lists[tab].map((l) => <LiteratureRow key={l.id} l={l} />)}</div>
          ) : (
            <EmptyState icon={BookMarked} title="Nothing here yet" text="Items are added only after their publication details are verified." />
          ))}
        {tab === 'books' && (
          <div className="space-y-3">
            <p className="text-[13px] muted">Planned core textbook library. Edition, editors and year are shown only once checked against a copy or the publisher's catalogue. No textbook text is reproduced.</p>
            <div className="card divider overflow-hidden">
              {textbooks.map((b) => (
                <div key={b.id} className="px-4 py-3">
                  <p className="font-medium">{b.title}</p>
                  <p className="text-[13px] muted">{b.authors}</p>
                  <p className={`mt-0.5 text-[12px] ${b.verified ? 'text-success' : 'text-[#8a5a12] dark:text-warn'}`}>{b.edition}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === 'sources' && (
          <div className="card divider overflow-hidden">
            {SOURCES.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="card-row">
                <span className="flex-1 font-medium">{s.label}</span><ExternalLink size={16} className="muted" />
              </a>
            ))}
          </div>
        )}
        <p className="mt-6 text-[12px] muted">External links open the publisher or organisation website and need an internet connection. Full papers are not stored in the app.</p>
      </Page>
    </>
  );
}
