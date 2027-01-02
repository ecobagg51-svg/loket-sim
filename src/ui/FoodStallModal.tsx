import { Ticket } from 'lucide-react';
import { getFoodNeedBoosts, getMenuForStall, getStallTitle } from '../systems/breakModeSystem';
import { formatRupiah } from '../systems/ticketSystem';
import type { FoodItemId, FoodStallId, StationId, WeatherType } from '../types/game';
import { FoodIcon } from './FoodIcons';
import { PersonalBalanceAlert } from './PersonalBalanceAlert';
import { useModalOpenGuard } from './useModalOpenGuard';

interface FoodStallModalProps {
  stall: FoodStallId;
  personalBalance: number;
  breakFoodVouchers?: number;
  baseSalary?: number;
  daysUntilPayday?: number;
  mood: number;
  weather?: WeatherType;
  hour?: number;
  stationId?: StationId;
  onBuyFood: (itemId: FoodItemId, useVoucher?: boolean) => void;
  onClose: () => void;
}

export function FoodStallModal({
  stall,
  personalBalance,
  breakFoodVouchers = 0,
  baseSalary = 2500000,
  daysUntilPayday = 15,
  mood,
  weather = 'cerah',
  hour = 12,
  stationId = 'pinggiran',
  onBuyFood,
  onClose,
}: FoodStallModalProps) {
  const { safeClose, backdropProps, dialogProps } = useModalOpenGuard(true, onClose);
  const { title, subtitle } = getStallTitle(stall, stationId);
  const items = getMenuForStall(stall, weather, hour, stationId);
  const cheapest = items.reduce<number | undefined>(
    (min, i) => (min === undefined || i.price < min ? i.price : min),
    undefined,
  );
  const hasVoucher = breakFoodVouchers > 0;

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0d1713]/85 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      {...backdropProps}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#c58a2c]/65 bg-[#f4efe4] text-[#1e2d26] shadow-2xl"
        {...dialogProps}
      >
        <div className="flex items-center justify-between border-b border-[#d6cab2] bg-[#1e332b] px-4 py-3 text-[#f4efe4]">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[#e6c17d]">
              Istirahat Stasiun
            </div>
            <h2 className="text-sm font-bold leading-snug">{title}</h2>
            <p className="text-[11px] text-[#d5dfd9]">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={safeClose}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[#f4efe4]/25 bg-[#15241e] px-3 text-xs font-semibold text-[#f4efe4] active:scale-95"
          >
            Tutup
          </button>
        </div>

        <div className="space-y-1.5 border-b border-[#e1d7c3] bg-[#ebe2d0] px-3.5 py-2">
          <PersonalBalanceAlert
            personalBalance={personalBalance}
            baseSalary={baseSalary}
            daysUntilPayday={daysUntilPayday}
            minItemPrice={hasVoucher ? 0 : cheapest}
            compact
          />
          <div className="flex items-center justify-between gap-2 text-[11px]">
            {hasVoucher ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#2b7352] px-2.5 py-0.5 text-[10px] font-bold text-[#f4efe4]">
                <Ticket className="h-3 w-3" />
                Voucher: {breakFoodVouchers}
              </span>
            ) : (
              <span />
            )}
            <div>
              <span className="text-[#5e6b64]">Energi/Mood:&nbsp;</span>
              <span className="font-bold text-[#276749]">{Math.round(mood)}%</span>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
          {items.map((item) => {
            const affordable = personalBalance >= item.price;
            const { hungerBoost, thirstBoost, moodBoost } = getFoodNeedBoosts(item);
            return (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-xl border border-[#d6cab2] bg-[#efe6d4] p-2.5"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <FoodIcon id={item.id} className="h-12 w-12" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span className="text-sm font-bold leading-tight text-[#15241e]">
                        {item.name}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-[#1e332b]">
                        {formatRupiah(item.price)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#46544c]">
                      {item.description}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-x-2 text-[10px] font-semibold">
                      {hungerBoost > 0 && (
                        <span className="text-[#1f5c3e]">+Kenyang {hungerBoost}%</span>
                      )}
                      {thirstBoost > 0 && (
                        <span className="text-[#0e6b63]">+Segar {thirstBoost}%</span>
                      )}
                      <span aria-hidden="true" className="text-[#8a8376]">·</span>
                      <span className="text-[#7c500d]">+Mood {moodBoost}%</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={() => onBuyFood(item.id, false)}
                    className={`min-h-[42px] shrink-0 rounded-xl px-3 text-xs font-bold shadow active:scale-95 ${
                      affordable
                        ? 'bg-[#c58a2c] text-[#15241e]'
                        : 'cursor-not-allowed bg-[#cfc6b4] text-[#7a7365]'
                    }`}
                  >
                    {affordable ? (item.isDrink ? 'Minum' : 'Makan') : 'Kurang'}
                  </button>
                </div>

                {hasVoucher && (
                  <button
                    type="button"
                    onClick={() => onBuyFood(item.id, true)}
                    className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#2b7352] px-3 text-[11px] font-bold text-[#f4efe4] shadow-sm hover:bg-[#338761] active:scale-[0.98]"
                  >
                    <Ticket className="h-3.5 w-3.5" />
                    <span>Pakai Voucher (Gratis)</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
