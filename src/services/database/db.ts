import Dexie, { type Table } from 'dexie';

export type SavedKind = 'topic' | 'section' | 'classification' | 'literature' | 'library' | 'case' | 'ot';

export interface Bookmark {
  key: string; // `${kind}:${id}` or `${kind}:${id}#${sectionId}`
  kind: SavedKind;
  targetId: string;
  sectionId?: string;
  title: string;
  subtitle?: string;
  path: string;
  createdAt: number;
}

export interface Note {
  id?: number;
  title: string;
  body: string;
  linkKind?: SavedKind;
  linkId?: string;
  linkSectionId?: string;
  linkTitle?: string;
  linkPath?: string;
  createdAt: number;
  updatedAt: number;
}

export interface RecentItem {
  key: string;
  title: string;
  subtitle?: string;
  path: string;
  viewedAt: number;
}

export interface SearchHistoryItem {
  query: string;
  at: number;
}

export interface Pref {
  key: string;
  value: unknown;
}

class ArthroVaultDB extends Dexie {
  bookmarks!: Table<Bookmark, string>;
  notes!: Table<Note, number>;
  recent!: Table<RecentItem, string>;
  searches!: Table<SearchHistoryItem, string>;
  prefs!: Table<Pref, string>;

  constructor() {
    super('arthrovault');
    this.version(1).stores({
      bookmarks: 'key, kind, createdAt',
      notes: '++id, linkKind, linkId, updatedAt',
      recent: 'key, viewedAt',
      searches: 'query, at',
      prefs: 'key'
    });
  }
}

export const db = new ArthroVaultDB();

export const bookmarkKey = (kind: SavedKind, id: string, sectionId?: string) => `${kind}:${id}${sectionId ? `#${sectionId}` : ''}`;

const RECENT_LIMIT = 30;
const SEARCH_LIMIT = 8;

export async function addRecent(item: Omit<RecentItem, 'viewedAt'>) {
  await db.recent.put({ ...item, viewedAt: Date.now() });
  const count = await db.recent.count();
  if (count > RECENT_LIMIT) {
    const old = await db.recent.orderBy('viewedAt').limit(count - RECENT_LIMIT).primaryKeys();
    await db.recent.bulkDelete(old);
  }
}

export async function addSearch(query: string) {
  const q = query.trim();
  if (q.length < 2) return;
  await db.searches.put({ query: q, at: Date.now() });
  const count = await db.searches.count();
  if (count > SEARCH_LIMIT) {
    const old = await db.searches.orderBy('at').limit(count - SEARCH_LIMIT).primaryKeys();
    await db.searches.bulkDelete(old);
  }
}

export async function toggleBookmark(b: Omit<Bookmark, 'createdAt'>) {
  const existing = await db.bookmarks.get(b.key);
  if (existing) {
    await db.bookmarks.delete(b.key);
    return false;
  }
  await db.bookmarks.put({ ...b, createdAt: Date.now() });
  return true;
}

export async function getPref<T>(key: string, fallback: T): Promise<T> {
  const p = await db.prefs.get(key);
  return (p?.value as T) ?? fallback;
}

export async function setPref(key: string, value: unknown) {
  await db.prefs.put({ key, value });
}

export async function clearAllData() {
  await Promise.all([db.bookmarks.clear(), db.notes.clear(), db.recent.clear(), db.searches.clear(), db.prefs.clear()]);
  try {
    localStorage.clear();
  } catch {
    /* storage may be unavailable */
  }
}
