import { Bike, Coffee, X } from 'lucide-react';
import { DELIVERY_MENU, type DeliveryItemDef } from '../../systems/phoneAppsSystem';
import { formatRupiah } from '../../systems/ticketSystem';

export interface ActiveDeliveryState {
  itemName: string;
  remainingSec: number;
  totalSec: number;
}

interface DeliveryAppProps {
  personalBalance: number;
  activeDelivery: ActiveDeliveryState | null;
  onOrder: (item: DeliveryItemDef) => void;
  onBack: () => void;
}

export function DeliveryApp({
  personalBalance,
  activeDelivery,
  onOrder,
  onBack,
}: DeliveryAppProps) {
  return (
    <div className="flex h-full flex-col bg-[#f4efe4] text-[#182620]">
      <div className="flex items-center justify-between bg-[#1e332b] px-3.5 py-2.5 text-[#f4efe4]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#a8523a] text-[#fff8ee]">
            <Bike className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold">Pesan Antar Camilan</div>
            <div className="truncate text-[10px] text-[#bfd0c7]">
              Saldo: {formatRupiah(personalBalance)}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke beranda HP"
          className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full bg-[#15241e] text-[#f4efe4] active:scale-95"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
        {activeDelivery && (
          <div className="rounded-xl border border-[#c58a2c]/65 bg-[#fcf3e0] p-3 text-[#4d340d]">
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <Bike className="h-4 w-4 text-[#a8523a]" />
                Sedang Diantar: {activeDelivery.itemName}
              </span>
              <span className="font-mono text-[11px]">{Math.max(0, Math.ceil(activeDelivery.remainingSec))} dtk</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e5d5b3]">
              <div
                className="h-full bg-[#2b7352] transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(8, ((activeDelivery.totalSec - activeDelivery.remainingSec) / activeDelivery.totalSec) * 100),
                  )}%`,
                }}
              />
            </div>
            <p className="mt-1.5 text-[10px] opacity-85">
              Kurir sedang menuju jendela samping loket. Pesanan otomatis muncul di meja!
            </p>
          </div>
        )}

        <div className="space-y-2">
          {DELIVERY_MENU.map((item) => {
            const canAfford = personalBalance >= item.price;
            const disabled = !canAfford || Boolean(activeDelivery);
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2.5 rounded-xl border border-[#d6cab2] bg-[#efe6d4] p-2.5"
              >
                <div className="flex min-w-0 items-start gap-2">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1e332b] text-[#e8c373]">
                    <Coffee className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-[#182620]">{item.name}</div>
                    <p className="text-[10px] leading-snug text-[#52615a]">{item.description}</p>
                    <div className="mt-1 flex gap-1.5 text-[9px] font-bold">
                      <span className="rounded bg-[#1e332b] px-1.5 py-0.5 text-[#e8c373]">
                        {formatRupiah(item.price)}
                      </span>
                      <span className="rounded bg-[#d7efe1] px-1.5 py-0.5 text-[#1f5c3e]">
                        +{item.moodBoost} mood
                      </span>
                      <span className="rounded bg-[#e6dcc8] px-1.5 py-0.5 text-[#4e5f57]">
                        ~{item.etaSeconds} dtk
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onOrder(item)}
                  className="min-h-[40px] shrink-0 rounded-xl bg-[#a8523a] px-3 text-[11px] font-bold text-[#fff8ee] disabled:opacity-40 active:scale-95"
                >
                  Pesan
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
