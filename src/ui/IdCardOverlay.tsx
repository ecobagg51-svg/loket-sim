import { useState } from 'react';
import { CheckCircle2, IdCard, Search, X } from 'lucide-react';
import type { IdCardData } from '../types/game';

interface IdCardOverlayProps {
  card: IdCardData;
  verified: boolean;
  onVerify: () => void;
  onClose: () => void;
}

export function IdCardOverlay({
  card,
  verified,
  onVerify,
  onClose,
}: IdCardOverlayProps) {
  const isStudent = card.category === 'pelajar';
  const isBlurryElderly = !isStudent;
  const [magnifierOn, setMagnifierOn] = useState(false);

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/75 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="idcard-title"
        className="w-full max-w-sm animate-panel-in rounded-2xl border-2 border-[#c58a2c]/55 bg-[#f4efe4] p-4 text-[#182620] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 pb-2.5">
          <div className="flex items-center gap-1.5">
            <IdCard className="h-4 w-4 text-[#1e332b]" />
            <h2 id="idcard-title" className="text-sm font-bold text-[#1e332b]">
              Verifikasi Identitas
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kartu identitas"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e6dcc8] text-[#182620] hover:bg-[#d9ccb2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Simulated Indonesian ID Card */}
        <div
          className={`relative mt-3 overflow-hidden rounded-xl border p-4 text-[#f8f5ef] shadow-md transition-all ${
            isStudent
              ? 'border-[#335f8a] bg-[#2a547d]'
              : 'border-[#5a4a3c] bg-[#455a51]'
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/20 pb-2 text-[11px] font-semibold">
            <span>{card.cardTypeLabel}</span>
            <span className="font-mono">
              {card.category === 'pelajar' ? 'REDUKSI 20%' : 'REDUKSI 25%'}
            </span>
          </div>

          <div
            className={`mt-3 flex items-center gap-3 transition-all duration-200 ${
              isBlurryElderly && !magnifierOn ? 'blur-[1.2px] opacity-85' : 'blur-0 opacity-100'
            }`}
          >
            {/* Simple flat silhouette avatar */}
            <div className="flex h-16 w-14 shrink-0 flex-col items-center justify-end overflow-hidden rounded-lg border border-white/30 bg-white/20">
              <div className="h-6 w-6 rounded-full bg-[#e6bc98]" />
              <div className="mt-1 h-6 w-10 rounded-t-lg bg-[#1d2c28]" />
            </div>

            <div className="min-w-0 space-y-1 text-xs">
              <div>
                <div className="text-[10px] text-white/70">Nama Lengkap</div>
                <div
                  className={`truncate font-bold ${
                    magnifierOn ? 'text-base tracking-wide text-[#ffebb5]' : 'text-sm'
                  }`}
                >
                  {card.fullName}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-white/70">Nomor Kartu</div>
                <div
                  className={`font-mono tabular-nums ${
                    magnifierOn ? 'text-xs font-bold text-[#ffebb5]' : 'text-[11px]'
                  }`}
                >
                  {card.idNumber}
                </div>
              </div>
              <div className={`${magnifierOn ? 'text-xs font-semibold text-white' : 'text-[10px] text-white/80'}`}>
                Berlaku s/d: {card.validUntil}
              </div>
            </div>
          </div>

          {isBlurryElderly && !magnifierOn && (
            <div className="pointer-events-none absolute inset-x-0 bottom-1 text-center text-[9px] font-semibold tracking-wide text-[#f6e3a8]">
              Kartu agak buram/tergores — gunakan Kaca Pembesar
            </div>
          )}
        </div>

        {isBlurryElderly && (
          <button
            type="button"
            onClick={() => setMagnifierOn((prev) => !prev)}
            className={`mt-2.5 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition-colors ${
              magnifierOn
                ? 'border-[#c58a2c] bg-[#faefd6] text-[#6e4608]'
                : 'border-[#1e332b]/20 bg-[#efe6d4] text-[#1e332b]'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span>{magnifierOn ? 'Lepas Kaca Pembesar' : 'Gunakan Kaca Pembesar'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onVerify}
          className={`mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
            verified
              ? 'bg-[#2b7352]/18 text-[#2b7352]'
              : 'bg-[#2b7352] text-[#f7f2e8] hover:bg-[#338761]'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>
            {verified
              ? 'Identitas Sudah Diverifikasi'
              : `Cocokkan & Terapkan Tarif ${isStudent ? 'Pelajar' : 'Lansia'}`}
          </span>
        </button>
      </div>
    </div>
  );
}
