import { ChevronRight, ExternalLink } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { PendingNotice, StatusBadge } from '../../components/common/StatusBadge';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { chapters, getPillar } from '../../data/registry';
import type { Section } from '../../types/content';
import { chapterContent } from '../../utils/pillar';

const clean = (t: string) => t.replace(/\[ref:[^\]]+\]/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
function snippet(blocks: Section['blocks']): string {
  for (const b of blocks) {
    if (b.type === 'paragraph') return clean(b.text);
    if (b.type === 'bullets' || b.type === 'numbered') return clean(b.items.slice(0, 2).join(' · '));
    if (b.type === 'pearl' || b.type === 'warning') return clean(b.text);
  }
  return '';
}

export default function PillarChapter() {
  const { pillarId, chapterId } = useParams();
  const p = getPillar(pillarId);
  const c = chapters.find((x) => x.id === chapterId);
  if (!p) return <Navigate to="/" replace />;
  if (!c) return <Navigate to={`/p/${p.id}`} replace />;
  const data = chapterContent(p, c);
  const byTopic = new Map<string, typeof data.sections>();
  data.sections.forEach((x) => byTopic.set(x.topic.id, [...(byTopic.get(x.topic.id) ?? []), x]));
  const idx = chapters.findIndex((x) => x.id === c.id);
  const prev = chapters[idx - 1];
  const next = chapters[idx + 1];

  return (
    <>
      <PageHeader title={c.title} subtitle={p.title} back={`/p/${p.id}`} />
      <Page>
        <p className="mb-4 text-[14px] muted">{c.blurb}.</p>
        {data.count === 0 && <PendingNotice note={`No ${c.title.toLowerCase()} content has been added for ${p.short} yet. It will be written only from a verified source.`} />}

        {data.classifications.length > 0 && (
          <section className="mb-6">
            <h2 className="h-sec mb-2 px-1">Classifications and scores</h2>
            <div className="card divider overflow-hidden">
              {data.classifications.map((x) => (
                <Link key={x.id} to={`/classifications/${x.id}`} className="card-row">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium">{x.name}</span>
                    <span className="block truncate text-[12px] muted">{x.appliesTo}</span>
                  </span>
                  <ChevronRight size={18} className="muted" aria-hidden />
                </Link>
              ))}
            </div>
          </section>
        )}

        {[...byTopic.values()].map((rows) => (
          <section key={rows[0].topic.id} className="mb-6">
            <h2 className="h-sec mb-2 px-1">{rows[0].topic.title}</h2>
            <div className="card divider overflow-hidden">
              {rows.map(({ topic, section }) => (
                <Link key={section.id} to={`/t/${topic.id}/${section.id}`} className="card-row">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium">{section.title}</span>
                    <span className="line-clamp-2 block text-[12px] muted">{snippet(section.blocks) || `${section.blocks.length} ${section.blocks.length === 1 ? 'block' : 'blocks'}`}</span>
                  </span>
                  {section.status === 'under-development' && <StatusBadge status="under-development" compact />}
                  <ChevronRight size={18} className="muted" aria-hidden />
                </Link>
              ))}
            </div>
          </section>
        ))}

        {data.library.length > 0 && (
          <section className="mb-6">
            <h2 className="h-sec mb-2 px-1">Quick reference</h2>
            <div className="card divider overflow-hidden">
              {data.library.map((e) => (
                <Link key={e.id} to={`/library/${e.kind}/${e.id}`} className="card-row">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium">{e.title}</span>
                    <span className="block truncate text-[12px] muted">{e.summary}</span>
                  </span>
                  <ChevronRight size={18} className="muted" aria-hidden />
                </Link>
              ))}
            </div>
          </section>
        )}

        {data.literature.length > 0 && (
          <section className="mb-6">
            <h2 className="h-sec mb-2 px-1">Guidelines, trials and portals</h2>
            <div className="card divider overflow-hidden">
              {data.literature.map((l) => (
                <Link key={l.id} to={`/papers/${l.id}`} className="card-row">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium">{l.shortTitle ?? l.title}</span>
                    <span className="block truncate text-[12px] muted">{l.organization}{l.year ? ` · ${l.year}` : ''} · {l.topic}</span>
                  </span>
                  <ExternalLink size={15} className="muted" aria-hidden />
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-6 flex gap-2">
          {prev ? <Link to={`/p/${p.id}/${prev.id}`} className="btn-ghost min-w-0 flex-1 justify-start"><span className="truncate">← {prev.title}</span></Link> : <span className="flex-1" />}
          {next && <Link to={`/p/${p.id}/${next.id}`} className="btn-primary min-w-0 flex-1 justify-end"><span className="truncate">{next.title} →</span></Link>}
        </div>
      </Page>
    </>
  );
}
