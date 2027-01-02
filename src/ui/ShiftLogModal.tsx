import { BookOpen, X } from 'lucide-react';
import type { CalendarInfo, ShiftLogEntry } from '../types/game';
import { formatFullDate, formatShiftLabel } from '../systems/calendarSystem';
import { useModalOpenGuard } from './useModalOpenGuard';

interface ShiftLogModalProps {
  calendar: CalendarInfo;
  entries: ShiftLogEntry[];
  staffNotes?: string[];
  onClose: () => void;
}

export function ShiftLogModal({
  calendar,
  entries,
  staffNotes = [],
  onClose,
}: ShiftLogModalProps) {
  const { safeClose, backdropProps, dialogProps } = useModalOpenGuard(true, onClose);

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/76 p-3 sm:p-4"
      {...backdropProps}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="logbook-title"
        className="flex max-h-[88dvh] w-full max-w-md flex-col animate-panel-in rounded-2xl border border-[#c58a2c]/55 bg-[#f4efe4] text-[#182620] shadow-2xl"
        {...dialogProps}
      >
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1e332b] text-[#e8c373]">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="logbook-title"
                className="text-base font-bold text-[#182620] sm:text-lg"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Buku Log Serah Terima
              </h2>
              <p className="text-[11px] text-[#52615a]">
                {formatFullDate(calendar)} · Shift {formatShiftLabel(calendar.shift)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={safeClose}
            aria-label="Tutup buku log"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl border border-[#1e332b]/12 bg-[#efe6d4] p-3.5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-bold text-[#1e332b] sm:text-sm">
                  {entry.title}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-[#637069]">
                  {entry.timeLabel}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#3a4b43]">{entry.body}</p>
            </div>
          ))}
          {staffNotes.length > 0 && (
            <div className="rounded-xl border border-[#2b7352]/25 bg-[#e6f0eb] p-3 text-xs">
              <div className="font-bold text-[#1e332b]">Catatan Rekan Shift</div>
              <ul className="mt-1 space-y-1 text-[#2f453b]">
                {staffNotes.slice(-4).reverse().map((note, idx) => (
                  <li key={idx}>• {note}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="border-t border-[#1e332b]/12 p-3.5">
          <button
            type="button"
            onClick={safeClose}
            className="min-h-[44px] w-full rounded-xl bg-[#2b7352] px-4 text-sm font-semibold text-[#f7f2e8] hover:bg-[#338761]"
          >
            Mengerti, Siap Bertugas
          </button>
        </div>
      </div>
    </div>
  );
}
