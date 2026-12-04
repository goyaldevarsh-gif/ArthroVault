import { ChevronRight, Clock, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { useLiveQuery } from '../../hooks/useLiveQuery';
import { addSearch, db } from '../../services/database/db';
import { search, type ResultType } from '../../services/search';

const SUGGESTIONS = ['stiff TKR', 'Lachman', 'PJI criteria', 'Paprosky', 'Bankart', 'Kellgren-Lawrence', 'aspirin VTE', 'meniscal root'];
const TYPE_CLS: Partial<Record<ResultType, string>> = {
  Topic: 'bg-navy text-white dark:bg-teal dark:text-navy-2',
  Classification: 'bg-teal-light text-navy dark:bg-teal/15 dark:text-teal',
  Complication: 'bg-danger/10 text-danger',
  Guideline: 'bg-success/10 text-success',
  Paper: 'bg-success/10 text-success',
  Consensus: 'bg-success/10 text-success',
  Case: 'bg-amber-100 text-amber-800 dark:bg-amber-300/15 dark:text-amber-300',
  'OT card': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-400/15 dark:text-indigo-300'
};

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [type, setType] = useState<'all' | ResultType>('all');
  const inputRef = useRef<HTMLInputElement>(null);
  const nav = useNavigate();
  const { data: history } = useLiveQuery(() => db.searches.orderBy('at').reverse().toArray(), [], []);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  useEffect(() => {
    const id = setTimeout(() => setParams(q ? { q } : {}, { replace: true }), 250);
    return () => clearTimeout(id);
  }, [q, setParams]);

  const hits = useMemo(() => search(q), [q]);
  const types = useMemo(() => [...new Set(hits.map((h) => h.type))], [hits]);
  const shown = type === 'all' ? hits : hits.filter((h) => h.type === type);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="sticky top-0 z-20 bg-bg px-4 pb-2 pt-[calc(env(safe-area-inset-top)+22px)] dark:bg-[#0B1C26] sm:px-6">
        <form role="search" onSubmit={(e) => { e.preventDefault(); addSearch(q); inputRef.current?.blur(); }} className="relative">
          <label htmlFor="q" className="sr-only">Search ArthroVault</label>
          <Search size={20} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy dark:text-teal" aria-hidden />
          <input
            id="q"
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            className="input pl-11 pr-11 text-[16px]"
            placeholder="Search a condition, procedure, implant or topic..."
            value={q}
            onChange={(e) => { setQ(e.target.value); setType('all'); }}
          />
          {q && (
            <button type="button" onClick={() => { setQ(''); inputRef.current?.focus(); }} aria-label="Clear search" className="icon-btn absolute right-1.5 top-1/2 h-8 w-8 -translate-y-1/2">
              <X size={16} />
            </button>
          )}
        </form>
        {q && types.length > 1 && (
          <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Filter results by type">
            {(['all', ...types] as const).map((t) => (
              <button key={t} className={`chip ${type === t ? 'chip-active' : ''}`} aria-pressed={type === t} onClick={() => setType(t)}>
                {t === 'all' ? `All (${hits.length})` : `${t} (${hits.filter((h) => h.type === t).length})`}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="px-4 pb-8 pt-2 sm:px-6">
        {!q ? (
          <>
            {history.length > 0 && (
              <section className="mb-6">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="h-sec">Recent searches</h2>
                  <button className="text-[13px] font-semibold text-teal-dark dark:text-teal" onClick={() => db.searches.clear()}>Clear</button>
                </div>
                <div className="card divider overflow-hidden">
                  {history.map((h) => (
                    <button key={h.query} className="card-row w-full" onClick={() => setQ(h.query)}>
                      <Clock size={16} className="muted" aria-hidden /><span className="flex-1">{h.query}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}
            <h2 className="h-sec mb-2">Try</h2>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} className="chip" onClick={() => setQ(s)}>{s}</button>
              ))}
            </div>
          </>
        ) : shown.length === 0 ? (
          <EmptyState icon={Search} title={`No results for “${q}”`} text="Try a shorter word, an abbreviation (TKA, ACL, PJI) or browse the categories." action={<button className="btn-ghost" onClick={() => nav('/topics')}>Browse all topics</button>} />
        ) : (
          <ul className="card divider overflow-hidden" aria-label={`${shown.length} results`}>
            {shown.map((h) => (
              <li key={h.id}>
                <Link to={h.path} onClick={() => addSearch(q)} className="card-row">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium leading-snug">{h.title}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-2 text-[12px]">
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${TYPE_CLS[h.type] ?? 'bg-slate-100 text-ink dark:bg-white/10 dark:text-slate-200'}`}>{h.type}</span>
                      <span className="muted">{h.context}</span>
                    </span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
