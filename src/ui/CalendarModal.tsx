import { CalendarDays, Wallet, X } from 'lucide-react';
import type { CalendarInfo, YearlyEventModifiers } from '../types/game';
import {
  dayOfYearToDateLabel,
  formatFullDate,
  formatShiftLabel,
  formatShiftRange,
  getDaysUntilPayday,
} from '../systems/calendarSystem';
import { getYearlyEventSchedule } from '../systems/eventSystem';
import { useModalOpenGuard } from './useModalOpenGuard';

interface CalendarModalProps {
  calendar: CalendarInfo;
  modifiers: YearlyEventModifiers;
  onClose: () => void;
}

export function CalendarModal({
  calendar,
  modifiers,
  onClose,
}: CalendarModalProps) {
  const { safeClose, backdropProps, dialogProps } = useModalOpenGuard(true, onClose);
  const daysToPayday = getDaysUntilPayday(calendar);
  const events = getYearlyEventSchedule(modifiers);

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/76 p-3 sm:p-4"
      {...backdropProps}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="calendar-title"
        className="flex max-h-[88dvh] w-full max-w-md flex-col animate-panel-in rounded-2xl border-2 border-[#c58a2c]/55 bg-[#f4efe4] text-[#182620] shadow-2xl"
        {...dialogProps}
      >
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-[#a8523a]" />
            <div>
              <h2
                id="calendar-title"
                className="text-base font-bold text-[#182620]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Kalender Stasiun · Th. {calendar.year}
              </h2>
              <p className="text-[11px] text-[#52615a]">
                {formatFullDate(calendar)} · Hari {calendar.dayOfYear}/365
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={safeClose}
            aria-label="Tutup kalender"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[#e6dcc8] text-[#182620] hover:bg-[#d9ccb2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* Today's Shift & Payday */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-[#1e332b]/12 bg-[#ebe2cf] p-3 text-xs">
              <div className="text-[10px] font-medium text-[#56665f]">
                Shift Minggu {calendar.weekNumber}
              </div>
              <div className="mt-0.5 text-sm font-bold text-[#1e332b]">
                Shift {formatShiftLabel(calendar.shift)}
              </div>
              <div className="font-mono text-[11px] tabular-nums text-[#52615a]">
                {formatShiftRange(calendar.shift)}
              </div>
            </div>

            <div className="rounded-xl border border-[#2b7352]/25 bg-[#e6f0eb] p-3 text-xs">
              <div className="flex items-center gap-1 text-[10px] font-medium text-[#2b7352]">
                <Wallet className="h-3 w-3" />
                Gajian Berikutnya
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#182620]">
                {daysToPayday} hari lagi
              </div>
              <div className="text-[11px] text-[#455c52]">
                Tgl {calendar.daysInMonth} {calendar.monthName}
              </div>
            </div>
          </div>

          {/* Yearly Events List */}
          <div>
            <h3 className="text-xs font-bold text-[#3c4d45]">
              Jadwal Event Tahun {calendar.year}
            </h3>
            <p className="text-[11px] text-[#5e6e67]">
              Modifier tarif & diskon diacak sekali tiap pergantian tahun.
            </p>

            <div className="mt-2 space-y-2">
              {events.map((ev) => {
                const isActive = calendar.activeEvent?.id === ev.id;
                const isDiscount = ev.priceModifierPercent < 0;
                const isMarkup = ev.priceModifierPercent > 0;
                return (
                  <div
                    key={ev.id}
                    className={`rounded-xl border px-3 py-2.5 text-xs ${
                      isActive
                        ? 'border-[#c58a2c] bg-[#fbf1da]'
                        : 'border-[#1e332b]/12 bg-[#efe6d4]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-bold text-[#182620]">
                        {ev.name}
                        {isActive ? ' (Aktif)' : ''}
                      </span>
                      <span
                        className={`font-mono text-[11px] font-bold tabular-nums whitespace-nowrap ${
                          isDiscount
                            ? 'text-[#2b7352]'
                            : isMarkup
                              ? 'text-[#a8523a]'
                              : 'text-[#52615a]'
                        }`}
                      >
                        {ev.badgeLabel}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] tabular-nums text-[#52615a]">
                      {dayOfYearToDateLabel(ev.startDayOfYear)} –{' '}
                      {dayOfYearToDateLabel(ev.endDayOfYear)}
                    </div>
                    <p className="mt-1 text-[11px] text-[#45564f]">{ev.note}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
