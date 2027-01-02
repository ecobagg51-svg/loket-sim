import { useEffect, useState } from 'react';
import { ClipboardPen, X } from 'lucide-react';
import { useModalOpenGuard } from './useModalOpenGuard';

interface OutdoorNoticeModalProps {
  open: boolean;
  currentText: string;
  onSave: (text: string) => void;
  onClose: () => void;
}

const NOTICE_PRESETS = [
  'Jangan Lupa Helm',
  'Hati-Hati di Jalan',
  'Kerja Santai Tetap Teliti',
  'Senyum, Sapa, Salam',
];

export function OutdoorNoticeModal({
  open,
  currentText,
  onSave,
  onClose,
}: OutdoorNoticeModalProps) {
  const [draft, setDraft] = useState(currentText);
  const { safeClose, backdropProps, dialogProps } = useModalOpenGuard(open, onClose);

  useEffect(() => {
    if (open) {
      setDraft(currentText);
    }
  }, [open, currentText]);

  if (!open) return null;

  const submit = (val: string) => {
    const clean = val.trim().slice(0, 60) || 'Kerja Santai Tetap Teliti';
    onSave(clean);
    onClose();
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[65] flex items-center justify-center bg-[#0d1814]/82 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Edit Papan Pengumuman Luar"
      {...backdropProps}
    >
      <div
        className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-[#c58a2c]/60 bg-[#15241e] p-4 text-[#f4efe4] shadow-2xl"
        {...dialogProps}
      >
        <div className="mb-3 flex items-center justify-between border-b border-[#2c473c] pb-2">
          <div className="flex items-center gap-2">
            <ClipboardPen className="h-4 w-4 text-[#e8c373]" />
            <div>
              <h2 className="text-sm font-bold">Papan Pengumuman Luar</h2>
              <p className="text-[11px] text-[#b9c8c0]">Pilih pesan atau tulis singkat</p>
            </div>
          </div>
          <button
            type="button"
            onClick={safeClose}
            aria-label="Tutup papan pengumuman"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#1e332b] text-[#f4efe4] active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-3 grid grid-cols-2 gap-1.5">
          {NOTICE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setDraft(preset)}
              className={`min-h-[38px] rounded-xl border px-2 py-1 text-[11px] font-semibold transition-colors active:scale-95 ${
                draft.trim() === preset
                  ? 'border-[#e8c373] bg-[#2a3f34] text-[#ffe299]'
                  : 'border-[#2f4d41] bg-[#182922] text-[#d9d2c4]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <label className="block text-[11px] font-semibold text-[#bfd0c7]">
          Pesan Kustom (maks. 60 karakter)
          <input
            type="text"
            maxLength={60}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Tulis pengingat singkat..."
            className="mt-1.5 w-full rounded-xl border border-[#3a5a4d] bg-[#0e1915] px-3 py-2 text-xs text-[#f4efe4] outline-none focus:border-[#c58a2c]"
          />
        </label>

        <div className="mt-3.5 flex gap-2">
          <button
            type="button"
            onClick={safeClose}
            className="min-h-[44px] flex-1 rounded-xl border border-[#3a5a4d] bg-[#182922] text-xs font-bold text-[#d9d2c4] active:scale-95"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => submit(draft)}
            className="min-h-[44px] flex-1 rounded-xl bg-[#c58a2c] text-xs font-bold text-[#14201b] active:scale-95"
          >
            Pasang di Papan
          </button>
        </div>
      </div>
    </div>
  );
}
