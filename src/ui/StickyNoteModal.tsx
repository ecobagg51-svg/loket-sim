import { useEffect, useState } from 'react';

interface StickyNoteModalProps {
  open: boolean;
  noteText: string;
  autoReminders: string[];
  onSave: (text: string) => void;
  onClose: () => void;
}

export function StickyNoteModal({
  open,
  noteText,
  autoReminders,
  onSave,
  onClose,
}: StickyNoteModalProps) {
  const [draft, setDraft] = useState(noteText);

  useEffect(() => {
    if (open) {
      setDraft(noteText);
    }
  }, [open, noteText]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1814]/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sticky Note Monitor"
    >
      <div className="w-full max-w-sm rounded-2xl border-2 border-[#c9ab48] bg-[#f7e79b] p-4 text-[#2e2610] shadow-2xl">
        <div className="mb-2 flex items-center justify-between border-b border-[#d5bc63] pb-2">
          <h2 className="text-sm font-bold uppercase tracking-wide">
            Sticky Note Monitor
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-lg bg-[#e3cb6a] text-base font-bold text-[#2e2610] active:scale-95"
            aria-label="Tutup"
          >
            ×
          </button>
        </div>

        {autoReminders.length > 0 && (
          <div className="mb-3 rounded-xl bg-[#efe08c] p-2.5 text-xs">
            <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#5b4b16]">
              Pengingat Otomatis
            </div>
            <ul className="space-y-0.5 text-[#382e12]">
              {autoReminders.map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </div>
        )}

        <label htmlFor="sticky-note-input" className="mb-1 block text-xs font-bold">
          Catatan Pribadi (maks. 60 karakter)
        </label>
        <textarea
          id="sticky-note-input"
          maxLength={60}
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Tulis pengingat singkat..."
          className="w-full resize-none rounded-xl border border-[#cbb052] bg-[#fcf2bd] p-2.5 text-sm text-[#2e2610] outline-none focus:border-[#8b6c16]"
        />
        <div className="mt-1 text-right text-[10px] text-[#5e4f1e]">
          {draft.length}/60
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              onSave(draft.trim());
              onClose();
            }}
            className="min-h-[44px] flex-1 rounded-xl bg-[#1e332b] text-sm font-bold text-[#f4efe4] active:scale-95"
          >
            Tempel ke Monitor
          </button>
          <button
            type="button"
            onClick={() => {
              setDraft('');
              onSave('');
              onClose();
            }}
            className="min-h-[44px] rounded-xl bg-[#e3cb6a] px-3 text-xs font-bold text-[#2e2610] active:scale-95"
          >
            Kosongkan
          </button>
        </div>
      </div>
    </div>
  );
}
