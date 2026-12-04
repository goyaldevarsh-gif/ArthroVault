import { ChevronDown, Image as ImageIcon, Network, Sparkles, Table2, ListOrdered } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Block } from '../../types/content';
import { INTERACTIVE } from '../../utils/features';
import { Blocks } from './BlockRenderer';

type Group = { title?: string; start: number; blocks: Block[] };

function split(blocks: Block[]): Group[] {
  const out: Group[] = [{ start: 0, blocks: [] }];
  blocks.forEach((b, i) => {
    if (b.type === 'heading') out.push({ title: b.text, start: i, blocks: [] });
    else out[out.length - 1].blocks.push(b);
  });
  return out.filter((g) => g.title || g.blocks.length);
}

function meta(blocks: Block[]) {
  const n = (f: (b: Block) => boolean) => blocks.filter(f).length;
  return [
    { k: 'try', n: n((b) => INTERACTIVE.has(b.type)), Icon: Sparkles, l: 'try it' },
    { k: 'flow', n: n((b) => b.type === 'flowchart'), Icon: Network, l: 'flowchart' },
    { k: 'fig', n: n((b) => b.type === 'image' && !!b.src && b.kind !== 'placeholder'), Icon: ImageIcon, l: 'figure' },
    { k: 'tab', n: n((b) => b.type === 'table'), Icon: Table2, l: 'table' },
    { k: 'step', n: n((b) => b.type === 'steps' || b.type === 'numbered'), Icon: ListOrdered, l: 'step list' }
  ]
    .filter((m) => m.n > 0)
    .map((m) => ({ ...m, l: m.n > 1 && m.k !== 'try' ? `${m.l}s` : m.l }));
}

const LONG = 7; // blocks; shorter sections are simply shown open

/**
 * A section split at its headings into parts that open and close, so a long chapter reads like an index first.
 * `focus` is a block index to open and scroll to (from a "Try it" link).
 */
export function SectionBody({ blocks, accent, focus }: { blocks: Block[]; accent: string; focus?: number }) {
  const groups = useMemo(() => split(blocks), [blocks]);
  const titled = groups.filter((g) => g.title);
  const collapsible = titled.length >= 3 && blocks.length > LONG;
  const focusGroup = focus === undefined ? -1 : groups.findIndex((g, i) => focus >= g.start && (i === groups.length - 1 || focus < groups[i + 1].start));
  const [open, setOpen] = useState<Set<number>>(() => {
    if (!collapsible) return new Set(groups.map((_, i) => i));
    const first = groups.findIndex((g) => g.title);
    return new Set([...groups.map((g, i) => (g.title ? -1 : i)), focusGroup >= 0 ? focusGroup : first]);
  });
  const refs = useRef<(HTMLElement | null)[]>([]);
  const focusRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (focusGroup >= 0) setTimeout(() => (focusRef.current ?? refs.current[focusGroup])?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
  }, [focusGroup]);
  /** Renders a group's blocks, with an anchor just before the focused block. */
  const body = (g: Group, i: number) => {
    if (i !== focusGroup || focus === undefined) return <Blocks blocks={g.blocks} />;
    const at = Math.max(0, focus - g.start - (g.title ? 1 : 0));
    return (
      <div className="space-y-4">
        {at > 0 && <Blocks blocks={g.blocks.slice(0, at)} />}
        <div ref={focusRef} className="scroll-mt-32" />
        <Blocks blocks={g.blocks.slice(at)} />
      </div>
    );
  };

  const all = meta(blocks);
  const allOpen = groups.every((_, i) => open.has(i));
  const toggle = (i: number) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  return (
    <>
      {collapsible && (
        <div className="mb-4 flex flex-wrap items-center gap-1.5 rounded-2xl bg-white p-3 shadow-card dark:bg-[#12303D]">
          <span className="mr-1 text-[12px] font-bold uppercase tracking-wider muted">{titled.length} parts</span>
          {all.map((m) => (
            <span key={m.k} className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold" style={{ background: `${accent}1A`, color: accent }}>
              <m.Icon size={12} aria-hidden /> {m.n} {m.l}
            </span>
          ))}
          <button type="button" className="ml-auto text-[12.5px] font-semibold text-teal-dark dark:text-teal" onClick={() => setOpen(allOpen ? new Set(groups.map((g, i) => (g.title ? -1 : i))) : new Set(groups.map((_, i) => i)))}>
            {allOpen ? 'Collapse all' : 'Open all'}
          </button>
        </div>
      )}
      <div className="space-y-3">
        {groups.map((g, i) => {
          if (!g.title || !collapsible)
            return (
              <div key={i} ref={(el) => { refs.current[i] = el; }} className="scroll-mt-28 space-y-4">
                {g.title && <Blocks blocks={[{ type: 'heading', text: g.title }]} />}
                {body(g, i)}
              </div>
            );
          const isOpen = open.has(i);
          const m = meta(g.blocks);
          return (
            <section key={i} ref={(el) => { refs.current[i] = el; }} className="scroll-mt-28">
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-expanded={isOpen}
                className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition ${isOpen ? 'bg-transparent' : 'bg-white shadow-card dark:bg-[#12303D]'}`}
              >
                <span className="h-6 w-1 shrink-0 rounded-full" style={{ background: accent }} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block text-[16.5px] font-bold leading-snug text-navy dark:text-white">{g.title}</span>
                  {!isOpen && m.length > 0 && (
                    <span className="mt-0.5 flex flex-wrap gap-x-2.5 text-[12px] muted">
                      {m.map((x) => <span key={x.k} className="inline-flex items-center gap-1"><x.Icon size={12} aria-hidden />{x.n} {x.l}</span>)}
                    </span>
                  )}
                </span>
                <ChevronDown size={20} className={`shrink-0 muted transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
              </button>
              {isOpen && <div className="mt-2 animate-rise">{body(g, i)}</div>}
            </section>
          );
        })}
      </div>
    </>
  );
}
