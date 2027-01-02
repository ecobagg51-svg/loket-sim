import { useMemo, useState } from 'react';
import { CheckCircle2, Newspaper, X } from 'lucide-react';
import { MINI_TTS_PUZZLES, type MiniTtsPuzzle } from '../systems/deskInteractionSystem';
import { useModalOpenGuard } from './useModalOpenGuard';

interface CrosswordModalProps {
  dayOfYear: number;
  completedDayKeys: string[];
  totalSolved: number;
  dayKey: string;
  onSolved: (puzzleTitle: string, dayKey: string) => void;
  onClose: () => void;
}

export function CrosswordModal({
  dayOfYear,
  completedDayKeys,
  totalSolved,
  dayKey,
  onSolved,
  onClose,
}: CrosswordModalProps) {
  const { safeClose, backdropProps, dialogProps } = useModalOpenGuard(true, onClose);
  const dailyIdx = Math.max(0, dayOfYear - 1) % MINI_TTS_PUZZLES.length;
  const [puzzleIdx, setPuzzleIdx] = useState(dailyIdx);
  const puzzle: MiniTtsPuzzle = useMemo(() => MINI_TTS_PUZZLES[puzzleIdx], [puzzleIdx]);

  const alreadySolvedToday = completedDayKeys.includes(dayKey) && puzzleIdx === dailyIdx;
  const [answers, setAnswers] = useState<Record<number, string>>(() => {
    if (!alreadySolvedToday) return {};
    const prefill: Record<number, string> = {};
    puzzle.entries.forEach((e) => {
      prefill[e.number] = e.answer;
    });
    return prefill;
  });
  const [showHint, setShowHint] = useState<Record<number, boolean>>({});
  const [message, setMessage] = useState<string | null>(
    alreadySolvedToday ? 'TTS edisi hari ini sudah selesai! Kamu bisa coba edisi lainnya.' : null,
  );
  const [solved, setSolved] = useState(alreadySolvedToday);

  const handleCheck = () => {
    const allRight = puzzle.entries.every(
      (entry) => (answers[entry.number] ?? '').trim().toUpperCase() === entry.answer,
    );
    if (allRight) {
      setSolved(true);
      setMessage('Luar biasa! Semua jawaban TTS benar. Bonus mood +8!');
      onSolved(puzzle.title, dayKey);
    } else {
      setMessage('Ada huruf yang belum cocok. Coba tekan Petunjuk bila perlu.');
    }
  };

  const handleSwitchEdition = () => {
    const nextIdx = (puzzleIdx + 1) % MINI_TTS_PUZZLES.length;
    setPuzzleIdx(nextIdx);
    setAnswers({});
    setShowHint({});
    setMessage(null);
    setSolved(false);
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0d1713]/85 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Koran Pagi & Teka-Teki Silang"
      {...backdropProps}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border-2 border-[#c58a2c]/60 bg-[#f4efe4] text-[#1e2d26] shadow-2xl"
        {...dialogProps}
      >
        <div className="flex items-center justify-between border-b border-[#d9ceb8] bg-[#1e332b] px-4 py-3 text-[#f4efe4]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#c58a2c] text-[#15241e]">
              <Newspaper className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-[#e6c17d]">
                Koran Pagi · Total {totalSolved} Selesai
              </div>
              <h2 className="truncate text-sm font-bold leading-snug">{puzzle.title}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={safeClose}
            aria-label="Tutup Koran Pagi"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#f4efe4]/20 bg-[#15241e] text-[#f4efe4] active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {puzzle.entries.map((entry) => {
            const val = (answers[entry.number] ?? '').toUpperCase();
            const isCorrect = val === entry.answer;
            return (
              <div
                key={entry.number}
                className="rounded-xl border border-[#d6cab2] bg-[#efe6d4] p-3"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#1e332b]">
                    {entry.number}. {entry.direction}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setShowHint((prev) => ({
                        ...prev,
                        [entry.number]: !prev[entry.number],
                      }))
                    }
                    className="min-h-[30px] rounded-lg border border-[#c58a2c]/45 bg-[#f8f3e8] px-2.5 text-[10px] font-bold text-[#7a5418] active:scale-95"
                  >
                    {showHint[entry.number] ? 'Tutup Hint' : 'Petunjuk'}
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-[#2c3b34]">{entry.clue}</p>

                {/* Visual crossword letter boxes */}
                <div className="mt-2 flex flex-wrap gap-1">
                  {Array.from({ length: entry.answer.length }).map((_, i) => (
                    <span
                      key={i}
                      className={`flex h-7 w-7 items-center justify-center rounded border font-mono text-xs font-bold ${
                        solved && isCorrect
                          ? 'border-[#2f855a] bg-[#e0f4e8] text-[#1b4d34]'
                          : val[i]
                            ? 'border-[#1e332b]/45 bg-white text-[#15241e]'
                            : 'border-[#cbbca2] bg-[#faf6ee] text-[#9aa59f]'
                      }`}
                    >
                      {val[i] ?? (showHint[entry.number] && i % 2 === 0 ? entry.answer[i] : '')}
                    </span>
                  ))}
                </div>

                <input
                  type="text"
                  value={val}
                  maxLength={entry.answer.length}
                  disabled={solved}
                  autoCapitalize="characters"
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase();
                    setAnswers((prev) => ({ ...prev, [entry.number]: cleaned }));
                    setMessage(null);
                  }}
                  placeholder={`Ketik ${entry.answer.length} huruf...`}
                  className="mt-2 min-h-[44px] w-full rounded-xl border border-[#cbbca2] bg-white px-3 font-mono text-sm font-bold tracking-[0.2em] uppercase text-[#1e2d26] outline-none focus:border-[#c58a2c] disabled:bg-[#e7f4ec]"
                />
              </div>
            );
          })}

          {message && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                solved
                  ? 'border-[#4a9b74] bg-[#e1f3e8] text-[#1b4d34]'
                  : 'border-[#c58a2c]/60 bg-[#fdf3de] text-[#6d4b12]'
              }`}
            >
              {solved && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2f855a]" />}
              <span>{message}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 border-t border-[#d9ceb8] bg-[#ebe2d0] p-3">
          {!solved ? (
            <button
              type="button"
              onClick={handleCheck}
              className="min-h-[44px] flex-1 rounded-xl bg-[#1e332b] px-4 text-xs font-bold text-[#f4efe4] shadow active:scale-[0.98]"
            >
              Cek Jawaban
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSwitchEdition}
              className="min-h-[44px] flex-1 rounded-xl bg-[#276749] px-4 text-xs font-bold text-[#f4efe4] shadow active:scale-[0.98]"
            >
              Edisi Lainnya
            </button>
          )}
          <button
            type="button"
            onClick={handleSwitchEdition}
            className="min-h-[44px] rounded-xl border border-[#bcae96] bg-[#f4efe4] px-3.5 text-xs font-semibold text-[#1e332b] active:scale-[0.98]"
          >
            Ganti Soal
          </button>
        </div>
      </div>
    </div>
  );
}
