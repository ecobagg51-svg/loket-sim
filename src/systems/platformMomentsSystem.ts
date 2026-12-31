import type { SpecialEventType, WeatherType } from '../types/game';

const WAVE_MESSAGES = [
  'Masinis melambaikan tangan dari kabin. Semangat bertugas!',
  'Kondektur menyapa ramah dari peron. Senyum kembali membuat suasana hangat.',
  'Sapaan klakson hangat dari kereta lokal. Mood kerja sedikit naik!',
];

export function pickTrainWaveMessage(): string {
  return WAVE_MESSAGES[Math.floor(Math.random() * WAVE_MESSAGES.length)];
}

/** Estimasi antrean tipis non-mengganggu sesuai jam, cuaca, dan event */
export function getSimulatedQueueCount(params: {
  hasWaitingPassenger: boolean;
  gameMinutes: number;
  trafficMultiplier: number;
  specialEvent: SpecialEventType;
  weather: WeatherType;
}): number {
  const { hasWaitingPassenger, gameMinutes, trafficMultiplier, specialEvent, weather } = params;
  const hour = Math.floor(gameMinutes / 60);
  const isPeak = (hour >= 7 && hour <= 9) || (hour >= 16 && hour <= 19);
  let base = isPeak ? 2 : 0;
  if (trafficMultiplier > 1.15) base += 1;
  if (specialEvent !== 'none') base += 1;
  if (weather === 'hujan') base = Math.max(0, base - 1);
  if (hasWaitingPassenger) {
    base = Math.max(1, base);
  }
  return Math.min(6, base);
}

/** Kondisi saat tanda peringatan lantai basah kuning relevan ditampilkan */
export function shouldSuggestWetFloorSign(weather: WeatherType, cleanerVisible: boolean): boolean {
  return weather === 'hujan' || cleanerVisible;
}
