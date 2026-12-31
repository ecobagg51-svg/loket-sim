import { useEffect, useRef } from 'react';
import { Briefcase, Check, X } from 'lucide-react';
import { LOCKER_ITEMS } from '../systems/quickInquirySystem';

interface LockerModalProps {
  open: boolean;
  storedIds: string[];
  onToggleItem: (id: string) => void;
  onClose: () => void;
}

export function LockerModal({ open, storedIds, onToggleItem, onClose }: LockerModalProps) {
  const guardUntilRef = useRef(0);

  useEffect(() => {
    if (open) {
      guardUntilRef.current = performance.now() + 200;
    }
  }, [open]);

  if (!open) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (performance.now() < guardUntilRef.current) return;
    e.stopPropagation();
    onClose();
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[65] flex items-center justify-center bg-[#0d1814]/88 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Loker Pribadi Petugas"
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
              <p className="text-[11px] text-[#b9c8c0]">Simpan barang bawaan selama shift</p>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Tutup loker"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-[#1e332b] text-[#f4efe4] active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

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

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="mt-4 min-h-[44px] w-full rounded-xl bg-[#c58a2c] text-sm font-bold text-[#14201b] active:scale-95"
        >
          Tutup Pintu Loker
        </button>
      </div>
    </div>
  );
}
