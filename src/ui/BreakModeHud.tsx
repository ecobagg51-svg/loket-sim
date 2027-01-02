import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Camera } from 'lucide-react';
import { formatBreakRemaining } from '../systems/breakModeSystem';

interface BreakModeHudProps {
  remainingMinutes: number;
  onJoystickChange: (x: number, y: number) => void;
  onExitBreak: () => void;
  onOpenPhotoBooth?: () => void;
}

const MAX_RADIUS = 38;

export function BreakModeHud({
  remainingMinutes,
  onJoystickChange,
  onExitBreak,
  onOpenPhotoBooth,
}: BreakModeHudProps) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnob({ x: dx, y: dy });
    // Normalize x (-1..1 right) and y (-1..1 forward, so negative dy = forward positive y)
    onJoystickChange(dx / MAX_RADIUS, -dy / MAX_RADIUS);
  };

  const resetStick = () => {
    activePointerRef.current = null;
    setKnob({ x: 0, y: 0 });
    onJoystickChange(0, 0);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activePointerRef.current !== null) return;
    activePointerRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resetStick();
  };

  return (
    <>
      {/* Top break bar (below TopBar h-12): single flex row prevents 360px portrait overlap */}
      <div className="pointer-events-none fixed inset-x-3 top-14 z-30 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 rounded-full border border-[#c58a2c]/70 bg-[#15241e]/95 px-3 py-1.5 text-[11px] font-bold text-[#f4efe4] shadow-lg sm:gap-2 sm:px-3.5 sm:text-xs">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#e6c17d]" />
          <span className="truncate">Istirahat · {formatBreakRemaining(remainingMinutes)}</span>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {onOpenPhotoBooth && (
            <button
              type="button"
              onClick={onOpenPhotoBooth}
              aria-label="Mode Photo Booth"
              title="Mode Photo Booth"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#e8c373]/70 bg-[#15241e]/95 text-[#e8c373] shadow-lg active:scale-95"
            >
              <Camera className="h-5 w-5" />
            </button>
          )}
          <button
            type="button"
            onClick={onExitBreak}
            className="min-h-[44px] whitespace-nowrap rounded-xl border border-[#c58a2c]/80 bg-[#1e332b] px-3 text-xs font-bold text-[#f4efe4] shadow-lg active:scale-95 sm:px-3.5"
          >
            Kembali ke Loket
          </button>
        </div>
      </div>

      {/* Bottom-left Virtual Joystick (blocks pointer events from rotating camera) */}
      <div
        className="fixed bottom-5 left-5 z-30 select-none"
        style={{ touchAction: 'none' }}
      >
        <div
          ref={baseRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="application"
          aria-label="Kontrol Jalan Virtual"
          className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#f4efe4]/35 bg-[#15241e]/75 shadow-xl"
          style={{ touchAction: 'none' }}
        >
          <span className="pointer-events-none absolute top-1.5 text-[9px] font-bold text-[#f4efe4]/45">
            ▲
          </span>
          <span className="pointer-events-none absolute bottom-1.5 text-[9px] font-bold text-[#f4efe4]/45">
            ▼
          </span>
          <span className="pointer-events-none absolute left-2 text-[9px] font-bold text-[#f4efe4]/45">
            ◀
          </span>
          <span className="pointer-events-none absolute right-2 text-[9px] font-bold text-[#f4efe4]/45">
            ▶
          </span>
          <div
            className="pointer-events-none h-12 w-12 rounded-full border-2 border-[#e6c17d] bg-[#c58a2c] shadow-md"
            style={{
              transform: `translate(${knob.x}px, ${knob.y}px)`,
            }}
          />
        </div>
        <div className="mt-1 text-center text-[10px] font-semibold text-[#f4efe4]/80 drop-shadow">
          Jalan (WASD)
        </div>
      </div>

      {/* Subtle right-side guidance chip */}
      <div className="pointer-events-none fixed bottom-6 right-4 z-30 max-w-[165px] rounded-xl border border-[#f4efe4]/20 bg-[#15241e]/85 px-3 py-2 text-right text-[10px] leading-snug text-[#f4efe4]/90 shadow">
        <div className="font-bold text-[#e6c17d]">Area Jajan & Makan</div>
        <div>Geser layar untuk menoleh 360° & ketuk gerobak/warung.</div>
      </div>
    </>
  );
}
