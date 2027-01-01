import { Award, CheckCircle2, Landmark, Wallet } from 'lucide-react';
import type { PayslipData, SavingsGoal } from '../types/game';
import { formatCareerRankLabel } from '../systems/careerSystem';
import { formatRupiah } from '../systems/ticketSystem';

interface PayslipModalProps {
  payslip: PayslipData;
  personalBalance: number;
  savingsBalance?: number;
  savingsGoal: SavingsGoal;
  onContinue: () => void;
}

export function PayslipModal({
  payslip,
  personalBalance,
  savingsBalance = 0,
  savingsGoal,
  onContinue,
}: PayslipModalProps) {
  const progressPct = Math.min(
    100,
    Math.round((personalBalance / savingsGoal.targetAmount) * 100),
  );
  const rankLabel = formatCareerRankLabel(payslip.newRank);

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/78 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="payslip-title"
        className="w-full max-w-md max-h-[92vh] overflow-y-auto animate-panel-in rounded-2xl border-2 border-[#c58a2c]/60 bg-[#f4efe4] p-5 text-[#182620] shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between border-b border-[#1e332b]/15 pb-3">
          <div>
            <p className="text-xs font-medium text-[#52615a]">
              {payslip.monthName} · Tahun {payslip.year}
            </p>
            <h2
              id="payslip-title"
              className="text-xl font-bold text-[#182620]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Slip Gaji Bulanan
            </h2>
          </div>
          <div className="rounded-lg bg-[#1e332b] px-2.5 py-1 text-right text-xs text-[#e8c373]">
            <div className="text-[10px] text-[#c7d1cb]">Jabatan</div>
            <div className="font-semibold">{rankLabel}</div>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-[#c58a2c]/55 bg-[#fbf1da] px-3 py-2.5 text-xs text-[#5d3f0d] shadow-inner">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#c58a2c] text-[#14201b] animate-bounce">
            <Landmark className="h-4 w-4" />
          </span>
          <div className="min-w-0 leading-snug">
            <div className="font-bold uppercase tracking-wide text-[10px] text-[#8a5b11]">
              Amplop Slip Gaji Masuk
            </div>
            <div>
              Otomatis cair ke <strong>M-Banking Mini</strong> di HP Pribadi.
            </div>
          </div>
        </div>

        {payslip.promoted && (
          <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#c58a2c]/45 bg-[#fbf2dd] px-3 py-2 text-xs text-[#69480f]">
            <Award className="h-5 w-5 shrink-0 text-[#b57c1c]" />
            <div>
              <div className="font-bold">Kenaikan Pangkat!</div>
              <div>
                {formatCareerRankLabel(payslip.previousRank)} → <strong>{rankLabel}</strong>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-2 text-xs sm:text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[#4a5b53]">
              Gaji Pokok ({rankLabel})
            </span>
            <span className="font-mono font-semibold tabular-nums">
              {formatRupiah(payslip.baseSalary)}
            </span>
          </div>
          {(payslip.mealTransportAllowance ?? 0) > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-[#4a5b53]">Tunjangan Makan &amp; Transport</span>
              <span className="font-mono font-semibold tabular-nums text-[#2b7352]">
                +{formatRupiah(payslip.mealTransportAllowance ?? 0)}
              </span>
            </div>
          )}
          {(payslip.stationAllowance ?? 0) > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-[#4a5b53]">
                Tunjangan Penempatan{payslip.stationName ? ` (${payslip.stationName})` : ''}
              </span>
              <span className="font-mono font-semibold tabular-nums text-[#2b7352]">
                +{formatRupiah(payslip.stationAllowance ?? 0)}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-[#4a5b53]">
              Bonus Akurasi &amp; Layanan ({payslip.avgAccuracy}%)
            </span>
            <span className="font-mono font-semibold tabular-nums text-[#2b7352]">
              +{formatRupiah(payslip.accuracyBonus)}
            </span>
          </div>
          {payslip.eventOvertimeBonus > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-[#4a5b53]">Insentif Event Musiman</span>
              <span className="font-mono font-semibold tabular-nums text-[#2b7352]">
                +{formatRupiah(payslip.eventOvertimeBonus)}
              </span>
            </div>
          )}
          {(payslip.thrBonus ?? 0) > 0 && (
            <div className="flex items-center justify-between rounded-lg bg-[#faecd1] px-2 py-1 font-semibold text-[#69480f]">
              <span>THR Lebaran (1× Gaji Pokok)</span>
              <span className="font-mono tabular-nums">
                +{formatRupiah(payslip.thrBonus ?? 0)}
              </span>
            </div>
          )}
          {payslip.ergonomicBonus > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-[#4a5b53]">Bonus Kursi Ergonomis</span>
              <span className="font-mono font-semibold tabular-nums text-[#2b7352]">
                +{formatRupiah(payslip.ergonomicBonus)}
              </span>
            </div>
          )}
          {(payslip.savingsInterestEarned ?? 0) > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-[#4a5b53]">Bunga Tabungan (1,5%)</span>
              <span className="font-mono font-semibold tabular-nums text-[#2b7352]">
                +{formatRupiah(payslip.savingsInterestEarned ?? 0)}
              </span>
            </div>
          )}

          <div className="border-t border-[#1e332b]/18 pt-2.5 flex items-center justify-between">
            <span className="font-bold text-[#182620]">Total Diterima</span>
            <span className="font-mono text-lg font-bold tabular-nums text-[#1e332b]">
              {formatRupiah(payslip.totalPay)}
            </span>
          </div>
        </div>

        {/* Saldo Pribadi & Target Tabungan */}
        <div className="mt-4 rounded-xl border border-[#1e332b]/12 bg-[#ebe2cf] p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-[#1e332b]">
              <Wallet className="h-3.5 w-3.5 text-[#2b7352]" />
              Saldo Pribadi (M-Banking)
            </span>
            <span className="font-mono font-bold tabular-nums text-[#182620]">
              {formatRupiah(personalBalance)}
            </span>
          </div>

          <div className="mt-2.5 text-[11px] text-[#4e5f57]">
            <div className="flex items-center justify-between">
              <span>Target: {savingsGoal.name}</span>
              <span className="font-mono font-semibold tabular-nums">
                {progressPct}%
              </span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#d3c8b3]">
              <div
                className="h-full rounded-full bg-[#2b7352] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-1 font-mono text-[10px] tabular-nums text-[#5b6b63]">
              {formatRupiah(personalBalance)} / {formatRupiah(savingsGoal.targetAmount)}
            </div>
            {savingsBalance > 0 && (
              <div className="mt-1.5 flex items-center justify-between border-t border-[#1e332b]/10 pt-1.5 font-mono text-[10px] tabular-nums text-[#2b7352]">
                <span>Dana Darurat Berbunga</span>
                <span className="font-bold">{formatRupiah(savingsBalance)}</span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#2b7352] px-4 text-sm font-semibold text-[#f7f2e8] hover:bg-[#338761]"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Simpan &amp; Lanjut</span>
        </button>
      </div>
    </div>
  );
}
