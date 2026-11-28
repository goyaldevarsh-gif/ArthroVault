import { Fragment, type ReactNode } from 'react';
import { useRefs } from './RefContext';

/** Renders **bold** and inline citations written as [ref:id] (shown as numbered superscripts). */
export function RichText({ text }: { text: string }) {
  const { indexOf } = useRefs();
  const parts: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\[ref:[^\]]+\])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(<Fragment key={k++}>{text.slice(last, m.index)}</Fragment>);
    const tok = m[0];
    if (tok.startsWith('**')) parts.push(<strong key={k++} className="font-semibold text-ink dark:text-white">{tok.slice(2, -2)}</strong>);
    else {
      const ids = tok.slice(5, -1).split(',').map((s) => s.trim());
      parts.push(
        <sup key={k++} className="ml-0.5 whitespace-nowrap">
          {ids.map((raw, i) => {
            const [id, loc] = raw.split('|').map((x) => x.trim());
            const n = indexOf(id);
            return (
              <a key={raw} href={`#ref-${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`ref-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} className="font-semibold text-teal-dark no-underline hover:underline dark:text-teal" aria-label={`Reference ${n ?? id}${loc ? `, ${loc}` : ''}`}>
                {i > 0 ? ', ' : ''}
                {n ?? '?'}
                {loc && <span className="font-medium"> {loc}</span>}
              </a>
            );
          })}
        </sup>
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(<Fragment key={k++}>{text.slice(last)}</Fragment>);
  return <>{parts}</>;
}
