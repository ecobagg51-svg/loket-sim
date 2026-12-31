import type { DeskSnackDef, SnackTypeId } from '../types/game';

export const DESK_SNACKS: DeskSnackDef[] = [
  {
    id: 'teh_manis',
    name: 'Teh Manis Hangat',
    price: 8000,
    moodBoost: 12,
    description: 'Segelas teh melati hangat untuk menemani antrean pagi atau hujan.',
  },
  {
    id: 'gorengan',
    name: 'Gorengan Hangat',
    price: 12000,
    moodBoost: 16,
    description: 'Piring kecil tahu & pisang goreng renyah di sudut meja.',
  },
  {
    id: 'roti_bakar',
    name: 'Roti Bakar / Manis',
    price: 15000,
    moodBoost: 20,
    description: 'Roti panggang mentega hangat untuk memulihkan energi kerja.',
  },
];

export function createInitialSnackStock(): Record<SnackTypeId, number> {
  return {
    teh_manis: 1,
    gorengan: 0,
    roti_bakar: 0,
  };
}

export function getSnackDef(id: SnackTypeId): DeskSnackDef {
  return DESK_SNACKS.find((s) => s.id === id) ?? DESK_SNACKS[0];
}
