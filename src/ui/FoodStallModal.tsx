import { getMenuForStall, getStallTitle } from '../systems/breakModeSystem';
import { formatRupiah } from '../systems/ticketSystem';
import type { FoodItemId, FoodStallId, StationId, WeatherType } from '../types/game';

interface FoodStallModalProps {
  stall: FoodStallId;
  personalBalance: number;
  mood: number;
  weather?: WeatherType;
  hour?: number;
  stationId?: StationId;
  onBuyFood: (itemId: FoodItemId) => void;
  onClose: () => void;
}

export function FoodStallModal({
  stall,
  personalBalance,
  mood,
  weather = 'cerah',
  hour = 12,
  stationId = 'pinggiran',
  onBuyFood,
  onClose,
}: FoodStallModalProps) {
  const { title, subtitle } = getStallTitle(stall, stationId);
  const items = getMenuForStall(stall, weather, hour, stationId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1713]/85 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#c58a2c]/65 bg-[#f4efe4] text-[#1e2d26] shadow-2xl">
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
            onClick={onClose}
            className="min-h-[40px] rounded-xl border border-[#f4efe4]/25 bg-[#15241e] px-3 text-xs font-semibold text-[#f4efe4] active:scale-95"
          >
            Tutup
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-[#e1d7c3] bg-[#ebe2d0] px-4 py-2 text-xs">
          <div>
            <span className="text-[#5e6b64]">Saldo Pribadi: </span>
            <span className="font-bold text-[#1e332b]">{formatRupiah(personalBalance)}</span>
          </div>
          <div>
            <span className="text-[#5e6b64]">Energi/Mood: </span>
            <span className="font-bold text-[#276749]">{Math.round(mood)}%</span>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
          {items.map((item) => {
            const affordable = personalBalance >= item.price;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#d6cab2] bg-[#efe6d4] p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-bold text-[#15241e]">{item.name}</span>
                    <span className="rounded bg-[#1e332b] px-1.5 py-0.5 text-[10px] font-bold text-[#e6c17d]">
                      {formatRupiah(item.price)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#46544c]">
                    {item.description}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <span className="rounded bg-[#d9efe2] px-1.5 py-0.5 text-[#1f5c3e]">
                      +Energi {item.energyBoost}%
                    </span>
                    <span className="rounded bg-[#faecd1] px-1.5 py-0.5 text-[#7c500d]">
                      +Mood {item.moodBoost}%
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!affordable}
                  onClick={() => onBuyFood(item.id)}
                  className={`min-h-[44px] shrink-0 rounded-xl px-3.5 text-xs font-bold shadow active:scale-95 ${
                    affordable
                      ? 'bg-[#c58a2c] text-[#15241e]'
                      : 'cursor-not-allowed bg-[#cfc6b4] text-[#7a7365]'
                  }`}
                >
                  {affordable ? (item.isDrink ? 'Beli & Minum' : 'Beli & Makan') : 'Kurang'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
