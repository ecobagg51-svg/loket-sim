import { Radio, ShieldAlert, Volume2, VolumeX, X } from 'lucide-react';
import type { HtDispatchMessage } from '../types/game';
import { useModalOpenGuard } from './useModalOpenGuard';

interface HtModalProps {
  messages: HtDispatchMessage[];
  htMuted?: boolean;
  onToggleHtMute?: () => void;
  onTriggerAnnouncement: () => void;
  onReportPlatformSafety?: () => void;
  onClose: () => void;
}

export function HtModal({
  messages,
  htMuted = false,
  onToggleHtMute,
  onTriggerAnnouncement,
  onReportPlatformSafety,
  onClose,
}: HtModalProps) {
  const { safeClose, backdropProps, dialogProps } = useModalOpenGuard(true, onClose);

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/76 p-3 sm:p-4"
      {...backdropProps}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ht-title"
        className="flex max-h-[88dvh] w-full max-w-sm flex-col animate-panel-in rounded-2xl border border-[#c58a2c]/55 bg-[#1b2d26] text-[#f4efe4] shadow-2xl"
        {...dialogProps}
      >
        <div className="flex items-center justify-between border-b border-[#f4efe4]/12 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2b483d] text-[#e8c373]">
              <Radio className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="ht-title"
                className="text-base font-bold text-[#f4efe4]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Radio HT &amp; Pengumuman
              </h2>
              <p className="font-mono text-[11px] text-[#c5d0ca]">
                Komunikasi Peron &amp; PPKA
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {onToggleHtMute && (
              <button
                type="button"
                onClick={onToggleHtMute}
                aria-label={htMuted ? 'Nyalakan bunyi HT' : 'Senyapkan bunyi HT'}
                title={htMuted ? 'Nyalakan bunyi HT' : 'Senyapkan bunyi HT'}
                className={`flex min-h-[44px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition-colors ${
                  htMuted
                    ? 'bg-[#a8523a]/30 text-[#f3b6a4] border border-[#a8523a]/50'
                    : 'bg-[#2b483d] text-[#d5e3dc] hover:bg-[#35594b]'
                }`}
              >
                {htMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                <span>{htMuted ? 'Senyap' : 'Aktif'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={safeClose}
              aria-label="Tutup radio HT"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#d8d0c0] hover:bg-[#2a453a]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <div className="rounded-xl border border-[#f4efe4]/10 bg-[#233930] p-4 text-center text-xs text-[#c7d1cb]">
              Belum ada pesan masuk dari peron. Saluran dalam kondisi siaga.
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl border border-[#f4efe4]/12 bg-[#233930] p-3"
              >
                <div className="flex items-baseline justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-[#e8c373]">
                    {msg.sender} · {msg.channel}
                  </span>
                  <span className="font-mono tabular-nums text-[#b8c4bd]">
                    {msg.timeLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#f0eae0]">{msg.text}</p>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-[#f4efe4]/12 p-3.5">
          {onReportPlatformSafety && (
            <button
              type="button"
              onClick={onReportPlatformSafety}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#7ae0ac]/40 bg-[#244e3c] px-4 text-xs font-bold text-[#e6f7ee] hover:bg-[#2d614a]"
            >
              <ShieldAlert className="h-4 w-4 text-[#8be6b8]" />
              <span>Ingatkan Batas Aman Peron</span>
            </button>
          )}
          <button
            type="button"
            onClick={onTriggerAnnouncement}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#c58a2c] px-4 text-xs font-bold text-[#15241e] hover:bg-[#d89c3b]"
          >
            <Volume2 className="h-4 w-4" />
            <span>Bunyikan Pengumuman PA</span>
          </button>
          <button
            type="button"
            onClick={safeClose}
            className="min-h-[44px] w-full rounded-xl border border-[#f4efe4]/18 bg-[#233930] px-4 text-xs font-semibold text-[#f4efe4] hover:bg-[#2d4a3e]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
