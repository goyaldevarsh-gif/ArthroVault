import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';

export function Lightbox({ src, alt, caption, onClose }: { src: string; alt: string; caption: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} className="m-auto max-h-[92vh] w-[min(96vw,1000px)] rounded-2xl bg-white p-0 backdrop:bg-black/80 dark:bg-[#12303D]">
      <div className="relative">
        <button onClick={onClose} className="icon-btn absolute right-2 top-2 bg-white/90 dark:bg-black/40" aria-label="Close image" autoFocus>
          <X size={20} />
        </button>
        <img src={src} alt={alt} className="max-h-[78vh] w-full bg-white object-contain" />
        <p className="p-4 text-[14px] dark:text-slate-200">{caption.replace(/\s*\[ref:[^\]]+\]/g, '')}</p>
      </div>
    </dialog>
  );
}
