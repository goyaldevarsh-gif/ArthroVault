import { db, toggleBookmark, type Bookmark } from '../services/database/db';
import { useLiveQuery } from './useLiveQuery';

export function useBookmark(b: Omit<Bookmark, 'createdAt'>) {
  const { data } = useLiveQuery(() => db.bookmarks.get(b.key).then((x) => !!x), [b.key], false);
  return { saved: data, toggle: () => toggleBookmark(b) };
}
