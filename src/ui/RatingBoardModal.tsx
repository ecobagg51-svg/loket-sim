import { Star, X } from 'lucide-react';
import type { PassengerReview } from '../types/game';

interface RatingBoardModalProps {
  reviews: PassengerReview[];
  paperRollReserve: number;
  catFeedCount: number;
  quizScore: number;
  onClose: () => void;
}

export function RatingBoardModal({
  reviews,
  paperRollReserve,
  catFeedCount,
  quizScore,
  onClose,
}: RatingBoardModalProps) {
  const avgStars =
    reviews.length > 0
      ? reviews.reduce((acc, r) => acc + r.stars, 0) / reviews.length
      : 5;

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/76 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rating-board-title"
        className="flex max-h-[88vh] w-full max-w-md flex-col animate-panel-in rounded-2xl border border-[#c58a2c]/55 bg-[#f4efe4] text-[#182620] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1e332b] text-[#e8c373]">
              <Star className="h-4 w-4 fill-current" />
            </div>
            <div>
              <h2
                id="rating-board-title"
                className="text-base font-bold text-[#182620]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Papan Rating Mingguan
              </h2>
              <p className="text-[11px] text-[#52615a]">
                Rata-rata {avgStars.toFixed(1)} / 5.0 · {reviews.length} ulasan penumpang
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup papan rating"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 border-b border-[#1e332b]/10 bg-[#ebe2cf] px-4 py-2.5 text-center text-[11px]">
          <div>
            <div className="text-[#52615a]">Cadangan Rol</div>
            <div className="font-mono text-sm font-bold tabular-nums text-[#1e332b]">
              {paperRollReserve}
            </div>
          </div>
          <div>
            <div className="text-[#52615a]">Rawat Kucing</div>
            <div className="font-mono text-sm font-bold tabular-nums text-[#2b7352]">
              {catFeedCount}×
            </div>
          </div>
          <div>
            <div className="text-[#52615a]">Kuis Lokal</div>
            <div className="font-mono text-sm font-bold tabular-nums text-[#8a5710]">
              {quizScore} pt
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {reviews.length === 0 ? (
            <p className="text-center text-xs text-[#52615a]">
              Belum ada ulasan minggu ini. Layani penumpang dengan ramah ya!
            </p>
          ) : (
            reviews
              .slice()
              .reverse()
              .map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-xl border border-[#1e332b]/12 bg-[#efe6d4] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#182620]">{rev.author}</span>
                    <span
                      aria-label={`${rev.stars} bintang`}
                      className="font-mono text-xs text-[#c58a2c]"
                    >
                      {'★'.repeat(rev.stars)}
                      {'☆'.repeat(Math.max(0, 5 - rev.stars))}
                    </span>
                  </div>
                  <p className="mt-1 leading-relaxed text-[#2f4038]">“{rev.comment}”</p>
                  <div className="mt-1 text-[10px] text-[#5c6d65]">Minggu ke-{rev.weekNumber}</div>
                </article>
              ))
          )}
        </div>
      </div>
    </div>
  );
}
