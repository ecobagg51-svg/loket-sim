import type { LostItemRecord, LostItemType, RegularId } from '../types/game';

export const LOST_ITEM_LABELS: Record<LostItemType, string> = {
  payung: 'Payung Lipat',
  kacamata: 'Kacamata Baca',
  dompet: 'Dompet Kulit',
};

const LOST_TYPES: LostItemType[] = ['payung', 'kacamata', 'dompet'];

let lostCounter = 1;

export function pickRandomLostItemType(isRaining: boolean): LostItemType {
  if (isRaining && Math.random() < 0.65) {
    return 'payung';
  }
  return LOST_TYPES[Math.floor(Math.random() * LOST_TYPES.length)];
}

export function createLostItemRecord(
  type: LostItemType,
  ownerName: string,
  foundDay: number,
  ownerId?: RegularId,
  foundYear = 1,
): LostItemRecord {
  return {
    id: `LF-${lostCounter++}-${Date.now().toString(36)}`,
    type,
    label: LOST_ITEM_LABELS[type],
    ownerName,
    ownerId,
    foundDay,
    foundYear,
    returned: false,
    archived: false,
  };
}

/** Barang belum diambil lebih dari 2 hari kerja siap diarsipkan ke Kantor Pusat */
export function canArchiveLostItem(
  item: LostItemRecord,
  currentDayOfYear: number,
  currentYear = 1,
): boolean {
  if (item.returned || item.archived) return false;
  const itemAbs = ((item.foundYear ?? currentYear) - 1) * 365 + item.foundDay;
  const curAbs = (currentYear - 1) * 365 + currentDayOfYear;
  return curAbs - itemAbs >= 2;
}

export const PLATFORM_SAFETY_RESPONSES = [
  'Petugas Peron: Siap terima, seluruh penumpang sudah diarahkan berdiri di belakang garis kuning aman.',
  'PPKA & Keamanan: Imbauan batas aman peron telah diumumkan lewat pengeras suara. Jalur terpantau tertib!',
  'Tim Peron: Baik Mas/Mbak loket, area peron 1 & 2 sudah dirapikan menjauhi tepi rel.',
];

export function clampMood(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function clampNeed(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getMoodLabel(mood: number): string {
  if (mood >= 82) return 'Segar';
  if (mood >= 55) return 'Nyaman';
  if (mood >= 30) return 'Agak Lelah';
  return 'Butuh Kopi';
}

export const CAT_SNACK_LABELS = ['ikan kering', 'biskuit renyah', 'suwiran ayam hangat'];

export function pickCatSnackLabel(): string {
  return CAT_SNACK_LABELS[Math.floor(Math.random() * CAT_SNACK_LABELS.length)];
}

export function getCatMoodBoost(isFeed: boolean): number {
  return isFeed ? 9 : 5;
}
