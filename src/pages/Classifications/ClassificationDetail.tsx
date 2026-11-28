import { ClipboardList, NotebookPen } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BookmarkButton } from '../../components/common/BookmarkButton';
import { EmptyState } from '../../components/common/EmptyState';
import { ShareButton } from '../../components/common/ShareButton';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Blocks } from '../../components/content/BlockRenderer';
import { ReferenceList } from '../../components/content/ReferenceList';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { getClassification } from '../../data/registry';
import { useEffect } from 'react';
import { addRecent } from '../../services/database/db';

export default function ClassificationDetail() {
  const { id = '' } = useParams();
  const c = getClassification(id);
  useEffect(() => {
    if (c) addRecent({ key: `class:${c.id}`, title: c.name, subtitle: 'Classification', path: `/classifications/${c.id}` });
  }, [c]);
  if (!c) return (<><PageHeader title="Not found" /><EmptyState icon={ClipboardList} title="Classification not found" action={<Link className="btn-primary" to="/classifications">All classifications</Link>} /></>);
  return (
    <>
      <PageHeader
        title={c.shortName ?? c.name}
        subtitle="Classification"
        actions={<><BookmarkButton kind="classification" targetId={c.id} title={c.name} subtitle="Classification" path={`/classifications/${c.id}`} /><ShareButton title={c.name} /></>}
      />
      <Page>
        <StatusBadge status={c.status} />
        <h2 className="mt-2 text-[22px] font-bold tracking-tight text-navy dark:text-white">{c.name}</h2>
        <p className="mt-1 text-[14px] muted">{c.appliesTo}</p>
        <div className="mt-5 space-y-5">
          <Blocks
            blocks={[
              { type: 'bullets', title: 'Clinical use', items: [c.clinicalUse] },
              { type: 'table', caption: c.gradesTitle ?? 'Grades and definitions', headers: ['Grade', 'Definition'], rows: c.grades.map((g) => [g.grade, g.definition]) },
              ...(c.notes?.length ? [{ type: 'bullets' as const, title: 'Notes', items: c.notes }] : []),
              ...(c.pitfalls?.length ? [{ type: 'warning' as const, title: 'Do not confuse', text: c.pitfalls.join(' ') }] : []),
              ...(c.relatedTopicIds?.length ? [{ type: 'heading' as const, text: 'Related topics' }, { type: 'related' as const, topicIds: c.relatedTopicIds }] : [])
            ]}
          />
          <section>
            <h3 className="h-sec mb-2">Reference</h3>
            <ReferenceList refs={[c.reference]} />
          </section>
          <Link to={`/notes/new?kind=classification&id=${c.id}`} className="btn-ghost w-full border border-slate-200 dark:border-white/10"><NotebookPen size={18} /> Add a note</Link>
        </div>
      </Page>
    </>
  );
}
