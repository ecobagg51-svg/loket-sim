import type { BaggageType, PassengerCategory, TrainClass } from '../types/game';
import { applyEventModifier } from './eventSystem';

export const BAGGAGE_LABELS: Record<BaggageType, string> = {
  none: 'Bawaan Standar',
  kardus: 'Kardus Besar',
  sepeda_lipat: 'Sepeda Lipat',
  paket_kerajinan: 'Paket Kerajinan Tangan',
  peti_kayu: 'Peti Kayu / Barang Besar',
};

export const BAGGAGE_FEES: Record<BaggageType, number> = {
  none: 0,
  kardus: 15000,
  sepeda_lipat: 25000,
  paket_kerajinan: 20000,
  peti_kayu: 25000,
};

export const GO_SHOW_DISCOUNT_RATE = 0.2;

export function getBaggageFee(type: BaggageType | undefined): number {
  if (!type) return 0;
  return BAGGAGE_FEES[type] ?? 0;
}

export function requiresBaggageCoupon(type: BaggageType | undefined): boolean {
  return (
    type === 'kardus' ||
    type === 'sepeda_lipat' ||
    type === 'paket_kerajinan' ||
    type === 'peti_kayu'
  );
}

export const CLASS_ORDER: TrainClass[] = ['Ekonomi', 'Bisnis', 'Eksekutif'];

const CLASS_MULT_MAP: Record<TrainClass, number> = {
  Ekonomi: 1,
  Bisnis: 1.5,
  Eksekutif: 2.25,
};

const CAT_MULT_MAP: Record<PassengerCategory, number> = {
  umum: 1,
  pelajar: 0.8,
  lansia: 0.75,
};

export function getAvailableUpgradeClasses(fromClass: TrainClass): TrainClass[] {
  const idx = CLASS_ORDER.indexOf(fromClass);
  if (idx < 0) return ['Bisnis', 'Eksekutif'];
  return CLASS_ORDER.slice(idx + 1);
}

export function calculateUpgradeDifference(
  baseFare: number,
  fromClass: TrainClass,
  toClass: TrainClass,
  quantity = 1,
  category: PassengerCategory = 'umum',
  eventModifierPercent = 0,
): number {
  const fromUnit = Math.round((baseFare * CLASS_MULT_MAP[fromClass] * CAT_MULT_MAP[category]) / 1000) * 1000;
  const toUnit = Math.round((baseFare * CLASS_MULT_MAP[toClass] * CAT_MULT_MAP[category]) / 1000) * 1000;
  const diffRaw = Math.max(0, (toUnit - fromUnit) * Math.max(1, quantity));
  return applyEventModifier(diffRaw, eventModifierPercent);
}

export interface TransitOption {
  code: string;
  name: string;
}

export const TRANSIT_HUBS: TransitOption[] = [
  { code: 'YKT', name: 'Yogyakarta' },
  { code: 'SLO', name: 'Solo Balapan' },
  { code: 'KTA', name: 'Kutoarjo' },
  { code: 'KRY', name: 'Kroya' },
];

export const CONNECTING_SCHEDULES = [
  '08:00',
  '09:10',
  '10:25',
  '11:45',
  '13:15',
  '15:00',
  '16:30',
  '17:55',
  '19:20',
  '20:50',
  '22:00',
];

function parseTimeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map((v) => parseInt(v, 10) || 0);
  return h * 60 + m;
}

/**
 * Menghitung jeda waktu transit antara jadwal kereta pertama dan kereta sambungan kedua.
 * Mengasumsikan waktu tempuh segmen pertama singkat (+30 menit estimasi ke stasiun hub).
 */
export function getTransitGapMinutes(firstDeparture: string, connectingDeparture: string): number {
  const arrivalEstimate = parseTimeToMinutes(firstDeparture) + 30;
  const secondDep = parseTimeToMinutes(connectingDeparture);
  return secondDep - arrivalEstimate;
}

export interface TransitEvaluation {
  status: 'safe' | 'tight' | 'invalid';
  gapMinutes: number;
  label: string;
}

export function evaluateTransitGap(
  firstDeparture: string,
  connectingDeparture: string,
): TransitEvaluation {
  const gap = getTransitGapMinutes(firstDeparture, connectingDeparture);
  if (gap < 0) {
    return {
      status: 'invalid',
      gapMinutes: gap,
      label: 'Kereta sambungan berangkat lebih dulu dari perkiraan tiba.',
    };
  }
  if (gap < 30) {
    return {
      status: 'tight',
      gapMinutes: gap,
      label: `Jeda transit terlalu mepet (${gap} mnt). Idealnya minimal 30–60 menit.`,
    };
  }
  if (gap > 180) {
    return {
      status: 'tight',
      gapMinutes: gap,
      label: `Jeda transit cukup lama (${gap} mnt), penumpang mungkin menunggu lama.`,
    };
  }
  return {
    status: 'safe',
    gapMinutes: gap,
    label: `Jeda transit aman (${gap} menit).`,
  };
}

export function pickSafeConnectingTime(firstDeparture: string): string {
  const candidates = CONNECTING_SCHEDULES.filter((t) => {
    const gap = getTransitGapMinutes(firstDeparture, t);
    return gap >= 30 && gap <= 120;
  });
  if (candidates.length > 0) {
    return candidates[0];
  }
  const anyAfter = CONNECTING_SCHEDULES.filter((t) => getTransitGapMinutes(firstDeparture, t) >= 15);
  return anyAfter[0] ?? CONNECTING_SCHEDULES[CONNECTING_SCHEDULES.length - 1];
}

export function getReturnDateLabel(dayOffset: number): string {
  return `+${dayOffset} hari`;
}
