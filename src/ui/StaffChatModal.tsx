import { MessageCircle, X } from 'lucide-react';
import type { StaffChatOption, StaffChatScenario } from '../types/game';

interface StaffChatModalProps {
  scenario: StaffChatScenario;
  onSelectOption: (option: StaffChatOption) => void;
  onClose: () => void;
}

export function StaffChatModal({
  scenario,
  onSelectOption,
  onClose,
}: StaffChatModalProps) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/72 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="staff-chat-title"
        className="w-full max-w-md animate-panel-in rounded-2xl border border-[#c58a2c]/55 bg-[#f4efe4] p-4 text-[#182620] shadow-2xl sm:p-5"
      >
        <div className="flex items-start justify-between gap-2 border-b border-[#1e332b]/12 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1e332b] text-[#e8c373]">
              <MessageCircle className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="staff-chat-title"
                className="text-sm font-bold text-[#182620] sm:text-base"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {scenario.speakerName}
              </h2>
              <p className="text-[11px] text-[#52615a]">{scenario.roleLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup obrolan rekan"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 rounded-xl border border-[#1e332b]/10 bg-[#ebe2cf] p-3 text-xs leading-relaxed text-[#22322b] sm:text-sm">
          {scenario.greeting}
        </p>

        <div className="mt-3 space-y-2">
          {scenario.options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectOption(opt)}
              className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-[#2b7352]/30 bg-[#e6f0eb] px-3.5 py-2 text-left text-xs font-semibold text-[#182620] transition-colors hover:bg-[#d6e8df]"
            >
              <span>{opt.label}</span>
              <span className="shrink-0 font-mono text-[11px] text-[#2b7352]">
                +{opt.moodDelta} Energi
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
