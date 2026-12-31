import type {
  AchievementDef,
  CareerRank,
  JournalStats,
  SaveData,
  StationId,
  StationVariantInfo,
  WeatherType,
} from '../types/game';
import { getRankIndex } from './careerSystem';

export const STATION_VARIANTS: StationVariantInfo[] = [
  {
    id: 'pinggiran',
    name: 'Stasiun Sukamaju',
    code: 'SKM',
    subtitle: 'Kereta Api Lokal & Regional',
    minRank: 'Magang',
    description: 'Stasiun pinggiran paling tenang dengan pepohonan, perbukitan hijau, dan satu jalur rel utama.',
    trafficMultiplier: 1.0,
    elevationLabel: '+ 28 m dpl  ·  SKM',
  },
  {
    id: 'menengah',
    name: 'Stasiun Kartasura Baru',
    code: 'KTB',
    subtitle: 'Komuter & Regional Ramai',
    minRank: 'Petugas Senior',
    description: 'Lebih ramai komuter pagi, papan jadwal penuh, serta latar kota menengah dan dua jalur rel.',
    trafficMultiplier: 1.18,
    elevationLabel: '+ 84 m dpl  ·  KTB',
  },
  {
    id: 'hub',
    name: 'Stasiun Besar Sentral',
    code: 'SBS',
    subtitle: 'Hub Utama Jawa',
    minRank: 'Supervisor Loket',
    description: 'Ruang loket lebih modern, jendela lebih lebar, dan banyak jalur rel melintas di luar.',
    trafficMultiplier: 1.32,
    elevationLabel: '+ 112 m dpl  ·  SBS',
  },
];

export function getStationVariant(id: StationId): StationVariantInfo {
  return STATION_VARIANTS.find((s) => s.id === id) ?? STATION_VARIANTS[0];
}

export function isStationUnlocked(id: StationId, rank: CareerRank): boolean {
  const variant = getStationVariant(id);
  return getRankIndex(rank) >= getRankIndex(variant.minRank);
}

export function createEmptyJournalStats(): JournalStats {
  return {
    routeCounts: {},
    weatherCounts: { cerah: 0, mendung: 0, hujan: 0 },
    perfectShifts: 0,
    mudikShifts: 0,
    lostFoundReturned: 0,
    regularsServed: 0,
    flawlessChangeMonths: 0,
    monthHadChangeError: false,
    lastTrackedMonth: 1,
    giftsReceived: 0,
    groupTicketsServed: 0,
    roundTripTicketsServed: 0,
    connectingTicketsServed: 0,
    classUpgradesServed: 0,
    baggageCouponsIssued: 0,
    priorityPassengersServed: 0,
    priorityPoints: 0,
    tornBillsCaught: 0,
    tornBillsMissed: 0,
    counterfeitCaught: 0,
    counterfeitMissed: 0,
    wrongCounterHelped: 0,
    incidentsHandled: 0,
    glassWipesDone: 0,
    cleanerGreetings: 0,
    coworkerChats: 0,
    inspectionsPassed: 0,
    catFedCount: 0,
    lostPersonsReunited: 0,
    quizCorrect: 0,
    quizAnswered: 0,
    snacksEnjoyed: 0,
    photosTaken: 0,
    touristsServed: 0,
    specialEventsExperienced: 0,
    goShowServed: 0,
    studyToursServed: 0,
    platformSafetyReports: 0,
  };
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_shift',
    title: 'Hari Pertama di Loket',
    description: 'Menyelesaikan minimal 1 shift pelayanan.',
  },
  {
    id: 'sahabat_penumpang',
    title: 'Sahabat Penumpang',
    description: 'Melayani pelanggan tetap sebanyak 5 kali.',
  },
  {
    id: 'penemu_budiman',
    title: 'Penemu Budiman',
    description: 'Mengembalikan minimal 1 barang Lost & Found ke pemiliknya.',
  },
  {
    id: 'pejuang_mudik',
    title: 'Pejuang Arus Mudik',
    description: 'Menuntaskan shift saat musim event ramai (Lebaran/Natal).',
  },
  {
    id: 'anti_salah_kembalian',
    title: 'Anti Salah Kembalian 1 Bulan',
    description: 'Menuntaskan 1 bulan penuh tanpa satu pun salah hitung kembalian.',
  },
  {
    id: 'kolektor_100_tiket',
    title: 'Juru Tiket Andal',
    description: 'Menjual total 50 tiket lokal atau lebih.',
  },
  {
    id: 'penikmat_hujan',
    title: 'Penikmat Hujan Sore',
    description: 'Bertugas saat cuaca hujan di luar kaca loket.',
  },
  {
    id: 'senior_rank',
    title: 'Karier Menanjak',
    description: 'Mencapai pangkat Petugas Senior atau lebih tinggi.',
  },
  {
    id: 'sahabat_prioritas',
    title: 'Loket Ramah Prioritas',
    description: 'Melayani 3 penumpang prioritas (lansia, ibu hamil, atau disabilitas).',
  },
  {
    id: 'master_rombongan',
    title: 'Ahli Tiket Rombongan',
    description: 'Menuntaskan 3 pemesanan tiket rombongan keluarga (3–6 kursi).',
  },
  {
    id: 'penjaga_uang_layak',
    title: 'Teliti Uang Tunai',
    description: 'Berhasil meminta ganti uang sobek dengan sopan sebanyak 2 kali.',
  },
  {
    id: 'detektif_uv',
    title: 'Mata Elang Sinar UV',
    description: 'Mendeteksi uang Rp100.000 palsu dengan senter UV.',
  },
  {
    id: 'penunjuk_jalan_ramah',
    title: 'Pemandu Ramah Loket',
    description: 'Mengarahkan 3 penumpang salah antre dengan sopan.',
  },
  {
    id: 'siaga_operasional',
    title: 'Sigap Gangguan Stasiun',
    description: 'Menangani 3 situasi dinamis atau gangguan operasional.',
  },
  {
    id: 'sahabat_kucing',
    title: 'Sahabat Kucing Stasiun',
    description: 'Memberi makan atau mengelus kucing stasiun sebanyak 3 kali.',
  },
  {
    id: 'pemandu_lokal',
    title: 'Ensiklopedia Stasiun',
    description: 'Menjawab benar 2 pertanyaan pengetahuan lokal penumpang.',
  },
  {
    id: 'loket_teladan',
    title: 'Loket Teladan Kepala Stasiun',
    description: 'Lulus inspeksi kebersihan & kerapian dari Kepala Stasiun.',
  },
];

export function evaluateUnlockedAchievements(save: {
  totalShiftsCompleted: number;
  totalTicketsSold: number;
  careerRank: CareerRank;
  journalStats: JournalStats;
  alreadyUnlocked: string[];
}): string[] {
  const unlocked = new Set(save.alreadyUnlocked);
  if (save.totalShiftsCompleted >= 1) unlocked.add('first_shift');
  if (save.journalStats.regularsServed >= 5) unlocked.add('sahabat_penumpang');
  if (save.journalStats.lostFoundReturned >= 1) unlocked.add('penemu_budiman');
  if (save.journalStats.mudikShifts >= 1) unlocked.add('pejuang_mudik');
  if (save.journalStats.flawlessChangeMonths >= 1) unlocked.add('anti_salah_kembalian');
  if (save.totalTicketsSold >= 50) unlocked.add('kolektor_100_tiket');
  if (save.journalStats.weatherCounts.hujan >= 1) unlocked.add('penikmat_hujan');
  if (getRankIndex(save.careerRank) >= getRankIndex('Petugas Senior')) {
    unlocked.add('senior_rank');
  }
  if ((save.journalStats.priorityPassengersServed ?? 0) >= 3) {
    unlocked.add('sahabat_prioritas');
  }
  if ((save.journalStats.groupTicketsServed ?? 0) >= 3) {
    unlocked.add('master_rombongan');
  }
  if ((save.journalStats.tornBillsCaught ?? 0) >= 2) {
    unlocked.add('penjaga_uang_layak');
  }
  if ((save.journalStats.counterfeitCaught ?? 0) >= 1) {
    unlocked.add('detektif_uv');
  }
  if ((save.journalStats.wrongCounterHelped ?? 0) >= 3) {
    unlocked.add('penunjuk_jalan_ramah');
  }
  if ((save.journalStats.incidentsHandled ?? 0) >= 3) {
    unlocked.add('siaga_operasional');
  }
  if ((save.journalStats.catFedCount ?? 0) >= 3) {
    unlocked.add('sahabat_kucing');
  }
  if ((save.journalStats.quizCorrect ?? 0) >= 2) {
    unlocked.add('pemandu_lokal');
  }
  if ((save.journalStats.inspectionsPassed ?? 0) >= 1) {
    unlocked.add('loket_teladan');
  }
  return Array.from(unlocked);
}

export function getFavoriteRoute(journal: JournalStats): string {
  const entries = Object.entries(journal.routeCounts);
  if (entries.length === 0) return 'Belum ada data';
  entries.sort((a, b) => b[1] - a[1]);
  return `${entries[0][0]} (${entries[0][1]}×)`;
}

export function getMostCommonWeather(journal: JournalStats): string {
  const map: Array<[WeatherType, string]> = [
    ['cerah', 'Cerah'],
    ['mendung', 'Mendung'],
    ['hujan', 'Hujan'],
  ];
  let best: [WeatherType, string] = map[0];
  let max = -1;
  for (const pair of map) {
    const count = journal.weatherCounts[pair[0]] ?? 0;
    if (count > max) {
      max = count;
      best = pair;
    }
  }
  return max > 0 ? best[1] : 'Cerah';
}

export function getTransferOffersForRank(save: SaveData): StationVariantInfo[] {
  return STATION_VARIANTS.filter((s) => isStationUnlocked(s.id, save.careerRank));
}
