import type { CalendarInfo, ShiftType, YearlyEventModifiers } from '../types/game';
import { getActiveEventForDay } from './eventSystem';

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const DAY_NAMES = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
];

export function getMonthName(month: number): string {
  const idx = Math.max(0, Math.min(11, Math.floor(month) - 1));
  return MONTH_NAMES[idx];
}

export function getShiftBounds(shift: ShiftType): { start: number; end: number } {
  if (shift === 'pagi') {
    return { start: 6 * 60, end: 13 * 60 + 30 }; // 06:00 - 13:30
  }
  return { start: 13 * 60 + 30, end: 21 * 60 }; // 13:30 - 21:00
}

export function dayOfYearToDateLabel(dayOfYear: number): string {
  const safeDay = ((((Math.floor(dayOfYear) - 1) % 365) + 365) % 365) + 1;
  let remaining = safeDay;
  let monthIndex = 0;
  while (monthIndex < MONTH_DAYS.length - 1 && remaining > MONTH_DAYS[monthIndex]) {
    remaining -= MONTH_DAYS[monthIndex];
    monthIndex += 1;
  }
  return `${remaining} ${MONTH_NAMES[monthIndex].slice(0, 3)}`;
}

/**
 * Rolling 2 shift selang-seling per minggu:
 * - Minggu ganjil (1, 3, 5, ...): Shift Pagi (06:00 - 13:30)
 * - Minggu genap (2, 4, 6, ...): Shift Sore (13:30 - 21:00)
 */
export function getCalendarInfo(
  year: number,
  dayOfYear: number,
  modifiers?: YearlyEventModifiers,
): CalendarInfo {
  const safeDay = Math.min(365, Math.max(1, Math.floor(dayOfYear)));
  let remaining = safeDay;
  let monthIndex = 0;

  while (monthIndex < MONTH_DAYS.length - 1 && remaining > MONTH_DAYS[monthIndex]) {
    remaining -= MONTH_DAYS[monthIndex];
    monthIndex += 1;
  }

  const totalDaysElapsed = (year - 1) * 365 + (safeDay - 1);
  const dayName = DAY_NAMES[totalDaysElapsed % 7];
  const weekNumber = Math.ceil(safeDay / 7);
  const shift: ShiftType = weekNumber % 2 === 1 ? 'pagi' : 'sore';
  const bounds = getShiftBounds(shift);

  return {
    year,
    dayOfYear: safeDay,
    month: monthIndex + 1,
    monthName: MONTH_NAMES[monthIndex],
    dayOfMonth: remaining,
    daysInMonth: MONTH_DAYS[monthIndex],
    dayName,
    weekNumber,
    shift,
    shiftStartMinutes: bounds.start,
    shiftEndMinutes: bounds.end,
    activeEvent: modifiers ? getActiveEventForDay(safeDay, modifiers) : null,
  };
}

export function getDaysUntilPayday(info: CalendarInfo): number {
  return Math.max(1, info.daysInMonth - info.dayOfMonth + 1);
}

export function advanceToNextDay(
  year: number,
  dayOfYear: number,
): { year: number; dayOfYear: number; monthChanged: boolean; yearChanged: boolean } {
  const prevInfo = getCalendarInfo(year, dayOfYear);
  const nextYear = dayOfYear >= 365 ? year + 1 : year;
  const nextDay = dayOfYear >= 365 ? 1 : dayOfYear + 1;
  const nextInfo = getCalendarInfo(nextYear, nextDay);

  return {
    year: nextYear,
    dayOfYear: nextDay,
    monthChanged: nextInfo.month !== prevInfo.month || nextYear !== year,
    yearChanged: nextYear !== year,
  };
}

export function formatClockTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.floor(totalMinutes));
  const hours = Math.floor(clamped / 60) % 24;
  const minutes = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function formatShortDate(info: CalendarInfo): string {
  return `${info.dayName}, ${info.dayOfMonth} ${info.monthName.slice(0, 3)}`;
}

export function formatFullDate(info: CalendarInfo): string {
  return `${info.dayName}, ${info.dayOfMonth} ${info.monthName} Th. ${info.year}`;
}

export function formatShiftLabel(shift: ShiftType): string {
  return shift === 'pagi' ? 'Pagi' : 'Sore';
}

export function formatShiftRange(shift: ShiftType): string {
  return shift === 'pagi' ? '06:00–13:30' : '13:30–21:00';
}
