import { AlertTriangle, ShieldCheck, Wallet } from 'lucide-react';
import { formatRupiah } from '../systems/ticketSystem';

interface PersonalBalanceAlertProps {
  personalBalance: number;
  baseSalary?: number;
  daysUntilPayday?: number;
  minItemPrice?: number;
  variant?: 'light' | 'dark';
  compact?: boolean;
}

/**
 * Banner tipis pengingat pemisahan Uang Pribadi vs Uang Loket + hitung mundur gajian 30 hari.
 * Warna dinamis: Aman (hijau/krem), Menipis (<30% gaji pokok atau <500rb), Kritis (saldo tidak cukup).
 */
export function PersonalBalanceAlert({
  personalBalance,
  baseSalary = 2500000,
  daysUntilPayday = 15,
  minItemPrice,
  variant = 'light',
  compact = false,
}: PersonalBalanceAlertProps) {
  const lowThreshold = Math.max(500000, Math.round(baseSalary * 0.3));
  const cannotAffordAny = minItemPrice !== undefined && personalBalance < minItemPrice;
  const isCritical = personalBalance <= 0 || cannotAffordAny || personalBalance < 25000;
  const isLow = !isCritical && personalBalance < lowThreshold;

  const toneClass =
    variant === 'dark'
      ? isCritical
        ? 'border-[#e07060]/55 bg-[#4a201b] text-[#ffdcd6]'
        : isLow
          ? 'border-[#e8b84a]/55 bg-[#423214] text-[#fce4a4]'
          : 'border-[#5aa37e]/35 bg-[#162922] text-[#d5e8dd]'
      : isCritical
        ? 'border-[#c85a48]/45 bg-[#fae6e2] text-[#7a281d]'
        : isLow
          ? 'border-[#c58a2c]/50 bg-[#fbf0d1] text-[#6b4608]'
          : 'border-[#2b7352]/25 bg-[#e6f0eb] text-[#1e3f30]';

  const iconClass =
    variant === 'dark'
      ? isCritical
        ? 'text-[#f29182]'
        : isLow
          ? 'text-[#f2c85b]'
          : 'text-[#8ad6a7]'
      : isCritical
        ? 'text-[#b83f2e]'
        : isLow
          ? 'text-[#a66d11]'
          : 'text-[#2b7352]';

  const message = isCritical
    ? 'Uang pribadi belum cukup — tunggu gajian berikutnya.'
    : isLow
      ? 'Saldo mulai tipis, sisihkan untuk kebutuhan sampai gajian.'
      : 'Pakai Uang Pribadi (bukan uang loket). Gajian 1x sebulan (30 hari) — hemat ya!';

  const Icon = isCritical || isLow ? AlertTriangle : compact ? Wallet : ShieldCheck;

  return (
    <div
      role="status"
      className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-[11px] leading-snug ${toneClass}`}
    >
      <Icon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${iconClass}`} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-semibold">
          <span className="font-mono tabular-nums">
            Sisa: {formatRupiah(personalBalance)}
          </span>
          <span className="opacity-90">
            Gajian dalam {Math.max(1, daysUntilPayday)} hari
          </span>
        </div>
        <p className={`mt-0.5 ${compact ? 'text-[10px]' : 'text-[10.5px]'} opacity-90`}>
          {message}
        </p>
      </div>
    </div>
  );
}
