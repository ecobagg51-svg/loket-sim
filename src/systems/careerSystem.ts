import type {
  CareerRank,
  MonthlyProgress,
  PayslipData,
  SavingsGoal,
  StationId,
} from '../types/game';
import { getMonthName } from './calendarSystem';

export interface RankConfig {
  rank: CareerRank;
  displayLabel: string;
  baseSalary: number;
  mealTransportMin: number;
  mealTransportMax: number;
  minShifts: number;
  minAccuracy: number;
  nextRank: CareerRank | null;
}

export const CAREER_RANKS: RankConfig[] = [
  {
    rank: 'Magang',
    displayLabel: 'Trainee / Magang',
    baseSalary: 2500000,
    mealTransportMin: 300000,
    mealTransportMax: 600000,
    minShifts: 0,
    minAccuracy: 0,
    nextRank: 'Petugas Junior',
  },
  {
    rank: 'Petugas Junior',
    displayLabel: 'Petugas Loket Junior',
    baseSalary: 3500000,
    mealTransportMin: 600000,
    mealTransportMax: 900000,
    minShifts: 4,
    minAccuracy: 75,
    nextRank: 'Petugas Senior',
  },
  {
    rank: 'Petugas Senior',
    displayLabel: 'Petugas Loket Senior',
    baseSalary: 5000000,
    mealTransportMin: 800000,
    mealTransportMax: 1200000,
    minShifts: 10,
    minAccuracy: 82,
    nextRank: 'Supervisor Loket',
  },
  {
    rank: 'Supervisor Loket',
    displayLabel: 'Supervisor Loket',
    baseSalary: 7500000,
    mealTransportMin: 1200000,
    mealTransportMax: 1800000,
    minShifts: 18,
    minAccuracy: 88,
    nextRank: null,
  },
];

export function formatCareerRankLabel(rank: CareerRank): string {
  return CAREER_RANKS.find((r) => r.rank === rank)?.displayLabel ?? rank;
}

export const SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: 'renovasi-kos',
    name: 'Renovasi Kamar Kos',
    targetAmount: 3500000,
    description: 'Cat ulang dinding, rak buku, dan meja belajar nyaman.',
  },
  {
    id: 'kirim-kampung',
    name: 'Kirim ke Kampung',
    targetAmount: 5000000,
    description: 'Bantu kebutuhan keluarga dan oleh-oleh saat libur panjang.',
  },
  {
    id: 'beli-motor',
    name: 'Beli Motor Harian',
    targetAmount: 12000000,
    description: 'Kendaraan irit untuk berangkat shift pagi maupun sore.',
  },
];

export function getRankConfig(rank: CareerRank): RankConfig {
  return CAREER_RANKS.find((r) => r.rank === rank) ?? CAREER_RANKS[0];
}

export function getNextRankConfig(rank: CareerRank): RankConfig | null {
  const current = getRankConfig(rank);
  if (!current.nextRank) return null;
  return getRankConfig(current.nextRank);
}

export function getRankIndex(rank: CareerRank): number {
  const idx = CAREER_RANKS.findIndex((r) => r.rank === rank);
  return idx >= 0 ? idx : 0;
}

export function evaluateRank(
  totalShifts: number,
  avgAccuracy: number,
): CareerRank {
  let highest: CareerRank = 'Magang';
  for (const cfg of CAREER_RANKS) {
    if (totalShifts >= cfg.minShifts && avgAccuracy >= cfg.minAccuracy) {
      highest = cfg.rank;
    }
  }
  return highest;
}

export function createEmptyMonthlyProgress(
  year: number,
  month: number,
): MonthlyProgress {
  return {
    year,
    month,
    shiftsCompleted: 0,
    accuracySum: 0,
    overtimeEventShifts: 0,
    ticketsSold: 0,
  };
}

export function getStationAllowanceRate(stationId: StationId): number {
  if (stationId === 'hub') return 0.2;
  if (stationId === 'menengah') return 0.1;
  return 0;
}

export function calculateMonthlyPayslip(
  progress: MonthlyProgress,
  currentRank: CareerRank,
  newRank: CareerRank,
  hasErgonomicChair: boolean,
  options?: {
    stationId?: StationId;
    stationName?: string;
    isLebaranMonth?: boolean;
    closingAccurateCount?: number;
  },
): PayslipData {
  const cfg = getRankConfig(newRank);
  const avgAccuracy =
    progress.shiftsCompleted > 0
      ? Math.round(progress.accuracySum / progress.shiftsCompleted)
      : 100;

  const baseSalary = cfg.baseSalary;

  // Tunjangan makan/transport berada di rentang resmi tiap jenjang karier
  const shiftFactor = Math.max(0, Math.min(1, progress.shiftsCompleted / 18));
  const mealTransportRaw =
    cfg.mealTransportMin + (cfg.mealTransportMax - cfg.mealTransportMin) * shiftFactor;
  const mealTransportAllowance = Math.round(mealTransportRaw / 25000) * 25000;

  // Tunjangan penempatan mutasi stasiun (+0% pinggiran, +10% menengah, +20% hub)
  const stationRate = getStationAllowanceRate(options?.stationId ?? 'pinggiran');
  const stationAllowance = Math.round((baseSalary * stationRate) / 10000) * 10000;

  // Bonus akurasi & layanan (Rp100.000 – Rp500.000)
  const accNorm = Math.max(0, Math.min(1, avgAccuracy / 100));
  const closingBonusBoost = Math.min(100000, (options?.closingAccurateCount ?? 0) * 25000);
  const accuracyBonusRaw = 100000 + Math.round((300000 * accNorm) / 10000) * 10000 + closingBonusBoost;
  const accuracyBonus = Math.min(500000, Math.max(100000, accuracyBonusRaw));

  // Insentif event musiman (Rp200.000 – Rp800.000 bila ada shift event/mudik/nataru)
  const eventOvertimeBonus =
    progress.overtimeEventShifts > 0
      ? Math.min(800000, Math.max(200000, progress.overtimeEventShifts * 150000))
      : 0;

  // THR khusus bulan Lebaran (1x gaji pokok)
  const thrBonus = options?.isLebaranMonth ? baseSalary : 0;

  const ergonomicBonus = hasErgonomicChair ? 150000 : 0;

  const totalPay =
    baseSalary +
    mealTransportAllowance +
    stationAllowance +
    accuracyBonus +
    eventOvertimeBonus +
    thrBonus +
    ergonomicBonus;

  return {
    monthName: getMonthName(progress.month),
    year: progress.year,
    previousRank: currentRank,
    newRank,
    promoted: currentRank !== newRank,
    shiftsCompleted: progress.shiftsCompleted,
    avgAccuracy,
    baseSalary,
    mealTransportAllowance,
    stationAllowance,
    stationName: options?.stationName,
    accuracyBonus,
    eventOvertimeBonus,
    thrBonus,
    ergonomicBonus,
    totalPay,
  };
}

export function getSavingsGoalById(id: string): SavingsGoal {
  return SAVINGS_GOALS.find((g) => g.id === id) ?? SAVINGS_GOALS[0];
}
