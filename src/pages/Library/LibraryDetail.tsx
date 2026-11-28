import { Library as LibIcon, NotebookPen } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BookmarkButton } from '../../components/common/BookmarkButton';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Blocks } from '../../components/content/BlockRenderer';
import { makeRefCtx, RefContext } from '../../components/content/RefContext';
import { ReferenceList } from '../../components/content/ReferenceList';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { getLibraryEntry } from '../../data/registry';
import { LIB_META } from './Library';

export default function LibraryDetail() {
  const { id = '', kind = '' } = useParams();
  const e = getLibraryEntry(id);
  if (!e || e.kind !== kind) return (<><PageHeader title="Not found" /><EmptyState icon={LibIcon} title="Entry not found" action={<Link className="btn-primary" to="/more">Back to More</Link>} /></>);
  const meta = LIB_META[e.kind];
  const refs = e.references ?? [];
  return (
    <RefContext.Provider value={makeRefCtx(refs)}>
      <PageHeader title={e.title} subtitle={meta.title} actions={<BookmarkButton kind="library" targetId={e.id} title={e.title} subtitle={meta.title} path={`/library/${e.kind}/${e.id}`} />} />
      <Page>
        <StatusBadge status={e.status} />
        <p className="mt-2 text-[15px] muted">{e.summary}</p>
        <div className="mt-5">
          <Blocks blocks={[...e.blocks, ...(e.relatedTopicIds?.length ? [{ type: 'heading' as const, text: 'Related topics' }, { type: 'related' as const, topicIds: e.relatedTopicIds }] : [])]} />
        </div>
        {refs.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-[17px] font-bold">References</h2>
            <ReferenceList refs={refs} />
          </section>
        )}
        <Link to={`/notes/new?kind=library&id=${e.id}`} className="btn-ghost mt-6 w-full border border-slate-200 dark:border-white/10"><NotebookPen size={18} /> Add a note</Link>
      </Page>
    </RefContext.Provider>
  );
}
