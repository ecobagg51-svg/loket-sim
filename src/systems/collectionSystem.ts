import type { CareerRank, MiniatureLocoDef, PhotoFilterId, PhotoSnapshot } from '../types/game';

export const MAX_ALBUM_PHOTOS = 12;

export interface PhotoFilterDef {
  id: PhotoFilterId;
  label: string;
  cssFilter: string;
  description: string;
}

export const PHOTO_FILTERS: PhotoFilterDef[] = [
  {
    id: 'normal',
    label: 'Normal',
    cssFilter: 'none',
    description: 'Warna asli stasiun apa adanya.',
  },
  {
    id: 'senja',
    label: 'Senja Hangat',
    cssFilter: 'sepia(0.28) saturate(1.28) contrast(1.06) brightness(0.98) hue-rotate(-10deg)',
    description: 'Nuansa jingga sore klasik nan hangat.',
  },
  {
    id: 'sepia',
    label: 'Sepia Klasik',
    cssFilter: 'sepia(0.86) contrast(1.05) brightness(0.96)',
    description: 'Tampilan kenangan lama seperti kartu pos.',
  },
  {
    id: 'bw',
    label: 'Hitam-Putih',
    cssFilter: 'grayscale(1) contrast(1.16) brightness(1.02)',
    description: 'Monokrom kontras tajam bergaya arsip.',
  },
];

export function getPhotoFilterDef(id?: PhotoFilterId): PhotoFilterDef {
  return PHOTO_FILTERS.find((f) => f.id === id) ?? PHOTO_FILTERS[0];
}

/** Terapkan filter ke dataUrl snapshot & kompresi ringan JPEG agar localStorage tetap hemat */
export function applyPhotoFilterToDataUrl(
  rawDataUrl: string,
  filterId: PhotoFilterId,
): Promise<string> {
  if (filterId === 'normal' || typeof document === 'undefined') {
    return Promise.resolve(rawDataUrl);
  }
  const def = getPhotoFilterDef(filterId);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = Math.min(480, img.naturalWidth || 480);
        const h = Math.max(1, Math.round(((img.naturalHeight || 270) / (img.naturalWidth || 480)) * w));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.filter = def.cssFilter;
        ctx.drawImage(img, 0, 0, w, h);
        // Subtle warm vignette for vintage feel
        if (filterId === 'senja' || filterId === 'sepia' || filterId === 'bw') {
          ctx.filter = 'none';
          const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.65);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(1, filterId === 'senja' ? 'rgba(62,28,12,0.28)' : 'rgba(20,16,12,0.34)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }
        resolve(canvas.toDataURL('image/jpeg', 0.62));
      } catch {
        resolve(rawDataUrl);
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export const MINIATURE_LOCOS: MiniatureLocoDef[] = [
  {
    id: 'mini_c28',
    name: 'Loko Uap Klasik C28',
    series: 'Seri Awal',
    bodyHex: 0x262e2b,
    stripeHex: 0xc58a2c,
    description: 'Miniatur pembuka meja loket sebagai tanda mulai bertugas di stasiun lokal.',
    unlockRank: 'Magang',
  },
  {
    id: 'mini_bb304',
    name: 'Diesel BB304 Kuning',
    series: 'Regional',
    bodyHex: 0xc9922c,
    stripeHex: 0x1e3b2f,
    description: 'Terbuka saat mencapai jabatan Petugas Junior. Andalan jalur komuter.',
    unlockRank: 'Petugas Junior',
  },
  {
    id: 'mini_cc201',
    name: 'CC201 Merah-Putih',
    series: 'Ekspres',
    bodyHex: 0xa83b32,
    stripeHex: 0xf4efe4,
    description: 'Terbuka saat mencapai jabatan Petugas Senior. Ikon perjalanan jarak jauh.',
    unlockRank: 'Petugas Senior',
  },
  {
    id: 'mini_krl',
    name: 'Komuter Listrik Biru',
    series: 'Modern',
    bodyHex: 0x2e5e8a,
    stripeHex: 0xe8c373,
    description: 'Terbuka saat mencapai jabatan Supervisor Loket atau meraih lencana Loket Teladan.',
    unlockRank: 'Supervisor Loket',
    unlockAchievementId: 'loket_teladan',
  },
];

const RANK_ORDER: CareerRank[] = [
  'Magang',
  'Petugas Junior',
  'Petugas Senior',
  'Supervisor Loket',
];

export function evaluateUnlockedMiniatures(
  rank: CareerRank,
  achievements: string[],
  existing: string[],
): string[] {
  const rankIdx = RANK_ORDER.indexOf(rank);
  const next = new Set(existing);
  next.add('mini_c28');
  for (const loco of MINIATURE_LOCOS) {
    if (loco.unlockRank && RANK_ORDER.indexOf(loco.unlockRank) <= rankIdx) {
      next.add(loco.id);
    }
    if (loco.unlockAchievementId && achievements.includes(loco.unlockAchievementId)) {
      next.add(loco.id);
    }
  }
  return Array.from(next);
}

export function appendPhotoSnapshot(
  album: PhotoSnapshot[],
  photo: PhotoSnapshot,
): PhotoSnapshot[] {
  const trimmed = [...album, photo];
  if (trimmed.length > MAX_ALBUM_PHOTOS) {
    return trimmed.slice(trimmed.length - MAX_ALBUM_PHOTOS);
  }
  return trimmed;
}
