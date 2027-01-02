import type { SeatRequirement, TrainClass } from '../types/game';
import { formatSeatRequirementLabel } from './seatMapSystem';

export const TOURIST_NAMES = [
  'Lucas Meyer',
  'Emma Carter',
  'Kenji Sato',
  'Sophie Laurent',
  'Daniel Brooks',
  'Mia Hansen',
];

export const TOURIST_SHIRTS = [0x3d7a8a, 0xc78942, 0x4b7857, 0xb05c4c];
export const TOURIST_SKIN_COLORS = [0xf0d2bc, 0xe8c4a6, 0xdeb290];

export function buildTouristDialogue(params: {
  quantity: number;
  trainClass: TrainClass;
  destinationName: string;
  departureTime: string;
  seatRequirements?: SeatRequirement[];
  isRoundTrip?: boolean;
}): { englishText: string; translatedText: string } {
  const classEn =
    params.trainClass === 'Eksekutif'
      ? 'executive'
      : params.trainClass === 'Bisnis'
        ? 'business'
        : 'economy';
  const ticketWord = params.quantity === 1 ? 'ticket' : 'tickets';
  const tripEn = params.isRoundTrip ? ' round-trip' : '';

  const enSeatLabels: Record<SeatRequirement, string> = {
    near_outlet: 'near a power outlet',
    near_toilet: 'close to the restroom',
    away_from_door: 'away from the door',
    forward: 'forward-facing',
    adjacent: 'seats together',
    facing: 'facing seats',
  };
  const seatReqs = params.seatRequirements ?? [];
  const seatEn =
    seatReqs.length > 0
      ? `, ${seatReqs.map((r) => enSeatLabels[r]).join(' and ')} please`
      : '';

  const englishText = `Hello! ${params.quantity} ${classEn}${tripEn} ${ticketWord} to ${params.destinationName} at ${params.departureTime}${seatEn}.`;

  const seatId =
    params.seatRequirements && params.seatRequirements.length > 0
      ? ` Kursi: ${params.seatRequirements.map(formatSeatRequirementLabel).join(', ')}.`
      : '';
  const tripId = params.isRoundTrip ? ' (Pulang-Pergi)' : '';
  const translatedText = `Halo! Pesan ${params.quantity} tiket ${params.trainClass}${tripId} ke ${params.destinationName} jam ${params.departureTime}.${seatId}`;

  return { englishText, translatedText };
}
