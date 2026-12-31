import { Flame, Play, Trophy, X } from 'lucide-react';
import type { RushHourRecord } from '../types/game';

interface RushHourModalProps {
  record: RushHourRecord;
  lastRun: { score: number; accuracy: number; served: number } | null;
  onStart: () => void;
  onClose: () => void;
}

export function RushHourModal({
  record,
  lastRun,
  onStart,
  onClose,
}: RushHourModalProps) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/75 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rush-hour-title"
        className="w-full max-w-sm animate-panel-in rounded-2xl border border-[#c58a2c]/50 bg-[#f4efe4] p-5 text-[#182620] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#a8523a] text-[#fff8ee]">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="rush-hour-title"
                className="text-base font-bold text-[#182620]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Mode Tantangan Rush Hour
              </h2>
              <p className="text-[11px] text-[#5c6a63]">3 Menit Real-Life · Terpisah dari Karier</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup mode Rush Hour"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#3e4f47]">
          Layani penumpang sebanyak mungkin dalam 3 menit dengan akurasi tinggi.
          Progres karier utama, saldo, dan kalender Anda tidak akan terpengaruh.
        </p>

        <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-[#1e332b]/12 bg-[#eae1cf] p-3 text-center">
          <div>
            <p className="text-[10px] font-medium text-[#5a6962]">Skor Tertinggi</p>
            <p className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#a8523a]">
              {record.highScore}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-medium text-[#5a6962]">Akurasi Terbaik</p>
            <p className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#2b7352]">
              {record.bestAccuracy}%
            </p>
          </div>
          <div>
            <p className="text-[10px] font-medium text-[#5a6962]">Rekor Penumpang</p>
            <p className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#182620]">
              {record.bestServed}
            </p>
          </div>
        </div>

        {lastRun && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#2b7352]/30 bg-[#e6f0eb] px-3 py-2 text-xs text-[#1d4d38]">
            <Trophy className="h-4 w-4 shrink-0 text-[#c58a2c]" />
            <span>
              Hasil terakhir: <strong>{lastRun.score} poin</strong> · {lastRun.served} penumpang ·{' '}
              {lastRun.accuracy}% akurat
            </span>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={onStart}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#a8523a] px-4 text-sm font-semibold text-[#fff9f2] hover:bg-[#91432d]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{lastRun ? 'Main Rush Hour Lagi' : 'Mulai Rush Hour (3:00)'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] w-full rounded-xl border border-[#1e332b]/20 bg-[#efe6d4] px-4 text-xs font-semibold text-[#182620] hover:bg-[#e5d9c3]"
          >
            Kembali ke Menu
          </button>
        </div>
      </div>
    </div>
  );
}
