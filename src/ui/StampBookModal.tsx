import { Award, Lock, Stamp, X } from 'lucide-react';
import { GREETING_CARD_DEFS } from '../systems/regularsSystem';
import type { RegularId, RegularRelation } from '../types/game';

interface StampBookModalProps {
  collectedIds: string[];
  regularRelations: Record<RegularId, RegularRelation>;
  onClose: () => void;
}

export function StampBookModal({
  collectedIds,
  regularRelations,
  onClose,
}: StampBookModalProps) {
  const collectedSet = new Set(collectedIds);
  const totalCount = GREETING_CARD_DEFS.length;
  const unlockedCount = GREETING_CARD_DEFS.filter((c) => collectedSet.has(c.id)).length;

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0b1410]/75 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stamp-book-title"
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden animate-panel-in rounded-2xl border border-[#c58a2c]/60 bg-[#f4efe4] text-[#15241e] shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[#d6cbb6] bg-[#1e332b] px-4 py-3 text-[#f4efe4]">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c58a2c]/25 text-[#e8c373]">
              <Stamp className="h-4 w-4" />
            </div>
            <div>
              <h2 id="stamp-book-title" className="text-sm font-bold leading-tight">
                Buku Stempel & Kartu Ucapan
              </h2>
              <p className="text-[11px] text-[#bfd0c7]">
                Terkumpul {unlockedCount} / {totalCount} kartu dari pelanggan setia
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Buku Stempel"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-[#2a453b] text-[#f4efe4] hover:bg-[#35564a]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 sm:p-4">
          <div className="rounded-xl border border-[#d6cbb6] bg-[#ebe2d0] px-3 py-2 text-[11px] text-[#46544c]">
            Layani pelanggan langganan (Bapak Budi, Dimas, Ibu Sari, Mbah Yatmi) dengan ramah dan akurat untuk menaikkan level kedekatan dan membuka kartu pos kenangan beserta cap stempel spesial.
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {GREETING_CARD_DEFS.map((card) => {
              const unlocked = collectedSet.has(card.id);
              const rel = regularRelations[card.regularId];
              const currentLevel = rel?.level ?? 1;

              return (
                <div
                  key={card.id}
                  className={`relative flex flex-col justify-between rounded-xl border p-3 transition-colors ${
                    unlocked
                      ? 'border-[#c58a2c]/65 bg-[#fcf8ef] shadow-sm'
                      : 'border-dashed border-[#c8bea8] bg-[#e9e1cf]/75 text-[#6b736c]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#15241e]">{card.senderName}</p>
                        <p className="text-[10px] text-[#5e6b64]">{card.roleLabel}</p>
                      </div>
                      {unlocked ? (
                        <span
                          className="inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white"
                          style={{ backgroundColor: card.accentColor, borderColor: card.accentColor }}
                        >
                          <Award className="h-2.5 w-2.5" />
                          Cap
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#d8cfbc] px-1.5 py-0.5 text-[9px] font-semibold text-[#5a625c]">
                          <Lock className="h-2.5 w-2.5" />
                          Lv.{card.unlockLevel}
                        </span>
                      )}
                    </div>

                    {unlocked ? (
                      <>
                        <p className="mt-2 rounded-lg bg-[#f3ead6] px-2.5 py-1.5 text-[11px] font-semibold italic text-[#3c2d15]">
                          {card.quote}
                        </p>
                        <p className="mt-2 text-[11px] leading-relaxed text-[#35443c]">
                          {card.message}
                        </p>
                      </>
                    ) : (
                      <p className="mt-3 text-[11px] leading-relaxed text-[#6b736c]">
                        Terkunci — Capai kedekatan Level {card.unlockLevel} bersama{' '}
                        <span className="font-semibold">{card.senderName}</span> (saat ini Lv.{currentLevel}).
                      </p>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between border-t border-[#e1d6c1] pt-1.5 text-[10px]">
                    <span className="font-semibold text-[#7b5822]">
                      {unlocked ? card.stampTitle : 'Stempel Terkunci'}
                    </span>
                    <span className="text-[#6b736c]">
                      {unlocked ? 'Tersimpan' : `${rel?.visits ?? 0}x layan`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
