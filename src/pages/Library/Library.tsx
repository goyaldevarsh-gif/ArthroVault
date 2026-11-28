import { ChevronRight, Library as LibIcon } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { library } from '../../data/registry';
import type { LibraryKind } from '../../types/content';
import { cap } from '../../utils/format';

export const LIB_META: Record<LibraryKind, { title: string; sub: string }> = {
  tests: { title: 'Clinical special tests', sub: 'How to perform, positive finding, significance' },
  anatomy: { title: 'Important anatomical structures', sub: 'Surgically relevant anatomy' },
  implants: { title: 'Implant designs', sub: 'Principles — no brand endorsement' },
  portals: { title: 'Arthroscopic portals', sub: 'Placement and structures at risk' }
};

export default function Library() {
  const { kind } = useParams();
  if (!kind || !(kind in LIB_META)) return <Navigate to="/more" replace />;
  const k = kind as LibraryKind;
  const items = library.filter((e) => e.kind === k);
  const joints = [...new Set(items.map((i) => i.joint))];
  return (
    <>
      <PageHeader title={LIB_META[k].title} subtitle={LIB_META[k].sub} />
      <Page>
        {items.length === 0 ? (
          <EmptyState icon={LibIcon} title="Nothing here yet" />
        ) : (
          joints.map((j) => (
            <section key={j} className="mb-6">
              <h2 className="h-sec mb-2 px-1">{cap(j)}</h2>
              <div className="card divider overflow-hidden">
                {items.filter((i) => i.joint === j).map((e) => (
                  <Link key={e.id} to={`/library/${k}/${e.id}`} className="card-row">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-medium">{e.title}</span>
                      <span className="block truncate text-[12px] muted">{e.summary}</span>
                    </span>
                    {e.status === 'under-development' && <StatusBadge status={e.status} compact />}
                    <ChevronRight size={18} className="muted" aria-hidden />
                  </Link>
                ))}
              </div>
            </section>
          ))
        )}
      </Page>
    </>
  );
}
