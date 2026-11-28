import { Fragment, type ReactNode } from 'react';
import { keyForTerm, termRegex } from '../../lib/glossary';
import { Term } from './Term';
import { useRefs } from './RefContext';

function withTerms(str: string, kb: { n: number }): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of str.matchAll(termRegex)) {
    const key = keyForTerm(m[0]);
    if (!key) continue;
    if (m.index! > last) out.push(str.slice(last, m.index));
    out.push(<Term key={`t${kb.n++}`} k={key}>{m[0]}</Term>);
    last = m.index! + m[0].length;
  }
  if (last < str.length) out.push(str.slice(last));
  return out;
}

/** Renders **bold** and inline citations written as [ref:id] (shown as numbered superscripts). */
export function RichText({ text }: { text: string }) {
  const { indexOf } = useRefs();
  const parts: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\[ref:[^\]]+\])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  const kb = { n: 0 };
  let lastRefEnd = -1;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(<Fragment key={k++}>{withTerms(text.slice(last, m.index), kb)}</Fragment>);
    const tok = m[0];
    if (tok.startsWith('**')) parts.push(<strong key={k++} className="font-semibold text-ink dark:text-white">{tok.slice(2, -2)}</strong>);
    else {
      const ids = tok.slice(5, -1).split(',').map((s) => s.trim());
      // Separate citations so "[2][1|p.409]" never reads as "21 p.409".
      const sep = ids.some((r) => r.includes('|')) ? '; ' : ', ';
      const joined = lastRefEnd === m.index;
      parts.push(
        <sup key={k++} className="ml-0.5 whitespace-nowrap">
          {joined && <span className="muted">; </span>}
          {ids.map((raw, i) => {
            const [id, loc] = raw.split('|').map((x) => x.trim());
            const n = indexOf(id);
            return (
              <a key={raw} href={`#ref-${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`ref-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} className="font-semibold text-teal-dark no-underline hover:underline dark:text-teal" aria-label={`Reference ${n ?? id}${loc ? `, ${loc}` : ''}`}>
                {i > 0 ? sep : ''}
                {n ?? '?'}
                {loc && <span className="font-medium"> {loc}</span>}
              </a>
            );
          })}
        </sup>
      );
    }
    last = m.index + tok.length;
    if (!tok.startsWith('**')) lastRefEnd = last;
  }
  if (last < text.length) parts.push(<Fragment key={k++}>{withTerms(text.slice(last), kb)}</Fragment>);
  return <>{parts}</>;
}
