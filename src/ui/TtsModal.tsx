import { useState } from 'react';
import { pickRandomTtsPuzzle, type MiniTtsPuzzle } from '../systems/deskInteractionSystem';

interface TtsModalProps {
  onSolved: (puzzleTitle: string) => void;
  onClose: () => void;
}

export function TtsModal({ onSolved, onClose }: TtsModalProps) {
  const [puzzle, setPuzzle] = useState<MiniTtsPuzzle>(() => pickRandomTtsPuzzle());
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showHint, setShowHint] = useState<Record<number, boolean>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const handleCheck = () => {
    const allRight = puzzle.entries.every(
      (entry) => (answers[entry.number] ?? '').trim().toUpperCase() === entry.answer,
    );
    if (allRight) {
      setSolved(true);
      setMessage('Mantap! Semua jawaban TTS benar. Suasana hati makin rileks!');
      onSolved(puzzle.title);
    } else {
      setMessage('Ada jawaban yang belum pas. Cek petunjuk huruf jika perlu.');
    }
  };

  const handleNextPuzzle = () => {
    const next = pickRandomTtsPuzzle(puzzle.id);
    setPuzzle(next);
    setAnswers({});
    setShowHint({});
    setMessage(null);
    setSolved(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1713]/85 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Koran Pagi & Teka-Teki Silang"
    >
      <div className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#c58a2c]/55 bg-[#f4efe4] text-[#1e2d26] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#d9ceb8] bg-[#1e332b] px-4 py-3 text-[#f4efe4]">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[#e6c17d]">
              Koran Pagi Stasiun
            </div>
            <h2 className="text-sm font-bold leading-snug">{puzzle.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#f4efe4]/25 bg-[#15241e] px-3 text-xs font-semibold text-[#f4efe4] active:scale-95"
            aria-label="Tutup Koran TTS"
          >
            Tutup
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {puzzle.entries.map((entry) => {
            const val = answers[entry.number] ?? '';
            const isCorrect = val.trim().toUpperCase() === entry.answer;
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
                    className="min-h-[32px] rounded-lg border border-[#c58a2c]/45 bg-[#f8f3e8] px-2.5 text-[11px] font-semibold text-[#7a5418] active:scale-95"
                  >
                    {showHint[entry.number] ? 'Sembunyi' : 'Petunjuk'}
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-[#2c3b34]">{entry.clue}</p>
                {showHint[entry.number] && (
                  <p className="mt-1 font-mono text-[11px] font-bold tracking-widest text-[#8a5d14]">
                    {entry.hint}
                  </p>
                )}
                <input
                  type="text"
                  value={val}
                  maxLength={entry.answer.length}
                  disabled={solved}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase();
                    setAnswers((prev) => ({ ...prev, [entry.number]: cleaned }));
                    setMessage(null);
                  }}
                  placeholder={`${entry.answer.length} huruf...`}
                  className={`mt-2 min-h-[44px] w-full rounded-xl border px-3 font-mono text-sm font-bold tracking-[0.2em] uppercase outline-none transition-colors ${
                    solved && isCorrect
                      ? 'border-[#2f855a] bg-[#e6f5ec] text-[#1f5c3e]'
                      : 'border-[#cbbca2] bg-white text-[#1e2d26] focus:border-[#c58a2c]'
                  }`}
                />
                <div className="mt-1 text-[10px] text-[#5e6b64]">
                  {val.length}/{entry.answer.length} huruf
                </div>
              </div>
            );
          })}

          {message && (
            <div
              className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                solved
                  ? 'border-[#4a9b74] bg-[#e1f3e8] text-[#1b4d34]'
                  : 'border-[#c58a2c]/60 bg-[#fdf3de] text-[#6d4b12]'
              }`}
            >
              {message}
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
              onClick={handleNextPuzzle}
              className="min-h-[44px] flex-1 rounded-xl bg-[#276749] px-4 text-xs font-bold text-[#f4efe4] shadow active:scale-[0.98]"
            >
              Soal Berikutnya
            </button>
          )}
          <button
            type="button"
            onClick={handleNextPuzzle}
            className="min-h-[44px] rounded-xl border border-[#bcae96] bg-[#f4efe4] px-3.5 text-xs font-semibold text-[#1e332b] active:scale-[0.98]"
          >
            Ganti Edisi
          </button>
        </div>
      </div>
    </div>
  );
}
