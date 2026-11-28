import { NotebookPen, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { useLiveQuery } from '../../hooks/useLiveQuery';
import { db } from '../../services/database/db';
import { formatDate } from '../../utils/format';

export default function Notes() {
  const [q, setQ] = useState('');
  const { data, loading } = useLiveQuery(() => db.notes.orderBy('updatedAt').reverse().toArray(), [], []);
  const n = q.trim().toLowerCase();
  const list = data.filter((x) => !n || `${x.title} ${x.body} ${x.linkTitle ?? ''}`.toLowerCase().includes(n));
  return (
    <>
      <PageHeader title="Notes" subtitle="Stored only on this device" back={false} actions={<Link to="/notes/new" className="btn-teal py-2"><Plus size={18} /> New</Link>} />
      <Page>
        {data.length > 0 && (
          <label className="relative mb-4 block">
            <span className="sr-only">Search notes</span>
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 muted" aria-hidden />
            <input className="input py-2.5 pl-10" placeholder="Search notes" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        )}
        {loading ? null : data.length === 0 ? (
          <EmptyState icon={NotebookPen} title="No notes yet" text="Write your own pearls, case learnings or OT reminders. Link a note to a topic, section or classification from its page." action={<Link to="/notes/new" className="btn-primary"><Plus size={18} /> Write a note</Link>} />
        ) : list.length === 0 ? (
          <EmptyState icon={Search} title="No note matches" />
        ) : (
          <ul className="space-y-3">
            {list.map((x) => (
              <li key={x.id}>
                <Link to={`/notes/${x.id}`} className="card block p-4 hover:ring-1 hover:ring-teal">
                  <p className="font-semibold">{x.title || 'Untitled note'}</p>
                  {x.linkTitle && <p className="mt-0.5 text-[12px] font-medium text-teal-dark dark:text-teal">{x.linkTitle}</p>}
                  <p className="mt-1 line-clamp-3 whitespace-pre-line text-[14px] muted">{x.body}</p>
                  <p className="mt-2 text-[11px] muted">Edited {formatDate(x.updatedAt)}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </>
  );
}
