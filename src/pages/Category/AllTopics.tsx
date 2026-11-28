import { TopicRow } from '../../components/cards/TopicRow';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { allTopics, contentCounts } from '../../data/registry';

export default function AllTopics() {
  const c = contentCounts();
  const sorted = [...allTopics].sort((a, b) => a.title.localeCompare(b.title));
  return (
    <>
      <PageHeader title="All topics" subtitle={`${c.topics} with content · ${c.total} total`} />
      <Page>
        <div className="card divider overflow-hidden">
          {sorted.map((t) => <TopicRow key={t.id} t={t} showGroup />)}
        </div>
      </Page>
    </>
  );
}
