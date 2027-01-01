import { useState } from 'react';
import { CheckCircle2, Gift, Ticket, Wallet, X } from 'lucide-react';
import { DeskPropIcon } from './DeskPropIcons';
import { formatRupiah } from '../systems/ticketSystem';
import type { RedeemCodeDef } from '../systems/redeemSystem';

export interface RedeemClaimOutcome {
  ok: boolean;
  message: string;
  def?: RedeemCodeDef;
  trinketAlreadyOwned?: boolean;
}

interface RedeemCodeModalProps {
  open: boolean;
  redeemedCodes: string[];
  onRedeem: (rawCode: string) => RedeemClaimOutcome;
  onClose: () => void;
}

export function RedeemCodeModal({
  open,
  redeemedCodes,
  onRedeem,
  onClose,
}: RedeemCodeModalProps) {
  const [inputCode, setInputCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [claimedResult, setClaimedResult] = useState<RedeemClaimOutcome | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = onRedeem(inputCode);
    if (!res.ok) {
      setClaimedResult(null);
      setErrorMsg(res.message);
      return;
    }
    setClaimedResult(res);
    setInputCode('');
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[70] flex items-center justify-center bg-[#0b1410]/82 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Kode Redeem"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-sm max-h-[90dvh] overflow-y-auto animate-panel-in rounded-2xl border-2 border-[#c58a2c]/65 bg-[#f4efe4] p-4 text-[#182620] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between border-b border-[#1e332b]/15 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#c58a2c] text-[#15241e]">
              <Gift className="h-4 w-4" />
            </span>
            <div>
              <h2
                className="text-base font-bold text-[#15241e]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Kode Redeem
              </h2>
              <p className="text-[11px] text-[#56655e]">
                Klaim hadiah spesial (1× per simpanan)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kode redeem"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e4dac5] text-[#1e332b] active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5">
          <label className="block text-[11px] font-semibold text-[#3c4d45]">
            Masukkan Kode Hadiah
            <input
              type="text"
              value={inputCode}
              onChange={(e) => {
                setInputCode(e.target.value.toUpperCase());
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Contoh: SUNFLOWER3JT"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              className="mt-1.5 w-full rounded-xl border border-[#1e332b]/25 bg-[#fffbf2] px-3 py-2.5 font-mono text-sm font-bold uppercase tracking-wider text-[#15241e] outline-none focus:border-[#c58a2c]"
            />
          </label>

          <button
            type="submit"
            className="min-h-[44px] w-full rounded-xl bg-[#2b7352] px-4 text-sm font-bold text-[#f4efe4] shadow hover:bg-[#338761] active:scale-[0.98]"
          >
            Klaim
          </button>
        </form>

        {errorMsg && (
          <div className="mt-3 rounded-xl border border-[#b85a43]/40 bg-[#f9ebe6] px-3 py-2 text-xs font-semibold text-[#873724]">
            {errorMsg}
          </div>
        )}

        {claimedResult?.ok && claimedResult.def && (
          <div className="mt-3 animate-panel-in space-y-2 rounded-2xl border-2 border-[#2b7352]/45 bg-[#e5f3eb] p-3 text-[#183b2a]">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <CheckCircle2 className="h-4 w-4 text-[#2b7352]" />
              <span>Berhasil Diklaim: {claimedResult.def.title}</span>
            </div>

            <div className="space-y-1.5 text-[11px]">
              {(claimedResult.def.reward.personalBalance ?? 0) > 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-white/75 px-2.5 py-1.5 font-semibold">
                  <Wallet className="h-3.5 w-3.5 shrink-0 text-[#2b7352]" />
                  <span>
                    Saldo M-Banking +{formatRupiah(claimedResult.def.reward.personalBalance ?? 0)}
                  </span>
                </div>
              )}
              {(claimedResult.def.reward.breakFoodVouchers ?? 0) > 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-white/75 px-2.5 py-1.5 font-semibold">
                  <Ticket className="h-3.5 w-3.5 shrink-0 text-[#c58a2c]" />
                  <span>
                    Voucher Makan Istirahat ×{claimedResult.def.reward.breakFoodVouchers}
                  </span>
                </div>
              )}
              {(claimedResult.def.reward.deliveryVouchers ?? 0) > 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-white/75 px-2.5 py-1.5 font-semibold">
                  <Ticket className="h-3.5 w-3.5 shrink-0 text-[#a8523a]" />
                  <span>
                    Voucher Pesan Antar ×{claimedResult.def.reward.deliveryVouchers}
                  </span>
                </div>
              )}
              {claimedResult.def.reward.trinketId && (
                <div className="flex items-center gap-2.5 rounded-lg bg-white/75 px-2.5 py-1.5">
                  <DeskPropIcon id={claimedResult.def.reward.trinketId} className="h-10 w-10" />
                  <div className="min-w-0">
                    <div className="font-bold text-[#15241e]">Sunflower Mini ×1</div>
                    <div className="text-[10px] text-[#455e50]">
                      {claimedResult.trinketAlreadyOwned
                        ? 'Kamu sudah memiliki Sunflower Mini sebelumnya (slot tidak digandakan).'
                        : 'Sudah terbuka di Toko Meja & siap dipasang!'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {redeemedCodes.length > 0 && (
          <div className="mt-3 border-t border-[#1e332b]/12 pt-2.5 text-[10px] text-[#5c6b64]">
            Kode sudah diklaim: <span className="font-mono font-bold">{redeemedCodes.join(', ')}</span>
          </div>
        )}
      </div>
    </div>
  );
}
