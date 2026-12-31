import { useState } from 'react';
import {
  Check,
  Coffee,
  LampDesk,
  Palette,
  Radio,
  Sparkles,
  TrainFront,
  Wallet,
  X,
} from 'lucide-react';
import type {
  CustomizationState,
  DeskLampColorId,
  LanyardColorId,
  RadioChannelId,
  SnackTypeId,
  UniformId,
  WatchStyleId,
} from '../types/game';
import {
  KEYCHAIN_CATALOG,
  LANYARD_COLORS,
  STICKER_CATALOG,
  UNIFORM_THEMES,
  WATCH_STYLES,
} from '../systems/customizationSystem';
import { DESK_SNACKS } from '../systems/snackSystem';
import { DESK_LAMP_PRESETS, RADIO_CHANNELS } from '../audio/radioChannels';
import { MINIATURE_LOCOS } from '../systems/collectionSystem';
import { formatRupiah } from '../systems/ticketSystem';

type CustomizeTab = 'seragam' | 'meja' | 'radio' | 'koleksi';

interface CustomizeModalProps {
  personalBalance: number;
  customization: CustomizationState;
  unlockedAchievements: string[];
  snackStock: Record<SnackTypeId, number>;
  activeDeskSnack: SnackTypeId | null;
  radioOn: boolean;
  radioChannel: RadioChannelId;
  deskLampColor: DeskLampColorId;
  unlockedMiniatures: string[];
  onBuyOrEquipUniform: (id: UniformId) => void;
  onBuyOrEquipLanyard: (id: LanyardColorId) => void;
  onBuyOrEquipWatch: (id: WatchStyleId) => void;
  onToggleOrBuySticker: (id: string) => void;
  onBuyOrEquipKeychain: (id: string) => void;
  onBuyOrServeSnack: (id: SnackTypeId) => void;
  onSelectRadioChannel: (id: RadioChannelId) => void;
  onToggleRadioPower: () => void;
  onSelectDeskLampColor: (id: DeskLampColorId) => void;
  onOpenAlbum: () => void;
  onClose: () => void;
}

export function CustomizeModal({
  personalBalance,
  customization,
  unlockedAchievements,
  snackStock,
  activeDeskSnack,
  radioOn,
  radioChannel,
  deskLampColor,
  unlockedMiniatures,
  onBuyOrEquipUniform,
  onBuyOrEquipLanyard,
  onBuyOrEquipWatch,
  onToggleOrBuySticker,
  onBuyOrEquipKeychain,
  onBuyOrServeSnack,
  onSelectRadioChannel,
  onToggleRadioPower,
  onSelectDeskLampColor,
  onOpenAlbum,
  onClose,
}: CustomizeModalProps) {
  const [tab, setTab] = useState<CustomizeTab>('seragam');

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/76 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="customize-title"
        className="flex max-h-[90vh] w-full max-w-lg flex-col animate-panel-in rounded-2xl border-2 border-[#c58a2c]/55 bg-[#f4efe4] text-[#182620] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1e332b] text-[#e8c373]">
              <Palette className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="customize-title"
                className="text-base font-bold text-[#182620] sm:text-lg"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Kustomisasi & Koleksi
              </h2>
              <div className="flex items-center gap-1 text-xs font-mono font-semibold tabular-nums text-[#2b7352]">
                <Wallet className="h-3 w-3" />
                <span>{formatRupiah(personalBalance)}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kustomisasi"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 4 compact mobile-first tabs */}
        <div className="grid grid-cols-4 gap-1 border-b border-[#1e332b]/10 bg-[#eae1cf] p-1.5">
          {(
            [
              { id: 'seragam', label: 'Seragam' },
              { id: 'meja', label: 'Meja & Stiker' },
              { id: 'radio', label: 'Radio & Lampu' },
              { id: 'koleksi', label: 'Koleksi' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[38px] rounded-lg px-1.5 text-[11px] font-semibold transition-colors sm:text-xs ${
                tab === t.id
                  ? 'bg-[#1e332b] text-[#f4efe4]'
                  : 'text-[#3e4f47] hover:bg-[#ded3bc]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {tab === 'seragam' && (
            <>
              <section>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#52615a]">
                  Tema Lengan Seragam POV
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {UNIFORM_THEMES.map((uni) => {
                    const owned = customization.ownedUniforms.includes(uni.id);
                    const active = customization.uniformId === uni.id;
                    const canBuy = personalBalance >= uni.price;
                    return (
                      <button
                        key={uni.id}
                        type="button"
                        disabled={!owned && !canBuy}
                        onClick={() => onBuyOrEquipUniform(uni.id)}
                        className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition-colors ${
                          active
                            ? 'border-[#2b7352] bg-[#e6f0eb]'
                            : 'border-[#1e332b]/15 bg-[#efe6d4] hover:bg-[#e5d9c3] disabled:opacity-55'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span
                            className="h-5 w-8 rounded border border-black/15"
                            style={{
                              background: `linear-gradient(120deg, ${uni.previewBg} 65%, ${uni.previewAccent} 65%)`,
                            }}
                          />
                          {active && <Check className="h-4 w-4 text-[#2b7352]" />}
                        </div>
                        <div className="mt-1.5 text-xs font-bold text-[#182620]">{uni.name}</div>
                        <div className="font-mono text-[11px] text-[#52615a]">
                          {owned ? (active ? 'Dipakai' : 'Pasang') : formatRupiah(uni.price)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#52615a]">
                  Warna Lanyard ID Card
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {LANYARD_COLORS.map((lan) => {
                    const owned = customization.ownedLanyards.includes(lan.id);
                    const active = customization.lanyardId === lan.id;
                    const canBuy = personalBalance >= lan.price;
                    return (
                      <button
                        key={lan.id}
                        type="button"
                        disabled={!owned && !canBuy}
                        onClick={() => onBuyOrEquipLanyard(lan.id)}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs ${
                          active
                            ? 'border-[#2b7352] bg-[#e6f0eb]'
                            : 'border-[#1e332b]/15 bg-[#efe6d4] hover:bg-[#e5d9c3] disabled:opacity-55'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="h-4 w-4 rounded-full border border-black/15"
                            style={{ backgroundColor: lan.cssColor }}
                          />
                          <span className="font-semibold text-[#182620]">{lan.name}</span>
                        </div>
                        <span className="font-mono text-[10px] text-[#52615a]">
                          {owned ? (active ? 'Aktif' : 'Pilih') : formatRupiah(lan.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#52615a]">
                  Jam Tangan / Gelang
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {WATCH_STYLES.map((w) => {
                    const owned = customization.ownedWatches.includes(w.id);
                    const active = customization.watchId === w.id;
                    const canBuy = personalBalance >= w.price;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={!owned && !canBuy}
                        onClick={() => onBuyOrEquipWatch(w.id)}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs ${
                          active
                            ? 'border-[#2b7352] bg-[#e6f0eb]'
                            : 'border-[#1e332b]/15 bg-[#efe6d4] hover:bg-[#e5d9c3] disabled:opacity-55'
                        }`}
                      >
                        <span className="font-semibold text-[#182620]">{w.name}</span>
                        <span className="font-mono text-[10px] text-[#52615a]">
                          {owned ? (active ? 'Aktif' : 'Pilih') : formatRupiah(w.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {tab === 'meja' && (
            <>
              <section>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#52615a]">
                  <Coffee className="h-3.5 w-3.5 text-[#c58a2c]" />
                  Menu Camilan Meja
                </h3>
                <div className="space-y-2">
                  {DESK_SNACKS.map((snack) => {
                    const qty = snackStock[snack.id] ?? 0;
                    const isServed = activeDeskSnack === snack.id;
                    const canBuy = personalBalance >= snack.price;
                    return (
                      <div
                        key={snack.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#1e332b]/15 bg-[#efe6d4] p-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#182620]">
                            {snack.name}{' '}
                            <span className="font-mono font-semibold text-[#2b7352]">
                              +{snack.moodBoost} Energi
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#52615a]">
                            {snack.description} · Stok: <strong>{qty}</strong>
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={isServed || (qty <= 0 && !canBuy)}
                          onClick={() => onBuyOrServeSnack(snack.id)}
                          className={`min-h-[36px] shrink-0 rounded-lg px-3 text-[11px] font-semibold ${
                            isServed
                              ? 'bg-[#2b7352]/18 text-[#2b7352]'
                              : qty > 0
                                ? 'bg-[#1e332b] text-[#f4efe4] hover:bg-[#2a473c]'
                                : canBuy
                                  ? 'bg-[#2b7352] text-[#f4efe4] hover:bg-[#338761]'
                                  : 'bg-[#d4cab7] text-[#6d6a60]'
                          }`}
                        >
                          {isServed
                            ? 'Di Meja'
                            : qty > 0
                              ? 'Sajikan'
                              : formatRupiah(snack.price)}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#52615a]">
                  <Sparkles className="h-3.5 w-3.5 text-[#c58a2c]" />
                  Stiker Monitor & Laci
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {STICKER_CATALOG.map((stk) => {
                    const achUnlocked =
                      !stk.unlockAchievementId ||
                      unlockedAchievements.includes(stk.unlockAchievementId);
                    const owned =
                      customization.ownedStickers.includes(stk.id) ||
                      (Boolean(stk.unlockAchievementId) && achUnlocked);
                    const active = customization.activeStickers.includes(stk.id);
                    const canBuy = personalBalance >= stk.price && achUnlocked;
                    return (
                      <button
                        key={stk.id}
                        type="button"
                        disabled={!owned && !canBuy}
                        onClick={() => onToggleOrBuySticker(stk.id)}
                        className={`rounded-xl border p-2.5 text-left text-xs ${
                          active
                            ? 'border-[#2b7352] bg-[#e6f0eb]'
                            : 'border-[#1e332b]/15 bg-[#efe6d4] hover:bg-[#e5d9c3] disabled:opacity-55'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#f4efe4]"
                            style={{ backgroundColor: stk.accentColor }}
                          >
                            {stk.label}
                          </span>
                          <span className="text-[10px] text-[#52615a]">
                            {stk.target === 'monitor' ? 'Monitor' : 'Laci'}
                          </span>
                        </div>
                        <div className="mt-1 font-bold text-[#182620]">{stk.name}</div>
                        <div className="font-mono text-[10px] text-[#52615a]">
                          {owned
                            ? active
                              ? 'Terpasang'
                              : 'Tempel'
                            : !achUnlocked
                              ? 'Buka via Lencana'
                              : formatRupiah(stk.price)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#52615a]">
                  Gantungan Kunci Meja
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {KEYCHAIN_CATALOG.map((kc) => {
                    const owned = customization.ownedKeychains.includes(kc.id);
                    const active = customization.activeKeychainId === kc.id;
                    const canBuy = personalBalance >= kc.price;
                    return (
                      <button
                        key={kc.id}
                        type="button"
                        disabled={!owned && !canBuy}
                        onClick={() => onBuyOrEquipKeychain(kc.id)}
                        className={`rounded-xl border p-2 text-center text-[11px] ${
                          active
                            ? 'border-[#2b7352] bg-[#e6f0eb]'
                            : 'border-[#1e332b]/15 bg-[#efe6d4] hover:bg-[#e5d9c3] disabled:opacity-55'
                        }`}
                      >
                        <div className="font-bold text-[#182620]">{kc.name.replace('Gantungan ', '')}</div>
                        <div className="mt-0.5 font-mono text-[10px] text-[#52615a]">
                          {owned ? (active ? 'Dipakai' : 'Pasang') : formatRupiah(kc.price)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {tab === 'radio' && (
            <>
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#52615a]">
                    <Radio className="h-3.5 w-3.5 text-[#2b7352]" />
                    Channel Radio Meja
                  </h3>
                  <button
                    type="button"
                    onClick={onToggleRadioPower}
                    className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-semibold ${
                      radioOn
                        ? 'bg-[#2b7352] text-[#f4efe4]'
                        : 'bg-[#d4cab7] text-[#3d4d46]'
                    }`}
                  >
                    {radioOn ? 'ON' : 'OFF'}
                  </button>
                </div>
                <div className="space-y-2">
                  {RADIO_CHANNELS.map((ch) => {
                    const active = radioChannel === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => onSelectRadioChannel(ch.id)}
                        className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-xs ${
                          active
                            ? 'border-[#2b7352] bg-[#e6f0eb]'
                            : 'border-[#1e332b]/15 bg-[#efe6d4] hover:bg-[#e5d9c3]'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-[#182620]">{ch.name}</div>
                          <div className="text-[11px] text-[#52615a]">{ch.subtitle}</div>
                        </div>
                        {active && <Check className="h-4 w-4 text-[#2b7352]" />}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#52615a]">
                  <LampDesk className="h-3.5 w-3.5 text-[#c58a2c]" />
                  Warna Pencahayaan Lampu Meja
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {DESK_LAMP_PRESETS.map((preset) => {
                    const active = deskLampColor === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSelectDeskLampColor(preset.id)}
                        className={`flex flex-col items-center rounded-xl border p-2.5 text-xs ${
                          active
                            ? 'border-[#2b7352] bg-[#e6f0eb]'
                            : 'border-[#1e332b]/15 bg-[#efe6d4] hover:bg-[#e5d9c3]'
                        }`}
                      >
                        <span
                          className="h-6 w-6 rounded-full border border-black/15 shadow-inner"
                          style={{ backgroundColor: preset.swatchHex }}
                        />
                        <span className="mt-1.5 text-center text-[11px] font-bold text-[#182620]">
                          {preset.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {tab === 'koleksi' && (
            <>
              <div className="flex items-center justify-between rounded-xl border border-[#1e332b]/12 bg-[#ebe2cf] p-3">
                <div>
                  <div className="text-xs font-bold text-[#182620]">Album Foto Momen Stasiun</div>
                  <div className="text-[11px] text-[#52615a]">
                    Lihat tangkapan layar favoritmu dari loket.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenAlbum}
                  className="min-h-[36px] rounded-lg bg-[#1e332b] px-3 text-xs font-semibold text-[#f4efe4] hover:bg-[#2a473c]"
                >
                  Buka Album
                </button>
              </div>

              <section>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#52615a]">
                  <TrainFront className="h-3.5 w-3.5 text-[#c58a2c]" />
                  Rak Miniatur Lokomotif ({unlockedMiniatures.length}/{MINIATURE_LOCOS.length})
                </h3>
                <div className="space-y-2">
                  {MINIATURE_LOCOS.map((loco) => {
                    const unlocked = unlockedMiniatures.includes(loco.id);
                    return (
                      <div
                        key={loco.id}
                        className={`rounded-xl border p-3 text-xs ${
                          unlocked
                            ? 'border-[#2b7352]/35 bg-[#efe6d4]'
                            : 'border-[#1e332b]/12 bg-[#e8dfd0] opacity-70'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#182620]">{loco.name}</span>
                          <span
                            className={`text-[10px] font-semibold ${
                              unlocked ? 'text-[#2b7352]' : 'text-[#6c695f]'
                            }`}
                          >
                            {unlocked ? 'Terpajang' : 'Terkunci'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#4e5f57]">{loco.description}</p>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
