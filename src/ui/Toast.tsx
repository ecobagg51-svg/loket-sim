import { useEffect, useState } from 'react';
import type { FeedbackMessage } from '../types/game';

interface ToastProps {
  feedback: FeedbackMessage | null;
  hasOrderBanner: boolean;
  bannerBottomPx?: number;
}

export function Toast({ feedback, hasOrderBanner, bannerBottomPx }: ToastProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    setFading(false);
    if (!feedback) return;
    const fadeTimer = window.setTimeout(() => {
      setFading(true);
    }, 1720);
    return () => window.clearTimeout(fadeTimer);
  }, [feedback]);

  if (!feedback) return null;

  return (
    <div
      key={feedback.id}
      role="status"
      aria-live="polite"
      style={hasOrderBanner && bannerBottomPx ? { top: `${bannerBottomPx}px` } : undefined}
      className={`pointer-events-none fixed right-2.5 z-40 w-[min(18.5rem,calc(100vw-1.25rem))] rounded-xl border px-3 py-2 text-left shadow-lg transition-opacity duration-200 landscape:right-24 lg:landscape:right-3 ${
        hasOrderBanner
          ? 'top-[114px] sm:top-[106px] landscape:top-[104px] lg:landscape:top-[106px]'
          : 'top-14'
      } ${
        fading ? 'opacity-0' : 'opacity-100 animate-panel-in'
      } ${
        feedback.tone === 'positive'
          ? 'border-[#6ec99e]/55 bg-[#193b2d] text-[#f4efe4]'
          : 'border-[#e8c373]/60 bg-[#2e281b] text-[#f7f0e2]'
      }`}
    >
      <div className="text-xs font-bold leading-snug">{feedback.title}</div>
      <div className="mt-0.5 text-[11px] leading-snug opacity-90">{feedback.detail}</div>
    </div>
  );
}
