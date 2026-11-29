import { AlertTriangle, ChevronRight, Lightbulb } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Blocks } from '../../components/content/BlockRenderer';
import { makeRefCtx, RefContext } from '../../components/content/RefContext';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { getPillar, getTopic, pillarTopics } from '../../data/registry';
import type { Block } from '../../types/content';
import type { Topic } from '../../types/content';
import { sortedSections } from '../../utils/topic';

type Item = { kind: 'pearl' | 'warning'; block: Block; sectionId: string; sectionTitle: string };

function collect(t: Topic) {
  const secs = sortedSections(t);
  const key = secs.find((s) => s.kind === 'overview')?.blocks.find((b) => b.type === 'bullets');
  const items: Item[] = [];
  secs.forEach((s) =>
    s.blocks.forEach((b) => {
      if (b.type === 'pearl' || b.type === 'warning') items.push({ kind: b.type, block: b, sectionId: s.id, sectionTitle: s.title });
    })
  );
  return { key, items };
}

function TopicQuick({ t }: { t: Topic }) {
  const { key, items } = collect(t);
  return (
    <RefContext.Provider value={makeRefCtx(t.references)}>
      <section className="card p-4">
        <Link to={`/t/${t.id}`} className="flex items-center gap-2">
          <h3 className="flex-1 text-[17px] font-bold leading-snug text-navy dark:text-white">{t.title}</h3>
          <ChevronRight size={18} className="muted" aria-hidden />
        </Link>
        {key && key.type === 'bullets' && (
          <div className="mt-3">
            <p className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">Key points</p>
            <Blocks blocks={[{ ...key, title: undefined }]} />
          </div>
        )}
        {items.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-[12px] font-bold uppercase tracking-wider text-teal-dark dark:text-teal">Pearls and warnings</p>
            {items.map((it, i) => (
              <div key={i}>
                <Link to={`/t/${t.id}/${it.sectionId}`} className="mb-1 flex items-center gap-1.5 text-[12px] muted">
                  {it.kind === 'pearl' ? <Lightbulb size={13} aria-hidden /> : <AlertTriangle size={13} aria-hidden />}
                  {it.sectionTitle}
                </Link>
                <Blocks blocks={[it.block]} />
              </div>
            ))}
          </div>
        )}
        {!key && items.length === 0 && <p className="mt-2 text-[14px] muted">No key points or pearls written for this topic yet.</p>}
      </section>
    </RefContext.Provider>
  );
}

export default function Quick() {
  const { id = '' } = useParams();
  const pillar = getPillar(id);
  const topic = getTopic(id);
  if (pillar) {
    const topics = pillarTopics(pillar).filter((t) => t.contentStatus !== 'under-development');
    return (
      <>
        <PageHeader title="Quick revision" subtitle={pillar.title} back={`/p/${pillar.id}`} />
        <Page>
          <p className="mb-3 text-[14px] leading-relaxed muted">
            Key points, pearls and warnings from every {pillar.short ?? pillar.title} topic on one page, in the same words and with the same citations as the full topics. Tap a topic title to open it.
          </p>
          <div className="space-y-4">{topics.map((t) => <TopicQuick key={t.id} t={t} />)}</div>
        </Page>
      </>
    );
  }
  if (topic && topic.contentStatus !== 'under-development')
    return (
      <>
        <PageHeader title="Pearls and warnings" subtitle={topic.shortTitle} back={`/t/${topic.id}`} />
        <Page><TopicQuick t={topic} /></Page>
      </>
    );
  return <Navigate to="/" replace />;
}
