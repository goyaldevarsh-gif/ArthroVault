import { Check, Share2 } from 'lucide-react';
import { useState } from 'react';

/** Native share where available; otherwise copies the link. */
export function ShareButton({ title, text }: { title: string; text?: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* user cancelled */
    }
  };
  return (
    <button className="icon-btn" onClick={share} aria-label={copied ? 'Link copied' : `Share ${title}`} title={copied ? 'Link copied' : 'Share'}>
      {copied ? <Check size={20} className="text-success" /> : <Share2 size={20} />}
    </button>
  );
}
