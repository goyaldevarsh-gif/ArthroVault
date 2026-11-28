import { LogoMark, Wordmark } from '../../components/common/Logo';
import { assetUrl } from '../../utils/format';

export default function Splash() {
  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center overflow-hidden bg-gradient-to-b from-navy-2 via-navy to-navy-2 px-6 text-center" role="status" aria-label="Loading ArthroVault">
      <div className="av-fade mt-[16vh] flex flex-col items-center">
        <LogoMark size={120} tone="white" />
        <div className="mt-4"><Wordmark dark size="xl" /></div>
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/75">Arthroplasty &amp; Arthroscopy<br />Knowledge Vault</p>
        <span className="mt-4 h-0.5 w-10 rounded-full bg-teal" aria-hidden />
        <p className="mt-4 text-[14px] text-white/70">One Place. Every Joint. Every Procedure.</p>
      </div>
      <img
        src={assetUrl('brand/splash-knee.webp')}
        alt=""
        aria-hidden
        className="pointer-events-none mt-auto w-[min(78vw,320px)] select-none opacity-90 [mask-image:radial-gradient(closest-side,#000_62%,transparent)]"
      />
      <div className="mb-10 mt-4 h-1 w-28 overflow-hidden rounded-full bg-white/10">
        <div className="av-loading-bar h-full w-1/2 rounded-full bg-teal" />
      </div>
    </div>
  );
}
