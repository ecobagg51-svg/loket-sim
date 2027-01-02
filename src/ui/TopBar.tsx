import { useEffect, useState } from 'react';
import {
  Camera,
  Fan,
  Maximize2,
  Minimize2,
  Settings,
  Smartphone,
  Sparkles,
  Thermometer,
} from 'lucide-react';
import {
  isFullscreenActive,
  subscribeFullscreenChange,
  toggleFullscreen,
} from '../systems/fullscreenSystem';
import type { CalendarInfo, FanSpeed, WeatherType } from '../types/game';
import {
  formatClockTime,
  formatShiftLabel,
  formatShortDate,
} from '../systems/calendarSystem';
import { formatRupiah } from '../systems/ticketSystem';

interface TopBarProps {
  calendar: CalendarInfo;
  currentMinutes: number;
  balance: number;
  shiftTotalRevenue?: number;
  ticketsSold: number;
  weather: WeatherType;
  mood: number;
  roomTempC?: number;
  fanSpeed?: FanSpeed;
  windowSmudge?: number;
  rushHourStatus?: { remainingSec: number; served: number } | null;
  specialEventTitle?: string | null;
  onCycleFan?: () => void;
  onWipeGlass?: () => void;
  onOpenPhone: () => void;
  onTogglePhotoMode?: () => void;
  onOpenSettings: () => void;
  onFullscreenUnsupported?: (message: string) => void;
  pulsePhone?: boolean;
}

const WEATHER_LABEL: Record<WeatherType, string> = {
  cerah: 'Cerah',
  mendung: 'Mendung',
  hujan: 'Hujan',
};

export function TopBar({
  calendar,
  currentMinutes,
  balance,
  shiftTotalRevenue,
  ticketsSold,
  weather,
  mood,
  roomTempC,
  fanSpeed = 2,
  windowSmudge = 0,
  rushHourStatus = null,
  specialEventTitle = null,
  onCycleFan,
  onWipeGlass,
  onOpenPhone,
  onTogglePhotoMode,
  onOpenSettings,
  onFullscreenUnsupported,
  pulsePhone = false,
}: TopBarProps) {
  const [fullscreen, setFullscreen] = useState<boolean>(() => isFullscreenActive());

  useEffect(() => {
    return subscribeFullscreenChange(setFullscreen);
  }, []);

  const handleToggleFullscreen = async () => {
    const res = await toggleFullscreen();
    if (!res.ok) {
      if (res.reason === 'unsupported') {
        onFullscreenUnsupported?.(
          'Browser ini belum mendukung layar penuh. Gunakan menu Bagikan → Tambah ke Layar Utama (PWA).',
        );
      } else {
        onFullscreenUnsupported?.('Mode layar penuh tidak dapat diaktifkan saat ini.');
      }
    }
  };

  const ev = calendar.activeEvent;
  const evMod = ev?.priceModifierPercent ?? 0;

  return (
    <header className="pointer-events-auto fixed top-0 left-0 right-0 z-30 flex h-12 items-center justify-between gap-2 border-b border-[#c58a2c]/30 bg-[#15241e] px-2.5 text-[#f4efe4] sm:px-4">
      <div className="flex min-w-0 items-center gap-1.5 text-xs sm:gap-2 sm:text-sm">
        {rushHourStatus ? (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#a8523a] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[#fff9f2] whitespace-nowrap shrink-0">
            RUSH {Math.floor(rushHourStatus.remainingSec / 60)}:
            {String(rushHourStatus.remainingSec % 60).padStart(2, '0')} · {rushHourStatus.served} org
          </span>
        ) : (
          <>
            <span className="font-semibold tracking-tight text-[#f4efe4] whitespace-nowrap shrink-0">
              {formatShortDate(calendar)}
            </span>
            <span aria-hidden="true" className="text-[#f4efe4]/35 shrink-0">
              ·
            </span>
            <span className="font-mono font-semibold tabular-nums text-[#e8c373] whitespace-nowrap shrink-0">
              {formatClockTime(currentMinutes)}
            </span>
          </>
        )}

        <span aria-hidden="true" className="hidden text-[#f4efe4]/35 sm:inline">
          ·
        </span>
        <span className="hidden text-[#d8d0c0] whitespace-nowrap shrink-0 sm:inline">
          {formatShiftLabel(calendar.shift)} · {WEATHER_LABEL[weather]}
        </span>
        {ev && evMod !== 0 && (
          <>
            <span aria-hidden="true" className="hidden text-[#f4efe4]/35 md:inline">
              ·
            </span>
            <span
              className={`hidden font-mono text-[11px] font-bold tabular-nums whitespace-nowrap shrink-0 md:inline ${
                evMod < 0 ? 'text-[#7ae0ac]' : 'text-[#f2a089]'
              }`}
            >
              {ev.badgeLabel}
            </span>
          </>
        )}
        {specialEventTitle && !rushHourStatus && (
          <span className="hidden rounded bg-[#243d33] px-1.5 py-0.5 text-[10px] font-semibold text-[#e8c373] whitespace-nowrap shrink-0 md:inline">
            {specialEventTitle}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span
          title="Total Pendapatan Shift saat ini (Tunai + QRIS)"
          className="hidden font-mono text-xs font-semibold tabular-nums text-[#9ce5bf] whitespace-nowrap landscape:inline lg:hidden mr-1"
        >
          Shift {formatRupiah(shiftTotalRevenue ?? balance)}
        </span>

        <div className="hidden items-center gap-2 text-xs tabular-nums lg:flex mr-1">
          <span className="text-[#d8d0c0] whitespace-nowrap">Energi {mood}%</span>
          <span aria-hidden="true" className="text-[#f4efe4]/35">
            ·
          </span>
          <span className="text-[#d8d0c0] whitespace-nowrap">{ticketsSold} tkt</span>
          <span aria-hidden="true" className="text-[#f4efe4]/35">
            ·
          </span>
          <span
            title="Total Pendapatan Shift saat ini (Tunai + QRIS)"
            className="font-mono font-semibold text-[#9ce5bf] whitespace-nowrap"
          >
            Shift {formatRupiah(shiftTotalRevenue ?? balance)}
          </span>
        </div>

        {typeof roomTempC === 'number' && onCycleFan && (
          <button
            type="button"
            onClick={onCycleFan}
            aria-label={`Kipas angin kecepatan ${fanSpeed === 0 ? 'OFF' : fanSpeed}`}
            title={`Suhu ${roomTempC}°C · Klik untuk ubah kecepatan kipas`}
            className={`flex h-9 min-h-[36px] items-center gap-1 rounded-lg border px-2 text-[11px] font-mono font-semibold tabular-nums whitespace-nowrap transition-colors ${
              roomTempC >= 30 && fanSpeed === 0
                ? 'border-[#e8a366]/60 bg-[#5c3620] text-[#ffd7b5]'
                : 'border-[#f4efe4]/15 bg-[#1e332b] text-[#e5e0d5] hover:bg-[#2a473c]'
            }`}
          >
            <Thermometer className="hidden h-3.5 w-3.5 sm:inline text-[#e8c373]" />
            <span className="hidden sm:inline">{roomTempC}°</span>
            <Fan className="h-3.5 w-3.5 text-[#9ce5bf]" />
            <span>{fanSpeed === 0 ? 'OFF' : fanSpeed}</span>
          </button>
        )}

        {onWipeGlass && windowSmudge >= 0.35 && (
          <button
            type="button"
            onClick={onWipeGlass}
            aria-label="Lap kaca loket"
            title="Kaca loket mulai berembun/kotor, klik untuk lap"
            className="flex h-9 min-h-[36px] items-center gap-1 rounded-lg border border-[#c58a2c]/55 bg-[#2a4238] px-2 text-[11px] font-semibold text-[#f4efe4] hover:bg-[#355447]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#e8c373]" />
            <span className="hidden sm:inline">Lap</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenPhone}
          aria-label="Buka HP Pribadi"
          title="Buka HP Pribadi (Toko, Kalender, Jurnal, Mutasi, Koleksi)"
          className={`flex h-9 min-h-[36px] items-center gap-1 rounded-lg border border-[#c58a2c]/55 bg-[#233d33] px-2.5 text-xs font-semibold text-[#e8c373] transition-colors hover:bg-[#2f5244] whitespace-nowrap ${
            pulsePhone ? 'tutorial-pulse-ring' : ''
          }`}
        >
          <Smartphone className="h-4 w-4 shrink-0" />
          <span>HP</span>
        </button>

        {onTogglePhotoMode && (
          <button
            type="button"
            onClick={onTogglePhotoMode}
            aria-label="Mode Foto Bebas HUD"
            title="Mode Foto / Free-Cam tanpa HUD (sentuh layar untuk kembali)"
            className="flex h-9 w-9 min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#f4efe4]/15 bg-[#1e332b] text-[#e8c373] transition-colors hover:bg-[#2a473c]"
          >
            <Camera className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={handleToggleFullscreen}
          aria-label={fullscreen ? 'Keluar layar penuh' : 'Mode layar penuh'}
          title={fullscreen ? 'Keluar Layar Penuh' : 'Mode Layar Penuh'}
          className="flex h-9 w-9 min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#f4efe4]/15 bg-[#1e332b] text-[#f4efe4] transition-colors hover:bg-[#2a473c]"
        >
          {fullscreen ? (
            <Minimize2 className="h-4 w-4 text-[#e8c373]" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Pengaturan & Menu"
          className="flex h-9 w-9 min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#f4efe4]/15 bg-[#1e332b] text-[#f4efe4] transition-colors hover:bg-[#2a473c]"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
