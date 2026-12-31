import type {
  CustomizationState,
  KeychainItem,
  LanyardColorDef,
  StickerItem,
  UniformThemeDef,
  WatchStyleDef,
} from '../types/game';

export const UNIFORM_THEMES: UniformThemeDef[] = [
  {
    id: 'putih_biru',
    name: 'Putih-Biru Klasik',
    price: 0,
    sleeveHex: 0xeaf0f6,
    cuffHex: 0x26486b,
    pattern: 'solid',
    previewBg: '#eaf0f6',
    previewAccent: '#26486b',
  },
  {
    id: 'krem_kasual',
    name: 'Krem Kasual',
    price: 85000,
    sleeveHex: 0xe5d3b3,
    cuffHex: 0x7c5a37,
    pattern: 'solid',
    previewBg: '#e5d3b3',
    previewAccent: '#7c5a37',
  },
  {
    id: 'batik_kerja',
    name: 'Batik Kerja',
    price: 165000,
    sleeveHex: 0x8b522c,
    cuffHex: 0x3b2618,
    pattern: 'batik',
    previewBg: '#8b522c',
    previewAccent: '#e2ba70',
  },
  {
    id: 'hijau_stasiun',
    name: 'Hijau Stasiun',
    price: 120000,
    sleeveHex: 0x2d5e48,
    cuffHex: 0xd4a44a,
    pattern: 'solid',
    previewBg: '#2d5e48',
    previewAccent: '#d4a44a',
  },
];

export const LANYARD_COLORS: LanyardColorDef[] = [
  { id: 'hijau', name: 'Hijau Zamrud', price: 0, hex: 0x2b7352, cssColor: '#2b7352' },
  { id: 'biru', name: 'Biru Komuter', price: 25000, hex: 0x2c5a8a, cssColor: '#2c5a8a' },
  { id: 'emas', name: 'Emas Kuningan', price: 45000, hex: 0xc58a2c, cssColor: '#c58a2c' },
  { id: 'merah', name: 'Merah Merdeka', price: 35000, hex: 0xa83b32, cssColor: '#a83b32' },
];

export const WATCH_STYLES: WatchStyleDef[] = [
  { id: 'none', name: 'Polos', price: 0, strapHex: 0x3a322c, faceHex: 0xf4efe4 },
  {
    id: 'klasik_kulit',
    name: 'Jam Kulit Klasik',
    price: 95000,
    strapHex: 0x6b4326,
    faceHex: 0xf7efdc,
  },
  {
    id: 'digital_hitam',
    name: 'Digital Retro',
    price: 75000,
    strapHex: 0x222628,
    faceHex: 0x4b7063,
  },
  {
    id: 'gelang_kayu',
    name: 'Gelang Kayu Jati',
    price: 40000,
    strapHex: 0x8f5d32,
    faceHex: 0xb9854c,
  },
];

export const STICKER_CATALOG: StickerItem[] = [
  {
    id: 'stk_loko_vintage',
    name: 'Stiker Loko Vintage',
    label: 'BB204',
    price: 30000,
    target: 'monitor',
    accentColor: '#c58a2c',
  },
  {
    id: 'stk_rute_pantai',
    name: 'Stiker Rute Pesisir',
    label: 'PESISIR',
    price: 35000,
    target: 'monitor',
    accentColor: '#2c6f94',
  },
  {
    id: 'stk_kopi_pagi',
    name: 'Stiker Kopi Pagi',
    label: 'KOPI',
    price: 25000,
    target: 'drawer',
    accentColor: '#7a4b2a',
  },
  {
    id: 'stk_senyum',
    name: 'Stiker Senyum Ramah',
    label: 'RAMAH',
    price: 0,
    target: 'drawer',
    accentColor: '#2b7352',
    unlockAchievementId: 'sahabat_kucing',
  },
];

export const KEYCHAIN_CATALOG: KeychainItem[] = [
  {
    id: 'kc_loko',
    name: 'Gantungan Mini Loko',
    price: 45000,
    colorHex: 0xc58a2c,
    shape: 'loko',
  },
  {
    id: 'kc_tiket',
    name: 'Gantungan Tiket Retro',
    price: 35000,
    colorHex: 0x2b7352,
    shape: 'tiket',
  },
  {
    id: 'kc_bintang',
    name: 'Gantungan Bintang Peron',
    price: 55000,
    colorHex: 0xd9a845,
    shape: 'bintang',
  },
];

export function createInitialCustomization(): CustomizationState {
  return {
    uniformId: 'putih_biru',
    lanyardId: 'hijau',
    watchId: 'none',
    ownedUniforms: ['putih_biru'],
    ownedLanyards: ['hijau'],
    ownedWatches: ['none'],
    ownedStickers: [],
    activeStickers: [],
    ownedKeychains: [],
    activeKeychainId: null,
  };
}

export function getUniformTheme(id: string): UniformThemeDef {
  return UNIFORM_THEMES.find((u) => u.id === id) ?? UNIFORM_THEMES[0];
}

export function getLanyardDef(id: string): LanyardColorDef {
  return LANYARD_COLORS.find((l) => l.id === id) ?? LANYARD_COLORS[0];
}

export function getWatchDef(id: string): WatchStyleDef {
  return WATCH_STYLES.find((w) => w.id === id) ?? WATCH_STYLES[0];
}

export function getKeychainDef(id: string | null): KeychainItem | null {
  if (!id) return null;
  return KEYCHAIN_CATALOG.find((k) => k.id === id) ?? null;
}
