import { ArrowRight, X } from 'lucide-react';
import type { TutorialStepDef } from '../systems/tutorialSystem';

interface TutorialHintProps {
  step: TutorialStepDef;
  dockPosition: 'bottom' | 'below_banner';
  hasOrderBanner: boolean;
  onNext: () => void;
  onSkip: () => void;
}

export function TutorialHint({
  step,
  dockPosition,
  hasOrderBanner,
  onNext,
  onSkip,
}: TutorialHintProps) {
  const positionClass =
    dockPosition === 'below_banner'
      ? hasOrderBanner
        ? 'top-[110px] sm:top-[102px] landscape:top-[100px] lg:landscape:top-[102px]'
        : 'top-[52px]'
      : 'bottom-[104px] sm:bottom-[108px] landscape:bottom-[50px] lg:landscape:bottom-[66px]';

  const widthClass =
    dockPosition === 'below_banner'
      ? 'w-[calc(100%-1.25rem)] max-w-md landscape:w-[calc(100%-11.5rem)] landscape:max-w-lg lg:landscape:w-[calc(100%-1.5rem)] lg:landscape:max-w-xl'
      : 'w-[calc(100%-1.5rem)] max-w-md landscape:max-w-md';

  return (
    <aside
      aria-live="polite"
      aria-label={`Panduan langkah ${step.stepNumber} dari ${step.totalSteps}`}
      className={`pointer-events-none fixed left-1/2 z-30 -translate-x-1/2 ${widthClass} ${positionClass}`}
    >
      <div className="pointer-events-none flex items-center justify-between gap-2.5 animate-panel-in rounded-xl border border-[#e8c373]/70 bg-[#15241e]/92 px-3 py-2 text-[#f4efe4] shadow-lg backdrop-blur-sm">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-[#e8c373]">
            <span className="font-mono tabular-nums">
              {step.stepNumber}/{step.totalSteps}
            </span>
            <span aria-hidden="true" className="text-[#f4efe4]/35">
              ·
            </span>
            <span className="truncate">{step.title}</span>
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-[#f4efe4]/95 sm:text-xs">
            {step.message}
          </p>
        </div>

        <div className="pointer-events-none flex shrink-0 items-center gap-1">
          {!step.isCompletion && (
            <button
              type="button"
              onClick={onSkip}
              aria-label="Lewati tutorial"
              className="pointer-events-auto flex min-h-[34px] items-center justify-center rounded-lg border border-[#f4efe4]/20 bg-[#1e332b]/90 px-2.5 text-[11px] font-medium text-[#d8d0c0] transition-colors hover:bg-[#2a473c] active:scale-95"
            >
              Lewati
            </button>
          )}
          <button
            type="button"
            onClick={onNext}
            aria-label={step.isCompletion ? 'Tutup panduan' : 'Langkah tutorial berikutnya'}
            className="pointer-events-auto flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-[#c58a2c] px-2.5 text-[11px] font-bold text-[#15241e] transition-colors hover:bg-[#d89b37] active:scale-95"
          >
            <span>{step.isCompletion ? 'Tutup' : 'Lanjut'}</span>
            {step.isCompletion ? (
              <X className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
