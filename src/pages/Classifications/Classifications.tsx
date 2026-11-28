import { ChevronRight, ClipboardList, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { classifications } from '../../data/registry';
import { cap } from '../../utils/format';

export default function Classifications() {
  const [q, setQ] = useState('');
  const [joint, setJoint] = useState('all');
  const joints = [...new Set(classifications.map((c) => c.joint))];
  const n = q.trim().toLowerCase();
  const list = classifications.filter(
    (c) => (joint === 'all' || c.joint === joint) && (!n || `${c.name} ${c.shortName ?? ''} ${c.appliesTo} ${c.tags.join(' ')}`.toLowerCase().includes(n))
  );
  return (
    <>
      <PageHeader title="Classifications" subtitle={`${classifications.length} systems · grading & scores`}>
        <div className="mx-auto max-w-3xl space-y-2 px-4 pb-3 sm:px-6">
          <label className="relative block">
            <span className="sr-only">Search classifications</span>
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 muted" aria-hidden />
            <input className="input py-2.5 pl-10" placeholder="Search e.g. Paprosky, Vancouver, ICRS" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            {['all', ...joints].map((j) => (
              <button key={j} className={`chip ${joint === j ? 'chip-active' : ''}`} aria-pressed={joint === j} onClick={() => setJoint(j)}>{j === 'all' ? 'All' : cap(j)}</button>
            ))}
          </div>
        </div>
      </PageHeader>
      <Page>
        {list.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No classification found" />
        ) : (
          <div className="card divider overflow-hidden">
            {list.map((c) => (
              <Link key={c.id} to={`/classifications/${c.id}`} className="card-row">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-light text-[11px] font-bold text-navy dark:bg-teal/15 dark:text-teal">{c.grades.length}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium">{c.name}</span>
                  <span className="block truncate text-[12px] muted">{c.appliesTo}</span>
                </span>
                <ChevronRight size={18} className="muted" aria-hidden />
              </Link>
            ))}
          </div>
        )}
      </Page>
    </>
  );
}
