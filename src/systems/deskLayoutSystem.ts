import type {
  DeskSlotId,
  DeskSlotPlacement,
  DeskSlotsMap,
  DeskSlotZone,
  DeskTrinketId,
} from '../types/game';
import { DESK_TRINKETS } from './deskTrinketSystem';

export interface DeskSlotDefinition {
  slotId: DeskSlotId;
  label: string;
  shortLabel: string;
  zone: DeskSlotZone;
  position: [number, number, number];
  baseRotationY: number;
  allowedCategories?: string[];
}

export const DESK_SLOTS: readonly DeskSlotDefinition[] = [
  {
    slotId: 'left-1',
    label: 'Meja Kiri Belakang',
    shortLabel: 'Kiri 1',
    zone: 'desk-left',
    position: [-1.53, 0.88, -0.38],
    baseRotationY: 0.42,
  },
  {
    slotId: 'left-2',
    label: 'Meja Kiri Depan',
    shortLabel: 'Kiri 2',
    zone: 'desk-left',
    position: [-1.51, 0.88, 0.01],
    baseRotationY: 0.48,
  },
  {
    slotId: 'right-1',
    label: 'Meja Kanan Tengah',
    shortLabel: 'Kanan 1',
    zone: 'desk-right',
    position: [0.66, 0.88, -0.16],
    baseRotationY: -0.25,
  },
  {
    slotId: 'right-2',
    label: 'Meja Kanan Belakang',
    shortLabel: 'Kanan 2',
    zone: 'desk-right',
    position: [1.51, 0.88, -0.58],
    baseRotationY: -0.45,
  },
  {
    slotId: 'shelf-1',
    label: 'Rak Dinding Kiri',
    shortLabel: 'Rak 1',
    zone: 'wall-shelf',
    position: [1.69, 1.994, 0.65],
    baseRotationY: -Math.PI / 2,
  },
  {
    slotId: 'shelf-2',
    label: 'Rak Dinding Kanan',
    shortLabel: 'Rak 2',
    zone: 'wall-shelf',
    position: [1.69, 1.994, 0.95],
    baseRotationY: -Math.PI / 2,
  },
] as const;

export const DESK_SLOT_IDS: DeskSlotId[] = DESK_SLOTS.map((s) => s.slotId);
export const DEFAULT_MIGRATION_SLOT: DeskSlotId = 'right-1';
export const ROTATION_STEP_RAD = Math.PI / 4; // +45° per tap
export const ROTATION_STEP_COUNT = 8;
export const DESK_PRESET_COUNT = 2;

const VALID_TRINKET_IDS = new Set<string>(DESK_TRINKETS.map((t) => t.id));
const VALID_SLOT_IDS = new Set<string>(DESK_SLOT_IDS);

export function getDeskSlotDef(slotId: DeskSlotId): DeskSlotDefinition {
  return DESK_SLOTS.find((s) => s.slotId === slotId) ?? DESK_SLOTS[0];
}

export function createEmptyDeskSlots(): DeskSlotsMap {
  return {
    'left-1': null,
    'left-2': null,
    'right-1': null,
    'right-2': null,
    'shelf-1': null,
    'shelf-2': null,
  };
}

export function cloneDeskSlots(map: DeskSlotsMap): DeskSlotsMap {
  const next = createEmptyDeskSlots();
  for (const id of DESK_SLOT_IDS) {
    const entry = map[id];
    next[id] = entry ? { itemId: entry.itemId, rotStep: entry.rotStep } : null;
  }
  return next;
}

/**
 * Normalizes persisted deskSlots and migrates legacy activeTrinketId into right-1
 * so players from older saves never lose their placed desk trinket.
 */
export function normalizeDeskSlots(
  raw: Record<string, { itemId: string; rotStep: number } | null> | undefined,
  legacyActiveTrinketId?: DeskTrinketId | null,
  ownedTrinkets?: string[],
): DeskSlotsMap {
  const result = createEmptyDeskSlots();
  const seenItems = new Set<string>();
  const ownedSet = ownedTrinkets ? new Set(ownedTrinkets) : null;
  let hasAny = false;

  if (raw && typeof raw === 'object') {
    for (const id of DESK_SLOT_IDS) {
      const entry = raw[id];
      if (
        entry &&
        typeof entry === 'object' &&
        typeof entry.itemId === 'string' &&
        VALID_TRINKET_IDS.has(entry.itemId) &&
        !seenItems.has(entry.itemId) &&
        (!ownedSet || ownedSet.has(entry.itemId))
      ) {
        const rotStep =
          typeof entry.rotStep === 'number' && Number.isFinite(entry.rotStep)
            ? ((Math.round(entry.rotStep) % ROTATION_STEP_COUNT) + ROTATION_STEP_COUNT) %
              ROTATION_STEP_COUNT
            : 0;
        result[id] = { itemId: entry.itemId as DeskTrinketId, rotStep };
        seenItems.add(entry.itemId);
        hasAny = true;
      }
    }
  }

  if (
    !hasAny &&
    legacyActiveTrinketId &&
    VALID_TRINKET_IDS.has(legacyActiveTrinketId) &&
    (!ownedSet || ownedSet.has(legacyActiveTrinketId))
  ) {
    result[DEFAULT_MIGRATION_SLOT] = {
      itemId: legacyActiveTrinketId,
      rotStep: 0,
    };
  }

  return result;
}

export function normalizeDeskPresets(
  raw: Array<Record<string, { itemId: string; rotStep: number } | null> | null> | undefined,
  ownedTrinkets?: string[],
): Array<DeskSlotsMap | null> {
  const out: Array<DeskSlotsMap | null> = [null, null];
  if (!Array.isArray(raw)) return out;
  for (let i = 0; i < DESK_PRESET_COUNT; i += 1) {
    const preset = raw[i];
    if (preset && typeof preset === 'object') {
      out[i] = normalizeDeskSlots(preset, null, ownedTrinkets);
    }
  }
  return out;
}

export function findSlotContainingItem(
  slots: DeskSlotsMap,
  itemId: DeskTrinketId,
): DeskSlotId | null {
  for (const id of DESK_SLOT_IDS) {
    if (slots[id]?.itemId === itemId) return id;
  }
  return null;
}

export function findFirstEmptySlot(slots: DeskSlotsMap): DeskSlotId | null {
  for (const id of DESK_SLOT_IDS) {
    if (!slots[id]) return id;
  }
  return null;
}

/**
 * Places an item into targetSlotId.
 * If the item is already placed in another slot, it cleanly moves (or swaps if target is occupied).
 */
export function placeItemInSlot(
  slots: DeskSlotsMap,
  targetSlotId: DeskSlotId,
  itemId: DeskTrinketId,
): DeskSlotsMap {
  if (!VALID_SLOT_IDS.has(targetSlotId) || !VALID_TRINKET_IDS.has(itemId)) {
    return slots;
  }
  const next = cloneDeskSlots(slots);
  const existingSlot = findSlotContainingItem(next, itemId);
  const displaced = next[targetSlotId];

  if (existingSlot === targetSlotId) {
    return next;
  }

  if (existingSlot) {
    next[existingSlot] = displaced ? { ...displaced } : null;
    next[targetSlotId] = {
      itemId,
      rotStep: slots[existingSlot]?.rotStep ?? 0,
    };
  } else {
    next[targetSlotId] = {
      itemId,
      rotStep: 0,
    };
  }
  return next;
}

export function rotateSlotItem(slots: DeskSlotsMap, slotId: DeskSlotId): DeskSlotsMap {
  const current = slots[slotId];
  if (!current) return slots;
  const next = cloneDeskSlots(slots);
  next[slotId] = {
    itemId: current.itemId,
    rotStep: (current.rotStep + 1) % ROTATION_STEP_COUNT,
  };
  return next;
}

export function removeSlotItem(slots: DeskSlotsMap, slotId: DeskSlotId): DeskSlotsMap {
  if (!slots[slotId]) return slots;
  const next = cloneDeskSlots(slots);
  next[slotId] = null;
  return next;
}

export function removeItemFromAllSlots(slots: DeskSlotsMap, itemId: DeskTrinketId): DeskSlotsMap {
  const next = cloneDeskSlots(slots);
  for (const id of DESK_SLOT_IDS) {
    if (next[id]?.itemId === itemId) {
      next[id] = null;
    }
  }
  return next;
}

export function getFirstPlacedItemId(slots: DeskSlotsMap): DeskTrinketId | null {
  for (const id of DESK_SLOT_IDS) {
    const entry = slots[id];
    if (entry) return entry.itemId;
  }
  return null;
}

export function countPlacedItems(slots: DeskSlotsMap): number {
  let n = 0;
  for (const id of DESK_SLOT_IDS) {
    if (slots[id]) n += 1;
  }
  return n;
}

export function isPresetPopulated(preset: DeskSlotsMap | null | undefined): boolean {
  return Boolean(preset && countPlacedItems(preset) > 0);
}

export function getPlacementRotationY(
  slotDef: DeskSlotDefinition,
  placement: DeskSlotPlacement | null | undefined,
): number {
  const step = placement?.rotStep ?? 0;
  return slotDef.baseRotationY + step * ROTATION_STEP_RAD;
}
