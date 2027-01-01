import { useState } from 'react';
import { Check, LayoutGrid, ShoppingBag, Target, Wallet, X } from 'lucide-react';
import type { CareerRank, DeskSlotsMap, DeskTrinketId, SavingsAccountState } from '../types/game';
import { SHOP_ITEMS } from '../systems/shopSystem';
import { DESK_TRINKETS } from '../systems/deskTrinketSystem';
import { findSlotContainingItem, getDeskSlotDef } from '../systems/deskLayoutSystem';
import { SAVINGS_GOALS, getSavingsGoalById } from '../systems/careerSystem';
import { formatRupiah } from '../systems/ticketSystem';
import { DeskPropIcon } from './DeskPropIcons';
import { PersonalBalanceAlert } from './PersonalBalanceAlert';

interface ShopModalProps {
  personalBalance: number;
  careerRank: CareerRank;
  baseSalary?: number;
  daysUntilPayday?: number;
  ownedItems: string[];
  savingsGoalId: string;
  savingsAccount?: SavingsAccountState;
  ownedTrinkets?: DeskTrinketId[];
  activeTrinketId?: DeskTrinketId | null;
  deskSlots?: DeskSlotsMap;
  onEnterArrangeMode?: () => void;
  onBuyTrinket?: (trinketId: DeskTrinketId) => void;
  onEquipTrinket?: (trinketId: DeskTrinketId | null) => void;
  onRemoveTrinket?: (trinketId: DeskTrinketId) => void;
  initialTab?: 'upgrade' | 'decor' | 'pajangan' | 'tabungan';
  onDepositSavings?: (amount: number) => void;
  onWithdrawSavings?: (amount: number) => void;
  onBuyItem: (itemId: string) => void;
  onSelectGoal: (goalId: string) => void;
  onClose: () => void;
}

export function ShopModal({
  personalBalance,
  careerRank,
  baseSalary = 2500000,
  daysUntilPayday = 15,
  ownedItems,
  savingsGoalId,
  savingsAccount,
  ownedTrinkets = [],
  activeTrinketId = null,
  deskSlots,
  onEnterArrangeMode,
  onBuyTrinket,
  onEquipTrinket,
  onRemoveTrinket,
  initialTab = 'upgrade',
  onDepositSavings,
  onWithdrawSavings,
  onBuyItem,
  onSelectGoal,
  onClose,
}: ShopModalProps) {
  const [tab, setTab] = useState<'upgrade' | 'decor' | 'pajangan' | 'tabungan'>(initialTab);
  const activeGoal = getSavingsGoalById(savingsGoalId);
  const totalSaved = personalBalance + (savingsAccount?.balance ?? 0);
  const goalPct = Math.min(
    100,
    Math.round((totalSaved / activeGoal.targetAmount) * 100),
  );

  const visibleItems = SHOP_ITEMS.filter((i) => i.category === tab);
  const minUnownedPrice =
    tab === 'pajangan'
      ? DESK_TRINKETS.filter((t) => !ownedTrinkets.includes(t.id)).reduce<number | undefined>(
          (min, t) => (min === undefined || t.price < min ? t.price : min),
          undefined,
        )
      : tab === 'upgrade' || tab === 'decor'
        ? visibleItems
            .filter((i) => !ownedItems.includes(i.id))
            .reduce<number | undefined>(
              (min, i) => (min === undefined || i.price < min ? i.price : min),
              undefined,
            )
        : undefined;

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/76 p-2.5 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-title"
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden animate-panel-in rounded-2xl border-2 border-[#c58a2c]/55 bg-[#f4efe4] text-[#182620] shadow-2xl sm:max-w-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 px-3.5 py-3 sm:px-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1e332b] text-[#e8c373]">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="shop-title"
                className="truncate text-base font-bold text-[#182620] sm:text-lg"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Toko & Katalog Meja
              </h2>
              <div className="flex items-center gap-2 text-xs text-[#52615a]">
                <span className="truncate">{careerRank}</span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1 font-mono font-semibold tabular-nums text-[#2b7352]">
                  <Wallet className="h-3 w-3 shrink-0" />
                  {formatRupiah(personalBalance)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {onEnterArrangeMode && (
              <button
                type="button"
                onClick={onEnterArrangeMode}
                className="flex h-9 items-center gap-1 rounded-lg bg-[#1e332b] px-2.5 text-[11px] font-bold text-[#e8c373] hover:bg-[#2a473c] active:scale-95 whitespace-nowrap"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Tata Meja</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup toko"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-4 gap-1 border-b border-[#1e332b]/10 bg-[#eae1cf] p-1.5">
          {(
            [
              { id: 'upgrade', label: 'Alat Kerja' },
              { id: 'decor', label: 'Dekorasi 3D' },
              { id: 'pajangan', label: 'Pajangan' },
              { id: 'tabungan', label: 'Tabungan' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[38px] rounded-lg px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-[#1e332b] text-[#f4efe4]'
                  : 'text-[#3e4f47] hover:bg-[#ded3bc]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Compact Salary / Personal Balance Alert Banner */}
        <div className="shrink-0 border-b border-[#1e332b]/10 bg-[#efe7d6] px-3 py-2 sm:px-4">
          <PersonalBalanceAlert
            personalBalance={personalBalance}
            baseSalary={baseSalary}
            daysUntilPayday={daysUntilPayday}
            minItemPrice={minUnownedPrice}
          />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {tab === 'tabungan' ? (
            <div className="space-y-2.5">
              <div className="rounded-xl border border-[#1e332b]/12 bg-[#ebe2cf] p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#1e332b]">
                  <span className="flex items-center gap-1.5">
                    <Target className="h-4 w-4 text-[#2b7352]" />
                    Progres Target Aktif
                  </span>
                  <span className="font-mono tabular-nums">{goalPct}%</span>
                </div>
                <div className="mt-1.5 text-sm font-bold text-[#182620]">
                  {activeGoal.name}
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#d3c8b3]">
                  <div
                    className="h-full rounded-full bg-[#2b7352]"
                    style={{ width: `${goalPct}%` }}
                  />
                </div>
                <div className="mt-1.5 font-mono text-[11px] tabular-nums text-[#52615a]">
                  {formatRupiah(totalSaved)} / {formatRupiah(activeGoal.targetAmount)}
                </div>
              </div>

              {savingsAccount && onDepositSavings && onWithdrawSavings && (
                <div className="rounded-xl border border-[#2b7352]/25 bg-[#e6f0eb] p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#1e332b]">
                      Dana Darurat Berbunga ({(savingsAccount.monthlyRate * 100).toFixed(1)}%/bln)
                    </span>
                    <span className="font-mono text-sm font-bold tabular-nums text-[#2b7352]">
                      {formatRupiah(savingsAccount.balance)}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#4e5f57]">
                    Total bunga diterima: {formatRupiah(savingsAccount.totalInterestEarned)}
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={personalBalance < 100000}
                      onClick={() => onDepositSavings(100000)}
                      className="min-h-[38px] rounded-lg bg-[#2b7352] px-2 font-semibold text-[#f4efe4] hover:bg-[#338761] disabled:bg-[#b8c4bc]"
                    >
                      Simpan +100rb
                    </button>
                    <button
                      type="button"
                      disabled={savingsAccount.balance < 100000}
                      onClick={() => onWithdrawSavings(100000)}
                      className="min-h-[38px] rounded-lg border border-[#1e332b]/22 bg-[#f4efe4] px-2 font-semibold text-[#182620] hover:bg-[#e5dcc9] disabled:opacity-50"
                    >
                      Tarik 100rb
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {SAVINGS_GOALS.map((g) => {
                  const selected = g.id === savingsGoalId;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onSelectGoal(g.id)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-colors ${
                        selected
                          ? 'border-[#2b7352] bg-[#e6f0eb]'
                          : 'border-[#1e332b]/15 bg-[#efe6d4] hover:bg-[#e5d9c3]'
                      }`}
                    >
                      <div className="pr-3">
                        <div className="text-sm font-bold text-[#182620]">{g.name}</div>
                        <div className="text-xs text-[#52615a]">{g.description}</div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="font-mono text-xs font-bold tabular-nums text-[#1e332b]">
                          {formatRupiah(g.targetAmount)}
                        </div>
                        {selected && (
                          <div className="mt-0.5 text-[11px] font-semibold text-[#2b7352]">
                            Aktif
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : tab === 'pajangan' ? (
            <div className="space-y-3">
              {onEnterArrangeMode && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#2b7352]/35 bg-[#e6f0eb] px-3.5 py-2.5">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#182620]">
                      Atur Posisi Pajangan 3D
                    </div>
                    <p className="text-[11px] text-[#4e5f57]">
                      Pasang, putar, atau simpan pajangan di 6 slot meja & rak dinding.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onEnterArrangeMode}
                    className="flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#1e332b] px-3 text-xs font-bold text-[#e8c373] hover:bg-[#2a473c] active:scale-95 whitespace-nowrap"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>Tata Meja</span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {DESK_TRINKETS.map((trinket) => {
                  const owned = ownedTrinkets.includes(trinket.id);
                  const placedSlot = deskSlots
                    ? findSlotContainingItem(deskSlots, trinket.id)
                    : activeTrinketId === trinket.id
                      ? 'right-1'
                      : null;
                  const isActive = Boolean(placedSlot);
                  const placedLabel = placedSlot ? getDeskSlotDef(placedSlot).shortLabel : null;
                  const canAfford = personalBalance >= trinket.price;
                  return (
                    <div
                      key={trinket.id}
                      className={`flex flex-col rounded-xl border p-2.5 transition-colors ${
                        isActive
                          ? 'border-[#2b7352] bg-[#e6f0eb]'
                          : 'border-[#1e332b]/15 bg-[#efe6d4]'
                      }`}
                    >
                      <div className="flex flex-col items-center text-center">
                        <DeskPropIcon id={trinket.id} className="h-16 w-16" />
                        <h3 className="mt-2 line-clamp-2 text-xs font-bold leading-tight text-[#182620]">
                          {trinket.name}
                        </h3>
                        <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#4e5f57]">
                          {trinket.subtitle}
                        </p>
                      </div>

                      <div className="mt-auto pt-2.5 text-center">
                        <div className="mb-1.5 font-mono text-[11px] font-bold tabular-nums text-[#1e332b]">
                          {isActive ? (
                            <span className="inline-flex items-center gap-1 text-[#2b7352]">
                              <Check className="h-3 w-3" />
                              {placedLabel ? `Di ${placedLabel}` : 'Terpasang'}
                            </span>
                          ) : owned ? (
                            <span className="text-[#4e5f57]">Dimiliki</span>
                          ) : (
                            formatRupiah(trinket.price)
                          )}
                        </div>

                        {owned ? (
                          isActive ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (onRemoveTrinket) {
                                  onRemoveTrinket(trinket.id);
                                } else {
                                  onEquipTrinket?.(null);
                                }
                              }}
                              className="min-h-[36px] w-full rounded-lg border border-[#1e332b]/20 bg-[#f4efe4] px-2 text-[11px] font-semibold text-[#52615a] hover:bg-[#e5dcc9] active:scale-95"
                            >
                              Lepas
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onEquipTrinket?.(trinket.id)}
                            className="min-h-[36px] w-full rounded-lg bg-[#1e332b] px-2 text-[11px] font-semibold text-[#f4efe4] hover:bg-[#284238] active:scale-95"
                          >
                            Pasang
                          </button>
                        )
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyTrinket?.(trinket.id)}
                          className={`min-h-[36px] w-full rounded-lg px-2 text-[11px] font-semibold transition-colors ${
                            canAfford
                              ? 'bg-[#2b7352] text-[#f7f2e8] hover:bg-[#338761] active:scale-95'
                              : 'cursor-not-allowed bg-[#d4cab7] text-[#6d6a60]'
                          }`}
                        >
                          {canAfford ? 'Beli' : 'Kurang'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {visibleItems.map((item) => {
                const owned = ownedItems.includes(item.id);
                const canAfford = personalBalance >= item.price;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col rounded-xl border p-2.5 transition-colors ${
                      owned
                        ? 'border-[#2b7352]/40 bg-[#e6f0eb]'
                        : 'border-[#1e332b]/15 bg-[#efe6d4]'
                    }`}
                  >
                    <div className="flex flex-col items-center text-center">
                      <DeskPropIcon id={item.id} className="h-16 w-16" />
                      <h3 className="mt-2 line-clamp-2 text-xs font-bold leading-tight text-[#182620]">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 text-[10px] font-medium text-[#2b7352]">
                        {item.effectLabel}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#4e5f57]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-auto pt-2.5 text-center">
                      <div className="mb-1.5 font-mono text-[11px] font-bold tabular-nums text-[#1e332b]">
                        {owned ? (
                          <span className="inline-flex items-center gap-1 text-[#2b7352]">
                            <Check className="h-3 w-3" />
                            {item.category === 'decor' ? 'Terpasang' : 'Dimiliki'}
                          </span>
                        ) : (
                          formatRupiah(item.price)
                        )}
                      </div>
                      {owned ? (
                        <div className="flex min-h-[36px] w-full items-center justify-center rounded-lg bg-[#2b7352]/15 text-[11px] font-semibold text-[#2b7352]">
                          Aktif
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyItem(item.id)}
                          className={`min-h-[36px] w-full rounded-lg px-2 text-[11px] font-semibold transition-colors ${
                            canAfford
                              ? 'bg-[#2b7352] text-[#f7f2e8] hover:bg-[#338761] active:scale-95'
                              : 'cursor-not-allowed bg-[#d4cab7] text-[#6d6a60]'
                          }`}
                        >
                          {canAfford ? 'Beli' : 'Kurang'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
