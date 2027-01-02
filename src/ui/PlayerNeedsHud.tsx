import { useEffect, useRef, useState } from 'react';

interface PlayerNeedsHudProps {
  mood: number;
  hunger: number;
  thirst: number;
  isOnBreak?: boolean;
  coffeeEmpty?: boolean;
}

type NeedKey = 'mood' | 'hunger' | 'thirst';

function getBarColorClass(value: number, lowThreshold: number): string {
  if (value >= 60) return 'bg-emerald-400';
  if (value >= lowThreshold) return 'bg-amber-400';
  return 'bg-orange-500';
}

function getValueTextClass(value: number, lowThreshold: number): string {
  if (value >= 60) return 'text-[#d9f5e6]';
  if (value >= lowThreshold) return 'text-[#f6d983]';
  return 'text-[#ff9c6e]';
}

export function PlayerNeedsHud({
  mood,
  hunger,
  thirst,
  isOnBreak = false,
  coffeeEmpty = false,
}: PlayerNeedsHudProps) {
  const [openKey, setOpenKey] = useState<NeedKey | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openKey) return;
    const closeTimer = window.setTimeout(() => setOpenKey(null), 3500);
    const handleOutside = (ev: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(ev.target as Node)) {
        setOpenKey(null);
      }
    };
    window.addEventListener('pointerdown', handleOutside, true);
    return () => {
      window.clearTimeout(closeTimer);
      window.removeEventListener('pointerdown', handleOutside, true);
    };
  }, [openKey]);

  const items: Array<{
    key: NeedKey;
    emoji: string;
    label: string;
    value: number;
    lowThreshold: number;
    tooltip: string;
  }> = [
    {
      key: 'mood',
      emoji: '😊',
      label: 'Mood',
      value: Math.max(0, Math.min(100, Math.round(mood))),
      lowThreshold: 30,
      tooltip:
        mood >= 60
          ? `Mood ${Math.round(mood)}% — Semangat terjaga baik`
          : mood >= 30
            ? `Mood ${Math.round(mood)}% — Seduh kopi atau sapa kucing`
            : `Mood ${Math.round(mood)}% — Butuh istirahat atau camilan`,
    },
    {
      key: 'hunger',
      emoji: '🍚',
      label: 'Kenyang',
      value: Math.max(0, Math.min(100, Math.round(hunger))),
      lowThreshold: 25,
      tooltip:
        hunger < 25
          ? `Kenyang ${Math.round(hunger)}% — Lapar! Jajan saat istirahat atau pesan antar`
          : `Kenyang ${Math.round(hunger)}% — Jajan saat istirahat`,
    },
    {
      key: 'thirst',
      emoji: '☕',
      label: 'Segar',
      value: Math.max(0, Math.min(100, Math.round(thirst))),
      lowThreshold: 25,
      tooltip: coffeeEmpty
        ? `Segar ${Math.round(thirst)}% — Gelas kosong, klik termos di meja (gratis)`
        : `Segar ${Math.round(thirst)}% — Minum kopi di meja`,
    },
  ];

  const activeItem = openKey ? items.find((i) => i.key === openKey) ?? null : null;

  const positionClass = isOnBreak
    ? 'top-[104px] left-3'
    : 'bottom-[62px] left-1/2 -translate-x-1/2 landscape:bottom-2 lg:landscape:bottom-[64px] lg:landscape:left-3 lg:landscape:translate-x-0';

  return (
    <div
      ref={containerRef}
      aria-label="Indikator kondisi petugas"
      className={`pointer-events-none fixed z-20 flex flex-col ${
        isOnBreak ? 'items-start' : 'items-center lg:landscape:items-start'
      } ${positionClass}`}
    >
      {activeItem && !isOnBreak && (
        <div
          role="status"
          className="pointer-events-auto mb-1.5 max-w-[260px] rounded-xl border border-[#e8c373]/70 bg-[#15241e]/95 px-2.5 py-1.5 text-center text-[11px] font-semibold leading-snug text-[#f4efe4] shadow-lg backdrop-blur-sm animate-panel-in"
        >
          {activeItem.tooltip}
        </div>
      )}

      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-[#c58a2c]/55 bg-[#15241e]/90 px-2 py-1 text-[#f4efe4] shadow-lg backdrop-blur-sm">
        {items.map((item) => {
          const isLowAlert =
            (item.key === 'hunger' || item.key === 'thirst') && item.value < 25;
          const isOpen = openKey === item.key;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setOpenKey((prev) => (prev === item.key ? null : item.key))}
              aria-label={item.tooltip}
              aria-expanded={isOpen}
              className={`flex min-h-[28px] items-center gap-1.5 rounded-full px-1.5 py-0.5 transition-colors active:scale-95 ${
                isLowAlert
                  ? 'border border-orange-400/75 bg-orange-950/55'
                  : isOpen
                    ? 'bg-[#2a453b]'
                    : 'hover:bg-[#1e332b]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`text-xs leading-none ${isLowAlert ? 'animate-pulse' : ''}`}
              >
                {item.emoji}
              </span>
              <div className="flex flex-col items-start leading-none">
                <div className="flex items-center gap-1 text-[9px] font-semibold tracking-tight text-[#d8e3dd]">
                  <span>{item.label}</span>
                  <span
                    className={`font-mono font-bold tabular-nums ${getValueTextClass(
                      item.value,
                      item.lowThreshold,
                    )}`}
                  >
                    {item.value}%
                  </span>
                </div>
                <div className="mt-0.5 h-1.5 w-11 overflow-hidden rounded-full bg-[#0e1914] sm:w-12">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${getBarColorClass(
                      item.value,
                      item.lowThreshold,
                    )}`}
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {activeItem && isOnBreak && (
        <div
          role="status"
          className="pointer-events-auto mt-1.5 max-w-[260px] rounded-xl border border-[#e8c373]/70 bg-[#15241e]/95 px-2.5 py-1.5 text-left text-[11px] font-semibold leading-snug text-[#f4efe4] shadow-lg backdrop-blur-sm animate-panel-in"
        >
          {activeItem.tooltip}
        </div>
      )}
    </div>
  );
}
