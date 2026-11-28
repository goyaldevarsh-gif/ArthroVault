import { ArrowRight, BookOpen, Bookmark, Zap } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogoMark, Wordmark } from '../../components/common/Logo';
import { assetUrl } from '../../utils/format';
import { setOnboarded } from '../../utils/onboarding';

const SLIDES = [
  { title: 'Arthroplasty Made Simple', text: 'From patient selection to surgical technique and complications.', img: 'brand/onboarding-arthroplasty.webp', alt: 'Illustration of a total knee replacement implant' },
  { title: 'Arthroscopy at Your Fingertips', text: 'Portal, technique, indications and evidence — all in one place.', img: 'brand/onboarding-arthroscopy.webp', alt: 'Illustration of an arthroscopic view of the knee' }
];

const FEATURES = [
  { Icon: BookOpen, title: 'Evidence-Based Content', text: 'From standard textbooks and guidelines' },
  { Icon: Zap, title: 'Quick & Practical', text: 'Useful in OPD, OT and daily practice' },
  { Icon: Bookmark, title: 'Save & Revisit', text: 'Bookmark and make personal notes' }
];

export default function Onboarding() {
  const [i, setI] = useState(0);
  const nav = useNavigate();
  const finish = () => {
    setOnboarded();
    nav('/', { replace: true });
  };
  const last = i === SLIDES.length;
  return (
    <div className="flex min-h-[100dvh] flex-col bg-white dark:bg-[#0B1C26]">
      <div className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+16px)]">
        <span className="inline-flex items-center gap-2"><LogoMark size={30} tone="auto" /><Wordmark size="sm" /></span>
        {!last && <button className="btn-ghost" onClick={finish}>Skip</button>}
      </div>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 text-center" aria-live="polite">
        {!last ? (
          <div key={i} className="av-fade flex flex-col items-center">
            <div className="flex h-72 w-72 items-center justify-center overflow-hidden rounded-full bg-white dark:bg-[#EEF5F7]">
              <img src={assetUrl(SLIDES[i].img)} alt={SLIDES[i].alt} className="h-[88%] w-[88%] object-contain" />
            </div>
            <h1 className="mt-8 text-[26px] font-bold leading-tight tracking-tight text-navy dark:text-white">{SLIDES[i].title}</h1>
            <p className="mt-3 text-[16px] leading-relaxed muted">{SLIDES[i].text}</p>
          </div>
        ) : (
          <div className="av-fade w-full text-left">
            <div className="mb-8 flex flex-col items-center text-center">
              <LogoMark size={88} tone="auto" />
              <h1 className="mt-4 text-[26px] font-bold leading-tight tracking-tight text-navy dark:text-white">Get Started</h1>
              <p className="mt-1 text-[15px] muted">One Place. Every Joint. Every Procedure.</p>
            </div>
            <div className="space-y-5">
            {FEATURES.map(({ Icon, title, text }) => (
              <div key={title} className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal-light text-navy dark:bg-teal/15 dark:text-teal"><Icon size={22} /></span>
                <div><p className="font-semibold">{title}</p><p className="text-[14px] muted">{text}</p></div>
              </div>
            ))}
            </div>
            <p className="pt-6 text-[12px] muted">ArthroVault is an educational reference. It does not replace clinical judgement, institutional protocols or patient-specific decision-making. No login, no patient data.</p>
          </div>
        )}
      </div>
      <div className="safe-bottom mx-auto w-full max-w-md px-6 pb-8">
        <div className="mb-6 flex justify-center gap-2" aria-hidden>
          {[...SLIDES, null].map((_, k) => (
            <span key={k} className={`h-2 rounded-full transition-all ${k === i ? 'w-6 bg-teal' : 'w-2 bg-slate-200 dark:bg-white/20'}`} />
          ))}
        </div>
        {last ? (
          <button className="btn-primary w-full py-3.5 text-[16px]" onClick={finish}>Get Started <ArrowRight size={18} /></button>
        ) : (
          <div className="flex justify-end">
            <button className="btn-primary px-6" onClick={() => setI(i + 1)}>Next <ArrowRight size={18} /></button>
          </div>
        )}
      </div>
    </div>
  );
}
