import type { RushHourRecord } from '../types/game';

export const RUSH_HOUR_DURATION_SEC = 180; // 3 menit real-life

export function createEmptyRushHourRecord(): RushHourRecord {
  return {
    highScore: 0,
    bestAccuracy: 0,
    bestServed: 0,
  };
}

export function calculateRushHourScore(served: number, avgAccuracy: number): number {
  return Math.round(served * 120 * (0.5 + avgAccuracy / 200));
}

export function updateRushHourBest(
  prev: RushHourRecord,
  score: number,
  avgAccuracy: number,
  served: number,
): RushHourRecord {
  return {
    highScore: Math.max(prev.highScore, score),
    bestAccuracy: Math.max(prev.bestAccuracy, avgAccuracy),
    bestServed: Math.max(prev.bestServed, served),
  };
}
