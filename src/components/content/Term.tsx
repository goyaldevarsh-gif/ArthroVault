import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { glossary } from '../../lib/glossary';

/** A jargon word that opens a plain explanation when tapped. */
export function Term({ k, children }: { k: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const e = glossary.get(k);
  if (!e) return <>{children}</>;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="cursor-help border-b border-dotted border-teal-dark font-medium text-inherit dark:border-teal" aria-label={`Explain ${e.title}`}>
        {children}
      </button>
      {open && <TermSheet k={k} onClose={() => setOpen(false)} />}
    </>
  );
}

function TermSheet({ k, onClose }: { k: string; onClose: () => void }) {
  const e = glossary.get(k)!;
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(ev) => ev.target === ref.current && onClose()} className="m-auto w-[min(94vw,520px)] max-h-[85vh] overflow-y-auto rounded-2xl bg-white p-0 backdrop:bg-black/60 dark:bg-[#12303D] dark:text-slate-100">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[17px] font-semibold leading-snug">{e.title}</h3>
          <button onClick={onClose} className="icon-btn -mr-2 -mt-2 shrink-0" aria-label="Close" autoFocus>
            <X size={20} />
          </button>
        </div>
        {e.meaning && <p className="mt-2 text-[15px] leading-relaxed">{e.meaning}</p>}
        {e.grades && (
          <ul className="mt-2 space-y-1.5 text-[14.5px]">
            {e.grades.map((g, i) => (
              <li key={i}>
                <strong className="font-semibold">{g.grade}:</strong> {g.definition}
              </li>
            ))}
          </ul>
        )}
        {e.source && <p className="mt-3 text-[12px] muted">Source: {e.source}</p>}
        {e.classificationIds && (
          <div className="mt-3 flex flex-wrap gap-2">
            {e.classificationIds.map((id) => (
              <Link key={id} to={`/classifications/${id}`} onClick={onClose} className="btn-primary !py-2 text-[13px]">
                Open full classification
              </Link>
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}
