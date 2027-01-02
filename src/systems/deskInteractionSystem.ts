import type { InteractiveTarget } from '../types/game';

/** Metadata label pendek 1 detik saat objek meja/ruangan di-tap atau di-hover */
export const INTERACTIVE_LABELS: Record<InteractiveTarget, string> = {
  monitor: 'Monitor Tiket',
  cash_drawer: 'Laci Uang',
  qris: 'Layar QRIS',
  stamp: 'Stempel Validasi',
  calendar: 'Kalender Meja',
  logbook: 'Buku Log Shift',
  ht_radio: 'Radio HT',
  mic_button: 'Mikrofon Pengumuman',
  desk_radio: 'Radio Meja Mini',
  lost_item: 'Barang Tertinggal',
  gift_snack: 'Oleh-oleh Pelanggan',
  coffee: 'Kopi/Teh Meja (Gratis)',
  water_bottle: 'Botol Air Putih (Gratis)',
  newspaper: 'Koran Pagi & TTS',
  tissue_box: 'Kotak Tisu Kaca',
  calculator: 'Kalkulator Mini',
  lanyard_badge: 'ID Card & Seragam',
  pencil_holder: 'Tempat Pensil & Klip',
  paper_roll: 'Rol Kertas Cadangan',
  rest_sign: 'Papan ISTIRAHAT (1 Jam)',
  fan: 'Kipas Angin Dinding',
  wipe_cloth: 'Kain Lap Kaca',
  cleaner: 'Petugas Kebersihan',
  station_cat: 'Kucing Stasiun',
  rating_board: 'Papan Rating Mingguan',
  desk_lamp: 'Lampu Meja',
  desk_snack: 'Camilan Meja',
  mini_shelf: 'Rak Miniatur Kereta',
  back_door: 'Pintu Keluar (Istirahat)',
  stall_jajan: 'Gerobak Jajan',
  stall_makan: 'Warung Makan',
  stall_bakso: 'Gerobak Bakso & Mie Ayam',
  stall_kelapa: 'Gerobak Es Kelapa Muda',
  desk_trinket: 'Pajangan Meja',
  return_door: 'Masuk Kembali ke Loket',
  waste_bin: 'Tempat Sampah Kertas',
  failed_ticket: 'Kertas Gagal Cetak',
  thermos: 'Termos Air Panas (Gratis)',
  sticky_note: 'Sticky Note Monitor',
  wall_switch: 'Sakelar Lampu Dinding',
  cheat_sheet: 'Buku Kode & Tarif',
  ink_bottle: 'Botol Tinta Stempel',
  personal_locker: 'Loker Pribadi',
  checkin_kiosk: 'Mesin Check-in Mandiri',
  route_map_board: 'Peta Jalur Kereta',
  rest_bench: 'Bangku Istirahat Luar',
  roadside_bench: 'Bangku Taman Pinggir Jalan',
  ojek_driver: 'Abang Ojek Pangkalan',
  parking_guard: 'Satpam Parkir Stasiun',
  outdoor_cat: 'Kucing Kampung Gerobak',
  window_blind: 'Tirai Kisi Jendela',
  queue_bell: 'Bel Panggil Berikutnya',
  printer_lid: 'Tutup Printer Tiket',
  click_pen: 'Pulpen Klik',
  wall_clock: 'Jam Dinding Stasiun',
  ht_mute: 'Senyapkan Statik HT',
  desk_crumbs: 'Noda & Remah Meja',
  outdoor_notice_board: 'Papan Pengumuman Luar',
};

export interface MiniTtsPuzzle {
  id: string;
  title: string;
  entries: Array<{
    number: number;
    direction: 'Mendatar' | 'Menurun';
    clue: string;
    answer: string; // Uppercase, no spaces
    hint: string;
  }>;
}

export const MINI_TTS_PUZZLES: MiniTtsPuzzle[] = [
  {
    id: 'tts_jawa_barat',
    title: 'Edisi Pagi: Kota & Jalur Jawa',
    entries: [
      {
        number: 1,
        direction: 'Mendatar',
        clue: 'Kota kembang berhawa sejuk di Jawa Barat (7 huruf)',
        answer: 'BANDUNG',
        hint: 'B _ N _ U _ G',
      },
      {
        number: 2,
        direction: 'Menurun',
        clue: 'Kereta api legendaris rute Jakarta–Yogyakarta (5 huruf)',
        answer: 'TAKSAKA'.slice(0, 7) === 'TAKSAKA' ? 'ARGO' : 'ARGO',
        hint: 'A _ G _',
      },
    ],
  },
  {
    id: 'tts_jawa_tengah',
    title: 'Edisi Siang: Stasiun & Budaya',
    entries: [
      {
        number: 1,
        direction: 'Mendatar',
        clue: 'Kota lumpia yang terkenal dengan stasiun Tawang (8 huruf)',
        answer: 'SEMARANG',
        hint: 'S _ M _ R _ N _',
      },
      {
        number: 2,
        direction: 'Menurun',
        clue: 'Julukan untuk kota batik di selatan Jawa Tengah (4 huruf)',
        answer: 'SOLO',
        hint: 'S _ L _',
      },
    ],
  },
  {
    id: 'tts_stasiun_lokal',
    title: 'Edisi Sore: Istilah Perkeretaapian',
    entries: [
      {
        number: 1,
        direction: 'Mendatar',
        clue: 'Tempat penumpang menunggu kedatangan kereta (5 huruf)',
        answer: 'PERON',
        hint: 'P _ R _ N',
      },
      {
        number: 2,
        direction: 'Menurun',
        clue: 'Pengemudi utama lokomotif kereta api (7 huruf)',
        answer: 'MASINIS',
        hint: 'M _ S _ N _ S',
      },
    ],
  },
  {
    id: 'tts_jawa_timur',
    title: 'Edisi Akhir Pekan: Jalur Timur',
    entries: [
      {
        number: 1,
        direction: 'Mendatar',
        clue: 'Kota apel & udara sejuk di Jawa Timur (6 huruf)',
        answer: 'MALANG',
        hint: 'M _ L _ N _',
      },
      {
        number: 2,
        direction: 'Menurun',
        clue: 'Kota pahlawan ujung timur jalur pantura Jawa (8 huruf)',
        answer: 'SURABAYA',
        hint: 'S _ R _ B _ Y _',
      },
    ],
  },
];

// Normalize entry 2 in puzzle 1 so clue matches answer accurately
MINI_TTS_PUZZLES[0].entries[1] = {
  number: 2,
  direction: 'Menurun',
  clue: 'Awalan nama kereta api cepat eksekutif Indonesia (4 huruf)',
  answer: 'ARGO',
  hint: 'A _ G _',
};

export function pickRandomTtsPuzzle(excludeId?: string): MiniTtsPuzzle {
  const pool = excludeId
    ? MINI_TTS_PUZZLES.filter((p) => p.id !== excludeId)
    : MINI_TTS_PUZZLES;
  const src = pool.length > 0 ? pool : MINI_TTS_PUZZLES;
  return src[Math.floor(Math.random() * src.length)];
}

export function getInteractiveLabel(target: InteractiveTarget): string {
  return INTERACTIVE_LABELS[target] ?? '';
}

/** Cek apakah objek beserta seluruh parent-nya benar-benar visible di scene */
export function isObjectChainVisible(obj: { visible: boolean; parent: unknown } | null): boolean {
  let cur: { visible: boolean; parent: unknown } | null = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = (cur.parent as { visible: boolean; parent: unknown } | null) ?? null;
  }
  return true;
}

/** Target besar/latar yang prioritasnya lebih rendah daripada properti kecil di atas meja */
const LOW_PRIORITY_TARGETS = new Set<InteractiveTarget>([
  'monitor',
  'cash_drawer',
  'qris',
  'fan',
  'back_door',
  'waste_bin',
]);

/** Pilih target interaktif sekaligus intersection Raycaster-nya paling akurat */
export function pickPrioritizedIntersection<
  T extends {
    distance: number;
    object: { visible: boolean; parent: unknown; userData: Record<string, unknown> };
  },
>(hits: T[]): { target: InteractiveTarget; hit: T } | null {
  let firstVisible: { target: InteractiveTarget; hit: T; dist: number } | null = null;

  for (let i = 0; i < hits.length; i += 1) {
    const h = hits[i];
    if (!isObjectChainVisible(h.object)) continue;
    const t = h.object.userData.interactiveTarget as InteractiveTarget | undefined;
    if (!t) continue;

    if (!firstVisible) {
      firstVisible = { target: t, hit: h, dist: h.distance };
    }
    if (t === 'personal_locker' && h.distance - firstVisible.dist <= 0.5) {
      return { target: 'personal_locker', hit: h };
    }
    if (!LOW_PRIORITY_TARGETS.has(t)) {
      // If a small desk prop is near the front hit (within 0.42 m), prioritize it!
      if (firstVisible && h.distance - firstVisible.dist <= 0.42) {
        return { target: t, hit: h };
      }
      break;
    }
  }

  return firstVisible ? { target: firstVisible.target, hit: firstVisible.hit } : null;
}

/** Pilih target interaktif paling akurat dari daftar hasil Raycaster */
export function pickPrioritizedHit(
  hits: Array<{
    distance: number;
    object: { visible: boolean; parent: unknown; userData: Record<string, unknown> };
  }>,
): InteractiveTarget | null {
  return pickPrioritizedIntersection(hits)?.target ?? null;
}
