import type { AnnualEvent, YearlyEventModifiers } from '../types/game';

function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function wrapDayOfYear(day: number): number {
  return ((((day - 1) % 365) + 365) % 365) + 1;
}

/**
 * Menghitung modifier event tahunan sekali saja pada awal tiap tahun:
 * - Ramadhan & Lebaran: Tahun 1 Ramadhan di Bulan 5 (mulai tgl 16 / hari 136),
 *   Lebaran di Bulan 6 (mulai tgl 15 / hari 166). Tiap tahun berikutnya mundur 11 hari.
 * - 17 Agustus: tetap (hari 229). Diskon acak -1% s/d -10%.
 * - Natal: tetap 25 Desember (hari 359, ramai H-3 s/d H). Kenaikan acak +1% s/d +10%.
 * - Tahun Baru: tetap 1 Januari (hari 1). Diskon acak -1% s/d -10%.
 */
export function generateYearlyEventModifiers(year: number): YearlyEventModifiers {
  const safeYear = Math.max(1, Math.floor(year));
  const yearOffset = (safeYear - 1) * 11;

  const lebaranDayOfYear = wrapDayOfYear(166 - yearOffset); // Tahun 1: 15 Juni (Bulan 6)
  const ramadhanStartDayOfYear = wrapDayOfYear(lebaranDayOfYear - 30); // Tahun 1: 16 Mei (Bulan 5)

  return {
    year: safeYear,
    lebaranDayOfYear,
    ramadhanStartDayOfYear,
    arusBalikDays: randomInt(5, 7),
    lebaranMarkupPercent: randomInt(1, 10),
    hutRiDiscountPercent: randomInt(1, 10),
    natalMarkupPercent: randomInt(1, 10),
    tahunBaruDiscountPercent: randomInt(1, 10),
  };
}

export function ensureYearModifiers(
  map: Record<number, YearlyEventModifiers>,
  year: number,
): { map: Record<number, YearlyEventModifiers>; modifiers: YearlyEventModifiers; created: boolean } {
  if (map[year]) {
    return { map, modifiers: map[year], created: false };
  }
  const modifiers = generateYearlyEventModifiers(year);
  return {
    map: { ...map, [year]: modifiers },
    modifiers,
    created: true,
  };
}

function isDayInRange(day: number, start: number, end: number): boolean {
  if (start <= end) {
    return day >= start && day <= end;
  }
  // Wrap across year boundary
  return day >= start || day <= end;
}

export function formatEventBadge(percent: number): string {
  if (percent < 0) {
    return `DISKON ${percent}%`;
  }
  if (percent > 0) {
    return `TARIF MUSIMAN +${percent}%`;
  }
  return 'TARIF NORMAL';
}

export function getYearlyEventSchedule(modifiers: YearlyEventModifiers): AnnualEvent[] {
  const mudikStart = wrapDayOfYear(modifiers.lebaranDayOfYear - 7);
  const mudikEnd = modifiers.lebaranDayOfYear;
  const balikStart = wrapDayOfYear(modifiers.lebaranDayOfYear + 1);
  const balikEnd = wrapDayOfYear(modifiers.lebaranDayOfYear + modifiers.arusBalikDays);

  return [
    {
      id: 'tahun-baru',
      name: 'Tahun Baru',
      startDayOfYear: 1,
      endDayOfYear: 2,
      trafficMultiplier: 1.15,
      priceModifierPercent: -modifiers.tahunBaruDiscountPercent,
      badgeLabel: formatEventBadge(-modifiers.tahunBaruDiscountPercent),
      note: 'Promo awal tahun untuk semua rute kereta lokal.',
    },
    {
      id: 'ramadhan',
      name: 'Bulan Ramadhan',
      startDayOfYear: modifiers.ramadhanStartDayOfYear,
      endDayOfYear: wrapDayOfYear(mudikStart - 1),
      trafficMultiplier: 1.05,
      priceModifierPercent: 0,
      badgeLabel: 'SUASANA RAMADHAN',
      note: 'Suasana stasiun hangat menjelang musim mudik.',
    },
    {
      id: 'arus-mudik',
      name: 'Arus Mudik Lebaran',
      startDayOfYear: mudikStart,
      endDayOfYear: mudikEnd,
      trafficMultiplier: 1.4,
      priceModifierPercent: modifiers.lebaranMarkupPercent,
      badgeLabel: formatEventBadge(modifiers.lebaranMarkupPercent),
      note: 'Permintaan tinggi menuju kampung halaman (H-7 s/d Hari H).',
    },
    {
      id: 'arus-balik',
      name: 'Arus Balik Lebaran',
      startDayOfYear: balikStart,
      endDayOfYear: balikEnd,
      trafficMultiplier: 1.35,
      priceModifierPercent: modifiers.lebaranMarkupPercent,
      badgeLabel: formatEventBadge(modifiers.lebaranMarkupPercent),
      note: `Arus balik ${modifiers.arusBalikDays} hari pasca Lebaran.`,
    },
    {
      id: 'hut-ri',
      name: '17 Agustus (HUT RI)',
      startDayOfYear: 227,
      endDayOfYear: 231,
      trafficMultiplier: 1.18,
      priceModifierPercent: -modifiers.hutRiDiscountPercent,
      badgeLabel: formatEventBadge(-modifiers.hutRiDiscountPercent),
      isHutRi: true,
      note: 'Perayaan kemerdekaan dengan dekorasi merah-putih & promo tiket.',
    },
    {
      id: 'natal',
      name: 'Libur Natal',
      startDayOfYear: 356,
      endDayOfYear: 359,
      trafficMultiplier: 1.32,
      priceModifierPercent: modifiers.natalMarkupPercent,
      badgeLabel: formatEventBadge(modifiers.natalMarkupPercent),
      note: 'Puncak penumpang Natal (H-3 s/d 25 Desember).',
    },
  ];
}

export function getActiveEventForDay(
  dayOfYear: number,
  modifiers: YearlyEventModifiers,
): AnnualEvent | null {
  const schedule = getYearlyEventSchedule(modifiers);
  // Prioritaskan event tarif/puncak terlebih dahulu
  const prioritized = schedule.filter((e) => e.priceModifierPercent !== 0);
  const hitPriority = prioritized.find((ev) =>
    isDayInRange(dayOfYear, ev.startDayOfYear, ev.endDayOfYear),
  );
  if (hitPriority) return hitPriority;

  return (
    schedule.find((ev) => isDayInRange(dayOfYear, ev.startDayOfYear, ev.endDayOfYear)) ?? null
  );
}

/** Menghitung harga tiket setelah modifier event tahunan, dibulatkan ke Rp1.000 terdekat */
export function applyEventModifier(baseAmount: number, modifierPercent: number): number {
  if (modifierPercent === 0) return baseAmount;
  const adjusted = baseAmount * (1 + modifierPercent / 100);
  return Math.max(1000, Math.round(adjusted / 1000) * 1000);
}
