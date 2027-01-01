import { useEffect, useRef, useState } from 'react';
import { Briefcase, Check, KeyRound, ShieldCheck, Sparkles, Sticker, X } from 'lucide-react';
import { LOCKER_COLLECTIBLES, LOCKER_ITEMS } from '../systems/quickInquirySystem';
import { formatRupiah } from '../systems/ticketSystem';

interface LockerModalProps {
  open: boolean;
  storedIds: string[];
  personalBalance: number;
  ownedCollectibles: string[];
  equippedHelmetColor: string | null;
  onToggleItem: (id: string) => void;
  onBuyCollectible: (id: string) => void;
  onEquipHelmetColor: (hex: string | null) => void;
  onClose: () => void;
}

const CLOSE_GUARD_MS = 380;

export function LockerModal({
  open,
  storedIds,
  personalBalance,
  ownedCollectibles,
  equippedHelmetColor,
  onToggleItem,
  onBuyCollectible,
  onEquipHelmetColor,
  onClose,
}: LockerModalProps) {
  const guardUntilRef = useRef(0);
  const closingLockRef = useRef(0);
  const [tab, setTab] = useState<'barang' | 'koleksi'>('barang');

  useEffect(() => {
    if (open) {
      guardUntilRef.current = performance.now() + CLOSE_GUARD_MS;
      closingLockRef.current = 0;
    }
  }, [open]);

  if (!open) return null;

  const isGuarded = () => performance.now() < guardUntilRef.current;

  const safeClose = (e?: React.MouseEvent | React.PointerEvent) => {
    e?.stopPropagation();
    const now = performance.now();
    if (now < guardUntilRef.current || now < closingLockRef.current) return;
    closingLockRef.current = now + CLOSE_GUARD_MS;
    onClose();
  };

  const handleBackdropPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    e.stopPropagation();
    if (isGuarded()) return;
    safeClose(e);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    e.stopPropagation();
    if (isGuarded()) return;
    // Ignore trailing ghost click right after pointerup
    if (performance.now() < closingLockRef.current) return;
    safeClose(e);
  };

  const renderCollectibleIcon = (kind: 'helm' | 'jas_hujan' | 'gantungan' | 'stiker', color: string) => {
    if (kind === 'helm') return <ShieldCheck className="h-4 w-4" style={{ color }} />;
    if (kind === 'gantungan') return <KeyRound className="h-4 w-4" style={{ color }} />;
    if (kind === 'stiker') return <Sticker className="h-4 w-4" style={{ color }} />;
    return <Sparkles className="h-4 w-4" style={{ color }} />;
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[65] flex items-center justify-center bg-[#0d1814]/88 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Loker Pribadi Petugas"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) e.stopPropagation();
      }}
      onPointerUp={handleBackdropPointerUp}
      onClick={handleBackdropClick}
    >
      <div
        className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-[#c58a2c]/55 bg-[#15241e] p-4 text-[#f4efe4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between border-b border-[#2c473c] pb-2.5">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-[#e8c468]" />
            <div>
              <h2 className="text-sm font-bold">Loker Pribadi Pegawai</h2>
              <p className="text-[11px] text-[#b9c8c0]">
                {tab === 'barang'
                  ? 'Simpan barang bawaan selama shift'
                  : `Saldo pribadi: ${formatRupiah(personalBalance)}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={safeClose}
            aria-label="Tutup loker"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-[#1e332b] text-[#f4efe4] active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Clean 2-tab switcher */}
        <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#0e1915] p-1">
          <button
            type="button"
            onClick={() => setTab('barang')}
            className={`min-h-[36px] rounded-lg text-[11px] font-bold transition-colors ${
              tab === 'barang'
                ? 'bg-[#c58a2c] text-[#14201b]'
                : 'text-[#b9c8c0] hover:text-[#f4efe4]'
            }`}
          >
            Isi Loker
          </button>
          <button
            type="button"
            onClick={() => setTab('koleksi')}
            className={`min-h-[36px] rounded-lg text-[11px] font-bold transition-colors ${
              tab === 'koleksi'
                ? 'bg-[#c58a2c] text-[#14201b]'
                : 'text-[#b9c8c0] hover:text-[#f4efe4]'
            }`}
          >
            Koleksi & Helm ({ownedCollectibles.length})
          </button>
        </div>

        {tab === 'barang' ? (
          <div className="space-y-2">
            {LOCKER_ITEMS.map((item) => {
              const inside = storedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleItem(item.id)}
                  className={`flex min-h-[54px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors active:scale-[0.98] ${
                    inside
                      ? 'border-[#78d6a8]/55 bg-[#1f3b30]'
                      : 'border-[#2f4d41] bg-[#182922]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-[#f4efe4]">{item.label}</div>
                    <div className="text-[10px] text-[#b8c7bf]">{item.desc}</div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold ${
                      inside
                        ? 'bg-[#2b7352] text-[#f4efe4]'
                        : 'bg-[#2c3f37] text-[#c7d3cc]'
                    }`}
                  >
                    {inside && <Check className="h-3 w-3" />}
                    {inside ? 'Di Loker' : 'Dibawa'}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            {LOCKER_COLLECTIBLES.map((item) => {
              const owned = ownedCollectibles.includes(item.id);
              const isHelmet = item.kind === 'helm';
              const isEquipped = isHelmet && equippedHelmetColor === item.swatchHex;
              const canAfford = personalBalance >= item.price;

              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                    isEquipped
                      ? 'border-[#e8c468] bg-[#26382b]'
                      : owned
                        ? 'border-[#78d6a8]/45 bg-[#1b3329]'
                        : 'border-[#2f4d41] bg-[#182922]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#0e1915]"
                    >
                      {renderCollectibleIcon(item.kind, item.swatchHex)}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-[#f4efe4]">
                        {item.label}
                      </div>
                      <div className="text-[10px] leading-snug text-[#b8c7bf]">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                  {owned ? (
                    isHelmet ? (
                      <button
                        type="button"
                        onClick={() => onEquipHelmetColor(isEquipped ? null : item.swatchHex)}
                        className={`min-h-[34px] shrink-0 rounded-lg px-2.5 text-[10px] font-bold active:scale-95 ${
                          isEquipped
                            ? 'bg-[#e8c468] text-[#14201b]'
                            : 'bg-[#2b7352] text-[#f4efe4]'
                        }`}
                      >
                        {isEquipped ? 'Dipakai' : 'Pakai'}
                      </button>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#2b7352] px-2 py-1 text-[10px] font-bold text-[#f4efe4]">
                        <Check className="h-3 w-3" />
                        Tersimpan
                      </span>
                    )
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyCollectible(item.id)}
                      className="min-h-[34px] shrink-0 rounded-lg bg-[#c58a2c] px-2.5 font-mono text-[10px] font-bold text-[#14201b] disabled:opacity-40 active:scale-95"
                    >
                      {formatRupiah(item.price)}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={safeClose}
          className="mt-4 min-h-[44px] w-full rounded-xl bg-[#c58a2c] text-sm font-bold text-[#14201b] active:scale-95"
        >
          Tutup Pintu Loker
        </button>
      </div>
    </div>
  );
}
