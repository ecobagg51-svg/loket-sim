import { useState } from 'react';
import { Check, ShoppingBag, Target, Wallet, X } from 'lucide-react';
import type { CareerRank, SavingsAccountState } from '../types/game';
import { SHOP_ITEMS } from '../systems/shopSystem';
import { SAVINGS_GOALS, getSavingsGoalById } from '../systems/careerSystem';
import { formatRupiah } from '../systems/ticketSystem';

interface ShopModalProps {
  personalBalance: number;
  careerRank: CareerRank;
  ownedItems: string[];
  savingsGoalId: string;
  savingsAccount?: SavingsAccountState;
  onDepositSavings?: (amount: number) => void;
  onWithdrawSavings?: (amount: number) => void;
  onBuyItem: (itemId: string) => void;
  onSelectGoal: (goalId: string) => void;
  onClose: () => void;
}

export function ShopModal({
  personalBalance,
  careerRank,
  ownedItems,
  savingsGoalId,
  savingsAccount,
  onDepositSavings,
  onWithdrawSavings,
  onBuyItem,
  onSelectGoal,
  onClose,
}: ShopModalProps) {
  const [tab, setTab] = useState<'upgrade' | 'decor' | 'tabungan'>('upgrade');
  const activeGoal = getSavingsGoalById(savingsGoalId);
  const totalSaved = personalBalance + (savingsAccount?.balance ?? 0);
  const goalPct = Math.min(
    100,
    Math.round((totalSaved / activeGoal.targetAmount) * 100),
  );

  const visibleItems = SHOP_ITEMS.filter((i) => i.category === tab);

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/76 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-title"
        className="flex max-h-[90vh] w-full max-w-lg flex-col animate-panel-in rounded-2xl border-2 border-[#c58a2c]/55 bg-[#f4efe4] text-[#182620] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1e332b] text-[#e8c373]">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="shop-title"
                className="text-base font-bold text-[#182620] sm:text-lg"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Toko & Katalog Meja
              </h2>
              <div className="flex items-center gap-2 text-xs text-[#52615a]">
                <span>{careerRank}</span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1 font-mono font-semibold tabular-nums text-[#2b7352]">
                  <Wallet className="h-3 w-3" />
                  {formatRupiah(personalBalance)}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup toko"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1 border-b border-[#1e332b]/10 bg-[#eae1cf] p-1.5">
          {(
            [
              { id: 'upgrade', label: 'Alat Kerja' },
              { id: 'decor', label: 'Dekorasi 3D' },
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {tab === 'tabungan' ? (
            <>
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
                      className="min-h-[36px] rounded-lg bg-[#2b7352] px-2 font-semibold text-[#f4efe4] hover:bg-[#338761] disabled:bg-[#b8c4bc]"
                    >
                      Simpan +100rb
                    </button>
                    <button
                      type="button"
                      disabled={savingsAccount.balance < 100000}
                      onClick={() => onWithdrawSavings(100000)}
                      className="min-h-[36px] rounded-lg border border-[#1e332b]/22 bg-[#f4efe4] px-2 font-semibold text-[#182620] hover:bg-[#e5dcc9] disabled:opacity-50"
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
            </>
          ) : (
            visibleItems.map((item) => {
              const owned = ownedItems.includes(item.id);
              const canAfford = personalBalance >= item.price;
              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 rounded-xl border border-[#1e332b]/15 bg-[#efe6d4] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-bold text-[#182620]">{item.name}</span>
                      <span className="text-[11px] font-medium text-[#2b7352]">
                        {item.effectLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#4e5f57]">{item.description}</p>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-2 sm:flex-col sm:items-end">
                    <span className="font-mono text-xs font-bold tabular-nums text-[#1e332b]">
                      {formatRupiah(item.price)}
                    </span>
                    {owned ? (
                      <span className="flex min-h-[36px] items-center gap-1 rounded-lg bg-[#2b7352]/15 px-3 text-xs font-semibold text-[#2b7352]">
                        <Check className="h-3.5 w-3.5" />
                        Dimiliki
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyItem(item.id)}
                        className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                          canAfford
                            ? 'bg-[#2b7352] text-[#f7f2e8] hover:bg-[#338761]'
                            : 'cursor-not-allowed bg-[#d4cab7] text-[#6d6a60]'
                        }`}
                      >
                        {canAfford ? 'Beli' : 'Saldo Kurang'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
