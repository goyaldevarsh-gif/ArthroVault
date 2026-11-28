import { BadgeCheck, BookMarked, CircleDashed, ExternalLink } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookmarkButton } from '../../components/common/BookmarkButton';
import { EmptyState } from '../../components/common/EmptyState';
import { PendingNotice } from '../../components/common/StatusBadge';
import { Blocks } from '../../components/content/BlockRenderer';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { getLiterature } from '../../data/registry';
import { addRecent } from '../../services/database/db';
import { formatDate } from '../../utils/format';

const KIND: Record<string, string> = { guideline: 'Guideline', portal: 'Official guideline portal', 'landmark-trial': 'Landmark trial', 'systematic-review': 'Systematic review', consensus: 'Consensus statement' };

export default function PaperDetail() {
  const { id = '' } = useParams();
  const l = getLiterature(id);
  useEffect(() => {
    if (l) addRecent({ key: `lit:${l.id}`, title: l.shortTitle ?? l.title, subtitle: KIND[l.kind], path: `/papers/${l.id}` });
  }, [l]);
  if (!l) return (<><PageHeader title="Not found" /><EmptyState icon={BookMarked} title="Item not found" action={<Link className="btn-primary" to="/papers">Guidelines & Papers</Link>} /></>);
  const href = l.doi ? `https://doi.org/${l.doi}` : l.url;
  const full = l.verification === 'metadata+findings';
  return (
    <>
      <PageHeader title={l.shortTitle ?? KIND[l.kind]} subtitle={KIND[l.kind]} actions={<BookmarkButton kind="literature" targetId={l.id} title={l.shortTitle ?? l.title} subtitle={KIND[l.kind]} path={`/papers/${l.id}`} />} />
      <Page>
        <h2 className="text-[20px] font-bold leading-snug tracking-tight text-navy dark:text-white">{l.title}</h2>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-[14px] sm:grid-cols-4">
          <div><dt className="h-sec text-[11px]">Organisation / journal</dt><dd>{l.organization}</dd></div>
          <div><dt className="h-sec text-[11px]">Year</dt><dd>{l.year ?? '—'}</dd></div>
          <div><dt className="h-sec text-[11px]">Topic</dt><dd>{l.topic}</dd></div>
          <div><dt className="h-sec text-[11px]">Last verified</dt><dd>{formatDate(l.lastVerified)}</dd></div>
        </dl>
        <p className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold ${full ? 'bg-success/10 text-success' : 'bg-warn/15 text-[#8a5a12] dark:text-warn'}`}>
          {full ? <BadgeCheck size={14} /> : <CircleDashed size={14} />}
          {full ? 'Publication details and findings checked against the source' : l.verification === 'metadata' ? 'Publication details checked; summary pending verification' : l.kind === 'portal' || l.kind === 'guideline' ? 'Official link checked' : 'Source record located; publication details and summary pending verification'}
        </p>
        {l.outdated && <p className="mt-3 rounded-xl bg-warn/10 p-3 text-[13px] font-medium">This item may be superseded. Check the organisation's website for the current version.</p>}
        <div className="mt-5 space-y-4">
          {l.design && <Blocks blocks={[{ type: 'bullets', title: 'Design', items: [l.design] }]} />}
          {l.summary ? <Blocks blocks={[{ type: 'heading', text: 'Summary' }, { type: 'paragraph', text: l.summary }]} /> : l.kind !== 'portal' && <PendingNotice note="The summary will be added after the full text or abstract has been checked." />}
          {l.summary && l.kind === 'portal' && null}
          {l.keyMessage && <Blocks blocks={[{ type: 'evidence', kind: l.kind === 'guideline' ? 'guideline' : l.kind === 'consensus' ? 'consensus' : 'evidence', source: `${l.shortTitle ?? l.organization}${l.year ? `, ${l.year}` : ''}`, text: l.keyMessage }]} />}
          {l.relatedTopicIds?.length ? <Blocks blocks={[{ type: 'heading', text: 'Related topics' }, { type: 'related', topicIds: l.relatedTopicIds }]} /> : null}
          <a href={href} target="_blank" rel="noopener noreferrer" className="btn-teal w-full">
            {l.doi ? `Open via DOI ${l.doi}` : 'Open official source'} <ExternalLink size={16} />
          </a>
          <p className="text-[12px] muted">Original summary written for ArthroVault. Read the full source before applying it to patient care.</p>
        </div>
      </Page>
    </>
  );
}
