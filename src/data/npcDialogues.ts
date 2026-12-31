import type {
  BaggageType,
  PassengerAppearance,
  PassengerCategory,
  SeatRequirement,
  ShiftType,
  TrainClass,
  TripMode,
} from '../types/game';
import { formatSeatRequirementLabel } from '../systems/seatMapSystem';
import { BAGGAGE_LABELS } from '../systems/ticketExtrasSystem';

// ==================== ANTI-REPEAT RING BUFFER ====================

const recentHistory = new Map<string, number[]>();

/**
 * Memilih 1 item acak dari array sambil menghindari N item terakhir yang pernah dipilih
 * untuk poolKey yang sama (anti-pengulangan berturut-turut).
 */
export function pickWithoutRecent<T>(
  poolKey: string,
  items: readonly T[],
  avoidLastN?: number,
): T {
  if (items.length <= 1) return items[0];
  const maxAvoid = Math.min(
    avoidLastN ?? Math.min(8, Math.max(1, Math.floor(items.length * 0.45))),
    items.length - 1,
  );
  const history = recentHistory.get(poolKey) ?? [];
  const blocked = new Set(history.slice(-maxAvoid));

  const candidateIndices: number[] = [];
  for (let i = 0; i < items.length; i += 1) {
    if (!blocked.has(i)) candidateIndices.push(i);
  }
  const pool = candidateIndices.length > 0 ? candidateIndices : items.map((_, i) => i);
  const chosenIdx = pool[Math.floor(Math.random() * pool.length)];

  const nextHistory = [...history, chosenIdx].slice(-Math.max(maxAvoid + 2, 10));
  recentHistory.set(poolKey, nextHistory);
  return items[chosenIdx];
}

// ==================== +36 NAMA LOKAL INDONESIA ====================

export const INDONESIAN_GENERAL_NAMES: readonly string[] = [
  'Pak Eko Prasetyo',
  'Bu Ratna Dewi',
  'Mas Bayu Nugroho',
  'Mbak Putri Ayu',
  'Pak Surya Hadi',
  'Bu Lestari Wulan',
  'Mas Reza Fahlevi',
  'Mbak Maya Sari',
  'Pak Wahyu Santoso',
  'Bu Indah Permata',
  'Mas Gilang Ramadhan',
  'Mbak Intan Puspita',
  'Pak Teguh Wibowo',
  'Bu Rahayu Ningsih',
  'Mas Aditya Mahendra',
  'Mbak Nadia Kusuma',
  'Pak Bambang Hermawan',
  'Bu Endang Susanti',
  'Mas Ilham Saputra',
  'Mbak Fitriani Nur',
  'Pak Agus Kurniawan',
  'Bu Yuniarti',
  'Mas Kevin Pratama',
  'Mbak Salsaabila',
  'Pak Hendri Setiawan',
  'Bu Tuti Handayani',
  'Mas Yoga Perdana',
  'Mbak Clara Widya',
];

export const INDONESIAN_STUDENT_NAMES: readonly string[] = [
  'Rafi Akbar',
  'Kirana Azzahra',
  'Galih Permadi',
  'Tania Maharani',
  'Daffa Alfarizi',
  'Shinta Amelia',
  'Naufal Hakim',
  'Aurellya Putri',
  'Bagas Triatmoko',
  'Zahra Khairunnisa',
];

export const INDONESIAN_SENIOR_NAMES: readonly string[] = [
  'Bapak Soekarno Hadi',
  'Ibu Aminah Zulaiha',
  'Mbah Karto Wijoyo',
  'Ibu Sumiati',
  'Pak Haryanto Sepuh',
  'Ibu Rohayah',
  'Pak Djoko Sudiro',
  'Ibu Mulyani',
];

export function pickIndonesianName(category: PassengerCategory = 'umum'): string {
  if (category === 'pelajar') {
    return pickWithoutRecent('name_student', INDONESIAN_STUDENT_NAMES, 5);
  }
  if (category === 'lansia') {
    return pickWithoutRecent('name_senior', INDONESIAN_SENIOR_NAMES, 4);
  }
  return pickWithoutRecent('name_general', INDONESIAN_GENERAL_NAMES, 10);
}

// ==================== +24 VARIASI PENAMPILAN NPC ====================

export interface NpcAppearancePreset {
  id: string;
  ageProfile: NonNullable<PassengerAppearance['ageProfile']>;
  skinColor: number;
  shirtColor: number;
  pantsColor: number;
  hairColor: number;
  bagColor: number;
  isHijab: boolean;
  hijabColor: number;
  headwearType: NonNullable<PassengerAppearance['headwearType']>;
  hatColor: number | null;
  hairStyle: NonNullable<PassengerAppearance['hairStyle']>;
  bagStyle: NonNullable<PassengerAppearance['bagStyle']>;
  hasGlasses: boolean;
  heightScale: number;
}

const UMBRELLA_COLORS = [0x2f5d7c, 0x8f3f39, 0x2b6e52, 0xc58a2c, 0x5c4b75, 0x3b6978];

export const NPC_APPEARANCE_PRESETS: readonly NpcAppearancePreset[] = [
  // 1-5: Pelajar / Mahasiswa
  {
    id: 'pelajar_ransel_topi',
    ageProfile: 'pelajar',
    skinColor: 0xe6bc98,
    shirtColor: 0x3a6484,
    pantsColor: 0x27323f,
    hairColor: 0x1b1715,
    bagColor: 0x2a453c,
    isHijab: false,
    hijabColor: 0x3b4d63,
    headwearType: 'cap',
    hatColor: 0x22362e,
    hairStyle: 'short',
    bagStyle: 'backpack',
    hasGlasses: false,
    heightScale: 0.96,
  },
  {
    id: 'pelajar_hijab_tote',
    ageProfile: 'pelajar',
    skinColor: 0xecd0b6,
    shirtColor: 0xc28f78,
    pantsColor: 0x393c44,
    hairColor: 0x1f1916,
    bagColor: 0xdfd3b9,
    isHijab: true,
    hijabColor: 0x9b6b5c,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'medium',
    bagStyle: 'tote',
    hasGlasses: true,
    heightScale: 0.94,
  },
  {
    id: 'pelajar_rambut_panjang',
    ageProfile: 'pelajar',
    skinColor: 0xd8a882,
    shirtColor: 0x5a7f63,
    pantsColor: 0x2d3540,
    hairColor: 0x231a15,
    bagColor: 0x6b472e,
    isHijab: false,
    hijabColor: 0x2f4f45,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'long',
    bagStyle: 'backpack',
    hasGlasses: false,
    heightScale: 0.95,
  },
  {
    id: 'pelajar_kacamata_hoodie',
    ageProfile: 'pelajar',
    skinColor: 0xcf9b73,
    shirtColor: 0x74587e,
    pantsColor: 0x2b3036,
    hairColor: 0x191512,
    bagColor: 0x343f48,
    isHijab: false,
    hijabColor: 0x3b4d63,
    headwearType: 'beanie',
    hatColor: null,
    hairStyle: 'medium',
    bagStyle: 'backpack',
    hasGlasses: true,
    heightScale: 0.98,
  },
  {
    id: 'pelajar_hijab_ransel',
    ageProfile: 'pelajar',
    skinColor: 0xe3b893,
    shirtColor: 0x4b7488,
    pantsColor: 0x28303a,
    hairColor: 0x1c1714,
    bagColor: 0x8b5d3b,
    isHijab: true,
    hijabColor: 0xd9cbb0,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'medium',
    bagStyle: 'backpack',
    hasGlasses: false,
    heightScale: 0.94,
  },

  // 6-11: Pekerja / Komuter Kantor
  {
    id: 'pekerja_batik_kacamata',
    ageProfile: 'pekerja',
    skinColor: 0xc9936a,
    shirtColor: 0x7b4e34,
    pantsColor: 0x23282e,
    hairColor: 0x1b1715,
    bagColor: 0x3c2c21,
    isHijab: false,
    hijabColor: 0x2f4f45,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'short',
    bagStyle: 'tote',
    hasGlasses: true,
    heightScale: 1.03,
  },
  {
    id: 'pekerja_kemeja_koper',
    ageProfile: 'pekerja',
    skinColor: 0xdfaf8a,
    shirtColor: 0x2f5a78,
    pantsColor: 0x262c34,
    hairColor: 0x241d18,
    bagColor: 0x2e4552,
    isHijab: false,
    hijabColor: 0x2f4f45,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'short',
    bagStyle: 'suitcase',
    hasGlasses: false,
    heightScale: 1.04,
  },
  {
    id: 'pekerja_hijab_blazer',
    ageProfile: 'pekerja',
    skinColor: 0xead0b8,
    shirtColor: 0x354d5e,
    pantsColor: 0x2d3138,
    hairColor: 0x1f1916,
    bagColor: 0x694534,
    isHijab: true,
    hijabColor: 0xb8865c,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'medium',
    bagStyle: 'tote',
    hasGlasses: true,
    heightScale: 0.97,
  },
  {
    id: 'pekerja_peci_dinas',
    ageProfile: 'pekerja',
    skinColor: 0xc28a62,
    shirtColor: 0xdfe4df,
    pantsColor: 0x23272c,
    hairColor: 0x26211e,
    bagColor: 0x453528,
    isHijab: false,
    hijabColor: 0x2f4f45,
    headwearType: 'peci',
    hatColor: null,
    hairStyle: 'short',
    bagStyle: 'backpack',
    hasGlasses: false,
    heightScale: 1.01,
  },
  {
    id: 'pekerja_sanggul_rapi',
    ageProfile: 'pekerja',
    skinColor: 0xd9a884,
    shirtColor: 0x8f4c52,
    pantsColor: 0x2e3138,
    hairColor: 0x1b1614,
    bagColor: 0x5c3e2e,
    isHijab: false,
    hijabColor: 0x6e3d3a,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'bun',
    bagStyle: 'suitcase',
    hasGlasses: true,
    heightScale: 0.97,
  },
  {
    id: 'pekerja_polo_ransel',
    ageProfile: 'pekerja',
    skinColor: 0xb9825c,
    shirtColor: 0x2c6654,
    pantsColor: 0x3b362e,
    hairColor: 0x1a1614,
    bagColor: 0x3b444d,
    isHijab: false,
    hijabColor: 0x2f4f45,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'medium',
    bagStyle: 'backpack',
    hasGlasses: false,
    heightScale: 1.02,
  },

  // 12-16: Ibu Rumah Tangga / Keluarga
  {
    id: 'ibu_hijab_pastel',
    ageProfile: 'ibu_rt',
    skinColor: 0xe2b793,
    shirtColor: 0xa5666e,
    pantsColor: 0x453c38,
    hairColor: 0x211b17,
    bagColor: 0x9b744b,
    isHijab: true,
    hijabColor: 0xd5a99a,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'medium',
    bagStyle: 'tote',
    hasGlasses: false,
    heightScale: 0.95,
  },
  {
    id: 'ibu_sanggul_kebaya',
    ageProfile: 'ibu_rt',
    skinColor: 0xd19b72,
    shirtColor: 0x4f7868,
    pantsColor: 0x3d3028,
    hairColor: 0x28211d,
    bagColor: 0x7d5837,
    isHijab: false,
    hijabColor: 0x8f6b47,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'bun',
    bagStyle: 'tote',
    hasGlasses: true,
    heightScale: 0.95,
  },
  {
    id: 'ibu_hijab_koper',
    ageProfile: 'ibu_rt',
    skinColor: 0xc9946c,
    shirtColor: 0x5c6985,
    pantsColor: 0x353942,
    hairColor: 0x1d1714,
    bagColor: 0x6c424d,
    isHijab: true,
    hijabColor: 0x415b70,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'medium',
    bagStyle: 'suitcase',
    hasGlasses: false,
    heightScale: 0.96,
  },
  {
    id: 'ibu_rambut_sedang',
    ageProfile: 'ibu_rt',
    skinColor: 0xe9c4a6,
    shirtColor: 0xb68247,
    pantsColor: 0x343a40,
    hairColor: 0x2e231c,
    bagColor: 0x825e42,
    isHijab: false,
    hijabColor: 0x7d6552,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'long',
    bagStyle: 'tote',
    hasGlasses: false,
    heightScale: 0.96,
  },
  {
    id: 'ibu_hijab_olive',
    ageProfile: 'ibu_rt',
    skinColor: 0xd6a57f,
    shirtColor: 0x69784a,
    pantsColor: 0x3b352d,
    hairColor: 0x1e1815,
    bagColor: 0x644a34,
    isHijab: true,
    hijabColor: 0x475c3e,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'medium',
    bagStyle: 'backpack',
    hasGlasses: true,
    heightScale: 0.95,
  },

  // 17-20: Lansia / Sesepuh
  {
    id: 'lansia_peci_batik',
    ageProfile: 'lansia',
    skinColor: 0xc59169,
    shirtColor: 0x866143,
    pantsColor: 0x2d2a26,
    hairColor: 0x9ea2a6,
    bagColor: 0x523b29,
    isHijab: false,
    hijabColor: 0x8f6b47,
    headwearType: 'peci',
    hatColor: null,
    hairStyle: 'short',
    bagStyle: 'tote',
    hasGlasses: true,
    heightScale: 0.96,
  },
  {
    id: 'lansia_nenek_hijab',
    ageProfile: 'lansia',
    skinColor: 0xd9ad89,
    shirtColor: 0x78687a,
    pantsColor: 0x3f3732,
    hairColor: 0xb5b8bc,
    bagColor: 0x7a5b40,
    isHijab: true,
    hijabColor: 0xe2d8c5,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'bun',
    bagStyle: 'tote',
    hasGlasses: true,
    heightScale: 0.92,
  },
  {
    id: 'lansia_kakek_topi',
    ageProfile: 'lansia',
    skinColor: 0xcfa078,
    shirtColor: 0x5f746b,
    pantsColor: 0x3a3731,
    hairColor: 0xaab0b5,
    bagColor: 0x594432,
    isHijab: false,
    hijabColor: 0x7d6552,
    headwearType: 'cap',
    hatColor: 0x6b5c46,
    hairStyle: 'short',
    bagStyle: 'none',
    hasGlasses: true,
    heightScale: 0.97,
  },
  {
    id: 'lansia_nenek_sanggul',
    ageProfile: 'lansia',
    skinColor: 0xc8956e,
    shirtColor: 0x8c5646,
    pantsColor: 0x342c27,
    hairColor: 0x999ea2,
    bagColor: 0x6a4f38,
    isHijab: false,
    hijabColor: 0x8f6b47,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'bun',
    bagStyle: 'suitcase',
    hasGlasses: false,
    heightScale: 0.93,
  },

  // 21-24: Wisatawan Lokal / Railfan
  {
    id: 'railfan_topi_ransel',
    ageProfile: 'railfan',
    skinColor: 0xe0b48f,
    shirtColor: 0xb97b38,
    pantsColor: 0x2c343d,
    hairColor: 0x251d18,
    bagColor: 0x26483e,
    isHijab: false,
    hijabColor: 0x2f4f45,
    headwearType: 'cap',
    hatColor: 0x243f5c,
    hairStyle: 'short',
    bagStyle: 'backpack',
    hasGlasses: true,
    heightScale: 1.0,
  },
  {
    id: 'wisatawan_koper_hijab',
    ageProfile: 'railfan',
    skinColor: 0xebd1b8,
    shirtColor: 0x417a7a,
    pantsColor: 0x383c42,
    hairColor: 0x211a16,
    bagColor: 0x8f4c3d,
    isHijab: true,
    hijabColor: 0xc59b6d,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'medium',
    bagStyle: 'suitcase',
    hasGlasses: false,
    heightScale: 0.97,
  },
  {
    id: 'wisatawan_rambut_panjang_koper',
    ageProfile: 'railfan',
    skinColor: 0xdab08b,
    shirtColor: 0x9b4f48,
    pantsColor: 0x2a313a,
    hairColor: 0x2c2019,
    bagColor: 0x3b5870,
    isHijab: false,
    hijabColor: 0x6e3d3a,
    headwearType: 'none',
    hatColor: null,
    hairStyle: 'long',
    bagStyle: 'suitcase',
    hasGlasses: true,
    heightScale: 0.98,
  },
  {
    id: 'railfan_peci_santai',
    ageProfile: 'railfan',
    skinColor: 0xc7926a,
    shirtColor: 0x3b5b49,
    pantsColor: 0x3b352d,
    hairColor: 0x1d1815,
    bagColor: 0x5d442e,
    isHijab: false,
    hijabColor: 0x2f4f45,
    headwearType: 'peci',
    hatColor: null,
    hairStyle: 'short',
    bagStyle: 'backpack',
    hasGlasses: false,
    heightScale: 1.02,
  },
];

export function pickNpcAppearance(
  isRaining = false,
  preferredCategory?: PassengerCategory,
): PassengerAppearance {
  let pool = NPC_APPEARANCE_PRESETS;
  if (preferredCategory === 'pelajar') {
    pool = NPC_APPEARANCE_PRESETS.filter((p) => p.ageProfile === 'pelajar');
  } else if (preferredCategory === 'lansia') {
    pool = NPC_APPEARANCE_PRESETS.filter((p) => p.ageProfile === 'lansia');
  }
  const preset = pickWithoutRecent(`appearance_${preferredCategory ?? 'any'}`, pool);
  return {
    skinColor: preset.skinColor,
    shirtColor: preset.shirtColor,
    pantsColor: preset.pantsColor,
    hairColor: preset.hairColor,
    bagColor: preset.bagColor,
    hatColor: preset.hatColor,
    hasBag: preset.bagStyle === 'backpack' || preset.bagStyle === 'tote',
    heightScale: preset.heightScale,
    isHijab: preset.isHijab,
    hijabColor: preset.hijabColor,
    seed: Math.floor(Math.random() * 10000),
    hasGlasses: preset.hasGlasses,
    headwearType: preset.headwearType,
    hairStyle: preset.hairStyle,
    bagStyle: preset.bagStyle,
    ageProfile: preset.ageProfile,
    hasUmbrella: isRaining && Math.random() < 0.65,
    umbrellaColor: pickWithoutRecent('umbrella_color', UMBRELLA_COLORS, 2),
  };
}

// ==================== 1. DIALOG TIKET REGULER (+24 VARIASI) ====================

export const REGULAR_GREETINGS_PAGI: readonly string[] = [
  'Sugeng enjang, Mas.',
  'Permisi Mas, selamat pagi.',
  'Pagi Mas, loketnya sudah buka ya.',
  'Halo Mas, pagi-pagi sudah rapi aja nih.',
  'Monggo Mas, permisi mau beli tiket.',
  'Selamat pagi Mas, mohon bantuannya sebentar ya.',
];

export const REGULAR_GREETINGS_SORE: readonly string[] = [
  'Sugeng sonten, Mas.',
  'Permisi Mas, selamat sore.',
  'Sore Mas, masih sempat pesan tiket kan?',
  'Halo Mas, ramai juga sore ini ya.',
  'Ngapunten ganggu sebentar, Mas.',
  'Selamat sore Mas, tolong bantu cek tiket ya.',
];

export function pickShiftGreeting(shift: ShiftType): string {
  return shift === 'pagi'
    ? pickWithoutRecent('greeting_pagi', REGULAR_GREETINGS_PAGI, 3)
    : pickWithoutRecent('greeting_sore', REGULAR_GREETINGS_SORE, 3);
}

interface TicketDialogParams {
  shift: ShiftType;
  quantity: number;
  trainClass: TrainClass;
  destinationName: string;
  departureTime: string;
  category: PassengerCategory;
  tripMode: TripMode;
  returnDateOffsetDays?: number;
  transitStationName?: string;
  seatRequirements?: SeatRequirement[];
  baggageType?: BaggageType;
  requiresBaggageCoupon?: boolean;
  isGoShow?: boolean;
  isStudyTourGroup?: boolean;
}

const ONE_WAY_OPENERS: ReadonlyArray<(p: TicketDialogParams) => string> = [
  (p) => `Pagi/sore Mas, pesan ${p.quantity} tiket ${p.trainClass} ke ${p.destinationName} jam ${p.departureTime} ya.`,
  (p) => `Tolong cetak ${p.quantity} tiket ${p.trainClass} tujuan ${p.destinationName} keberangkatan ${p.departureTime}.`,
  (p) => `Saya mau berangkat ke ${p.destinationName} jam ${p.departureTime}, ${p.quantity} kursi kelas ${p.trainClass}.`,
  (p) => `Mas, masih ada ${p.quantity} tiket ${p.trainClass} ke ${p.destinationName} yang jam ${p.departureTime}?`,
  (p) => `Mau ambil ${p.quantity} tiket ${p.trainClass} ke ${p.destinationName} untuk jadwal ${p.departureTime} ya Mas.`,
  (p) => `Permisi Mas, belikan ${p.quantity} tiket ${p.trainClass} arah ${p.destinationName} jam ${p.departureTime}.`,
  (p) => `Saya perlu ${p.quantity} kursi ${p.trainClass} ke ${p.destinationName}, berangkat ${p.departureTime} masih tersedia?`,
  (p) => `Boleh bantu ${p.quantity} tiket ${p.trainClass} tujuan ${p.destinationName} jadwal jam ${p.departureTime}?`,
];

const ROUND_TRIP_OPENERS: ReadonlyArray<(p: TicketDialogParams) => string> = [
  (p) => `Mau pesan ${p.quantity} tiket Pulang-Pergi ${p.trainClass} ke ${p.destinationName} jam ${p.departureTime} (+${p.returnDateOffsetDays ?? 3} hari).`,
  (p) => `Mas, sekalian tiket PP ke ${p.destinationName} (${p.quantity} lbr ${p.trainClass}), berangkat ${p.departureTime}, pulang +${p.returnDateOffsetDays ?? 3} hari.`,
  (p) => `Saya perlu ${p.quantity} tiket PP ${p.trainClass} tujuan ${p.destinationName} jam ${p.departureTime}, baliknya +${p.returnDateOffsetDays ?? 3} hari lagi.`,
  (p) => `Bisa sekalian cetak PP ke ${p.destinationName}? ${p.quantity} tiket ${p.trainClass}, jam ${p.departureTime}, pulang +${p.returnDateOffsetDays ?? 3} hari.`,
];

const CONNECTING_OPENERS: ReadonlyArray<(p: TicketDialogParams) => string> = [
  (p) => `Pesan ${p.quantity} tiket Terusan ${p.trainClass} ke ${p.destinationName} jam ${p.departureTime} via transit ${p.transitStationName}.`,
  (p) => `Mas, saya mau tiket sambungan ${p.trainClass} ke ${p.destinationName} (${p.quantity} org) berangkat ${p.departureTime}, transit ${p.transitStationName}.`,
  (p) => `Bantu carikan ${p.quantity} tiket Terusan ${p.trainClass} arah ${p.destinationName} jam ${p.departureTime}, nanti transit di ${p.transitStationName}.`,
  (p) => `Perlu ${p.quantity} tiket ${p.trainClass} rute Terusan ke ${p.destinationName} jam ${p.departureTime} lewat ${p.transitStationName} ya Mas.`,
];

const GROUP_OPENERS: ReadonlyArray<(p: TicketDialogParams) => string> = [
  (p) => `Kami rombongan ${p.quantity} orang mau pesan ${p.trainClass} ke ${p.destinationName} jam ${p.departureTime}, kursinya diatur ya Mas.`,
  (p) => `Mas, tolong cetak ${p.quantity} tiket rombongan kelas ${p.trainClass} tujuan ${p.destinationName} jadwal ${p.departureTime}.`,
  (p) => `Ini jalan bareng ${p.quantity} orang ke ${p.destinationName}, minta kelas ${p.trainClass} jam ${p.departureTime} ya.`,
  (p) => `Boleh pesan sekaligus ${p.quantity} kursi ${p.trainClass} untuk rombongan ke ${p.destinationName} jam ${p.departureTime}?`,
];

const GO_SHOW_OPENERS: ReadonlyArray<(p: TicketDialogParams) => string> = [
  (p) => `Mas, masih keburu tarif Go-Show? Mau ${p.quantity} tiket ${p.trainClass} ke ${p.destinationName} jam ${p.departureTime}.`,
  (p) => `Saya baru sempat ke stasiun nih, minta ${p.quantity} tiket Go-Show ${p.trainClass} ke ${p.destinationName} jam ${p.departureTime}.`,
  (p) => `Coba cek kursi Go-Show ke ${p.destinationName} jam ${p.departureTime} dong Mas, ${p.quantity} tiket ${p.trainClass}.`,
  (p) => `Berangkat mepet nih Mas, ada tiket Go-Show ${p.trainClass} tujuan ${p.destinationName} jam ${p.departureTime} (${p.quantity} lbr)?`,
];

const STUDY_TOUR_OPENERS: ReadonlyArray<(p: TicketDialogParams) => string> = [
  (p) => `Kami rombongan Study Tour / Pramuka (${p.quantity} pelajar) ke ${p.destinationName} kelas ${p.trainClass} jam ${p.departureTime}, ini daftar namanya Mas.`,
  (p) => `Permisi Mas, rombongan sekolah ${p.quantity} siswa mau ke ${p.destinationName} jam ${p.departureTime} kelas ${p.trainClass}, daftar peserta sudah lengkap.`,
  (p) => `Bantu cetak ${p.quantity} tiket pelajar rombongan Pramuka tujuan ${p.destinationName} (${p.trainClass} jam ${p.departureTime}) ya Mas.`,
  (p) => `Mas, rombongan Study Tour kami ${p.quantity} anak ke ${p.destinationName} naik ${p.trainClass} jam ${p.departureTime}, mohon bantuannya.`,
];

const UPGRADE_OPENERS: ReadonlyArray<(fromC: TrainClass, toC: TrainClass, dest: string, qty: number) => string> = [
  (f, t, d, q) => `Boleh upgrade kelas tiket ke ${d} dari ${f} naik ke ${t} (${q} lbr)?`,
  (f, t, d, q) => `Mas, tiket ${f} saya ke ${d} (${q} lbr) mau dinaikkan ke kelas ${t}, masih bisa?`,
  (f, t, d, q) => `Tolong bantu pindah kelas ke ${t} dari ${f} untuk tujuan ${d} (${q} tiket) ya Mas.`,
  (f, t, d, q) => `Pengin lebih nyaman di perjalanan ke ${d}, mau upgrade ${q} tiket dari ${f} ke ${t}.`,
];

const TOPUP_OPENERS: ReadonlyArray<(amountLabel: string) => string> = [
  (a) => `Mau isi ulang Kartu Komuter sebesar ${a} ya Mas.`,
  (a) => `Mas, tolong top-up Kartu Komuter saya nominal ${a} dong.`,
  (a) => `Saldo kartu hampir habis nih, sekalian isi ${a} ya Mas.`,
  (a) => `Bisa top-up Kartu Komuter ${a} di loket ini kan, Mas?`,
];

const ID_CARD_MENTIONS: readonly string[] = [
  'Kartu identitas diskonnya sudah saya siapkan.',
  'Ini kartu identitas saya buat tarif khusus, silakan dicek.',
  'Saya bawa kartu pelajar/lansia yang masih berlaku, Mas.',
  'Mohon dicocokkan kartu identitas tarif reduksinya ya.',
  'Kartu tarif khususnya sudah saya taruh di nampan, Mas.',
  'Jangan lupa verifikasi kartu saya biar dapat potongan tarif ya.',
];

const BAGGAGE_MENTIONS: ReadonlyArray<(label: string) => string> = [
  (b) => `Saya bawa ${b} agak besar, perlu kupon bagasi ya?`,
  (b) => `Ada titipan ${b} ikut masuk gerbong, sekalian kupon bagasinya Mas.`,
  (b) => `Ini saya bawa ${b}, tolong tambahkan kupon bagasi ekstra ya.`,
  (b) => `Bawaan saya ada ${b} di samping, dicek dulu sekalian kuponnya.`,
  (b) => `Maaf bawa ${b} agak makan tempat, sekalian bayar bagasi ekstra saja.`,
  (b) => `Sekalian urus kupon bagasi untuk ${b} saya ya, Mas.`,
];

export const TORN_BILL_NOTES: readonly string[] = [
  'Eh maaf Mas, di dompet ada lembar yang agak lecek/sobek pinggirnya, tolong dicek ya.',
  'Uangnya saya serahkan semua di nampan, kalau ada yang sobek bilang saja biar saya tukar.',
  'Maaf Mas, tadi dapat kembalian warung agak sobek dikit, kalau tidak layak saya ganti ya.',
  'Silakan dicek dulu uang tunainya ya Mas, takut ada yang sobek atau lusuh.',
  'Saya bayar tunai ya Mas, tolong periksa kalau ada lembar yang kurang bagus.',
  'Kalau ada uang yang sobek pinggirannya langsung kembalikan saja, saya bawa cadangan kok.',
];

export function buildTicketDialogLine(params: TicketDialogParams): {
  dialogLine: string;
  contextualNoteLine?: string;
} {
  const greet = pickShiftGreeting(params.shift);
  let bodyFn: (p: TicketDialogParams) => string;

  if (params.isStudyTourGroup) {
    bodyFn = pickWithoutRecent('opener_studytour', STUDY_TOUR_OPENERS, 2);
  } else if (params.isGoShow) {
    bodyFn = pickWithoutRecent('opener_goshow', GO_SHOW_OPENERS, 2);
  } else if (params.tripMode === 'round_trip') {
    bodyFn = pickWithoutRecent('opener_pp', ROUND_TRIP_OPENERS, 2);
  } else if (params.tripMode === 'connecting') {
    bodyFn = pickWithoutRecent('opener_connecting', CONNECTING_OPENERS, 2);
  } else if (params.quantity >= 3) {
    bodyFn = pickWithoutRecent('opener_group', GROUP_OPENERS, 2);
  } else {
    bodyFn = pickWithoutRecent('opener_oneway', ONE_WAY_OPENERS, 4);
  }

  let body = bodyFn(params)
    .replace('Pagi/sore Mas, ', '')
    .replace('Permisi Mas, ', '');

  const extraNotes: string[] = [];
  if (params.category !== 'umum') {
    extraNotes.push(pickWithoutRecent('id_mention', ID_CARD_MENTIONS, 3));
  }
  if (params.seatRequirements && params.seatRequirements.length > 0) {
    const reqText = params.seatRequirements.map(formatSeatRequirementLabel).join(', ');
    extraNotes.push(`Kursi minta ${reqText}.`);
  }
  if (params.requiresBaggageCoupon && params.baggageType && params.baggageType !== 'none') {
    const bagFn = pickWithoutRecent('bag_mention', BAGGAGE_MENTIONS, 3);
    extraNotes.push(bagFn(BAGGAGE_LABELS[params.baggageType].toLowerCase()));
  }

  return {
    dialogLine: `${greet} ${body}`,
    contextualNoteLine: extraNotes.length > 0 ? extraNotes.join(' ') : undefined,
  };
}

export function buildUpgradeDialogLine(
  shift: ShiftType,
  fromClass: TrainClass,
  toClass: TrainClass,
  destinationName: string,
  quantity: number,
): string {
  const greet = pickShiftGreeting(shift);
  const fn = pickWithoutRecent('opener_upgrade', UPGRADE_OPENERS, 2);
  return `${greet} ${fn(fromClass, toClass, destinationName, quantity)}`;
}

export function buildTopupDialogLine(shift: ShiftType, amountLabel: string): string {
  const greet = pickShiftGreeting(shift);
  const fn = pickWithoutRecent('opener_topup', TOPUP_OPENERS, 2);
  return `${greet} ${fn(amountLabel)}`;
}

// ==================== 2. NUMPANG TANYA CEPAT (+24 ITEM) ====================

export interface QuickInquiryTemplate {
  id: string;
  topic: 'toilet' | 'mushola' | 'peron' | 'jalur' | 'jadwal' | 'angkutan' | 'makan' | 'fasilitas';
  question: string;
  options: [string, string];
  correctIndex: 0 | 1;
  staffReply: string;
  thankReply: string;
}

export const QUICK_INQUIRY_TEMPLATES: readonly QuickInquiryTemplate[] = [
  // Toilet (3)
  {
    id: 'inq_toilet_1',
    topic: 'toilet',
    question: 'Permisi Mas, toilet stasiun di sebelah mana ya? Sudah kebelet nih.',
    options: ['Lurus kiri, dekat mushola', 'Di luar gerbang parkir'],
    correctIndex: 0,
    staffReply: 'Lurus ke kiri saja ya, persis di sebelah mushola.',
    thankReply: 'Oh iya ketemu arahnya, makasih banyak ya Mas!',
  },
  {
    id: 'inq_toilet_2',
    topic: 'toilet',
    question: 'Mas, toilet khusus disabilitas atau ruang laktasi ada di mana ya?',
    options: ['Di dalam gerbong makan', 'Samping lorong ruang tunggu'],
    correctIndex: 1,
    staffReply: 'Ada di samping lorong ruang tunggu sebelah kiri, pintunya lebar.',
    thankReply: 'Alhamdulillah lengkap fasilitasnya. Makasih Mas!',
  },
  {
    id: 'inq_toilet_3',
    topic: 'toilet',
    question: 'Numpang tanya, kalau habis turun kereta mau ke WC harus keluar gate dulu?',
    options: ['Tidak perlu, masih area dalam', 'Harus beli tiket lagi'],
    correctIndex: 0,
    staffReply: 'Tidak usah keluar gate, toiletnya masih di area dalam peron satu.',
    thankReply: 'Untung tanya dulu, makasih banyak Mas!',
  },

  // Mushola (3)
  {
    id: 'inq_mushola_1',
    topic: 'mushola',
    question: 'Permisi, mushola stasiun dekat peron berapa ya?',
    options: ['Dekat Peron 1 arah timur', 'Di seberang rel luar pagar'],
    correctIndex: 0,
    staffReply: 'Dekat Peron 1 ke arah timur, tempat wudhunya bersih.',
    thankReply: 'Alhamdulillah jelas, matur nuwun ya Mas!',
  },
  {
    id: 'inq_mushola_2',
    topic: 'mushola',
    question: 'Mas, di mushola stasiun tersedia mukena sama sarung bersih kan?',
    options: ['Tidak ada perlengkapan salat', 'Tersedia di lemari sudut mushola'],
    correctIndex: 1,
    staffReply: 'Ada di lemari sudut mushola, tiap pagi selalu diganti bersih.',
    thankReply: 'Wah mantap pelayanannya. Makasih ya Mas!',
  },
  {
    id: 'inq_mushola_3',
    topic: 'mushola',
    question: 'Ngapunten, tempat wudhu yang tidak licin buat lansia di sebelah mana?',
    options: ['Kran duduk sisi kanan mushola', 'Di belakang pos satpam'],
    correctIndex: 0,
    staffReply: 'Di sisi kanan mushola ada kran duduk dan pegangan tangan.',
    thankReply: 'Alhamdulillah ramah lansia sekali. Terima kasih Mas!',
  },

  // Peron & Jalur (4)
  {
    id: 'inq_peron_1',
    topic: 'peron',
    question: 'Mas, kereta tujuan Yogyakarta nanti masuk Peron berapa ya?',
    options: ['Peron 1 jalur utama', 'Parkiran motor barat'],
    correctIndex: 0,
    staffReply: 'Masuk Peron 1 jalur utama, nanti ada pengumuman 10 menit sebelumnya.',
    thankReply: 'Siap Mas, saya tunggu di bangku Peron 1!',
  },
  {
    id: 'inq_peron_2',
    topic: 'peron',
    question: 'Permisi, mau pindah dari Peron 1 ke Peron 2 lewat mana ya, aman tidak?',
    options: ['Loncat langsung lewat rel', 'Lewat jalur penyeberangan datar'],
    correctIndex: 1,
    staffReply: 'Lewat jalur penyeberangan resmi di ujung barat yang dijaga petugas ya.',
    thankReply: 'Baik Mas, lewat jalur resmi saja biar aman. Makasih!',
  },
  {
    id: 'inq_jalur_1',
    topic: 'jalur',
    question: 'Mas, gerbong Eksekutif nanti berhentinya di sisi utara atau selatan peron?',
    options: ['Sisi utara dekat papan angka', 'Di luar area stasiun'],
    correctIndex: 0,
    staffReply: 'Berhenti di sisi utara sejajar papan penanda gerbong Eksekutif.',
    thankReply: 'Jelas sekali, makasih infonya Mas!',
  },
  {
    id: 'inq_jalur_2',
    topic: 'jalur',
    question: 'Maaf Mas, posisi jalur 2 ini khusus kereta arah timur ke Solo ya?',
    options: ['Hanya untuk parkir lokomotif', 'Betul, rute arah Solo & timur'],
    correctIndex: 1,
    staffReply: 'Betul sekali, jalur 2 memang dipakai kereta arah timur dan Solo.',
    thankReply: 'Oke sip, tidak salah tunggu nih. Makasih Mas!',
  },

  // Jadwal & Boarding (4)
  {
    id: 'inq_jadwal_1',
    topic: 'jadwal',
    question: 'Mas, pintu boarding mulai dibuka berapa menit sebelum kereta berangkat?',
    options: ['Sekitar 30 menit sebelumnya', 'Pas kereta sudah jalan'],
    correctIndex: 0,
    staffReply: 'Sekitar 30 menit sebelum berangkat sudah dibuka, siapkan KTP juga ya.',
    thankReply: 'Siap, ini KTP sama tiket sudah saya pegang. Makasih!',
  },
  {
    id: 'inq_jadwal_2',
    topic: 'jadwal',
    question: 'Permisi, kereta lokal paling malam menuju Wates masih ada jam berapa?',
    options: ['Sudah tutup sejak jam 12 siang', 'Ada keberangkatan pukul 20:15'],
    correctIndex: 1,
    staffReply: 'Masih ada kereta sore/malam terakhir pukul 20:15 nanti.',
    thankReply: 'Syukurlah masih ada jadwal malam. Terima kasih Mas!',
  },
  {
    id: 'inq_jadwal_3',
    topic: 'jadwal',
    question: 'Mas, cetak boarding pass tiket online bisa lewat mesin kiosk depan itu kan?',
    options: ['Bisa, tinggal scan kode booking', 'Harus kirim pos dulu'],
    correctIndex: 0,
    staffReply: 'Bisa banget, tinggal scan barcode atau ketik kode booking di kiosk.',
    thankReply: 'Mantap, praktis ya sekarang! Makasih Mas.',
  },
  {
    id: 'inq_jadwal_4',
    topic: 'jadwal',
    question: 'Numpang tanya, kalau kereta terlambat datang apa ada pengumuman pengeras suara?',
    options: ['Tidak ada pemberitahuan', 'Ya, diumumkan lewat speaker peron'],
    correctIndex: 1,
    staffReply: 'Pasti diumumkan lewat pengeras suara stasiun dan papan informasi.',
    thankReply: 'Tenang deh kalau begitu. Makasih ya Mas!',
  },

  // Angkutan Lokal (4)
  {
    id: 'inq_angkutan_1',
    topic: 'angkutan',
    question: 'Mas, pangkalan ojek resmi atau becak dari stasiun keluarnya lewat mana?',
    options: ['Pintu utama depan pelataran', 'Lewat pagar belakang rel'],
    correctIndex: 0,
    staffReply: 'Keluar lewat pintu utama pelataran depan, langsung ketemu pangkalan resmi.',
    thankReply: 'Sip, langsung ke depan nanti. Makasih banyak Mas!',
  },
  {
    id: 'inq_angkutan_2',
    topic: 'angkutan',
    question: 'Permisi, kalau mau naik bus kota / Trans dari sini haltenya di mana ya?',
    options: ['Tidak ada bus lewat sini', 'Halte biru 50 meter sisi timur'],
    correctIndex: 1,
    staffReply: 'Jalan ke sisi timur sekitar 50 meter, ada halte bus biru tepat di pinggir jalan.',
    thankReply: 'Dekat ternyata ya! Matur nuwun Mas.',
  },
  {
    id: 'inq_angkutan_3',
    topic: 'angkutan',
    question: 'Mas, titik jemput taksi atau ojek online biasanya di zona mana?',
    options: ['Zona drop-off gerbang selatan', 'Langsung di tengah rel peron'],
    correctIndex: 0,
    staffReply: 'Titik jemput ojek online ada di zona drop-off gerbang selatan.',
    thankReply: 'Oke saya pesan ke gerbang selatan ya. Makasih!',
  },
  {
    id: 'inq_angkutan_4',
    topic: 'angkutan',
    question: 'Maaf Mas, angkot menuju terminal induk masih lewat sampai sore?',
    options: ['Hanya lewat tengah malam', 'Masih aktif sampai jam 18:00'],
    correctIndex: 1,
    staffReply: 'Masih ramai lewat depan stasiun sampai sekitar jam 18:00 sore.',
    thankReply: 'Pas banget masih sempat naik angkot. Makasih infonya!',
  },

  // Tempat Makan & Oleh-oleh (3)
  {
    id: 'inq_makan_1',
    topic: 'makan',
    question: 'Mas, warung makan hangat atau bakso yang dekat sini sebelah mana ya?',
    options: ['Kios kuliner sisi kanan pelataran', 'Harus naik kereta 2 jam'],
    correctIndex: 0,
    staffReply: 'Di pelataran kanan luar ada warung bakso, nasi goreng, sama wedang hangat.',
    thankReply: 'Wah pas lagi lapar banget. Makasih ya Mas!',
  },
  {
    id: 'inq_makan_2',
    topic: 'makan',
    question: 'Numpang tanya, jajanan oleh-oleh khas daerah di stasiun beli di mana?',
    options: ['Tidak boleh bawa makanan', 'Gerai jajan lokal samping loket'],
    correctIndex: 1,
    staffReply: 'Ada gerai jajan lokal di samping pelataran, ada kue lapis dan bakpia.',
    thankReply: 'Asyik buat oleh-oleh keluarga. Terima kasih Mas!',
  },
  {
    id: 'inq_makan_3',
    topic: 'makan',
    question: 'Permisi, di sekitar sini ada yang jual air mineral atau kopi hangat?',
    options: ['Ada di kios minuman depan', 'Cuma jual barang elektronik'],
    correctIndex: 0,
    staffReply: 'Ada di kios minuman sebelah kanan depan, es teh dan kopi hangat siap.',
    thankReply: 'Makasih Mas, saya beli minum dulu!',
  },

  // Fasilitas Umum (3)
  {
    id: 'inq_atm_1',
    topic: 'fasilitas',
    question: 'Maaf ganggu sebentar, mesin ATM terdekat ada di sebelah mana ya?',
    options: ['Samping pintu keluar selatan', 'Di atas atap loket'],
    correctIndex: 0,
    staffReply: 'Persis di samping pintu keluar selatan, deretan mesin ATM ada di sana.',
    thankReply: 'Siap, langsung ke sana. Makasih banyak!',
  },
  {
    id: 'inq_charging_1',
    topic: 'fasilitas',
    question: 'Mas, pojok colokan charger HP gratis di ruang tunggu masih bisa dipakai?',
    options: ['Sudah dibongkar semua', 'Bisa, di sudut ruang tunggu ber-AC'],
    correctIndex: 1,
    staffReply: 'Masih aktif, ada di sudut ruang tunggu ber-AC dekat bangku panjang.',
    thankReply: 'Mantap, HP saya tinggal 5% soalnya. Makasih Mas!',
  },
  {
    id: 'inq_air_1',
    topic: 'fasilitas',
    question: 'Permisi Mas, apakah ada keran isi ulang botol minum gratis di stasiun?',
    options: ['Ada dispenser isi ulang dekat peron', 'Harus bawa galon sendiri'],
    correctIndex: 0,
    staffReply: 'Ada water station isi ulang gratis di dekat pintu masuk Peron 1.',
    thankReply: 'Wah ramah lingkungan sekali. Terima kasih infonya Mas!',
  },
];

export function pickQuickInquiryTemplate(excludeId?: string): QuickInquiryTemplate {
  const pool = excludeId
    ? QUICK_INQUIRY_TEMPLATES.filter((q) => q.id !== excludeId)
    : QUICK_INQUIRY_TEMPLATES;
  const chosen = pickWithoutRecent('quick_inquiry', pool, 8);
  return chosen;
}

// ==================== 3. REFUND / RESCHEDULE / SALAH TANGGAL (+22 VARIASI) ====================

interface RefundRescheduleParams {
  shift: ShiftType;
  destinationName: string;
  trainClass: TrainClass;
  existingTime: string;
  newTime?: string;
  delayMinutes?: number;
}

export const REFUND_LINES: ReadonlyArray<(p: RefundRescheduleParams) => string> = [
  (p) => `Maaf Mas, mendadak acara batal, mau refund tiket ${p.trainClass} ke ${p.destinationName} jam ${p.existingTime}.`,
  (p) => `Permisi Mas, izin batalkan tiket ${p.trainClass} tujuan ${p.destinationName} jadwal ${p.existingTime} karena ada urusan keluarga.`,
  (p) => `Saya mau proses refund tiket ${p.trainClass} ke ${p.destinationName} jam ${p.existingTime} ya Mas, kena potongan admin tidak apa-apa.`,
  (p) => `Maaf merepotkan, tiket ${p.trainClass} arah ${p.destinationName} jam ${p.existingTime} terpaksa saya batalkan hari ini.`,
  (p) => `Bisa bantu pembatalan tiket ${p.trainClass} tujuan ${p.destinationName} pukul ${p.existingTime}? Jadwal kerja saya mendadak geser.`,
  (p) => `Mas, tolong proses refund tiket ${p.trainClass} ke ${p.destinationName} jam ${p.existingTime} ya, dananya kembali tunai kan?`,
  (p) => `Ngapunten Mas, saya tidak jadi berangkat ke ${p.destinationName} jam ${p.existingTime} (${p.trainClass}), mohon bantu refund-nya.`,
  (p) => `Mau ajukan pembatalan tiket ${p.trainClass} tujuan ${p.destinationName} jam ${p.existingTime}, kartu identitas saya aman kok.`,
];

export const RESCHEDULE_NORMAL_LINES: ReadonlyArray<(p: RefundRescheduleParams) => string> = [
  (p) => `Boleh ubah jadwal tiket ${p.trainClass} ke ${p.destinationName} dari ${p.existingTime} ke jam ${p.newTime}?`,
  (p) => `Maaf Mas, takut ketinggalan yang jam ${p.existingTime}, mau geser ke ${p.newTime} (${p.trainClass} ke ${p.destinationName}).`,
  (p) => `Tolong reschedule tiket ${p.trainClass} tujuan ${p.destinationName} dari ${p.existingTime} pindah ke jadwal ${p.newTime} ya.`,
  (p) => `Mas, pekerjaan belum selesai nih, boleh geser keberangkatan ke ${p.destinationName} (${p.trainClass}) dari ${p.existingTime} ke ${p.newTime}?`,
  (p) => `Mau ganti jam berangkat tiket ${p.trainClass} ke ${p.destinationName}, dari ${p.existingTime} majukan/geser ke ${p.newTime} ya Mas.`,
  (p) => `Bisa bantu pindah jam tiket ${p.trainClass} tujuan ${p.destinationName} dari ${p.existingTime} ke ${p.newTime}? Siap bayar adminnya.`,
];

export const RESCHEDULE_DELAY_LINES: ReadonlyArray<(p: RefundRescheduleParams) => string> = [
  (p) => `Kereta ke ${p.destinationName} jam ${p.existingTime} lagi delay ${p.delayMinutes ?? 25} menit ya? Boleh pindah gratis ke jam ${p.newTime}?`,
  (p) => `Mas, karena jalur ${p.destinationName} terganggu, saya mau reschedule bebas biaya dari ${p.existingTime} ke ${p.newTime} (${p.trainClass}).`,
  (p) => `Tadi dengar pengumuman delay tujuan ${p.destinationName}, saya minta geser ke jam ${p.newTime} (${p.trainClass}) bebas admin ya Mas.`,
  (p) => `Boleh dibantu pindah jadwal gratis karena keterlambatan arah ${p.destinationName}? Dari ${p.existingTime} ke jam ${p.newTime} (${p.trainClass}).`,
];

export const WRONG_DATE_RESCHEDULE_LINES: ReadonlyArray<(p: RefundRescheduleParams) => string> = [
  (p) => `Aduh Mas, saya salah pencet tanggal di aplikasi! Tiket ${p.trainClass} ke ${p.destinationName} mau dipakai hari ini jam ${p.newTime}.`,
  (p) => `Maaf Mas ceroboh nih, beli tiket online ke ${p.destinationName} malah tanggal besok. Bisa ubah ke hari ini jam ${p.newTime} (${p.trainClass})?`,
  (p) => `Mas tolong, tiket ${p.trainClass} ke ${p.destinationName} saya ternyata salah tanggal di HP. Mau geser dari ${p.existingTime} ke ${p.newTime} hari ini.`,
  (p) => `Kemarin buru-buru pesan online ke ${p.destinationName} jadi keliru tanggal, boleh dibantu reschedule ke jam ${p.newTime} (${p.trainClass})?`,
  (p) => `Ngapunten Mas, tanggal di e-tiket saya keliru kemarin/besok. Mau betulkan jadi berangkat hari ini jam ${p.newTime} (${p.trainClass} ke ${p.destinationName}).`,
];

export function buildRefundDialogLine(params: RefundRescheduleParams): string {
  const greet = pickShiftGreeting(params.shift);
  const fn = pickWithoutRecent('refund_lines', REFUND_LINES, 4);
  return `${greet} ${fn(params)}`;
}

export function buildRescheduleDialogLine(
  params: RefundRescheduleParams,
  mode: 'normal' | 'delay' | 'wrong_date',
): string {
  const greet = pickShiftGreeting(params.shift);
  const pool =
    mode === 'delay'
      ? RESCHEDULE_DELAY_LINES
      : mode === 'wrong_date'
        ? WRONG_DATE_RESCHEDULE_LINES
        : RESCHEDULE_NORMAL_LINES;
  const fn = pickWithoutRecent(`reschedule_${mode}`, pool, 3);
  return `${greet} ${fn(params)}`;
}

// ==================== 4. SALAH LOKET / UANG SOBEK / CEK KTP / BAGASI (+24) ====================

export interface WrongCounterScenarioDef {
  topic: string;
  destination: string;
  line: string;
}

export const WRONG_COUNTER_POOL: readonly WrongCounterScenarioDef[] = [
  {
    topic: 'tiket bus kota',
    destination: 'Terminal Bus sebelah timur',
    line: 'Permisi Mas, mau beli tiket bus kota jurusan Karanganyar di sini ya?',
  },
  {
    topic: 'kirim paket ekspedisi',
    destination: 'Loket Ekspedisi Cargo ujung peron',
    line: 'Mas, mau kirim dus oleh-oleh ekspedisi kilat, bayarnya di loket ini?',
  },
  {
    topic: 'tiket shuttle bandara',
    destination: 'Pangkalan Shuttle depan stasiun',
    line: 'Maaf Mas, loket tiket shuttle bandara dan angkot arah kota sebelah mana ya?',
  },
  {
    topic: 'titip helm & motor',
    destination: 'Pos Parkir & Penitipan depan',
    line: 'Permisi Mas, bayar penitipan motor menginap sama titip helm di sini bukan?',
  },
  {
    topic: 'barang tertinggal CS',
    destination: 'Ruang Customer Service pintu utama',
    line: 'Mas, saudara saya ketinggalan tas di dalam gerbong kemarin, lapornya ke loket ini ya?',
  },
  {
    topic: 'cetak tiket di kiosk',
    destination: 'Mesin Kiosk Mandiri samping pintu masuk',
    line: 'Permisi Mas, kalau mau scan QR cetak boarding pass online antre di loket ini?',
  },
  {
    topic: 'tukar uang receh',
    destination: 'Koperasi & Kantin pelataran kanan',
    line: 'Maaf ganggu Mas, bisa tukar pecahan uang kecil buat bayar parkir di loket ini?',
  },
  {
    topic: 'registrasi face recognition',
    destination: 'Meja Layanan Boarding di gate selatan',
    line: 'Mas, mau daftar verifikasi wajah buat gate otomatis itu dilayani di loket tiket?',
  },
];

export function pickWrongCounterFromPool(): WrongCounterScenarioDef {
  return pickWithoutRecent('wrong_counter', WRONG_COUNTER_POOL, 4);
}

// ==================== 5. PENUTUP & UCAPAN TERIMA KASIH (+22 UMUM + 10 PELANGGAN TETAP) ====================

export const CLOSING_THANKS_GENERAL: readonly string[] = [
  'Nggih, matur nuwun sanget Mas!',
  'Terima kasih banyak ya Mas, pelayanannya cepat.',
  'Sip, pas semua. Makasih banyak Mas, permisi!',
  'Alhamdulillah lancar, selamat bertugas terus ya Mas.',
  'Makasih ya Mas, semoga shift hari ini lancar terus.',
  'Siap Mas, tiket sudah saya simpan. Terima kasih!',
  'Matur nuwun bantuannya, Mas penjaga loket!',
  'Wah ramah sekali Masnya, terima kasih banyak ya.',
  'Oke sip, tidak perlu antre lama. Makasih Mas!',
  'Terima kasih Mas, jaga kesehatan selama bertugas ya.',
  'Pas banget kembaliannya, makasih banyak Mas!',
  'Senang beli di loket ini, jelas informasinya. Makasih!',
  'Nggih Mas, saya langsung ke ruang tunggu. Permisi!',
  'Sip mantap, makasih sudah dicek dengan teliti ya Mas.',
  'Terima kasih Mas, sampai jumpa di perjalanan berikutnya!',
  'Baik, semua sudah beres. Makasih banyak ya Mas!',
  'Makasih bantuannya Mas, sukses terus stasiunnya!',
  'Oke Mas, terima kasih ya, hati-hati kerja sampai sore!',
  'Alhamdulillah tinggal naik kereta. Matur nuwun Mas!',
  'Jelas dan rapi tiketnya, makasih banyak ya Mas!',
  'Sip, terima kasih Mas! Semoga rezekinya lancar selalu.',
  'Mohon pamit ke peron dulu ya Mas, makasih banyak!',
];

export const CLOSING_THANKS_REGULAR: readonly string[] = [
  'Makasih banyak ya Mas andalan! Ketemu lagi minggu depan.',
  'Sip beres seperti biasa, sehat terus ya Mas jaganya!',
  'Selalu gercep kalau Mas yang jaga. Matur nuwun sanget!',
  'Tiket aman di saku, makasih banyak langganan baikku!',
  'Nggih Mas, nanti mampir lagi pas balik. Semangat kerjanya!',
  'Wah tidak pernah mengecewakan deh loket sini. Makasih Mas!',
  'Makasih ya Mas, titip salam buat petugas peron juga!',
  'Sudah hafal sama jadwal saya ya Mas, hehe. Matur nuwun!',
  'Beres lagi deh, hati-hati ya Mas sampai pergantian shift.',
  'Siap berangkat! Makasih banyak teman seperjalanan, Mas!',
];

export function pickClosingThanks(isRegular = false): string {
  if (isRegular) {
    return pickWithoutRecent('closing_regular', CLOSING_THANKS_REGULAR, 5);
  }
  return pickWithoutRecent('closing_general', CLOSING_THANKS_GENERAL, 10);
}

// ==================== 6. REAKSI COZY SAAT ADA KESALAHAN (+18 VARIASI) ====================

export type ErrorReactionCategory =
  | 'destination'
  | 'round_trip'
  | 'transit'
  | 'class_mode'
  | 'id_card'
  | 'quantity'
  | 'seat'
  | 'baggage'
  | 'departure'
  | 'change'
  | 'refund_amount'
  | 'stamp'
  | 'topup'
  | 'upgrade'
  | 'torn_bill'
  | 'counterfeit';

const ERROR_REACTIONS: Record<ErrorReactionCategory, ReadonlyArray<(detail: string) => string>> = {
  destination: [
    (d) => `Eh maaf Mas, kayaknya tujuan di tiket agak keliru nih, maksud saya ke ${d}.`,
    (d) => `Waduh Mas, stasiun tujuannya ketukar ya? Seharusnya ke ${d} lho.`,
  ],
  round_trip: [
    () => 'Sebentar Mas, ini tercetak sekali jalan saja ya? Tadi saya pesan tiket Pulang-Pergi (PP).',
    () => 'Maaf Mas, tiket baliknya belum ikut tercetak nih, saya pesannya PP.',
  ],
  transit: [
    () => 'Mas, jadwal atau stasiun transit terusan kayaknya belum pas jeda amannya nih.',
    () => 'Eh maaf Mas, rute transit sambungannya tolong dicek lagi ya biar tidak ketinggalan.',
  ],
  class_mode: [
    (d) => `Maaf Mas, kelas gerbongnya agak beda nih, tadi saya minta kelas ${d}.`,
    (d) => `Eh Mas, kayaknya kepencet kelas lain ya? Harusnya kelas ${d} nih.`,
  ],
  id_card: [
    (d) => `Mas, kartu identitas ${d} saya tadi belum sempat dicocokkan ya?`,
    (d) => `Maaf Mas, kategori tarif ${d}-nya perlu dicek kartu dulu biar tidak selisih.`,
  ],
  quantity: [
    (d) => `Sebentar Mas, jumlah tiketnya kurang pas nih, saya butuh ${d} lembar.`,
    (d) => `Eh maaf Mas, jumlah kursinya belum sesuai pesanan saya yang ${d} orang.`,
  ],
  seat: [
    () => 'Maaf Mas, posisi kursinya belum sesuai permintaan saya tadi di denah.',
    () => 'Eh Mas, boleh dicek ulang posisi kursinya? Tadi minta disesuaikan di denah.',
  ],
  baggage: [
    (d) => `Maaf Mas, soal kupon bagasi ekstra kayaknya belum pas (${d}).`,
    (d) => `Eh Mas, bawaan saya tadi tolong dicek lagi perlu kupon bagasi atau tidak (${d}).`,
  ],
  departure: [
    (d) => `Waduh Mas, jam berangkatnya agak meleset nih, saya maunya jam ${d}.`,
    (d) => `Maaf Mas, jadwal yang tercetak bukan jam ${d} seperti yang saya minta tadi.`,
  ],
  change: [
    (d) => `Eh maaf Mas, uang kembaliannya belum pas nih, hitungannya mestinya ${d}.`,
    (d) => `Sebentar Mas, kembaliannya selisih sedikit ya? Harusnya ${d} nih.`,
    (d) => `Maaf Mas, takut keliru hitung, uang kembalian pasnya itu ${d} ya.`,
  ],
  refund_amount: [
    (d) => `Maaf Mas, uang refund di nampan masih selisih nih, mestinya ${d}.`,
    (d) => `Eh Mas, potongan admin sudah dihitung belum? Dana kembalinya harusnya ${d}.`,
  ],
  stamp: [
    () => 'Eh Mas, tiketnya belum kena stempel pengesahan nih, takut ditahan di pintu gate.',
    () => 'Maaf Mas, kelupaan distempel ya tiketnya? Tolong dicap dulu sebelum saya jalan.',
  ],
  topup: [
    (d) => `Sebentar Mas, nominal top-up kartunya beda nih, tadi saya minta isi ${d}.`,
    (d) => `Maaf Mas, saldo yang masuk kayaknya bukan ${d} seperti pesanan saya.`,
  ],
  upgrade: [
    (d) => `Eh Mas, kelas upgrade-nya keliru pilih nih, saya maunya naik ke ${d}.`,
    (d) => `Maaf Mas, tujuan saya upgrade ke kelas ${d} lho, coba dicek lagi ya.`,
  ],
  torn_bill: [
    () => 'Oh iya Mas, ada 1 lembar uang sobek yang tadi keburu masuk laci ya, lain kali ditukar saja.',
    () => 'Catatan kecil ya Mas, tadi ada lembaran yang sobek belum sempat ditukar.',
  ],
  counterfeit: [
    () => 'Waduh hati-hati Mas, ada lembar Rp100.000 mencurigakan yang belum dicek sinar UV.',
    () => 'Catatan penting Mas: ada uang meragukan lolos masuk laci sebelum dicek lampu UV.',
  ],
};

export function pickCozyErrorReaction(category: ErrorReactionCategory, detail = ''): string {
  const pool = ERROR_REACTIONS[category];
  const fn = pickWithoutRecent(`err_${category}`, pool, 1);
  return fn(detail);
}
