import {
  Banknote,
  Bell,
  CheckCircle2,
  Eye,
  Monitor,
  Printer,
  QrCode,
  Stamp,
} from 'lucide-react';
import type { CameraPreset } from '../types/game';

interface CameraSnapBarProps {
  activePreset: CameraPreset;
  onSelectPreset: (preset: CameraPreset) => void;
  contextAction: {
    label: string;
    icon: 'print' | 'stamp' | 'handover' | 'finish_shift' | 'call_next';
    disabled?: boolean;
    onClick: () => void;
  } | null;
  pulsePreset?: CameraPreset | null;
  pulseContextAction?: boolean;
}

const PRESETS: Array<{ id: CameraPreset; label: string; icon: typeof Eye }> = [
  { id: 'front', label: 'Depan', icon: Eye },
  { id: 'monitor', label: 'Monitor', icon: Monitor },
  { id: 'cash_drawer', label: 'Laci', icon: Banknote },
  { id: 'qris', label: 'QRIS', icon: QrCode },
];

export function CameraSnapBar({
  activePreset,
  onSelectPreset,
  contextAction,
  pulsePreset = null,
  pulseContextAction = false,
}: CameraSnapBarProps) {
  const renderContextIcon = () => {
    if (!contextAction) return null;
    switch (contextAction.icon) {
      case 'print':
        return <Printer className="h-4 w-4 shrink-0" />;
      case 'stamp':
        return <Stamp className="h-4 w-4 shrink-0" />;
      case 'call_next':
        return <Bell className="h-4 w-4 shrink-0" />;
      case 'handover':
      case 'finish_shift':
        return <CheckCircle2 className="h-4 w-4 shrink-0" />;
    }
  };

  return (
    <>
      {/* Portrait & Desktop: Slim Bottom Bar */}
      <nav
        aria-label="Navigasi kamera loket"
        className="pointer-events-auto fixed bottom-0 left-0 right-0 z-30 flex items-center justify-center border-t border-[#c58a2c]/25 bg-[#15241e]/94 px-2 py-1.5 landscape:hidden lg:landscape:flex"
      >
        <div className="flex w-full max-w-2xl items-center justify-between gap-1.5">
          <div className="grid flex-1 grid-cols-4 gap-1">
            {PRESETS.map((preset) => {
              const Icon = preset.icon;
              const isActive = activePreset === preset.id;
              const shouldPulse = pulsePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#c58a2c] sm:flex-row sm:gap-1.5 sm:text-xs ${
                    isActive
                      ? 'bg-[#c58a2c] text-[#15241e]'
                      : 'bg-[#1e332b] text-[#efe6d4] hover:bg-[#2a473c]'
                  } ${shouldPulse ? 'tutorial-pulse-ring' : ''}`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>

          {contextAction && (
            <button
              type="button"
              onClick={contextAction.onClick}
              disabled={contextAction.disabled}
              className={`flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#f4efe4] sm:px-4 sm:text-sm ${
                contextAction.disabled
                  ? 'cursor-not-allowed bg-[#2c3b35] text-[#f4efe4]/45'
                  : 'bg-[#2b7352] text-[#f6f1e7] hover:bg-[#338761] active:scale-95'
              } ${pulseContextAction && !contextAction.disabled ? 'tutorial-pulse-ring' : ''}`}
            >
              {renderContextIcon()}
              <span>{contextAction.label}</span>
            </button>
          )}
        </div>
      </nav>

      {/* Mobile Landscape: Clean Left & Right Edge Rails leaving center window unobstructed */}
      <nav
        aria-label="Navigasi kamera sisi kiri"
        className="pointer-events-auto fixed top-14 bottom-2 left-2 z-30 hidden w-[76px] flex-col justify-center gap-1.5 landscape:flex lg:landscape:hidden"
      >
        {PRESETS.map((preset) => {
          const Icon = preset.icon;
          const isActive = activePreset === preset.id;
          const shouldPulse = pulsePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset.id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg border px-1 py-1.5 text-[10px] font-semibold transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-[#e5bd6f] bg-[#c58a2c] text-[#15241e]'
                  : 'border-[#f4efe4]/15 bg-[#15241e]/92 text-[#efe6d4] hover:bg-[#1e332b]'
              } ${shouldPulse ? 'tutorial-pulse-ring' : ''}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{preset.label}</span>
            </button>
          );
        })}
      </nav>

      {contextAction && (
        <div className="pointer-events-auto fixed top-14 bottom-2 right-2 z-30 hidden flex-col items-center justify-center landscape:flex lg:landscape:hidden">
          <button
            type="button"
            onClick={contextAction.onClick}
            disabled={contextAction.disabled}
            className={`flex min-h-[68px] w-[82px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-center text-[11px] font-semibold leading-tight transition-colors ${
              contextAction.disabled
                ? 'cursor-not-allowed border-[#f4efe4]/10 bg-[#15241e]/80 text-[#f4efe4]/40'
                : 'border-[#61b38c]/60 bg-[#2b7352] text-[#f6f1e7] hover:bg-[#338761] active:scale-95'
            } ${pulseContextAction && !contextAction.disabled ? 'tutorial-pulse-ring' : ''}`}
          >
            {renderContextIcon()}
            <span>{contextAction.label}</span>
          </button>
        </div>
      )}
    </>
  );
}
