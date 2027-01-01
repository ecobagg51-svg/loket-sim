import { useState } from 'react';
import {
  ArchiveRestore,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  RotateCw,
  ShoppingBag,
} from 'lucide-react';
import type { DeskSlotId, DeskSlotsMap, DeskTrinketId } from '../types/game';
import {
  DESK_SLOTS,
  findSlotContainingItem,
  getDeskSlotDef,
  isPresetPopulated,
} from '../systems/deskLayoutSystem';
import { DESK_TRINKETS } from '../systems/deskTrinketSystem';
import { DeskPropIcon } from './DeskPropIcons';

interface DeskArrangeBarProps {
  selectedSlotId: DeskSlotId;
  deskSlots: DeskSlotsMap;
  ownedTrinkets: DeskTrinketId[];
  deskPresets: Array<DeskSlotsMap | null>;
  onSelectSlot: (slotId: DeskSlotId) => void;
  onPlaceItem: (slotId: DeskSlotId, itemId: DeskTrinketId) => void;
  onRotateSlot: (slotId: DeskSlotId) => void;
  onRemoveSlot: (slotId: DeskSlotId) => void;
  onSavePreset: (index: 0 | 1) => void;
  onApplyPreset: (index: 0 | 1) => void;
  onOpenShopTrinkets: () => void;
  onDone: () => void;
}

export function DeskArrangeBar({
  selectedSlotId,
  deskSlots,
  ownedTrinkets,
  deskPresets,
  onSelectSlot,
  onPlaceItem,
  onRotateSlot,
  onRemoveSlot,
  onSavePreset,
  onApplyPreset,
  onOpenShopTrinkets,
  onDone,
}: DeskArrangeBarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const selectedDef = getDeskSlotDef(selectedSlotId);
  const selectedPlacement = deskSlots[selectedSlotId];
  const selectedItemDef = selectedPlacement
    ? DESK_TRINKETS.find((t) => t.id === selectedPlacement.itemId)
    : undefined;
  const ownedDefs = DESK_TRINKETS.filter((t) => ownedTrinkets.includes(t.id));
  const rotationDeg = ((selectedPlacement?.rotStep ?? 0) * 45) % 360;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center px-2 pb-2 sm:px-4 sm:pb-3">
      {/* Subtle Top Banner Hint */}
      <div className="pointer-events-auto mb-2 flex items-center gap-2 rounded-full border border-[#c58a2c]/60 bg-[#14231d]/92 px-3.5 py-1.5 text-[11px] font-semibold text-[#f4efe4] shadow-lg backdrop-blur-sm">
        <span className="h-2 w-2 rounded-full bg-[#7ae0ac] animate-pulse" />
        <span>Mode Tata Meja</span>
        <span className="text-[#c9d3cd]">· Ketuk slot 3D atau pilih di bawah</span>
      </div>

      {/* Collapsible Bottom Drawer */}
      <div className="pointer-events-auto w-full max-w-xl overflow-hidden rounded-2xl border-2 border-[#c58a2c]/55 bg-[#f4efe4]/97 text-[#182620] shadow-2xl backdrop-blur-md">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-[#1e332b]/12 bg-[#e8decb] px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? 'Buka laci tata meja' : 'Ciutkan laci tata meja'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#d9ceba] text-[#1e332b] hover:bg-[#cec0a8]"
            >
              {collapsed ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-[#182620]">
                {selectedDef.label}
              </div>
              <div className="truncate text-[10px] text-[#52615a]">
                {selectedItemDef
                  ? `${selectedItemDef.name} · ${rotationDeg}°`
                  : 'Slot kosong — ketuk item untuk pasang'}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {selectedPlacement && (
              <>
                <button
                  type="button"
                  onClick={() => onRotateSlot(selectedSlotId)}
                  aria-label="Putar pajangan 45 derajat"
                  className="flex h-9 items-center gap-1 rounded-lg border border-[#1e332b]/20 bg-[#f4efe4] px-2.5 text-[11px] font-semibold text-[#1e332b] hover:bg-[#e5dcc9] active:scale-95"
                >
                  <RotateCw className="h-3.5 w-3.5 text-[#c58a2c]" />
                  <span>Putar</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveSlot(selectedSlotId)}
                  aria-label="Simpan pajangan ke koleksi"
                  className="flex h-9 items-center gap-1 rounded-lg border border-[#a8523a]/30 bg-[#f7ebe6] px-2.5 text-[11px] font-semibold text-[#8a3c27] hover:bg-[#f0dbd3] active:scale-95"
                >
                  <ArchiveRestore className="h-3.5 w-3.5" />
                  <span>Simpan</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onDone}
              className="flex h-9 items-center gap-1 rounded-lg bg-[#2b7352] px-3 text-[11px] font-bold text-[#f4efe4] hover:bg-[#338761] active:scale-95"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Selesai</span>
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="space-y-2.5 p-2.5 sm:p-3">
            {/* Slot Quick-Picker Chips + 2 Presets */}
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap items-center gap-1">
                {DESK_SLOTS.map((slot) => {
                  const active = slot.slotId === selectedSlotId;
                  const occupied = Boolean(deskSlots[slot.slotId]);
                  return (
                    <button
                      key={slot.slotId}
                      type="button"
                      onClick={() => onSelectSlot(slot.slotId)}
                      className={`min-h-[30px] rounded-lg border px-2 text-[10px] font-bold transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#1e332b] bg-[#1e332b] text-[#e8c373]'
                          : occupied
                            ? 'border-[#2b7352]/40 bg-[#e6f0eb] text-[#1e332b] hover:bg-[#d8e8e0]'
                            : 'border-[#1e332b]/15 bg-[#eae1cf] text-[#4e5f57] hover:bg-[#dfd3bc]'
                      }`}
                    >
                      {slot.shortLabel}
                      {occupied ? ' •' : ''}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1">
                {([0, 1] as const).map((idx) => {
                  const saved = isPresetPopulated(deskPresets[idx]);
                  return (
                    <div
                      key={idx}
                      className="flex overflow-hidden rounded-lg border border-[#c58a2c]/45 bg-[#fbf3e1]"
                    >
                      <button
                        type="button"
                        disabled={!saved}
                        onClick={() => onApplyPreset(idx)}
                        title={
                          saved
                            ? `Terapkan Preset ${idx + 1}`
                            : `Preset ${idx + 1} masih kosong`
                        }
                        className="min-h-[28px] px-2 text-[10px] font-bold text-[#593c0f] hover:bg-[#f2e2bc] disabled:opacity-45"
                      >
                        P{idx + 1}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSavePreset(idx)}
                        aria-label={`Simpan susunan ke Preset ${idx + 1}`}
                        title={`Simpan susunan saat ini ke Preset ${idx + 1}`}
                        className="flex min-h-[28px] items-center border-l border-[#c58a2c]/35 px-1.5 text-[#8a5520] hover:bg-[#f2e2bc]"
                      >
                        <Bookmark className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Owned Trinkets Horizontal Scroll Shelf */}
            {ownedDefs.length === 0 ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#1e332b]/12 bg-[#ebe2cf] px-3 py-2.5 text-xs text-[#4e5f57]">
                <span>Belum ada pajangan meja dimiliki. Beli dulu di Toko Meja ya!</span>
                <button
                  type="button"
                  onClick={onOpenShopTrinkets}
                  className="flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-[#1e332b] px-2.5 text-[11px] font-semibold text-[#e8c373] hover:bg-[#2a473c]"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Toko</span>
                </button>
              </div>
            ) : (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {ownedDefs.map((trinket) => {
                  const placedSlot = findSlotContainingItem(deskSlots, trinket.id);
                  const isHere = placedSlot === selectedSlotId;
                  const placedLabel = placedSlot
                    ? getDeskSlotDef(placedSlot).shortLabel
                    : null;
                  return (
                    <button
                      key={trinket.id}
                      type="button"
                      onClick={() => onPlaceItem(selectedSlotId, trinket.id)}
                      className={`flex w-[84px] shrink-0 flex-col items-center rounded-xl border p-1.5 text-center transition-all active:scale-95 ${
                        isHere
                          ? 'border-[#2b7352] bg-[#e6f0eb] ring-1 ring-[#2b7352]/40'
                          : placedSlot
                            ? 'border-[#c58a2c]/50 bg-[#fbf3e1] hover:bg-[#f4e6c6]'
                            : 'border-[#1e332b]/15 bg-[#efe6d4] hover:bg-[#e5d9c3]'
                      }`}
                    >
                      <DeskPropIcon id={trinket.id} className="h-11 w-11" />
                      <span className="mt-1 line-clamp-1 w-full text-[10px] font-bold text-[#182620]">
                        {trinket.name.replace(/\s*\(.*?\)/g, '')}
                      </span>
                      <span
                        className={`text-[9px] font-semibold ${
                          isHere
                            ? 'text-[#2b7352]'
                            : placedLabel
                              ? 'text-[#8a5520]'
                              : 'text-[#5e6e66]'
                        }`}
                      >
                        {isHere ? 'Di sini' : placedLabel ? `Di ${placedLabel}` : 'Pasang'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
