import { LogoMark, Wordmark } from '../../components/common/Logo';
import { assetUrl } from '../../utils/format';

export default function Splash() {
  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-navy to-navy-2 px-6 text-center" role="status" aria-label="Loading ArthroVault">
      <img src={assetUrl('illustrations/knee-anatomy.svg')} alt="" aria-hidden className="pointer-events-none absolute -bottom-10 left-1/2 w-[340px] -translate-x-1/2 opacity-[0.07] grayscale" />
      <div className="av-fade flex flex-col items-center">
        <LogoMark size={104} />
        <div className="mt-5"><Wordmark dark size="xl" /></div>
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-teal-light/80">Arthroplasty &amp; Arthroscopy<br />Knowledge Vault</p>
        <p className="mt-6 text-[13px] text-white/60">One Place. Every Joint. Every Procedure.</p>
      </div>
      <div className="absolute bottom-16 h-1 w-28 overflow-hidden rounded-full bg-white/10">
        <div className="av-loading-bar h-full w-1/2 rounded-full bg-teal" />
      </div>
    </div>
  );
}
