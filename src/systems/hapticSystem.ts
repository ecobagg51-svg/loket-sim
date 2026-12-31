export type HapticPattern = 'tap' | 'stamp' | 'coin' | 'qris' | 'drawer_close';

const PATTERN_MS: Record<HapticPattern, number | number[]> = {
  tap: 15,
  stamp: 28,
  coin: 16,
  qris: [16, 40, 22],
  drawer_close: 22,
};

let hapticsEnabled = true;

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = enabled;
}

export function isHapticsEnabled(): boolean {
  return hapticsEnabled;
}

export function triggerHaptic(pattern: HapticPattern = 'tap'): void {
  if (!hapticsEnabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(PATTERN_MS[pattern]);
    }
  } catch {
    // Abaikan jika browser atau perangkat tidak mendukung Vibration API
  }
}
