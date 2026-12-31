import {
  Medal,
  Play,
  RotateCcw,
  Settings,
  TrainFront,
} from 'lucide-react';
import type { CalendarInfo, CareerRank, SaveData } from '../types/game';
import {
  formatFullDate,
  formatShiftLabel,
  formatShiftRange,
} from '../systems/calendarSystem';
import { formatRupiah } from '../systems/ticketSystem';

interface MainMenuProps {
  hasSave: boolean;
  savedData: SaveData | null;
  savedCalendar: CalendarInfo | null;
  careerRank: CareerRank;
  personalBalance: number;
  activeStationName: string;
  staffName?: string;
  legacyCount?: number;
  onContinue: () => void;
  onNewGame: () => void;
  onOpenSettings: () => void;
  onResetConfirm: () => void;
  confirmingReset: boolean;
  onCancelReset: () => void;
  onTriggerReset: () => void;
}

export function MainMenu({
  hasSave,
  savedData,
  savedCalendar,
  careerRank,
  personalBalance,
  activeStationName,
  staffName,
  legacyCount = 0,
  onContinue,
  onNewGame,
  onOpenSettings,
  onResetConfirm,
  confirmingReset,
  onCancelReset,
  onTriggerReset,
}: MainMenuProps) {
  return (
    <main className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#101c17]/68 p-4">
      <div className="w-full max-w-md max-h-[94vh] overflow-y-auto animate-panel-in rounded-2xl border border-[#c58a2c]/45 bg-[#f4efe4] p-5 text-[#182620] shadow-2xl sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1e332b] text-[#e8c373]">
            <TrainFront className="h-6 w-6" />
          </div>
          <div>
            <p className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#5a6962]">
              <span>
                {staffName && staffName !== 'Petugas' ? `${staffName} · ` : ''}
                {activeStationName} · {careerRank}
              </span>
              {legacyCount > 0 && (
                <span className="inline-flex items-center gap-0.5 rounded bg-[#c58a2c]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#7c5310]">
                  <Medal className="h-3 w-3" />
                  Legacy {legacyCount}
                </span>
              )}
            </p>
            <h1
              className="text-2xl font-bold leading-tight tracking-tight text-[#182620] sm:text-[26px]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Loket Stasiun Simulator
            </h1>
          </div>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-[#3e4f47] sm:text-sm">
          Layani tiket lokal, verifikasi kartu reduksi, reschedule, refund, dan
          top-up komuter dari balik kaca loket klasik.
        </p>

        {hasSave && savedData && savedCalendar && (
          <div className="mt-3.5 rounded-xl border border-[#1e332b]/12 bg-[#e9e0ce] px-3.5 py-2.5 text-xs text-[#2a3b34]">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-semibold text-[#182620]">
                {formatFullDate(savedCalendar)}
              </span>
              <span className="font-mono font-semibold tabular-nums text-[#2b7352]">
                {formatRupiah(personalBalance)}
              </span>
            </div>
            <div className="mt-0.5 tabular-nums text-[#4f5f58]">
              Shift {formatShiftLabel(savedCalendar.shift)} (
              {formatShiftRange(savedCalendar.shift)})
              {savedCalendar.activeEvent && (
                <>
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  <span className="font-semibold text-[#8a5710]">
                    {savedCalendar.activeEvent.name}
                  </span>
                </>
              )}
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2.5">
          {hasSave && (
            <button
              type="button"
              onClick={onContinue}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#2b7352] px-4 py-2.5 text-sm font-semibold text-[#f7f2e8] transition-colors hover:bg-[#338761]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Lanjutkan Shift</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNewGame}
            className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              hasSave
                ? 'border border-[#1e332b]/25 bg-[#1e332b] text-[#f4efe4] hover:bg-[#29453a]'
                : 'bg-[#2b7352] text-[#f7f2e8] hover:bg-[#338761]'
            }`}
          >
            <span>Mulai Baru</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#1e332b]/20 bg-[#efe6d4] px-3 text-xs font-semibold text-[#182620] hover:bg-[#e5d9c3]"
            >
              <Settings className="h-4 w-4" />
              <span>Pengaturan</span>
            </button>

            <button
              type="button"
              onClick={onTriggerReset}
              disabled={!hasSave}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                hasSave
                  ? 'border-[#a8523a]/35 bg-[#efe6d4] text-[#8a3c27] hover:bg-[#ebd7cd]'
                  : 'cursor-not-allowed border-[#1e332b]/10 bg-[#efe6d4]/60 text-[#182620]/35'
              }`}
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Data</span>
            </button>
          </div>
        </div>

        {confirmingReset && (
          <div className="mt-3 rounded-xl border border-[#a8523a]/40 bg-[#f7ebe6] p-3 text-xs text-[#692c1b]">
            <p className="font-semibold">Hapus semua simpanan lokal?</p>
            <p className="mt-0.5 text-[#7d4231]">
              Kemajuan hari, saldo pribadi, dekorasi, dan riwayat shift akan direset.
            </p>
            <div className="mt-2.5 flex justify-end gap-2">
              <button
                type="button"
                onClick={onCancelReset}
                className="min-h-[36px] rounded-lg border border-[#692c1b]/25 px-3 font-semibold text-[#692c1b] hover:bg-[#edd9d1]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={onResetConfirm}
                className="min-h-[36px] rounded-lg bg-[#a8523a] px-3 font-semibold text-[#fff9f4] hover:bg-[#91432d]"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        )}

        <p className="mt-4 text-center text-[11px] font-medium tracking-wide text-[#5a6962]/80">
          Versi v1.0
        </p>
      </div>
    </main>
  );
}
