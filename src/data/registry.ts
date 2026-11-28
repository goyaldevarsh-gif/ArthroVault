// Content registry. Drop a new JSON file into the matching data folder and it
// is picked up automatically — no component changes needed.
import catalogJson from './catalog.json';
import pillarsJson from './pillars.json';
import type {
  AtlasItem,
  Category,
  Classification,
  Joint,
  LibraryEntry,
  LiteratureItem,
  Topic
} from '../types/content';

interface CatalogTopic {
  id: string;
  title: string;
  shortTitle: string;
  tags: string[];
}
export interface CatalogGroup {
  group: string;
  joint: Joint;
  topics: CatalogTopic[];
}
const catalog = catalogJson as Record<Category, CatalogGroup[]>;

const load = <T,>(mods: Record<string, unknown>): T[] =>
  Object.values(mods).map((m) => ((m as { default?: T }).default ?? m) as T);

const topicFiles = load<Topic>(import.meta.glob(['./arthroplasty/*.json', './arthroscopy/*.json'], { eager: true }));
const topicMap = new Map(topicFiles.map((t) => [t.id, t]));

export const classifications: Classification[] = load<Classification>(
  import.meta.glob('./classifications/*.json', { eager: true })
).sort((a, b) => a.name.localeCompare(b.name));

export const literature: LiteratureItem[] = load<LiteratureItem[]>(
  import.meta.glob(['./guidelines/*.json', './papers/*.json'], { eager: true })
)
  .flat()
  .sort((a, b) => (b.year ?? 0) - (a.year ?? 0));

export const library: LibraryEntry[] = load<LibraryEntry[]>(import.meta.glob('./library/*.json', { eager: true })).flat();

export const atlas: AtlasItem[] = load<AtlasItem[]>(import.meta.glob('./atlas.json', { eager: true })).flat();

function stubTopic(cat: Category, g: CatalogGroup, t: CatalogTopic): Topic {
  return {
    id: t.id,
    title: t.title,
    shortTitle: t.shortTitle,
    category: cat,
    joint: g.joint,
    group: g.group,
    description: '',
    tags: t.tags,
    sections: [],
    references: [],
    lastReviewed: '',
    contentStatus: 'under-development'
  };
}

const allTopicsList: Topic[] = [];
(Object.keys(catalog) as Category[]).forEach((cat) =>
  catalog[cat].forEach((g) =>
    g.topics.forEach((t) => {
      const full = topicMap.get(t.id);
      allTopicsList.push(full ? { ...full, group: full.group || g.group } : stubTopic(cat, g, t));
    })
  )
);
// Topics that exist as files but are not yet in the catalog still appear.
topicFiles.forEach((t) => {
  if (!allTopicsList.some((x) => x.id === t.id)) allTopicsList.push(t);
});

export const allTopics = allTopicsList;
export const getTopic = (id: string) => allTopicsList.find((t) => t.id === id);
export const getCatalog = (cat: Category) =>
  catalog[cat].map((g) => ({ ...g, topics: g.topics.map((t) => getTopic(t.id)!).filter(Boolean) }));
export const getClassification = (id: string) => classifications.find((c) => c.id === id);
export const getLiterature = (id: string) => literature.find((l) => l.id === id);
export const getLibraryEntry = (id: string) => library.find((l) => l.id === id);

export interface ChapterDef {
  id: string;
  title: string;
  blurb: string;
  kinds: string[];
  library?: string[];
  classifications?: boolean;
  literature?: boolean;
}
export interface PillarDef {
  id: string;
  title: string;
  short: string;
  subtitle: string;
  category: Category;
  group: string;
  joint: Joint;
  extraTopics: string[];
  topicGroups?: { title: string; blurb: string; ids: string[] }[];
  icon: string;
  libraryIds: string[];
  literatureIds: string[];
}
export const chapters = pillarsJson.chapters as ChapterDef[];
export const pillars = pillarsJson.pillars as PillarDef[];
export const getPillar = (id?: string) => pillars.find((p) => p.id === id);
export const pillarTopics = (p: PillarDef): Topic[] => {
  const own = allTopicsList.filter((t) => t.category === p.category && t.group === p.group);
  const extra = p.extraTopics.map((id) => getTopic(id)).filter((t): t is Topic => !!t && !own.includes(t));
  return [...own, ...extra];
};
export const pillarClassifications = (p: PillarDef) => {
  const ids = new Set(pillarTopics(p).map((t) => t.id));
  return classifications.filter((c) => c.relatedTopicIds?.some((id) => ids.has(id)));
};
export const pillarLibrary = (p: PillarDef) => library.filter((e) => p.libraryIds.includes(e.id));
export const pillarLiterature = (p: PillarDef) => literature.filter((l) => p.literatureIds.includes(l.id));

export const categoryMeta: Record<Category, { title: string; subtitle: string }> = {
  arthroplasty: { title: 'Arthroplasty', subtitle: 'Hip · Knee' },
  arthroscopy: { title: 'Arthroscopy', subtitle: 'Knee · Shoulder' }
};

export const contentCounts = () => ({
  topics: allTopicsList.filter((t) => t.contentStatus !== 'under-development').length,
  total: allTopicsList.length
});
