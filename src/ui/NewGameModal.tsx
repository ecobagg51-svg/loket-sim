import { useState } from 'react';
import { Play, TrainFront, X } from 'lucide-react';
import type {
  GraphicsQualityMode,
  OrderAssistMode,
  ShiftDurationMinutes,
  TextSizeMode,
} from '../types/game';

export interface NewGameConfig {
  staffName: string;
  shiftDurationMinutes: ShiftDurationMinutes;
  orderAssistMode: OrderAssistMode;
  graphicsQuality: GraphicsQualityMode;
  textSize: TextSizeMode;
  enableTutorial: boolean;
}

interface NewGameModalProps {
  hasSave: boolean;
  savedLabel?: string | null;
  initialStaffName?: string;
  onCancel: () => void;
  onConfirmStart: (config: NewGameConfig) => void;
}

const DURATION_CHOICES: Array<{
  value: ShiftDurationMinutes;
  label: string;
  sub: string;
}> = [
  { value: 5, label: '5 menit', sub: 'Cepat' },
  { value: 10, label: '10 menit', sub: 'Default' },
  { value: 15, label: '15 menit', sub: 'Santai' },
];

const ASSIST_CHOICES: Array<{
  value: OrderAssistMode;
  label: string;
  sub: string;
  note: string;
}> = [
  {
    value: 'suggest',
    label: 'Saran',
    sub: 'Disarankan',
    note: 'Monitor menandai kolom yang sesuai dan yang perlu dipilih.',
  },
  {
    value: 'auto',
    label: 'Otomatis',
    sub: 'Default',
    note: 'Kolom monitor terisi otomatis mengikuti pesanan penumpang.',
  },
  {
    value: 'manual',
    label: 'Manual',
    sub: 'Tantangan',
    note: 'Isi semua kolom tiket secara mandiri tanpa petunjuk.',
  },
];

export function NewGameModal({
  hasSave,
  savedLabel,
  initialStaffName = 'Petugas',
  onCancel,
  onConfirmStart,
}: NewGameModalProps) {
  const [staffName, setStaffName] = useState<string>(initialStaffName || 'Petugas');
  const [shiftDurationMinutes, setShiftDurationMinutes] =
    useState<ShiftDurationMinutes>(10);
  const [orderAssistMode, setOrderAssistMode] = useState<OrderAssistMode>('auto');
  const [graphicsQuality, setGraphicsQuality] =
    useState<GraphicsQualityMode>('normal');
  const [textSize, setTextSize] = useState<TextSizeMode>('normal');
  const [enableTutorial, setEnableTutorial] = useState<boolean>(true);
  const [confirmingOverwrite, setConfirmingOverwrite] = useState<boolean>(false);

  const selectedAssist =
    ASSIST_CHOICES.find((item) => item.value === orderAssistMode) ?? ASSIST_CHOICES[1];

  const handleSubmit = () => {
    if (hasSave && !confirmingOverwrite) {
      setConfirmingOverwrite(true);
      return;
    }
    onConfirmStart({
      staffName: staffName.trim() || 'Petugas',
      shiftDurationMinutes,
      orderAssistMode,
      graphicsQuality,
      textSize,
      enableTutorial,
    });
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-[55] flex items-center justify-center bg-[#0f1914]/72 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-game-title"
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto animate-panel-in rounded-2xl border border-[#c58a2c]/45 bg-[#f4efe4] p-4 text-[#182620] shadow-2xl sm:p-5 landscape:max-w-lg"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#1e332b]/12 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1e332b] text-[#e8c373]">
              <TrainFront className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="new-game-title"
                className="text-lg font-bold leading-tight text-[#182620]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Mulai Shift Baru
              </h2>
              <p className="text-xs text-[#54645d]">
                Siapkan kenyamanan kerja sebelum membuka loket.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup persiapan shift baru"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3.5 space-y-3.5">
          {/* Nama Petugas */}
          <div>
            <label
              htmlFor="new-game-staff-name"
              className="block text-xs font-semibold text-[#3c4d45]"
            >
              Nama Petugas (Opsional)
            </label>
            <input
              id="new-game-staff-name"
              type="text"
              maxLength={24}
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              placeholder="Petugas"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#1e332b]/20 bg-[#faf6ee] px-3 text-sm font-medium text-[#182620] placeholder:text-[#7c8a83] focus:border-[#2b7352] focus:outline-none"
            />
          </div>

          {/* Durasi Shift */}
          <div>
            <span className="block text-xs font-semibold text-[#3c4d45]">
              Durasi Shift Real-Life
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {DURATION_CHOICES.map((opt) => {
                const active = shiftDurationMinutes === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setShiftDurationMinutes(opt.value)}
                    className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-xs transition-colors ${
                      active
                        ? 'border-[#1e332b] bg-[#1e332b] font-semibold text-[#f4efe4]'
                        : 'border-[#1e332b]/15 bg-[#eae1cf] text-[#283831] hover:bg-[#e1d6bf]'
                    }`}
                  >
                    <span className="tabular-nums whitespace-nowrap">{opt.label}</span>
                    <span
                      className={`text-[10px] ${
                        active ? 'text-[#e8c373]' : 'text-[#5b6a63]'
                      }`}
                    >
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bantuan Pengisian Loket */}
          <div>
            <span className="block text-xs font-semibold text-[#3c4d45]">
              Bantuan Pengisian Loket
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {ASSIST_CHOICES.map((opt) => {
                const active = orderAssistMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setOrderAssistMode(opt.value)}
                    className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-xs transition-colors ${
                      active
                        ? 'border-[#1e332b] bg-[#1e332b] font-semibold text-[#f4efe4]'
                        : 'border-[#1e332b]/15 bg-[#eae1cf] text-[#283831] hover:bg-[#e1d6bf]'
                    }`}
                  >
                    <span className="whitespace-nowrap">{opt.label}</span>
                    <span
                      className={`text-[10px] ${
                        active ? 'text-[#e8c373]' : 'text-[#5b6a63]'
                      }`}
                    >
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-[11px] leading-snug text-[#5b6a63]">
              {selectedAssist.note}
            </p>
          </div>

          {/* Kualitas Grafik & Ukuran Teks */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 landscape:grid-cols-2">
            <div>
              <span className="block text-xs font-semibold text-[#3c4d45]">
                Kualitas Grafik / Baterai
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {(
                  [
                    { value: 'normal', label: 'Normal' },
                    { value: 'low', label: 'Hemat Baterai' },
                  ] as const
                ).map((opt) => {
                  const active = graphicsQuality === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setGraphicsQuality(opt.value)}
                      className={`flex min-h-[44px] items-center justify-center rounded-xl border px-2 text-center text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#1e332b] bg-[#1e332b] text-[#f4efe4]'
                          : 'border-[#1e332b]/15 bg-[#eae1cf] text-[#283831] hover:bg-[#e1d6bf]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#3c4d45]">
                Ukuran Teks Layar
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {(
                  [
                    { value: 'normal', label: 'Normal' },
                    { value: 'large', label: 'Besar' },
                  ] as const
                ).map((opt) => {
                  const active = textSize === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setTextSize(opt.value)}
                      className={`flex min-h-[44px] items-center justify-center rounded-xl border px-2 text-center text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#1e332b] bg-[#1e332b] text-[#f4efe4]'
                          : 'border-[#1e332b]/15 bg-[#eae1cf] text-[#283831] hover:bg-[#e1d6bf]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Tutorial Singkat */}
          <div className="flex items-center justify-between gap-3 border-t border-[#1e332b]/12 pt-3">
            <div>
              <span className="block text-xs font-semibold text-[#3c4d45]">
                Tutorial Singkat
              </span>
              <span className="text-[11px] text-[#5b6a63]">
                Panduan 5 langkah melayani penumpang pertama.
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1 rounded-xl border border-[#1e332b]/15 bg-[#eae1cf] p-1">
              <button
                type="button"
                onClick={() => setEnableTutorial(true)}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                  enableTutorial
                    ? 'bg-[#2b7352] text-[#f7f2e8]'
                    : 'text-[#3d4d46] hover:text-[#182620]'
                }`}
              >
                Aktif
              </button>
              <button
                type="button"
                onClick={() => setEnableTutorial(false)}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                  !enableTutorial
                    ? 'bg-[#1e332b] text-[#f4efe4]'
                    : 'text-[#3d4d46] hover:text-[#182620]'
                }`}
              >
                Lewati
              </button>
            </div>
          </div>
        </div>

        {confirmingOverwrite ? (
          <div className="mt-4 rounded-xl border border-[#a8523a]/40 bg-[#f7ebe6] p-3 text-xs text-[#692c1b]">
            <p className="font-semibold">Timpa progres lama dan mulai shift baru?</p>
            <p className="mt-0.5 text-[#7d4231]">
              {savedLabel
                ? `Simpanan (${savedLabel}) akan digantikan dari Tahun 1, Hari 1.`
                : 'Simpanan shift sebelumnya akan digantikan dari awal.'}
            </p>
            <div className="mt-2.5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmingOverwrite(false)}
                className="min-h-[44px] rounded-xl border border-[#692c1b]/25 px-3.5 text-xs font-semibold text-[#692c1b] hover:bg-[#edd9d1]"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="min-h-[44px] rounded-xl bg-[#a8523a] px-4 text-xs font-semibold text-[#fff9f4] hover:bg-[#91432d]"
              >
                Ya, Mulai Baru
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#1e332b]/12 pt-3.5">
            <button
              type="button"
              onClick={onCancel}
              className="flex min-h-[46px] items-center justify-center rounded-xl border border-[#1e332b]/20 bg-[#efe6d4] px-4 text-sm font-semibold text-[#182620] hover:bg-[#e5d9c3]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#2b7352] px-4 text-sm font-semibold text-[#f7f2e8] hover:bg-[#338761]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Mulai Bertugas</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
