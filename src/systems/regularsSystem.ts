import type {
  RegularId,
  RegularProfile,
  RegularRelation,
  ShiftType,
  StationId,
} from '../types/game';

export const REGULAR_PROFILES: RegularProfile[] = [
  {
    id: 'pegawai',
    name: 'Bapak Budi (Pegawai)',
    roleLabel: 'Komuter Kantor',
    preferredShift: 'pagi',
    preferredStationCode: 'YKT',
    preferredClass: 'Bisnis',
    preferredCategory: 'umum',
    giftLabel: 'Gorengan Hangat',
    greetings: [
      'Sugeng enjang Mas, seperti biasa ngejar kereta pagi.',
      'Pagi Mas! Ngopi dulu biar semangat jaganya.',
    ],
    gossipLines: [
      'Katanya minggu depan gerbong baru bakal lewat jalur sini lho.',
      'Untung loketnya cepat, bos saya lagi rajin absen pagi.',
    ],
    appearance: {
      skinColor: 0xd8a882,
      shirtColor: 0x2f5a78, // kemeja biru dinas khas
      pantsColor: 0x242a30,
      hairColor: 0x1b1715,
      bagColor: 0x453224,
      hatColor: null,
      hasBag: true,
      heightScale: 1.03,
      isHijab: false,
      hijabColor: 0x2f4f45,
      seed: 1001,
      hasGlasses: true,
      regularId: 'pegawai',
    },
  },
  {
    id: 'mahasiswa',
    name: 'Dimas (Mahasiswa Rantau)',
    roleLabel: 'Langganan Akhir Pekan',
    preferredShift: 'any',
    preferredStationCode: 'LPN',
    preferredClass: 'Ekonomi',
    preferredCategory: 'pelajar',
    giftLabel: 'Kopi Sachet Susu',
    greetings: [
      'Permisi Mas! Biasa, tiket rantau hemat buat balik kampus.',
      'Halo Mas penjaga loket, akhirnya libur juga nih.',
    ],
    gossipLines: [
      'Dosen lagi baik, kelas sore dibatalin jadi bisa pulang lebih awal.',
      'Di stasiun sebelah baksonya lagi viral, Mas.',
    ],
    appearance: {
      skinColor: 0xe6bc98,
      shirtColor: 0xa44b39, // jaket almamater/flanel merah bata
      pantsColor: 0x353b42,
      hairColor: 0x241c17,
      bagColor: 0x2e453b,
      hatColor: 0x22362e,
      hasBag: true,
      heightScale: 0.99,
      isHijab: false,
      hijabColor: 0x3b4d63,
      seed: 1002,
      regularId: 'mahasiswa',
    },
  },
  {
    id: 'pedagang',
    name: 'Ibu Sari (Pedagang)',
    roleLabel: 'Penjual Pasar Pagi',
    preferredShift: 'pagi',
    preferredStationCode: 'WTS',
    preferredClass: 'Ekonomi',
    preferredCategory: 'umum',
    giftLabel: 'Kue Lapis Pasar',
    greetings: [
      'Sugeng enjang Mas, dagangan sudah siap di keranjang.',
      'Permisi Mas, ini tadi lewat pasar sekalian nyapa.',
    ],
    gossipLines: [
      'Cabai lagi turun harga sedikit, lumayan buat ibu-ibu di peron.',
      'Tadi pagi kereta dari Barat lumayan ramai pedagang juga.',
    ],
    appearance: {
      skinColor: 0xcf9b73,
      shirtColor: 0x7c5338, // kebaya/batik cokelat hangat
      pantsColor: 0x3b322b,
      hairColor: 0x1e1916,
      bagColor: 0x8f6b47,
      hatColor: null,
      hasBag: false,
      hasBasket: true,
      heightScale: 0.95,
      isHijab: true,
      hijabColor: 0xc49a5c, // kerudung krem kunyit khas
      seed: 1003,
      regularId: 'pedagang',
    },
  },
  {
    id: 'nenek',
    name: 'Mbah Yatmi (Lansia)',
    roleLabel: 'Langganan Tarif Lansia',
    preferredShift: 'any',
    preferredStationCode: 'KTA',
    preferredClass: 'Bisnis',
    preferredCategory: 'lansia',
    giftLabel: 'Pisang Rebus Hangat',
    greetings: [
      'Sugeng siang Nak, Mbah mau nengok cucu. Minta dekat pintu ya.',
      'Permisi Nak, ini kartu lansia Mbah biar tidak lupa.',
    ],
    gossipLines: [
      'Dari dulu stasiun ini paling adem kalau sore-sore.',
      'Terima kasih ya Nak, selalu sabar melayani Mbah.',
    ],
    appearance: {
      skinColor: 0xd9b08e,
      shirtColor: 0x5c7356, // baju hijau lembut
      pantsColor: 0x3a3632,
      hairColor: 0x9b9995, // rambut uban
      bagColor: 0x6b4f3a,
      hatColor: null,
      hasBag: true,
      hasGlasses: true,
      heightScale: 0.90,
      isHijab: true,
      hijabColor: 0xe6dfd0,
      seed: 1004,
      regularId: 'nenek',
    },
  },
];

export function createInitialRegularRelations(): Record<RegularId, RegularRelation> {
  return {
    pegawai: { id: 'pegawai', visits: 0, affinity: 0, level: 1, lastGiftDay: 0 },
    mahasiswa: { id: 'mahasiswa', visits: 0, affinity: 0, level: 1, lastGiftDay: 0 },
    pedagang: { id: 'pedagang', visits: 0, affinity: 0, level: 1, lastGiftDay: 0 },
    nenek: { id: 'nenek', visits: 0, affinity: 0, level: 1, lastGiftDay: 0 },
  };
}

export function getRegularById(id: RegularId): RegularProfile {
  return REGULAR_PROFILES.find((r) => r.id === id) ?? REGULAR_PROFILES[0];
}

export function pickRegularForMoment(
  shift: ShiftType,
  dayName: string,
  currentMinutes: number,
): RegularProfile | null {
  const isWeekend = dayName === 'Sabtu' || dayName === 'Minggu';
  const roll = Math.random();
  // ~26% chance of spawning a regular passenger when conditions match nicely
  if (roll > 0.28) return null;

  const candidates = REGULAR_PROFILES.filter((r) => {
    if (r.id === 'pegawai') {
      return shift === 'pagi' && currentMinutes <= 540;
    }
    if (r.id === 'mahasiswa') {
      return isWeekend || Math.random() < 0.45;
    }
    if (r.id === 'pedagang') {
      return shift === 'pagi';
    }
    return true;
  });

  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function calculateAffinityLevel(affinity: number): number {
  if (affinity >= 80) return 5;
  if (affinity >= 55) return 4;
  if (affinity >= 32) return 3;
  if (affinity >= 14) return 2;
  return 1;
}

export function updateRegularRelationAfterService(
  current: Record<RegularId, RegularRelation>,
  id: RegularId,
  accuracyPercent: number,
): {
  next: Record<RegularId, RegularRelation>;
  leveledUp: boolean;
  newLevel: number;
} {
  const prev = current[id] ?? { id, visits: 0, affinity: 0, level: 1, lastGiftDay: 0 };
  const gain = accuracyPercent === 100 ? 10 : accuracyPercent >= 75 ? 6 : 3;
  const affinity = prev.affinity + gain;
  const newLevel = calculateAffinityLevel(affinity);
  return {
    next: {
      ...current,
      [id]: {
        ...prev,
        visits: prev.visits + 1,
        affinity,
        level: newLevel,
      },
    },
    leveledUp: newLevel > prev.level,
    newLevel,
  };
}

export function getRegionalGiftForStation(
  stationId: StationId = 'pinggiran',
  fallbackGift = 'Gorengan Hangat',
): string {
  const regionalPool: Record<StationId, string[]> = {
    pinggiran: ['Getuk Lindri Desa', 'Kue Lapis Pasar', 'Pisang Rebus Hangat'],
    menengah: ['Bakpia Pathok Hangat', 'Wingko Babat Kelapa', 'Serabi Solo Manis'],
    hub: ['Lumpia Rebung Semarang', 'Tahu Petis Kota', 'Mochi Wijen Hangat'],
  };
  const choices = regionalPool[stationId];
  if (!choices || choices.length === 0) return fallbackGift;
  return Math.random() < 0.6
    ? choices[Math.floor(Math.random() * choices.length)]
    : fallbackGift;
}

export interface GreetingCardDef {
  id: string;
  regularId: RegularId;
  senderName: string;
  roleLabel: string;
  unlockLevel: number;
  stampTitle: string;
  accentColor: string;
  quote: string;
  message: string;
}

export const GREETING_CARD_DEFS: GreetingCardDef[] = [
  {
    id: 'card_pegawai_lv2',
    regularId: 'pegawai',
    senderName: 'Bapak Budi',
    roleLabel: 'Komuter Kantor',
    unlockLevel: 2,
    stampTitle: 'Cap Sahabat Komuter',
    accentColor: '#2f5a78',
    quote: '“Loket buka tepat waktu itu penyelamat absensi pagi!”',
    message:
      'Terima kasih Mas sudah selalu sigap melayani rombongan pekerja pagi. Kopinya jangan sampai dingin ya.',
  },
  {
    id: 'card_pegawai_lv4',
    regularId: 'pegawai',
    senderName: 'Bapak Budi',
    roleLabel: 'Komuter Senior',
    unlockLevel: 4,
    stampTitle: 'Cap Bintang KRL Pagi',
    accentColor: '#1e3f5a',
    quote: '“Kalau Mas yang jaga, antrean sepanjang apa pun pasti beres.”',
    message:
      'Saya dan teman-teman kantor selalu tenang kalau lihat wajah Mas di balik kaca loket. Sehat selalu!',
  },
  {
    id: 'card_mahasiswa_lv2',
    regularId: 'mahasiswa',
    senderName: 'Dimas',
    roleLabel: 'Mahasiswa Rantau',
    unlockLevel: 2,
    stampTitle: 'Cap Tiket Rantau Hemat',
    accentColor: '#a44b39',
    quote: '“Diskon pelajar = penyelamat anak kos akhir bulan.”',
    message:
      'Makasih banyak Mas! Berkat saran kursi ekonominya, ongkos pulang kampung kemarin masih sisa buat beli mi ayam.',
  },
  {
    id: 'card_mahasiswa_lv4',
    regularId: 'mahasiswa',
    senderName: 'Dimas',
    roleLabel: 'Alumni Langganan',
    unlockLevel: 4,
    stampTitle: 'Cap Wisuda Jalur Selatan',
    accentColor: '#7d3425',
    quote: '“Skripsi kelar, tapi tetap kangen sapaan hangat loket ini.”',
    message:
      'Sebentar lagi saya lulus, Mas. Kartu ini kenang-kenangan dari perjalanan naik kereta selama kuliah!',
  },
  {
    id: 'card_pedagang_lv2',
    regularId: 'pedagang',
    senderName: 'Ibu Sari',
    roleLabel: 'Penjual Pasar Pagi',
    unlockLevel: 2,
    stampTitle: 'Cap Keranjang Pasar',
    accentColor: '#7c5338',
    quote: '“Rezeki lancar kalau mengawali pagi dengan senyuman.”',
    message:
      'Terima kasih ya Nak selalu bantu atur bagasi keranjang Ibu dengan rapi tanpa buru-buru.',
  },
  {
    id: 'card_pedagang_lv4',
    regularId: 'pedagang',
    senderName: 'Ibu Sari',
    roleLabel: 'Langganan Setia Pasar',
    unlockLevel: 4,
    stampTitle: 'Cap Kue Lapis Emas',
    accentColor: '#5c3c26',
    quote: '“Jangan lupa makan siang, loket butuh petugas yang bugar.”',
    message:
      'Ibu doakan semoga kariernya makin naik pangkat dan stasiun ini selalu ramai berkah.',
  },
  {
    id: 'card_nenek_lv2',
    regularId: 'nenek',
    senderName: 'Mbah Yatmi',
    roleLabel: 'Langganan Tarif Lansia',
    unlockLevel: 2,
    stampTitle: 'Cap Kursi Dekat Pintu',
    accentColor: '#5c7356',
    quote: '“Anak muda yang sabar pada orang tua itu tinggi budinya.”',
    message:
      'Terima kasih sudah selalu memilihkan kursi dekat pintu biar Mbah tidak jauh berjalan di dalam gerbong.',
  },
  {
    id: 'card_nenek_lv4',
    regularId: 'nenek',
    senderName: 'Mbah Yatmi',
    roleLabel: 'Nenek Kesayangan Stasiun',
    unlockLevel: 4,
    stampTitle: 'Cap Doa Hangat Mbah',
    accentColor: '#3f5439',
    quote: '“Cucu Mbah titip salam buat Mas penjaga loket yang baik.”',
    message:
      'Setiap pulang menengok cucu, Mbah selalu cerita betapa ramahnya petugas stasiun ini. Tetap jaga kesehatan ya Nak.',
  },
];

export function syncUnlockedGreetingCards(
  relations: Record<RegularId, RegularRelation>,
  existingCardIds: string[],
): {
  nextCardIds: string[];
  newlyUnlocked: GreetingCardDef[];
} {
  const existingSet = new Set(existingCardIds);
  const newlyUnlocked: GreetingCardDef[] = [];
  for (const card of GREETING_CARD_DEFS) {
    const rel = relations[card.regularId];
    if (rel && rel.level >= card.unlockLevel && !existingSet.has(card.id)) {
      existingSet.add(card.id);
      newlyUnlocked.push(card);
    }
  }
  return {
    nextCardIds: Array.from(existingSet),
    newlyUnlocked,
  };
}

