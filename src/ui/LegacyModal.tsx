import { useState } from 'react';
import { Award, Infinity as InfinityIcon, Medal, X } from 'lucide-react';
import type { LegacyEntry } from '../types/game';
import { formatRupiah } from '../systems/ticketSystem';

interface LegacyModalProps {
  generationNext: number;
  totalWealth: number;
  goalTarget: number;
  legacyHistory: LegacyEntry[];
  eligible: boolean;
  onChooseEndless: () => void;
  onRetireNewLegacy: (staffName: string) => void;
  onClose: () => void;
}

export function LegacyModal({
  generationNext,
  totalWealth,
  goalTarget,
  legacyHistory,
  eligible,
  onChooseEndless,
  onRetireNewLegacy,
  onClose,
}: LegacyModalProps) {
  const [staffName, setStaffName] = useState(`Petugas Gen-${generationNext}`);

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/78 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="legacy-title"
        className="w-full max-w-md max-h-[92vh] overflow-y-auto animate-panel-in rounded-2xl border border-[#c58a2c]/55 bg-[#f4efe4] p-5 text-[#182620] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1e332b] text-[#e8c373]">
              <Medal className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="legacy-title"
                className="text-base font-bold text-[#182620]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Pensiun Dini & Endless Legacy
              </h2>
              <p className="text-[11px] text-[#5b6a63]">
                Generasi #{generationNext} · Supervisor Loket
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup legacy"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 rounded-xl border border-[#1e332b]/12 bg-[#e9e0ce] p-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[#4d5d56]">Total Kekayaan Pribadi + Tabungan</span>
            <strong className="font-mono tabular-nums text-[#2b7352]">
              {formatRupiah(totalWealth)}
            </strong>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-[#4d5d56]">Target Pensiun Dini</span>
            <strong className="font-mono tabular-nums text-[#182620]">
              {formatRupiah(goalTarget)}
            </strong>
          </div>
        </div>

        {eligible ? (
          <div className="mt-4 space-y-3">
            <p className="text-xs leading-relaxed text-[#384942]">
              Selamat! Anda telah mencapai puncak karier <strong>Supervisor Loket</strong> dan
              memenuhi target tabungan. Pilih langkah berikutnya:
            </p>

            <div>
              <label className="block text-[11px] font-semibold text-[#3c4d45]">
                Nama untuk Papan Kenangan Legacy
              </label>
              <input
                type="text"
                maxLength={28}
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#1e332b]/20 bg-[#fffaf0] px-3 text-xs text-[#182620] outline-none focus:border-[#2b7352]"
              />
            </div>

            <button
              type="button"
              onClick={onChooseEndless}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2b7352] px-4 text-xs font-semibold text-[#f7f2e8] hover:bg-[#338761]"
            >
              <InfinityIcon className="h-4 w-4" />
              <span>Lanjut Mode Endless (Simpan Semua Koleksi)</span>
            </button>

            <button
              type="button"
              onClick={() => onRetireNewLegacy(staffName)}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1e332b] px-4 text-xs font-semibold text-[#e8c373] hover:bg-[#2a473c]"
            >
              <Award className="h-4 w-4" />
              <span>Pensiun & Mulai Legacy Baru (Magang)</span>
            </button>
          </div>
        ) : (
          <p className="mt-3 rounded-xl bg-[#f5e6cc]/70 p-3 text-xs text-[#704b12]">
            Capai pangkat <strong>Supervisor Loket</strong> dan total saldo pribadi + tabungan
            minimal <strong>{formatRupiah(goalTarget)}</strong> untuk membuka Pensiun Dini.
          </p>
        )}

        <div className="mt-4 border-t border-[#1e332b]/12 pt-3">
          <h3 className="text-xs font-bold text-[#182620]">
            Papan Kenangan Legacy ({legacyHistory.length})
          </h3>
          {legacyHistory.length === 0 ? (
            <p className="mt-1 text-[11px] text-[#5c6a63]">
              Belum ada generasi petugas yang pensiun.
            </p>
          ) : (
            <div className="mt-2 space-y-1.5">
              {legacyHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between rounded-lg bg-[#eae1cf] px-3 py-2 text-[11px]"
                >
                  <div>
                    <p className="font-semibold text-[#182620]">
                      Gen #{entry.generation} · {entry.staffName}
                    </p>
                    <p className="text-[#5a6962]">
                      {entry.yearsServed} thn · {entry.totalPassengers} penumpang
                    </p>
                  </div>
                  <span className="font-mono font-semibold tabular-nums text-[#2b7352]">
                    {formatRupiah(entry.totalSavings)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
