import { Bookmark, BookmarkX, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { useLiveQuery } from '../../hooks/useLiveQuery';
import { db } from '../../services/database/db';

const KIND_LABEL = { topic: 'Topic', section: 'Section', classification: 'Classification', literature: 'Paper / guideline', library: 'Library', case: 'OPD case', ot: 'OT card' };

export default function Bookmarks() {
  const [q, setQ] = useState('');
  const { data, loading } = useLiveQuery(() => db.bookmarks.orderBy('createdAt').reverse().toArray(), [], []);
  const n = q.trim().toLowerCase();
  const list = data.filter((b) => !n || `${b.title} ${b.subtitle ?? ''}`.toLowerCase().includes(n));
  return (
    <>
      <PageHeader title="Saved" subtitle={`${data.length} bookmark${data.length === 1 ? '' : 's'}`} back={false} />
      <Page>
        {data.length > 0 && (
          <label className="relative mb-4 block">
            <span className="sr-only">Search saved items</span>
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 muted" aria-hidden />
            <input className="input py-2.5 pl-10" placeholder="Search saved items" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        )}
        {loading ? null : data.length === 0 ? (
          <EmptyState icon={Bookmark} title="No bookmarks yet" text="Tap the bookmark icon on any topic, section, classification or paper to save it here. Saved items are stored on this device." action={<Link to="/" className="btn-primary">Browse topics</Link>} />
        ) : list.length === 0 ? (
          <EmptyState icon={Search} title="No saved item matches" />
        ) : (
          <ul className="card divider overflow-hidden">
            {list.map((b) => (
              <li key={b.key} className="flex items-center">
                <Link to={b.path} className="card-row min-w-0 flex-1">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">{b.title}</span>
                    <span className="block truncate text-[12px] muted">{KIND_LABEL[b.kind]}{b.subtitle ? ` · ${b.subtitle}` : ''}</span>
                  </span>
                </Link>
                <button className="icon-btn mr-2 shrink-0" onClick={() => db.bookmarks.delete(b.key)} aria-label={`Remove bookmark ${b.title}`}>
                  <BookmarkX size={19} className="text-danger" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </>
  );
}
