import { BookMarked, CalendarDays, CheckCircle2, Play, ShoppingBag } from 'lucide-react';
import type { CalendarInfo, CareerRank, ShiftStats } from '../types/game';
import {
  formatFullDate,
  formatShiftLabel,
  formatShiftRange,
} from '../systems/calendarSystem';
import { formatRupiah } from '../systems/ticketSystem';

interface ShiftSummaryModalProps {
  completedCalendar: CalendarInfo;
  nextCalendar: CalendarInfo;
  stats: ShiftStats;
  totalBalance: number;
  personalBalance: number;
  careerRank: CareerRank;
  hasPendingPayslip: boolean;
  onOpenShop: () => void;
  onOpenJournal: () => void;
  onStartNextShift: () => void;
  onBackToMenu: () => void;
}

export function ShiftSummaryModal({
  completedCalendar,
  nextCalendar,
  stats,
  totalBalance,
  personalBalance,
  careerRank,
  hasPendingPayslip,
  onOpenShop,
  onOpenJournal,
  onStartNextShift,
  onBackToMenu,
}: ShiftSummaryModalProps) {
  const avgAccuracy =
    stats.passengersServed > 0
      ? Math.round(stats.accuracySum / stats.passengersServed)
      : 100;

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/76 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="summary-title"
        className="w-full max-w-md max-h-[92vh] overflow-y-auto animate-panel-in rounded-2xl border border-[#c58a2c]/55 bg-[#f4efe4] p-5 text-[#182620] shadow-2xl sm:p-6"
      >
        <div className="flex items-center gap-2.5 text-[#2b7352]">
          <CheckCircle2 className="h-6 w-6 shrink-0" />
          <div>
            <p className="text-xs font-medium text-[#52615a]">
              {formatFullDate(completedCalendar)} · Shift{' '}
              {formatShiftLabel(completedCalendar.shift)}
            </p>
            <h2
              id="summary-title"
              className="text-xl font-bold text-[#182620]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Ringkasan Shift Selesai
            </h2>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[#1e332b]/12 bg-[#ebe2cf] p-3 text-center">
          <div>
            <div className="text-[11px] text-[#52615a]">Penumpang</div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#182620]">
              {stats.passengersServed}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#52615a]">Akurasi</div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#2b7352]">
              {avgAccuracy}%
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#52615a]">Tiket</div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#182620]">
              {stats.ticketsSold}
            </div>
          </div>
        </div>

        <div className="mt-3 space-y-1.5 border-b border-[#1e332b]/12 pb-3 text-xs sm:text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[#4a5b53]">Pendapatan Shift</span>
            <span className="font-mono font-bold tabular-nums text-[#1e332b]">
              {formatRupiah(stats.revenue)}
            </span>
          </div>
          {(stats.refundTotalThisShift ?? 0) > 0 && (
            <div className="flex items-center justify-between text-[#8a3c27]">
              <span>Potongan Refund Tunai</span>
              <span className="font-mono font-semibold tabular-nums">
                -{formatRupiah(stats.refundTotalThisShift ?? 0)}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-[#4a5b53]">Kas Loket Stasiun</span>
            <span className="font-mono font-semibold tabular-nums text-[#2b7352]">
              {formatRupiah(totalBalance)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#4a5b53]">Saldo Pribadi ({careerRank})</span>
            <span className="font-mono font-semibold tabular-nums text-[#182620]">
              {formatRupiah(personalBalance)}
            </span>
          </div>
          {(stats.priorityServedThisShift ?? 0) > 0 && (
            <div className="flex items-center justify-between text-[#2b7352]">
              <span>Layanan Prioritas ({stats.priorityServedThisShift} org)</span>
              <span className="font-mono font-semibold tabular-nums">
                +{stats.priorityPointsThisShift ?? 0} poin ramah
              </span>
            </div>
          )}
          {(stats.tornBillsMissedThisShift ?? 0) > 0 && (
            <div className="rounded-lg bg-[#efe4ce] px-2.5 py-1.5 text-[11px] text-[#7a5022]">
              Catatan ringan: ada {stats.tornBillsMissedThisShift} lembar uang sobek yang sempat
              diterima. Besok lebih teliti saat cek uang di laci ya!
            </div>
          )}
          {(stats.tornBillsCaughtThisShift ?? 0) > 0 && (
            <div className="flex items-center justify-between text-[#2b7352]">
              <span>Uang Sobek Berhasil Diganti Sopan</span>
              <span className="font-mono font-semibold tabular-nums">
                {stats.tornBillsCaughtThisShift}×
              </span>
            </div>
          )}
          {(stats.counterfeitCaughtThisShift ?? 0) > 0 && (
            <div className="flex items-center justify-between text-[#2b7352]">
              <span>Uang Palsu Terdeteksi Sinar UV</span>
              <span className="font-mono font-semibold tabular-nums">
                {stats.counterfeitCaughtThisShift}×
              </span>
            </div>
          )}
          {(stats.counterfeitMissedThisShift ?? 0) > 0 && (
            <div className="rounded-lg bg-[#efe4ce] px-2.5 py-1.5 text-[11px] text-[#7a5022]">
              Catatan ringan: ada {stats.counterfeitMissedThisShift} lembar Rp100.000 mencurigakan
              belum sempat dicek dengan sinar UV.
            </div>
          )}
          {(stats.wrongCounterHelpedThisShift ?? 0) > 0 && (
            <div className="flex items-center justify-between text-[#2b7352]">
              <span>Penumpang Salah Loket Diarahkan</span>
              <span className="font-mono font-semibold tabular-nums">
                {stats.wrongCounterHelpedThisShift} org
              </span>
            </div>
          )}
          {(stats.incidentsHandledThisShift ?? 0) > 0 && (
            <div className="flex items-center justify-between text-[#1e332b]">
              <span>Situasi / Gangguan Operasional Ditangani</span>
              <span className="font-mono font-semibold tabular-nums">
                {stats.incidentsHandledThisShift}×
              </span>
            </div>
          )}
        </div>

        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#c58a2c]/35 bg-[#e9f0ec] p-3 text-xs text-[#1e332b]">
          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#2b7352]" />
          <div>
            <div className="font-semibold">Jadwal Shift Esok Hari</div>
            <div className="mt-0.5 text-[#3c5047]">
              {formatFullDate(nextCalendar)} · Shift{' '}
              <strong>{formatShiftLabel(nextCalendar.shift)}</strong> (
              {formatShiftRange(nextCalendar.shift)})
            </div>
            {nextCalendar.activeEvent && (
              <div className="mt-1 font-medium text-[#8a5710]">
                Event: {nextCalendar.activeEvent.name} ({nextCalendar.activeEvent.badgeLabel})
              </div>
            )}
          </div>
        </div>

        <p className="mt-2 text-center text-[11px] text-[#5a6b63]">
          Kemajuan tersimpan otomatis di perangkat ini.
        </p>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenShop}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#c58a2c]/45 bg-[#efe6d4] px-3 text-xs font-semibold text-[#182620] hover:bg-[#e5d9c3]"
          >
            <ShoppingBag className="h-4 w-4 text-[#2b7352]" />
            <span>Toko Meja</span>
          </button>
          <button
            type="button"
            onClick={onOpenJournal}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#1e332b]/20 bg-[#efe6d4] px-3 text-xs font-semibold text-[#182620] hover:bg-[#e5d9c3]"
          >
            <BookMarked className="h-4 w-4 text-[#c58a2c]" />
            <span>Jurnal</span>
          </button>
        </div>

        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onBackToMenu}
            className="min-h-[44px] rounded-xl border border-[#1e332b]/20 bg-[#efe6d4] px-4 text-xs font-semibold text-[#182620] hover:bg-[#e5d9c3]"
          >
            Menu Awal
          </button>
          <button
            type="button"
            onClick={onStartNextShift}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2b7352] px-4 text-xs font-semibold text-[#f7f2e8] hover:bg-[#338761] sm:text-sm"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{hasPendingPayslip ? 'Lihat Slip Gaji' : 'Shift Besok'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
