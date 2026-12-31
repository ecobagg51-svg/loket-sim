import { Camera, Trash2, X } from 'lucide-react';
import type { PhotoFilterId, PhotoSnapshot } from '../types/game';
import {
  getPhotoFilterDef,
  MAX_ALBUM_PHOTOS,
  PHOTO_FILTERS,
} from '../systems/collectionSystem';

interface AlbumModalProps {
  photos: PhotoSnapshot[];
  selectedFilter: PhotoFilterId;
  onSelectFilter: (filter: PhotoFilterId) => void;
  onCaptureNow?: (filter: PhotoFilterId) => void;
  onDeletePhoto: (id: string) => void;
  onClose: () => void;
}

export function AlbumModal({
  photos,
  selectedFilter,
  onSelectFilter,
  onCaptureNow,
  onDeletePhoto,
  onClose,
}: AlbumModalProps) {
  const latestPhoto = photos.length > 0 ? photos[photos.length - 1] : null;
  const activeFilterDef = getPhotoFilterDef(selectedFilter);

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/78 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="album-title"
        className="flex max-h-[90vh] w-full max-w-lg flex-col animate-panel-in rounded-2xl border-2 border-[#c58a2c]/55 bg-[#f4efe4] text-[#182620] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1e332b] text-[#e8c373]">
              <Camera className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="album-title"
                className="text-base font-bold text-[#182620]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Album Foto Momen Stasiun
              </h2>
              <p className="text-[11px] text-[#52615a]">
                {photos.length} / {MAX_ALBUM_PHOTOS} foto tersimpan lokal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup album foto"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4 Vintage Filter Selector & Capture */}
        <div className="space-y-2 border-b border-[#1e332b]/10 bg-[#ebe2cf] px-4 py-2.5">
          <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wide text-[#4e5f57]">
            <span>Filter Foto Snapshot</span>
            <span className="font-normal normal-case text-[#6a5228]">
              {activeFilterDef.description}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {PHOTO_FILTERS.map((f) => {
              const active = f.id === selectedFilter;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onSelectFilter(f.id)}
                  className={`min-h-[38px] rounded-lg border px-1.5 text-[10px] font-bold transition-colors active:scale-95 ${
                    active
                      ? 'border-[#1e332b] bg-[#1e332b] text-[#e8c373]'
                      : 'border-[#cbbca2] bg-[#f4efe4] text-[#35463e] hover:bg-[#e6dcc8]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {latestPhoto && (
            <div className="flex items-center gap-2 rounded-lg border border-[#d6cab2] bg-[#f4efe4] p-1.5">
              <img
                src={latestPhoto.dataUrl}
                alt="Pratinjau filter"
                style={{ filter: activeFilterDef.cssFilter }}
                className="h-10 w-16 shrink-0 rounded object-cover"
              />
              <span className="text-[10px] leading-snug text-[#46544c]">
                Pratinjau efek <strong>{activeFilterDef.label}</strong> akan langsung diterapkan saat mengambil foto baru.
              </span>
            </div>
          )}

          {onCaptureNow && (
            <button
              type="button"
              onClick={() => onCaptureNow(selectedFilter)}
              className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#2b7352] px-3 text-xs font-semibold text-[#f4efe4] hover:bg-[#338761] active:scale-[0.98]"
            >
              <Camera className="h-4 w-4" />
              <span>Ambil Snapshot ({activeFilterDef.label})</span>
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {photos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#1e332b]/22 bg-[#efe6d4] p-6 text-center text-xs text-[#52615a]">
              Belum ada foto kenangan. Pilih filter warna di atas lalu tekan{' '}
              <strong>Ambil Snapshot</strong>!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {photos
                .slice()
                .reverse()
                .map((photo) => {
                  const fDef = getPhotoFilterDef(photo.filter);
                  return (
                    <article
                      key={photo.id}
                      className="overflow-hidden rounded-xl border border-[#1e332b]/15 bg-[#efe6d4]"
                    >
                      <div className="relative">
                        <img
                          src={photo.dataUrl}
                          alt={photo.caption}
                          className="aspect-video w-full object-cover bg-[#182620]"
                        />
                        {photo.filter && photo.filter !== 'normal' && (
                          <span className="absolute left-1.5 top-1.5 rounded bg-[#15241e]/85 px-1.5 py-0.5 text-[9px] font-bold text-[#e8c373]">
                            {fDef.label}
                          </span>
                        )}
                      </div>
                      <div className="flex items-start justify-between gap-2 p-2.5">
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-[#182620]">
                            {photo.caption}
                          </div>
                          <div className="text-[10px] text-[#52615a]">
                            {photo.dateLabel} · {photo.shiftLabel} · {photo.weatherLabel}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeletePhoto(photo.id)}
                          aria-label={`Hapus foto ${photo.caption}`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#8a3c27] hover:bg-[#ebd7cd]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
