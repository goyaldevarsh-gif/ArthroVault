import { ArrowRight, BookOpen, Bookmark, Zap } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogoMark, Wordmark } from '../../components/common/Logo';
import { assetUrl } from '../../utils/format';
import { setOnboarded } from '../../utils/onboarding';

const SLIDES = [
  { title: 'Welcome to ArthroVault', text: 'Your complete arthroplasty and arthroscopy reference companion.', img: 'illustrations/knee-anatomy.svg', alt: 'Minimal anatomical knee illustration' },
  { title: 'Arthroplasty Made Simple', text: 'From patient selection and preoperative planning to surgical techniques and complications.', img: 'illustrations/tka.svg', alt: 'Total knee replacement illustration' },
  { title: 'Arthroscopy at Your Fingertips', text: 'Explore portals, techniques, indications, rehabilitation and evidence-based management.', img: 'illustrations/arthroscopy-knee.svg', alt: 'Arthroscopic view of the knee and meniscus' }
];

const FEATURES = [
  { Icon: BookOpen, title: 'Evidence-based content', text: 'Built from standard textbooks and guidelines, with sources shown.' },
  { Icon: Zap, title: 'Quick & practical', text: 'Made for OPD, OT and daily practice. Works offline.' },
  { Icon: Bookmark, title: 'Save & revisit', text: 'Bookmark topics and keep personal notes on this device.' }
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
      <div className="safe-top flex items-center justify-between px-5 pt-4">
        <span className="inline-flex items-center gap-2"><LogoMark size={28} fg="#0B3D4A" soft="#9FD9D1" className="dark:hidden" /><LogoMark size={28} className="hidden dark:block" /><Wordmark size="sm" /></span>
        {!last && <button className="btn-ghost" onClick={finish}>Skip</button>}
      </div>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 text-center" aria-live="polite">
        {!last ? (
          <div key={i} className="av-fade flex flex-col items-center">
            <div className="flex h-64 w-64 items-center justify-center rounded-full bg-teal-light dark:bg-teal/10">
              <img src={assetUrl(SLIDES[i].img)} alt={SLIDES[i].alt} className="h-52 w-52 object-contain" />
            </div>
            <h1 className="mt-8 text-[26px] font-bold leading-tight tracking-tight text-navy dark:text-white">{SLIDES[i].title}</h1>
            <p className="mt-3 text-[16px] leading-relaxed muted">{SLIDES[i].text}</p>
          </div>
        ) : (
          <div className="av-fade w-full space-y-5 text-left">
            {FEATURES.map(({ Icon, title, text }) => (
              <div key={title} className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal-light text-navy dark:bg-teal/15 dark:text-teal"><Icon size={22} /></span>
                <div><p className="font-semibold">{title}</p><p className="text-[14px] muted">{text}</p></div>
              </div>
            ))}
            <p className="pt-2 text-[12px] muted">ArthroVault is an educational reference. It does not replace clinical judgement, institutional protocols or patient-specific decision-making. No login, no patient data.</p>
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
