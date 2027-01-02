import { Bike, Ticket, X } from 'lucide-react';
import { DELIVERY_MENU, type DeliveryItemDef } from '../../systems/phoneAppsSystem';
import { formatRupiah } from '../../systems/ticketSystem';
import { FoodIcon } from '../FoodIcons';
import { PersonalBalanceAlert } from '../PersonalBalanceAlert';

export interface ActiveDeliveryState {
  itemName: string;
  remainingSec: number;
  totalSec: number;
}

interface DeliveryAppProps {
  personalBalance: number;
  deliveryVouchers?: number;
  baseSalary?: number;
  daysUntilPayday?: number;
  activeDelivery: ActiveDeliveryState | null;
  onOrder: (item: DeliveryItemDef, useVoucher?: boolean) => void;
  onBack: () => void;
}

export function DeliveryApp({
  personalBalance,
  deliveryVouchers = 0,
  baseSalary = 2500000,
  daysUntilPayday = 15,
  activeDelivery,
  onOrder,
  onBack,
}: DeliveryAppProps) {
  const cheapestItem = DELIVERY_MENU.reduce<number>(
    (min, item) => (item.price < min ? item.price : min),
    DELIVERY_MENU[0]?.price ?? 0,
  );
  const hasVoucher = deliveryVouchers > 0;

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
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#15241e] text-[#f4efe4] active:scale-95"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
        {hasVoucher && (
          <div className="flex items-center justify-between rounded-xl border border-[#2b7352]/40 bg-[#e3f2ea] px-3 py-2 text-[11px] text-[#194a33]">
            <span className="flex items-center gap-1.5 font-bold">
              <Ticket className="h-4 w-4 text-[#2b7352]" />
              Voucher Pesan Antar: {deliveryVouchers}
            </span>
            <span className="text-[10px] font-semibold">Rp0 di menu</span>
          </div>
        )}

        <PersonalBalanceAlert
          personalBalance={personalBalance}
          baseSalary={baseSalary}
          daysUntilPayday={daysUntilPayday}
          minItemPrice={hasVoucher ? 0 : cheapestItem}
          compact
        />

        {activeDelivery && (
          <div className="rounded-xl border border-[#c58a2c]/65 bg-[#fcf3e0] p-3 text-[#4d340d]">
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <Bike className="h-4 w-4 text-[#a8523a]" />
                Sedang Diantar: {activeDelivery.itemName}
              </span>
              <span className="font-mono text-[11px]">
                {Math.max(0, Math.ceil(activeDelivery.remainingSec))} dtk
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e5d5b3]">
              <div
                className="h-full bg-[#2b7352] transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      8,
                      ((activeDelivery.totalSec - activeDelivery.remainingSec) /
                        activeDelivery.totalSec) *
                        100,
                    ),
                  )}%`,
                }}
              />
            </div>
            <p className="mt-1.5 text-[10px] opacity-85">
              Kurir sedang menuju jendela samping loket. Pesanan otomatis muncul di meja!
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2 landscape:grid-cols-2">
          {DELIVERY_MENU.map((item) => {
            const canAfford = personalBalance >= item.price;
            const disabled = !canAfford || Boolean(activeDelivery);
            const voucherDisabled = !hasVoucher || Boolean(activeDelivery);
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-[#d6cab2] bg-[#efe6d4] p-2.5"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <FoodIcon id={item.id} className="h-12 w-12" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-[#182620]">{item.name}</div>
                    <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#52615a]">
                      {item.description}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[10px] font-semibold">
                      <span className="font-mono text-[#1e332b]">{formatRupiah(item.price)}</span>
                      <span aria-hidden="true" className="text-[#8a8376]">·</span>
                      <span className="text-[#2b7352]">+{item.moodBoost} mood</span>
                      <span aria-hidden="true" className="text-[#8a8376]">·</span>
                      <span className="text-[#5a665f]">~{item.etaSeconds}d</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  {hasVoucher && (
                    <button
                      type="button"
                      disabled={voucherDisabled}
                      onClick={() => onOrder(item, true)}
                      className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#2b7352] px-3 text-[11px] font-bold text-[#f4efe4] hover:bg-[#338761] disabled:cursor-not-allowed disabled:opacity-40 active:scale-95"
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      <span>Pakai Voucher (Gratis)</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onOrder(item, false)}
                    className="min-h-[36px] w-full rounded-xl bg-[#a8523a] px-3 text-[11px] font-bold text-[#fff8ee] hover:bg-[#93442e] disabled:cursor-not-allowed disabled:opacity-40 active:scale-95"
                  >
                    {canAfford ? 'Pesan' : 'Uang Kurang'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
