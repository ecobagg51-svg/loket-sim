import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Landmark, X } from 'lucide-react';
import type { MBankingTxn, MonthlyBillsState, SavingsAccountState } from '../../types/game';
import { MONTHLY_BILLS } from '../../systems/phoneAppsSystem';
import { formatRupiah } from '../../systems/ticketSystem';

interface MBankingAppProps {
  monthName: string;
  personalBalance: number;
  savingsAccount: SavingsAccountState;
  monthlyBills: MonthlyBillsState;
  txns: MBankingTxn[];
  onPayBill: (billId: string) => void;
  onDepositSavings: (amount: number) => void;
  onBack: () => void;
}

export function MBankingApp({
  monthName,
  personalBalance,
  savingsAccount,
  monthlyBills,
  txns,
  onPayBill,
  onDepositSavings,
  onBack,
}: MBankingAppProps) {
  return (
    <div className="flex h-full flex-col bg-[#f4efe4] text-[#182620]">
      <div className="flex items-center justify-between bg-[#1e332b] px-3.5 py-2.5 text-[#f4efe4]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c58a2c] text-[#15241e]">
            <Landmark className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold">M-Banking Mini</div>
            <div className="truncate text-[10px] text-[#bfd0c7]">
              Tagihan & Tabungan · {monthName}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke beranda HP"
          className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full bg-[#15241e] text-[#f4efe4] active:scale-95"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {/* Saldo & Tabungan Summary */}
        <div className="rounded-2xl border border-[#c58a2c]/45 bg-[#15241e] p-3 text-[#f4efe4]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] text-[#bfd0c7]">Saldo Pribadi</div>
              <div className="font-mono text-lg font-bold tabular-nums text-[#e8c373]">
                {formatRupiah(personalBalance)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-[#bfd0c7]">Tabungan ({(savingsAccount.monthlyRate * 100).toFixed(1)}%/bln)</div>
              <div className="font-mono text-xs font-bold tabular-nums text-[#8de0b4]">
                {formatRupiah(savingsAccount.balance)}
              </div>
            </div>
          </div>
          <div className="mt-2 flex gap-1.5">
            <button
              type="button"
              disabled={personalBalance < 100000}
              onClick={() => onDepositSavings(100000)}
              className="min-h-[36px] flex-1 rounded-lg bg-[#2b7352] px-2 text-[10px] font-bold text-[#f4efe4] disabled:opacity-40 active:scale-95"
            >
              + Tabung 100rb
            </button>
            <button
              type="button"
              disabled={personalBalance < 250000}
              onClick={() => onDepositSavings(250000)}
              className="min-h-[36px] flex-1 rounded-lg border border-[#c58a2c]/60 bg-[#1e332b] px-2 text-[10px] font-bold text-[#e8c373] disabled:opacity-40 active:scale-95"
            >
              + Tabung 250rb
            </button>
          </div>
        </div>

        {/* Tagihan Bulanan & Transfer Keluarga */}
        <div>
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-[#4e5f57]">
            Tagihan & Kiriman ({monthName})
          </div>
          <div className="space-y-1.5">
            {MONTHLY_BILLS.map((bill) => {
              const paid = monthlyBills.paidIds.includes(bill.id);
              const canAfford = personalBalance >= bill.amount;
              return (
                <div
                  key={bill.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#d6cab2] bg-[#efe6d4] px-2.5 py-2"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[11px] font-bold text-[#182620]">
                      {bill.title}
                    </div>
                    <div className="text-[10px] text-[#52615a]">
                      {formatRupiah(bill.amount)} ·{' '}
                      {bill.category === 'keluarga' ? 'Keluarga' : 'Rutin'}
                    </div>
                  </div>
                  {paid ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#d7efe1] px-2 py-1 text-[10px] font-bold text-[#1f5c3e]">
                      <CheckCircle2 className="h-3 w-3" />
                      Lunas
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onPayBill(bill.id)}
                      className="min-h-[36px] shrink-0 rounded-lg bg-[#c58a2c] px-2.5 text-[10px] font-bold text-[#15241e] disabled:opacity-40 active:scale-95"
                    >
                      Bayar
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Riwayat Mutasi Ringkas */}
        <div>
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-[#4e5f57]">
            Mutasi Terakhir
          </div>
          {txns.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#cbbca2] bg-[#efe6d4] p-3 text-center text-[10px] text-[#5e6b64]">
              Belum ada mutasi tercatat. Transaksi gaji, belanja, tagihan & jajan akan muncul di sini.
            </div>
          ) : (
            <div className="space-y-1">
              {txns
                .slice()
                .reverse()
                .slice(0, 14)
                .map((txn) => {
                  const isSalary = txn.kind === 'in' && /gaji bulanan/i.test(txn.title);
                  return (
                    <div
                      key={txn.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] ${
                        isSalary
                          ? 'border-[#2b7352]/40 bg-[#e6f3ec]'
                          : 'border-[#dfd5c1] bg-[#fbf7ef]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-1.5">
                        {txn.kind === 'in' ? (
                          <ArrowDownLeft className="h-3.5 w-3.5 shrink-0 text-[#2b7352]" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#a8523a]" />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-semibold text-[#182620]">
                              {txn.title}
                            </span>
                            {isSalary && (
                              <span className="shrink-0 rounded bg-[#2b7352] px-1 py-0.5 text-[8px] font-bold uppercase text-[#f4efe4]">
                                Gaji Cair
                              </span>
                            )}
                          </div>
                          <div className="text-[9px] text-[#66736d]">{txn.dateLabel}</div>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 font-mono text-[10px] font-bold tabular-nums ${
                          txn.kind === 'in' ? 'text-[#2b7352]' : 'text-[#a8523a]'
                        }`}
                      >
                        {txn.kind === 'in' ? '+' : '-'}
                        {formatRupiah(txn.amount)}
                      </span>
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
