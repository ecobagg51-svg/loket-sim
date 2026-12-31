import { Award, ShieldCheck, Sparkles, TrainFront, Wallet, X } from 'lucide-react';
import type { YearlyWrappedData } from '../types/game';
import { formatRupiah } from '../systems/ticketSystem';

interface YearlyWrappedModalProps {
  data: YearlyWrappedData;
  onClose: () => void;
}

export function YearlyWrappedModal({ data, onClose }: YearlyWrappedModalProps) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0c1612]/80 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wrapped-title"
        className="w-full max-w-md max-h-[92vh] overflow-y-auto animate-panel-in rounded-2xl border border-[#c58a2c]/60 bg-[#15241e] p-5 text-[#f4efe4] shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-[#f4efe4]/15 pb-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#e8c373]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Kilas Balik Tahunan</span>
            </p>
            <h2
              id="wrapped-title"
              className="mt-0.5 text-2xl font-bold text-[#f4efe4]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Rekap Tahun {data.year}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup rekap tahunan"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#f4efe4]/75 hover:bg-[#243d33]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[#c58a2c]/30 bg-[#1e332b] p-3">
            <p className="text-[11px] text-[#f4efe4]/70">Penumpang Dilayani</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#e8c373]">
              {data.totalPassengers}
            </p>
            <p className="text-[10px] text-[#9ce5bf]">{data.totalTicketsSold} tiket terjual</p>
          </div>

          <div className="rounded-xl border border-[#c58a2c]/30 bg-[#1e332b] p-3">
            <p className="text-[11px] text-[#f4efe4]/70">Omzet Tiket</p>
            <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#9ce5bf]">
              {formatRupiah(data.totalRevenue)}
            </p>
            <p className="text-[10px] text-[#f4efe4]/60">Kas stasiun</p>
          </div>
        </div>

        <div className="mt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between rounded-xl bg-[#1e332b]/80 px-3.5 py-2.5">
            <span className="flex items-center gap-2 text-[#f4efe4]/80">
              <TrainFront className="h-4 w-4 text-[#e8c373]" />
              <span>Rute Favorit</span>
            </span>
            <strong className="text-[#f4efe4]">{data.topStationName}</strong>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[#1e332b]/80 px-3.5 py-2.5">
            <span className="flex items-center gap-2 text-[#f4efe4]/80">
              <Award className="h-4 w-4 text-[#e8c373]" />
              <span>Hari Tersibuk</span>
            </span>
            <strong className="text-right text-[#f4efe4]">
              Hari {data.busiestDay} · {data.busiestEventLabel}
            </strong>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[#1e332b]/80 px-3.5 py-2.5">
            <span className="flex items-center gap-2 text-[#f4efe4]/80">
              <ShieldCheck className="h-4 w-4 text-[#9ce5bf]" />
              <span>Gangguan & Uang Palsu</span>
            </span>
            <strong className="font-mono tabular-nums text-[#f4efe4]">
              {data.incidentsHandled} insiden · {data.counterfeitsCaught} palsu
            </strong>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[#1e332b]/80 px-3.5 py-2.5">
            <span className="flex items-center gap-2 text-[#f4efe4]/80">
              <Wallet className="h-4 w-4 text-[#e8c373]" />
              <span>Total Gaji & Tabungan</span>
            </span>
            <strong className="font-mono tabular-nums text-[#9ce5bf]">
              {formatRupiah(data.totalSalaryEarned)} / {formatRupiah(data.totalSavingsBalance)}
            </strong>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 min-h-[46px] w-full rounded-xl bg-[#c58a2c] px-4 text-sm font-bold text-[#15241e] hover:bg-[#d89c3b]"
        >
          Lanjutkan ke Tahun {data.year + 1}
        </button>
      </div>
    </div>
  );
}
