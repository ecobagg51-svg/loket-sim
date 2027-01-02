import { useEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import type { PhotoFilterId } from '../types/game';
import { PHOTO_FILTERS, getPhotoFilterDef } from '../systems/collectionSystem';

interface PhotoBoothOverlayProps {
  selectedFilter: PhotoFilterId;
  onSelectFilter: (filter: PhotoFilterId) => void;
  onSnap: (filter: PhotoFilterId) => void;
  onClose: () => void;
}

export function PhotoBoothOverlay({
  selectedFilter,
  onSelectFilter,
  onSnap,
  onClose,
}: PhotoBoothOverlayProps) {
  const [flash, setFlash] = useState(false);
  const flashTimerRef = useRef<number | null>(null);
  const activeDef = getPhotoFilterDef(selectedFilter);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
        flashTimerRef.current = null;
      }
    };
  }, []);

  const handleShutter = () => {
    setFlash(true);
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      flashTimerRef.current = null;
      setFlash(false);
    }, 180);
    onSnap(selectedFilter);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between">
      {/* Live CSS preview tint over the 3D scene */}
      {activeDef.cssFilter !== 'none' && (
        <div
          className="pointer-events-none fixed inset-0 -z-10"
          style={{ backdropFilter: activeDef.cssFilter }}
        />
      )}

      {/* Subtle corner viewfinder brackets */}
      <div className="pointer-events-none fixed inset-4 border border-[#f4efe4]/25 rounded-2xl" />

      {/* Camera shutter flash */}
      {flash && (
        <div className="pointer-events-none fixed inset-0 bg-white/80 transition-opacity" />
      )}

      {/* Minimal Top Bar */}
      <div className="pointer-events-auto flex items-center justify-between p-3.5">
        <div className="rounded-full border border-[#e8c373]/60 bg-[#15241e]/85 px-3 py-1 text-[11px] font-bold text-[#f4efe4]">
          Photo Booth · Area Luar
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Keluar Photo Booth"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f4efe4]/25 bg-[#15241e]/85 text-[#f4efe4] active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Bottom Filter Strip + Shutter */}
      <div className="pointer-events-auto mx-auto mb-5 flex w-full max-w-md flex-col items-center gap-2.5 px-4">
        <div className="flex flex-wrap justify-center gap-1.5 rounded-2xl border border-[#c58a2c]/40 bg-[#15241e]/88 p-1.5">
          {PHOTO_FILTERS.map((f) => {
            const active = selectedFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onSelectFilter(f.id)}
                className={`min-h-[34px] rounded-xl px-2.5 text-[11px] font-bold transition-colors ${
                  active
                    ? 'bg-[#c58a2c] text-[#14201b]'
                    : 'text-[#d9d2c4] hover:bg-[#1e332b]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleShutter}
          aria-label="Ambil Foto"
          className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-[#f4efe4] bg-[#c58a2c] text-[#14201b] shadow-2xl active:scale-90"
        >
          <Camera className="h-7 w-7" />
        </button>
      </div>
    </div>
  );
}
