import type {
  FoodItemId,
  FoodMenuItem,
  FoodStallId,
  ShiftType,
  StationId,
  WeatherType,
} from '../types/game';

/** Durasi penuh jatah istirahat per shift (menit in-game) */
export const BREAK_DURATION_GAME_MINUTES = 60;

/** Jadwal Istirahat Terstruktur per Shift */
export const SHIFT_BREAK_SCHEDULES: Record<
  ShiftType,
  { startMinutes: number; endMinutes: number; label: string }
> = {
  pagi: { startMinutes: 9 * 60 + 30, endMinutes: 10 * 60 + 30, label: '09:30 – 10:30' },
  sore: { startMinutes: 17 * 60, endMinutes: 18 * 60, label: '17:00 – 18:00' },
};

export function getBreakSchedule(shift: ShiftType) {
  return SHIFT_BREAK_SCHEDULES[shift];
}

export function isWithinBreakWindow(shift: ShiftType, minutesFromMidnight: number): boolean {
  const sched = SHIFT_BREAK_SCHEDULES[shift];
  return minutesFromMidnight >= sched.startMinutes && minutesFromMidnight < sched.endMinutes;
}

export const FOOD_COURT_MENU: FoodMenuItem[] = [
  // Gerobak Jajan Reguler
  {
    id: 'cilok',
    stall: 'jajan',
    name: 'Cilok Bumbu Kacang',
    price: 8000,
    energyBoost: 14,
    moodBoost: 8,
    description: 'Cilok hangat kenyal dengan saus kacang gurih & kecap manis.',
  },
  {
    id: 'es_teh',
    stall: 'jajan',
    name: 'Es Teh Manis Jumbo',
    price: 5000,
    energyBoost: 10,
    moodBoost: 14,
    isDrink: true,
    description: 'Teh melati dingin menyegarkan, cocok melepas dahaga saat shift.',
  },
  // Menu Spesial Cuaca / Waktu (Gerobak Jajan)
  {
    id: 'bakso_kuah',
    stall: 'jajan',
    name: 'Bakso Kuah Panas (Spesial)',
    price: 12000,
    energyBoost: 24,
    moodBoost: 20,
    description: 'Spesial saat hujan: kuah kaldu gurih hangat dengan mie & pangsit.',
  },
  {
    id: 'wedang_jahe',
    stall: 'jajan',
    name: 'Wedang Jahe Hangat (Spesial)',
    price: 6000,
    energyBoost: 12,
    moodBoost: 22,
    isDrink: true,
    description: 'Spesial mendung/sore sejuk: jahe merah wangi gula jawa.',
  },
  {
    id: 'es_jeruk',
    stall: 'jajan',
    name: 'Es Jeruk Peras (Spesial)',
    price: 7000,
    energyBoost: 14,
    moodBoost: 19,
    isDrink: true,
    description: 'Spesial siang terik: perasan jeruk manis segar dengan es batu.',
  },
  // Jajanan Tradisional Khas Stasiun Daerah
  {
    id: 'kue_lapis_daerah',
    stall: 'jajan',
    name: 'Kue Lapis & Getuk Khas Desa',
    price: 6500,
    energyBoost: 16,
    moodBoost: 16,
    description: 'Khas Stasiun Pinggiran: lapis tepung beras legit & getuk kelapa parut.',
  },
  {
    id: 'bakpia_wingko',
    stall: 'jajan',
    name: 'Bakpia & Wingko Hangat',
    price: 9000,
    energyBoost: 18,
    moodBoost: 19,
    description: 'Khas Stasiun Transit: bakpia kacang hijau lembut & wingko kelapa panggang.',
  },
  {
    id: 'lumpia_petis',
    stall: 'jajan',
    name: 'Lumpia Rebung & Tahu Petis',
    price: 11000,
    energyBoost: 21,
    moodBoost: 21,
    description: 'Khas Stasiun Hub Kota: lumpia goreng renyah dengan saus petis gurih manis.',
  },
  // Warung Makan
  {
    id: 'ketoprak',
    stall: 'makan',
    name: 'Ketoprak Spesial',
    price: 15000,
    energyBoost: 24,
    moodBoost: 12,
    description: 'Tahu, bihun, tauge & kerupuk disiram bumbu kacang ulek dadakan.',
  },
  {
    id: 'nasgor',
    stall: 'makan',
    name: 'Nasi Goreng (Nasgor)',
    price: 20000,
    energyBoost: 34,
    moodBoost: 16,
    description: 'Nasgor tek-tek hangat dengan telur mata sapi dan acar segar.',
  },
  {
    id: 'ayam_geprek',
    stall: 'makan',
    name: 'Ayam Geprek Komplit',
    price: 25000,
    energyBoost: 42,
    moodBoost: 24,
    description: 'Ayam krispi sambal bawang pedas gurih + nasi pulen & lalapan.',
  },
  // Gerobak Mie Ayam & Bakso
  {
    id: 'mie_ayam',
    stall: 'bakso',
    name: 'Mie Ayam Hangat',
    price: 15000,
    energyBoost: 28,
    moodBoost: 18,
    description: 'Mie kuning kenyal dengan potongan ayam semur kecap gurih, sawi hijau & pangsit renyah.',
  },
  {
    id: 'bakso_kuah_sapi',
    stall: 'bakso',
    name: 'Bakso Kuah Sapi Asli',
    price: 16000,
    energyBoost: 32,
    moodBoost: 24,
    description: 'Bakso daging sapi halus & urat dalam kuah kaldu sapi bening panas bertabur seledri dan bawang goreng (bonus ekstra saat hujan/mendung).',
  },
  {
    id: 'mie_ayam_bakso',
    stall: 'bakso',
    name: 'Mie Ayam Bakso Komplit',
    price: 22000,
    energyBoost: 48,
    moodBoost: 32,
    description: 'Porsi komplit mie ayam gurih dengan dua butir bakso sapi kenyal kuah kaldu segar. Pemulihan mood & energi maksimal!',
  },
  // Gerobak Musiman Siang Terik: Es Kelapa Muda & Es Cincau
  {
    id: 'es_kelapa_muda',
    stall: 'kelapa',
    name: 'Es Kelapa Muda Asli',
    price: 8000,
    energyBoost: 18,
    moodBoost: 24,
    isDrink: true,
    description: 'Air kelapa muda segar dengan kerokan daging kelapa lembut, es batu & sedikit gula merah.',
  },
  {
    id: 'es_cincau',
    stall: 'kelapa',
    name: 'Es Cincau Hitam Santan',
    price: 7000,
    energyBoost: 16,
    moodBoost: 22,
    isDrink: true,
    description: 'Cincau hitam kenyal dingin disiram santan gurih dan sirup gula aren wangi pandan.',
  },
];

export function getRegionalSnackId(stationId: StationId = 'pinggiran'): FoodItemId {
  if (stationId === 'hub') return 'lumpia_petis';
  if (stationId === 'menengah') return 'bakpia_wingko';
  return 'kue_lapis_daerah';
}

export function getDailySpecialFoodId(weather: WeatherType, hour: number): FoodItemId {
  if (weather === 'hujan') return 'bakso_kuah';
  if (weather === 'mendung') return 'wedang_jahe';
  if (hour >= 10 && hour <= 15) return 'es_jeruk';
  return 'wedang_jahe';
}

export function getMenuForStall(
  stall: FoodStallId,
  weather: WeatherType = 'cerah',
  hour = 12,
  stationId: StationId = 'pinggiran',
): FoodMenuItem[] {
  if (stall === 'bakso') {
    return FOOD_COURT_MENU.filter((item) => item.stall === 'bakso');
  }
  if (stall === 'kelapa') {
    return FOOD_COURT_MENU.filter((item) => item.stall === 'kelapa');
  }
  if (stall === 'makan') {
    return FOOD_COURT_MENU.filter((item) => item.stall === 'makan');
  }
  const specialId = getDailySpecialFoodId(weather, hour);
  const regionalId = getRegionalSnackId(stationId);
  const regulars = FOOD_COURT_MENU.filter(
    (item) => item.id === 'cilok' || item.id === 'es_teh',
  );
  const regional = FOOD_COURT_MENU.find((item) => item.id === regionalId);
  const special = FOOD_COURT_MENU.find((item) => item.id === specialId);
  return [...regulars, ...(regional ? [regional] : []), ...(special ? [special] : [])];
}

export function getFoodItemById(id: FoodItemId): FoodMenuItem | undefined {
  return FOOD_COURT_MENU.find((item) => item.id === id);
}

export function getStallTitle(
  stall: FoodStallId,
  stationId: StationId = 'pinggiran',
): { title: string; subtitle: string } {
  if (stall === 'bakso') {
    return {
      title: 'Gerobak Mie Ayam & Bakso Pak Min',
      subtitle: 'Mie ayam kenyal & bakso sapi kuah kaldu sapi hangat',
    };
  }
  if (stall === 'kelapa') {
    return {
      title: 'Gerobak Es Kelapa Muda & Cincau',
      subtitle: 'Minuman dingin pelepas dahaga khusus siang terik',
    };
  }
  if (stall === 'jajan') {
    const daerahLabel =
      stationId === 'hub'
        ? 'Khas Hub Kota'
        : stationId === 'menengah'
          ? 'Khas Transit Daerah'
          : 'Khas Stasiun Pinggiran';
    return {
      title: 'Gerobak Jajan Depan Stasiun',
      subtitle: `Camilan harian, jajanan ${daerahLabel} & menu spesial cuaca`,
    };
  }
  return {
    title: 'Warung Makan Selasar',
    subtitle: 'Menu hangat pengisi energi shift',
  };
}

export function getFoodNeedBoosts(item: FoodMenuItem): {
  hungerBoost: number;
  thirstBoost: number;
  moodBoost: number;
} {
  if (item.isDrink) {
    return {
      hungerBoost: item.id === 'es_cincau' || item.id === 'es_kelapa_muda' ? 8 : 0,
      thirstBoost: Math.min(48, Math.max(26, item.energyBoost + 18)),
      moodBoost: item.moodBoost,
    };
  }
  const isSoupyFood =
    item.id === 'bakso_kuah' ||
    item.id === 'bakso_kuah_sapi' ||
    item.id === 'mie_ayam' ||
    item.id === 'mie_ayam_bakso';
  return {
    hungerBoost: Math.min(72, Math.max(22, Math.round(item.energyBoost * 1.45))),
    thirstBoost: isSoupyFood ? 12 : 0,
    moodBoost: item.moodBoost,
  };
}

export function formatBreakRemaining(minutes: number): string {
  const clamped = Math.max(0, Math.ceil(minutes));
  return `${clamped} mnt`;
}
