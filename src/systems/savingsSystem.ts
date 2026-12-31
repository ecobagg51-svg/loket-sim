import type { SavingsAccountState } from '../types/game';

export const DEFAULT_MONTHLY_INTEREST_RATE = 0.015; // 1.5% per bulan

export function createInitialSavingsAccount(): SavingsAccountState {
  return {
    balance: 0,
    totalInterestEarned: 0,
    monthlyRate: DEFAULT_MONTHLY_INTEREST_RATE,
    lastInterestMonth: 1,
  };
}

export function calculateMonthlyInterest(account: SavingsAccountState): number {
  if (account.balance <= 0) return 0;
  return Math.round(account.balance * account.monthlyRate);
}

export function applyMonthlyInterest(
  account: SavingsAccountState,
  month: number,
): { nextAccount: SavingsAccountState; interestEarned: number } {
  const interestEarned = calculateMonthlyInterest(account);
  return {
    interestEarned,
    nextAccount: {
      ...account,
      balance: account.balance + interestEarned,
      totalInterestEarned: account.totalInterestEarned + interestEarned,
      lastInterestMonth: month,
    },
  };
}

export function depositToSavings(
  personalBalance: number,
  account: SavingsAccountState,
  amount: number,
): { personalBalance: number; account: SavingsAccountState; moved: number } {
  const moved = Math.max(0, Math.min(personalBalance, Math.floor(amount)));
  if (moved <= 0) return { personalBalance, account, moved: 0 };
  return {
    personalBalance: personalBalance - moved,
    account: {
      ...account,
      balance: account.balance + moved,
    },
    moved,
  };
}

export function withdrawFromSavings(
  personalBalance: number,
  account: SavingsAccountState,
  amount: number,
): { personalBalance: number; account: SavingsAccountState; moved: number } {
  const moved = Math.max(0, Math.min(account.balance, Math.floor(amount)));
  if (moved <= 0) return { personalBalance, account, moved: 0 };
  return {
    personalBalance: personalBalance + moved,
    account: {
      ...account,
      balance: account.balance - moved,
    },
    moved,
  };
}
