import { useEffect, useState } from 'react';
import { formatRupiah } from '../systems/ticketSystem';

interface ClosingBalanceModalProps {
  open: boolean;
  expectedCash: number;
  cashRevenue?: number;
  qrisRevenue?: number;
  grossRevenue?: number;
  refundTotal?: number;
  shiftLabel: string;
  passengersServed: number;
  onConfirm: (countedCash: number) => void;
  onCancel?: () => void;
}

export function ClosingBalanceModal({
  open,
  expectedCash,
  cashRevenue,
  qrisRevenue = 0,
  grossRevenue,
  refundTotal = 0,
  shiftLabel,
  passengersServed,
  onConfirm,
  onCancel,
}: ClosingBalanceModalProps) {
  const [countedInput, setCountedInput] = useState<string>(String(expectedCash));

  useEffect(() => {
    if (open) {
      // Slight offset on initial input for cozy optional counting feel, or 0 if no revenue
      const initial = expectedCash > 0 ? Math.max(0, expectedCash - 5000) : 0;
      setCountedInput(String(initial));
    }
  }, [open, expectedCash]);

  if (!open) return null;

  const counted = Math.max(0, parseInt(countedInput.replace(/\D/g, ''), 10) || 0);
  const diff = counted - expectedCash;
  const isMatch = diff === 0;
  const netCash = cashRevenue ?? expectedCash;
  const totalShiftRevenue =
    cashRevenue !== undefined ? cashRevenue + qrisRevenue : (grossRevenue ?? expectedCash + refundTotal) - refundTotal;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1814]/88 p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Setoran Kas Akhir Shift"
    >
      <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#c58a2c]/50 bg-[#15241e] p-4 text-[#f4efe4] shadow-2xl sm:p-5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#e8c468]">
              Setoran Kas Akhir Shift
            </div>
            <h2 className="text-lg font-bold text-[#f4efe4]">Cocokkan Laci & Laporan</h2>
            <p className="text-xs text-[#c7d3cc]">
              {shiftLabel} · {passengersServed} penumpang dilayani
            </p>
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] min-w-[44px] rounded-xl border border-[#3a594c] bg-[#1e332b] text-sm font-bold text-[#efe6d4] active:scale-95"
              aria-label="Tutup"
            >
              ×
            </button>
          )}
        </div>

        <div className="space-y-3 rounded-xl border border-[#2f4d41] bg-[#1e332b] p-3.5">
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#c7d3cc]">Total Tunai (Kas Laci)</span>
              <span className="font-mono font-bold tabular-nums text-[#e8c468]">
                {formatRupiah(netCash)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#c7d3cc]">Total QRIS</span>
              <span className="font-mono font-semibold tabular-nums text-[#efe6d4]">
                {formatRupiah(qrisRevenue)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className={refundTotal > 0 ? 'text-[#f0a894]' : 'text-[#c7d3cc]'}>
                Potongan Refund
              </span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  refundTotal > 0 ? 'text-[#f0a894]' : 'text-[#c7d3cc]'
                }`}
              >
                {refundTotal > 0 ? `-${formatRupiah(refundTotal)}` : formatRupiah(0)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#2f4d41] pt-1.5 text-sm">
              <span className="font-semibold text-[#efe6d4]">Total Pendapatan Shift</span>
              <span className="font-mono font-bold tabular-nums text-[#84d99f]">
                {formatRupiah(totalShiftRevenue)}
              </span>
            </div>
          </div>

          <div className="border-t border-[#2f4d41] pt-3">
            <label
              htmlFor="closing-cash-input"
              className="mb-1.5 block text-xs font-semibold text-[#efe6d4]"
            >
              Total Uang Fisik di Laci (Rp)
            </label>
            <input
              id="closing-cash-input"
              type="text"
              inputMode="numeric"
              value={countedInput}
              onChange={(e) => setCountedInput(e.target.value.replace(/\D/g, ''))}
              className="w-full rounded-xl border border-[#3f6455] bg-[#11201a] px-3 py-2.5 font-mono text-base font-bold text-[#f4efe4] outline-none focus:border-[#c58a2c]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCountedInput(String(expectedCash))}
              className="min-h-[44px] flex-1 rounded-xl border border-[#c58a2c]/60 bg-[#2d473c] px-3 text-xs font-bold text-[#f4e4bd] active:scale-95"
            >
              Hitung Cepat Sesuai Laci
            </button>
            <button
              type="button"
              onClick={() => setCountedInput(String(counted + 5000))}
              className="min-h-[44px] rounded-xl border border-[#3f6455] bg-[#172922] px-3 font-mono text-xs font-bold text-[#efe6d4] active:scale-95"
            >
              +5rb
            </button>
            <button
              type="button"
              onClick={() => setCountedInput(String(Math.max(0, counted - 5000)))}
              className="min-h-[44px] rounded-xl border border-[#3f6455] bg-[#172922] px-3 font-mono text-xs font-bold text-[#efe6d4] active:scale-95"
            >
              -5rb
            </button>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-[#11201a] px-3 py-2 text-xs">
            <span className="text-[#b8c7bf]">Selisih Kas</span>
            <span
              className={`font-mono font-bold ${
                isMatch ? 'text-[#84d99f]' : 'text-[#f0c56d]'
              }`}
            >
              {isMatch
                ? 'Cocok (Rp0)'
                : `${diff > 0 ? '+' : '-'}${formatRupiah(Math.abs(diff))}`}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onConfirm(counted)}
          className="mt-4 min-h-[46px] w-full rounded-xl bg-[#c58a2c] px-4 text-sm font-bold text-[#14201b] active:scale-[0.98]"
        >
          Setor &amp; Selesaikan Shift
        </button>
      </div>
    </div>
  );
}
