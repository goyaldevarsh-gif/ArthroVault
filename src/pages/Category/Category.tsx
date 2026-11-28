import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { TopicRow } from '../../components/cards/TopicRow';
import { EmptyState } from '../../components/common/EmptyState';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { categoryMeta, getCatalog } from '../../data/registry';
import type { Category as Cat, ContentStatus } from '../../types/content';

const STATUS_FILTERS: { v: 'all' | ContentStatus; label: string }[] = [
  { v: 'all', label: 'All' },
  { v: 'basic', label: 'With content' },
  { v: 'under-development', label: 'Under development' }
];

export default function Category() {
  const { category } = useParams();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<string>('all');
  const [status, setStatus] = useState<'all' | ContentStatus>('all');
  const valid = category === 'arthroplasty' || category === 'arthroscopy';
  const groups = useMemo(() => (valid ? getCatalog(category as Cat) : []), [category, valid]);
  if (!valid) return <Navigate to="/" replace />;
  const meta = categoryMeta[category as Cat];
  const needle = q.trim().toLowerCase();
  const filtered = groups
    .filter((g) => group === 'all' || g.group === group)
    .map((g) => ({
      ...g,
      topics: g.topics.filter(
        (t) =>
          (status === 'all' || (status === 'basic' ? t.contentStatus !== 'under-development' : t.contentStatus === status)) &&
          (!needle || `${t.title} ${t.shortTitle} ${t.tags.join(' ')}`.toLowerCase().includes(needle))
      )
    }))
    .filter((g) => g.topics.length);

  return (
    <>
      <PageHeader title={meta.title} subtitle={meta.subtitle}>
        <div className="mx-auto max-w-3xl space-y-2 px-4 pb-3 sm:px-6">
          <label className="relative block">
            <span className="sr-only">Search {meta.title} topics</span>
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 muted" aria-hidden />
            <input className="input py-2.5 pl-10" placeholder={`Search ${meta.title.toLowerCase()} topics`} value={q} onChange={(e) => setQ(e.target.value)} />
            {q && <button onClick={() => setQ('')} aria-label="Clear" className="absolute right-2 top-1/2 -translate-y-1/2 icon-btn h-8 w-8"><X size={16} /></button>}
          </label>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Filter by joint">
            {['all', ...groups.map((g) => g.group)].map((g) => (
              <button key={g} className={`chip ${group === g ? 'chip-active' : ''}`} aria-pressed={group === g} onClick={() => setGroup(g)}>
                {g === 'all' ? 'All joints' : g}
              </button>
            ))}
            <span className="mx-1 w-px shrink-0 bg-slate-200 dark:bg-white/10" aria-hidden />
            {STATUS_FILTERS.map((s) => (
              <button key={s.v} className={`chip ${status === s.v ? 'chip-active' : ''}`} aria-pressed={status === s.v} onClick={() => setStatus(s.v)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </PageHeader>
      <Page>
        {filtered.length === 0 ? (
          <EmptyState icon={Search} title="No matching topics" text="Try a different word or clear the filters." action={<button className="btn-ghost" onClick={() => { setQ(''); setGroup('all'); setStatus('all'); }}>Clear filters</button>} />
        ) : (
          filtered.map((g) => (
            <section key={g.group} className="mb-6" aria-labelledby={`g-${g.group}`}>
              <h2 id={`g-${g.group}`} className="h-sec mb-2 px-1">{g.group}</h2>
              <div className="card divider overflow-hidden">
                {g.topics.map((t) => <TopicRow key={t.id} t={t} />)}
              </div>
            </section>
          ))
        )}
      </Page>
    </>
  );
}
