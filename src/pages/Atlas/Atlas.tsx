import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lightbox } from '../../components/content/Lightbox';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { atlas, getTopic } from '../../data/registry';
import { figureSrc } from '../../utils/figures';
import { assetUrl } from '../../utils/format';

export default function Atlas() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <PageHeader title="Image Atlas" subtitle="Original illustrative diagrams" />
      <Page wide>
        <p className="mb-4 rounded-xl bg-white p-3 text-[13px] shadow-card dark:bg-[#12303D]">
          All images here are illustrations. They are schematic, not to scale, and are not radiographs or patient images. Tap one to enlarge it.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {atlas.map((a, i) => (
            <figure key={a.id} className="card overflow-hidden">
              <button className="block w-full bg-white p-3" onClick={() => setOpen(i)} aria-label={`Enlarge ${a.title}`}>
                <img src={assetUrl(figureSrc(a.src).replace(/^(illustrations\/[\w-]+)\.svg$/, '$1-thumb.svg'))} alt={a.caption} className="mx-auto h-36 w-full object-contain" loading="lazy" />
              </button>
              <figcaption className="border-t border-slate-100 p-3 dark:border-white/5">
                <p className="text-[14px] font-semibold">{a.title}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {a.topicIds.map((t) => (
                    <Link key={t} to={`/t/${t}`} className="text-[12px] font-medium text-teal-dark hover:underline dark:text-teal">{getTopic(t)?.shortTitle ?? t}</Link>
                  ))}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
        {open !== null && <Lightbox src={assetUrl(figureSrc(atlas[open].src))} alt={atlas[open].caption} caption={`${atlas[open].title} — ${atlas[open].caption} (illustrative)`} onClose={() => setOpen(null)} />}
      </Page>
    </>
  );
}
