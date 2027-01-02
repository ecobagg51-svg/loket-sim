import { ClipboardCheck, HelpCircle, Megaphone, PackageCheck, X } from 'lucide-react';
import type {
  ActiveVisitorEvent,
  LostPersonAnnouncement,
  StationQuizQuestion,
} from '../types/game';

interface StationEventPromptProps {
  visitor: ActiveVisitorEvent | null;
  lostPerson: LostPersonAnnouncement | null;
  quiz: StationQuizQuestion | null;
  onAcknowledgeVisitor: () => void;
  onAnnounceLostPerson: () => void;
  onAnswerQuiz: (index: number) => void;
  onDismiss: () => void;
}

/**
 * Kartu ringkas mobile-first untuk interaksi ekosistem Fase 6:
 * Inspeksi Kepala Stasiun, Kurir Rol Kertas, Pengumuman Kehilangan, & Kuis Pengetahuan Stasiun.
 */
export function StationEventPrompt({
  visitor,
  lostPerson,
  quiz,
  onAcknowledgeVisitor,
  onAnnounceLostPerson,
  onAnswerQuiz,
  onDismiss,
}: StationEventPromptProps) {
  if (!visitor && !lostPerson && !quiz) return null;

  return (
    <aside className="pointer-events-auto fixed bottom-20 left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-sm -translate-x-1/2 animate-panel-in rounded-2xl border border-[#c58a2c]/55 bg-[#f4efe4]/97 p-3.5 text-[#182620] shadow-xl landscape:bottom-3 landscape:left-auto landscape:right-[108px] landscape:max-h-[calc(100dvh-6.5rem)] landscape:max-w-[330px] landscape:translate-x-0 landscape:overflow-y-auto lg:landscape:bottom-20 lg:landscape:right-3 lg:landscape:max-w-sm">
      {visitor && (
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              {visitor.type === 'head_inspector' ? (
                <ClipboardCheck className="h-4 w-4 shrink-0 text-[#2b7352]" />
              ) : (
                <PackageCheck className="h-4 w-4 shrink-0 text-[#c58a2c]" />
              )}
              <div>
                <div className="text-xs font-bold text-[#1e332b]">
                  {visitor.name} · {visitor.roleLabel}
                </div>
                {visitor.type === 'head_inspector' && typeof visitor.inspectionScore === 'number' && (
                  <div className="font-mono text-[10px] font-semibold text-[#2b7352]">
                    Skor {visitor.inspectionScore}/100 ({visitor.inspectionNote})
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Tutup kartu kunjungan"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-[#4e5f57] hover:bg-[#e5dcc9] active:scale-95"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-xs leading-snug text-[#273831]">{visitor.greeting}</p>
          <button
            type="button"
            onClick={onAcknowledgeVisitor}
            className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#2b7352] px-3 text-xs font-semibold text-[#f4efe4] hover:bg-[#338761] active:scale-[0.98]"
          >
            <span>
              {visitor.type === 'courier'
                ? `Terima & Tanda Tangan (+${visitor.paperRollsAdded ?? 2} Rol)`
                : visitor.bonusPay && visitor.bonusPay > 0
                  ? `Terima Apresiasi (+Rp${visitor.bonusPay.toLocaleString('id-ID')})`
                  : 'Siap, Terima Kasih Pak'}
            </span>
          </button>
        </div>
      )}

      {!visitor && lostPerson && (
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#a8523a]">
              <Megaphone className="h-4 w-4 shrink-0" />
              <span>Laporan Kehilangan · {lostPerson.reporterName}</span>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Tutup laporan kehilangan"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-[#4e5f57] hover:bg-[#e5dcc9] active:scale-95"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-xs leading-snug text-[#273831]">
            Terpisah dari <strong>{lostPerson.missingDesc}</strong>. Gunakan mikrofon untuk
            menyiarkan pengumuman singkat.
          </p>
          <button
            type="button"
            disabled={lostPerson.announced}
            onClick={onAnnounceLostPerson}
            className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#a8523a] px-3 text-xs font-semibold text-[#fff9f2] hover:bg-[#8f432e] disabled:bg-[#8b9e94] active:scale-[0.98]"
          >
            <Megaphone className="h-3.5 w-3.5" />
            <span>
              {lostPerson.announced ? 'Sedang Menunggu Bertemu...' : 'Siarkan Pengumuman (Mikrofon)'}
            </span>
          </button>
        </div>
      )}

      {!visitor && !lostPerson && quiz && (
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1e332b]">
              <HelpCircle className="h-4 w-4 shrink-0 text-[#c58a2c]" />
              <span>Tanya Info Lokal · {quiz.askerName}</span>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Tutup pertanyaan penumpang"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-[#4e5f57] hover:bg-[#e5dcc9] active:scale-95"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-xs leading-snug text-[#273831]">{quiz.question}</p>
          <div className="mt-2 space-y-1.5">
            {quiz.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onAnswerQuiz(idx)}
                className="flex min-h-[44px] w-full items-center rounded-lg border border-[#1e332b]/18 bg-[#ebe2cf] px-3 py-1.5 text-left text-[11px] font-semibold text-[#182620] hover:bg-[#dfd3b8] active:scale-[0.98]"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
