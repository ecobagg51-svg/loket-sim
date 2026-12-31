import type {
  CareerRank,
  LegacyEntry,
  YearlyTotalsAccumulator,
  YearlyWrappedData,
} from '../types/game';
import { getStationByCode } from './ticketSystem';

export function createEmptyYearlyAccumulator(): YearlyTotalsAccumulator {
  return {
    passengersServed: 0,
    ticketsSold: 0,
    revenue: 0,
    incidentsHandled: 0,
    counterfeitsCaught: 0,
    salaryEarned: 0,
    busiestDay: 1,
    busiestDayServed: 0,
    busiestLabel: 'Operasional Reguler',
    routeCounts: {},
  };
}

export function buildYearlyWrapped(
  year: number,
  acc: YearlyTotalsAccumulator,
  totalSavingsBalance: number,
): YearlyWrappedData {
  let topCode = 'YKT';
  let topCount = -1;
  for (const [code, count] of Object.entries(acc.routeCounts)) {
    if (count > topCount) {
      topCode = code;
      topCount = count;
    }
  }
  const topStationName = topCount > 0 ? getStationByCode(topCode).name : 'Yogyakarta';

  return {
    year,
    totalPassengers: acc.passengersServed,
    totalTicketsSold: acc.ticketsSold,
    totalRevenue: acc.revenue,
    busiestEventLabel: acc.busiestLabel || 'Operasional Reguler',
    busiestDay: acc.busiestDay,
    topStationName,
    incidentsHandled: acc.incidentsHandled,
    counterfeitsCaught: acc.counterfeitsCaught,
    totalSalaryEarned: acc.salaryEarned,
    totalSavingsBalance,
  };
}

export function isLegacyEligible(
  rank: CareerRank,
  totalWealth: number,
  goalTargetAmount: number,
): boolean {
  return rank === 'Supervisor Loket' && totalWealth >= goalTargetAmount;
}

export function createLegacyEntry(params: {
  generation: number;
  staffName: string;
  finalRank: CareerRank;
  yearsServed: number;
  totalPassengers: number;
  totalSavings: number;
}): LegacyEntry {
  return {
    id: `LEG-${params.generation}-${Date.now().toString(36)}`,
    generation: params.generation,
    staffName: params.staffName.trim() || `Petugas Gen-${params.generation}`,
    finalRank: params.finalRank,
    yearsServed: Math.max(1, params.yearsServed),
    totalPassengers: params.totalPassengers,
    totalSavings: params.totalSavings,
  };
}
