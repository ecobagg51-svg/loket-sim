import type {
  ActiveIncident,
  FanSpeed,
  IncidentType,
  TrainClass,
  WeatherType,
} from '../types/game';
import { STATIONS, TRAIN_CLASSES } from './ticketSystem';

let incidentSeq = 1;

export interface WrongCounterScenario {
  topic: string;
  destination: string;
  line: string;
}

export const WRONG_COUNTER_SCENARIOS: WrongCounterScenario[] = [
  {
    topic: 'tiket bus kota',
    destination: 'Terminal Bus sebelah timur',
    line: 'Permisi Mas, mau beli tiket bus kota jurusan Karanganyar di sini ya?',
  },
  {
    topic: 'kirim paket ekspedisi',
    destination: 'Loket Ekspedisi Cargo di ujung peron',
    line: 'Mas, mau kirim dus oleh-oleh ekspedisi kilat, bayarnya di sini?',
  },
  {
    topic: 'tiket angkot / shuttle',
    destination: 'Pangkalan Shuttle depan stasiun',
    line: 'Maaf Mas, loket shuttle bandara dan angkot arah kota sebelah mana ya?',
  },
  {
    topic: 'titip helm / motor',
    destination: 'Pos Parkir & Penitipan di halaman depan',
    line: 'Permisi Mas, bayar penitipan motor menginap di loket ini bukan ya?',
  },
];

export function pickWrongCounterScenario(): WrongCounterScenario {
  return WRONG_COUNTER_SCENARIOS[
    Math.floor(Math.random() * WRONG_COUNTER_SCENARIOS.length)
  ];
}

export function createOperationalIncident(
  currentMinutes: number,
  weather: WeatherType,
): ActiveIncident {
  const isAfternoonToEvening = currentMinutes >= 960; // >= 16:00
  const pool: IncidentType[] = ['power_flicker', 'train_delay', 'coach_diversion'];
  if (isAfternoonToEvening) {
    pool.push('platform_outage', 'platform_outage');
  }
  if (weather === 'hujan') {
    pool.push('power_flicker', 'train_delay');
  }

  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const now = Date.now();
  const id = `INC-${incidentSeq++}-${now.toString(36)}`;

  if (chosen === 'power_flicker') {
    return {
      id,
      type: 'power_flicker',
      title: 'Gangguan Listrik & Reboot Monitor',
      detail: 'Lampu darurat menyala hangat. Tekan "Restart Sistem" di monitor atau tunggu sebentar.',
      startedAtMs: now,
      endsAtMs: now + 18000,
    };
  }

  if (chosen === 'platform_outage') {
    return {
      id,
      type: 'platform_outage',
      title: 'Perbaikan Lampu Peron Luar',
      detail: 'Petugas teknis sedang memperbaiki lampu peron. Layani penumpang dengan lampu meja loket.',
      startedAtMs: now,
      endsAtMs: now + 45000,
    };
  }

  if (chosen === 'coach_diversion') {
    const affectedClass: TrainClass =
      TRAIN_CLASSES[Math.floor(Math.random() * TRAIN_CLASSES.length)];
    return {
      id,
      type: 'coach_diversion',
      title: `Pengalihan Gerbong ${affectedClass}`,
      detail: `Satu gerbong kelas ${affectedClass} dialihkan. Gunakan tombol bantu "Cari Kursi Alternatif" bila muncul.`,
      startedAtMs: now,
      endsAtMs: now + 50000,
      affectedClass,
    };
  }

  // train_delay
  const delayedStation = STATIONS[Math.floor(Math.random() * STATIONS.length)];
  const delayMinutes = 15 + Math.floor(Math.random() * 4) * 10; // 15, 25, 35, 45 menit
  return {
    id,
    type: 'train_delay',
    title: `Delay KA Arah ${delayedStation.name} (+${delayMinutes} mnt)`,
    detail: `Gangguan jalur sementara. Penumpang rute ${delayedStation.name} boleh reschedule gratis tanpa admin.`,
    startedAtMs: now,
    endsAtMs: now + 55000,
    delayedStationCode: delayedStation.code,
    delayMinutes,
  };
}

/**
 * Menghitung suhu ruangan loket sederhana (26°C - 33°C) berdasarkan jam, cuaca, & kecepatan kipas.
 */
export function calculateRoomTempC(
  minutesFromMidnight: number,
  weather: WeatherType,
  fanSpeed: FanSpeed,
): number {
  let base = 27.5;
  if (minutesFromMidnight >= 630 && minutesFromMidnight <= 930) {
    // 10:30 - 15:30 siang terik
    base = 31.8;
  } else if (minutesFromMidnight > 930 && minutesFromMidnight <= 1080) {
    base = 29.4;
  } else if (minutesFromMidnight > 1080) {
    base = 26.8;
  }

  if (weather === 'mendung') base -= 1.6;
  if (weather === 'hujan') base -= 3.2;

  const fanCooling = fanSpeed === 0 ? 0 : fanSpeed === 1 ? 1.2 : fanSpeed === 2 ? 2.4 : 3.5;
  return Math.round((Math.max(24, base - fanCooling)) * 10) / 10;
}

export function isRoomWarm(tempC: number): boolean {
  return tempC >= 30.0;
}
