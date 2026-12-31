import type { CalendarInfo, HtDispatchMessage, ShiftLogEntry, WeatherType } from '../types/game';
import { formatClockTime, formatShiftLabel } from './calendarSystem';
import { getYearlyEventSchedule } from './eventSystem';
import type { YearlyEventModifiers } from '../types/game';

const HANDOVER_NOTES = [
  'Kertas printer tinggal separuh rol — kalau habis nanti tinggal klik tombol isi ulang ya.',
  'Kipas dinding sudah dibersihkan tadi, putarannya lebih halus sekarang.',
  'Penumpang pagi tadi banyak yang bayar pakai uang Rp50.000, cek recehan di laci.',
  'Cangkir kopi cadangan ada di bawah meja. Selamat bertugas!',
  'Tombol mikrofon pengeras suara sudah dicek normal, suara ding-dong jernih.',
];

const DELAY_NOTES = [
  'KA arah Timur terlambat sekitar 10–15 menit karena silang jalur di stasiun sebelumnya.',
  'KA lokal dari Barat masuk Jalur 2 siang ini. Mohon informasikan bila ada yang bertanya.',
  'Jadwal keberangkatan sementara aman, hanya kereta ekspres tambahan melintas pelan.',
];

export function generateShiftLogEntries(
  calendar: CalendarInfo,
  modifiers: YearlyEventModifiers,
  weather: WeatherType,
): ShiftLogEntry[] {
  const prevShift = calendar.shift === 'pagi' ? 'Sore' : 'Pagi';
  const seed = calendar.year * 37 + calendar.dayOfYear * 13;
  const entries: ShiftLogEntry[] = [
    {
      id: `log-handover-${calendar.dayOfYear}`,
      title: `Catatan Shift ${prevShift}`,
      body: HANDOVER_NOTES[seed % HANDOVER_NOTES.length],
      kind: 'handover',
      timeLabel: formatShiftLabel(calendar.shift) === 'Pagi' ? '21:00' : '13:30',
    },
    {
      id: `log-ops-${calendar.dayOfYear}`,
      title: 'Info Perjalanan & Cuaca',
      body: `${DELAY_NOTES[(seed + 1) % DELAY_NOTES.length]} Perkiraan cuaca hari ini: ${
        weather === 'hujan'
          ? 'Hujan ringan, beberapa penumpang membawa payung.'
          : weather === 'mendung'
            ? 'Mendung sejuk, cocok ditemani kopi hangat.'
            : 'Cerah bersahabat.'
      }`,
      kind: 'delay',
      timeLabel: formatClockTime(calendar.shiftStartMinutes),
    },
  ];

  if (calendar.activeEvent) {
    entries.push({
      id: `log-ev-active-${calendar.dayOfYear}`,
      title: `Event Aktif: ${calendar.activeEvent.name}`,
      body: `${calendar.activeEvent.note} Modifier tarif saat ini: ${calendar.activeEvent.badgeLabel}.`,
      kind: 'event',
      timeLabel: 'Aktif',
    });
  } else {
    const schedule = getYearlyEventSchedule(modifiers);
    const upcoming = schedule
      .filter((e) => e.startDayOfYear > calendar.dayOfYear)
      .sort((a, b) => a.startDayOfYear - b.startDayOfYear);
    if (upcoming.length > 0) {
      entries.push({
        id: `log-ev-next-${calendar.dayOfYear}`,
        title: `Event Mendatang: ${upcoming[0].name}`,
        body: `Siap-siap ${upcoming[0].note.toLowerCase()} (Tarif: ${upcoming[0].badgeLabel}).`,
        kind: 'ops',
        timeLabel: `H${upcoming[0].startDayOfYear}`,
      });
    }
  }

  return entries;
}

const HT_MESSAGES: Array<{ sender: string; channel: string; text: string }> = [
  {
    sender: 'Kondektur Peron',
    channel: 'CH-1',
    text: 'Monitor loket, KA lokal masuk Jalur 2 dalam 5 menit. Mohon umumkan bila perlu.',
  },
  {
    sender: 'PPKA Stasiun',
    channel: 'CH-1',
    text: 'Info jalur: kereta arah Timur tertahan sebentar di sinyal masuk, delay sekitar 10 menit.',
  },
  {
    sender: 'Petugas Keamanan',
    channel: 'CH-2',
    text: 'Antrean di peron luar terpantau tertib. Semangat jaga loketnya, Mas!',
  },
  {
    sender: 'Kondektur Peron',
    channel: 'CH-1',
    text: 'Ada kereta tambahan akhir pekan tujuan Yogyakarta dibuka di jadwal berikutnya.',
  },
  {
    sender: 'Pusat Jaringan',
    channel: 'CH-3',
    text: 'Koneksi QRIS sempat padat sebentar, mohon tunggu layar verifikasi sampai selesai.',
  },
  {
    sender: 'Petugas Kebersihan',
    channel: 'CH-2',
    text: 'Lantai dekat pintu peron mulai licin karena gerimis, harap ingatkan penumpang berhati-hati.',
  },
];

let htCounter = 1;

export function generateHtDispatch(currentMinutes: number): HtDispatchMessage {
  const picked = HT_MESSAGES[Math.floor(Math.random() * HT_MESSAGES.length)];
  return {
    id: `HT-${htCounter++}`,
    sender: picked.sender,
    channel: picked.channel,
    text: picked.text,
    timeLabel: formatClockTime(currentMinutes),
  };
}

export const PA_ANNOUNCEMENTS = [
  '“Perhatian, bagi penumpang yang tertinggal barang di loket harap melapor ke petugas.”',
  '“Dimohon kepada calon penumpang untuk mengantre dengan rapi di depan kaca loket.”',
  '“Kereta api lokal segera tiba di Jalur 2. Harap berdiri di belakang garis kuning.”',
];
