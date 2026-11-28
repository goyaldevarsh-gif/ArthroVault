import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useBookmark } from '../../hooks/useBookmark';
import { bookmarkKey, type Bookmark as B } from '../../services/database/db';

export function BookmarkButton(props: Omit<B, 'createdAt' | 'key'>) {
  const { saved, toggle } = useBookmark({ ...props, key: bookmarkKey(props.kind, props.targetId, props.sectionId) });
  return (
    <button className="icon-btn" onClick={toggle} aria-pressed={saved} aria-label={saved ? `Remove bookmark: ${props.title}` : `Bookmark ${props.title}`} title={saved ? 'Saved' : 'Save'}>
      {saved ? <BookmarkCheck size={21} className="fill-teal/20 text-teal-dark dark:text-teal" /> : <Bookmark size={21} />}
    </button>
  );
}
