import type { ShiftType, SpecialEventInfo } from '../types/game';

/**
 * Menentukan event khusus/langka secara deterministik berdasarkan hari, nama hari, dan shift.
 * Tidak mengganggu event tahunan Fase 2–7.
 */
export function resolveSpecialEvent(
  year: number,
  dayOfYear: number,
  dayName: string,
  shift: ShiftType,
): SpecialEventInfo | null {
  const seed = (year * 397 + dayOfYear * 31) % 100;
  const isWeekend = dayName === 'Sabtu' || dayName === 'Minggu';

  // Rare Eclipse / Meteor Shower only on Shift Sore (around 6% chance)
  if (shift === 'sore' && (dayOfYear % 29 === 7 || seed < 6)) {
    return {
      type: 'eclipse_meteor',
      title: 'Gerhana & Hujan Meteor',
      badgeLabel: 'LANGKA · METEOR',
      description:
        'Langit senja–malam dihiasi gerhana bulan dan hujan meteor lembut. Momen langka untuk difoto!',
      trafficMultiplier: 1.05,
    };
  }

  // Culinary / Night Market Festival on certain evening shifts
  if (shift === 'sore' && (dayOfYear % 11 === 4 || (isWeekend && seed >= 45 && seed < 72))) {
    return {
      type: 'culinary_festival',
      title: 'Festival Kuliner & Pasar Malam',
      badgeLabel: 'FESTIVAL MALAM',
      description:
        'Lampion warna-warni menyala di area peron luar untuk menyambut pengunjung pasar malam lokal.',
      trafficMultiplier: 1.18,
    };
  }

  // Concert / Football Match on specific weekends
  if (isWeekend && (dayOfYear % 14 === 6 || dayOfYear % 14 === 13 || seed < 38)) {
    return {
      type: 'concert_match',
      title: 'Konser & Laga Akhir Pekan',
      badgeLabel: 'MATCH / KONSER',
      description:
        'Ramai suporter & penonton konser menuju stadion kota. Banyak tiket rombongan & Pulang-Pergi!',
      trafficMultiplier: 1.28,
    };
  }

  return null;
}
