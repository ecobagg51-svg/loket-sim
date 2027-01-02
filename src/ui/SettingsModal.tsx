import { useEffect, useRef, useState } from 'react';
import {
  Download,
  HelpCircle,
  Maximize2,
  Minimize2,
  Radio,
  RotateCcw,
  Smartphone,
  Sparkles,
  Upload,
  UserPen,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  GameSettings,
  OrderAssistMode,
  SaveData,
  ShiftDurationMinutes,
} from '../types/game';
import { parseImportedSaveJson } from '../systems/saveBackupSystem';
import {
  isFullscreenActive,
  isFullscreenSupported,
  subscribeFullscreenChange,
  toggleFullscreen,
} from '../systems/fullscreenSystem';
import { usePWAInstall } from '../systems/pwaInstall';

interface SettingsModalProps {
  settings: GameSettings;
  inGame: boolean;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
  onBackToMenu: () => void;
  onOpenGuide?: () => void;
  onReplayTutorial?: () => void;
  onExportSave?: () => void;
  onImportSave?: (data: SaveData) => void;
  staffName?: string;
  hasUsedFreeRename?: boolean;
  personalBalance?: number;
  onRenameStaff?: (newName: string) => { ok: boolean; message: string };
}

const DURATION_OPTIONS: Array<{ value: ShiftDurationMinutes; label: string; desc: string }> = [
  { value: 5, label: '5 menit', desc: 'Cepat' },
  { value: 10, label: '10 menit', desc: 'Default' },
  { value: 15, label: '15 menit', desc: 'Santai' },
];

const ASSIST_OPTIONS: Array<{
  value: OrderAssistMode;
  label: string;
  desc: string;
  hint: string;
}> = [
  {
    value: 'auto',
    label: 'Otomatis',
    desc: 'Default',
    hint: 'Kolom komputer terisi otomatis mengikuti pesanan saat penumpang datang atau monitor dibuka.',
  },
  {
    value: 'suggest',
    label: 'Saran',
    desc: 'Panduan',
    hint: 'Kolom komputer memberi tanda halus untuk bagian yang sesuai & yang perlu diubah.',
  },
  {
    value: 'manual',
    label: 'Manual',
    desc: 'Tantangan',
    hint: 'Tanpa penanda saran otomatis — isi seluruh kolom pesanan secara mandiri.',
  },
];

export function SettingsModal({
  settings,
  inGame,
  onChange,
  onClose,
  onBackToMenu,
  onOpenGuide,
  onReplayTutorial,
  onExportSave,
  onImportSave,
  staffName = 'Petugas',
  hasUsedFreeRename = false,
  personalBalance = 0,
  onRenameStaff,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<SaveData | null>(null);
  const [fullscreen, setFullscreen] = useState<boolean>(() => isFullscreenActive());
  const [fsNotice, setFsNotice] = useState<string | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [renameInput, setRenameInput] = useState(staffName);
  const [renameConfirmOpen, setRenameConfirmOpen] = useState(false);
  const [renameFeedback, setRenameFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const { canPromptInstall, isStandalone, isIosSafari, promptInstall } = usePWAInstall();
  const fsSupported = isFullscreenSupported();

  useEffect(() => {
    setRenameInput(staffName);
  }, [staffName]);

  const RENAME_FEE = 100000;
  const normalizedRename = renameInput.trim().replace(/\s+/g, ' ');

  const handleRenameAttempt = () => {
    setRenameFeedback(null);
    if (normalizedRename.length < 2) {
      setRenameFeedback({ ok: false, message: 'Nama minimal 2 karakter.' });
      return;
    }
    if (normalizedRename.length > 20) {
      setRenameFeedback({ ok: false, message: 'Nama maksimal 20 karakter.' });
      return;
    }
    if (normalizedRename === staffName) {
      setRenameFeedback({ ok: false, message: 'Nama masih sama dengan yang sekarang.' });
      return;
    }
    if (hasUsedFreeRename && personalBalance < RENAME_FEE) {
      setRenameFeedback({
        ok: false,
        message: 'Uang pribadi belum cukup (butuh Rp100.000).',
      });
      return;
    }
    if (hasUsedFreeRename) {
      setRenameConfirmOpen(true);
      return;
    }
    const res = onRenameStaff?.(normalizedRename);
    if (res) {
      setRenameFeedback(res);
    }
  };

  const handleRenameConfirmPaid = () => {
    setRenameConfirmOpen(false);
    const res = onRenameStaff?.(normalizedRename);
    if (res) {
      setRenameFeedback(res);
    }
  };

  useEffect(() => {
    return subscribeFullscreenChange(setFullscreen);
  }, []);

  const handleFullscreenToggle = async () => {
    setFsNotice(null);
    const res = await toggleFullscreen();
    if (!res.ok) {
      if (res.reason === 'unsupported') {
        setFsNotice(
          'Browser ini belum mendukung layar penuh. Di iPhone/iPad, pilih Bagikan → Tambah ke Layar Utama agar tampil penuh seperti aplikasi.',
        );
      } else {
        setFsNotice('Mode layar penuh tidak dapat diaktifkan oleh browser.');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setImportSuccess(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = parseImportedSaveJson(String(reader.result ?? ''));
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      setPendingImport(result.data);
    };
    reader.readAsText(file);
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center bg-[#0f1914]/70 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="max-h-[92dvh] w-full max-w-sm overflow-y-auto animate-panel-in rounded-2xl border border-[#c58a2c]/45 bg-[#f4efe4] p-5 text-[#182620] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 pb-3">
          <h2
            id="settings-title"
            className="text-lg font-bold text-[#182620]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Pengaturan
          </h2>
          <div className="flex items-center gap-1.5">
            {onOpenGuide && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenGuide();
                }}
                aria-label="Panduan Cepat"
                title="Panduan Cepat"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[#efe6d4] text-[#1e332b] hover:bg-[#e5dcc9]"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pengaturan"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#3c4d45]">
              Durasi Shift Real-Life
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {DURATION_OPTIONS.map((opt) => {
                const active = settings.shiftDurationMinutes === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onChange({ ...settings, shiftDurationMinutes: opt.value })
                    }
                    className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-xs transition-colors ${
                      active
                        ? 'border-[#1e332b] bg-[#1e332b] font-semibold text-[#f4efe4]'
                        : 'border-[#1e332b]/15 bg-[#eae1cf] text-[#283831] hover:bg-[#e1d6bf]'
                    }`}
                  >
                    <span className="tabular-nums">{opt.label}</span>
                    <span
                      className={`text-[10px] ${
                        active ? 'text-[#e8c373]' : 'text-[#5b6a63]'
                      }`}
                    >
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#1e332b]/12 pt-4">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#3c4d45]">
              <Sparkles className="h-3.5 w-3.5 text-[#c58a2c]" />
              <span>Bantuan Pengisian Loket</span>
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {ASSIST_OPTIONS.map((opt) => {
                const currentMode = settings.orderAssistMode ?? 'auto';
                const active = currentMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange({ ...settings, orderAssistMode: opt.value })}
                    className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-xs transition-colors ${
                      active
                        ? 'border-[#1e332b] bg-[#1e332b] font-semibold text-[#f4efe4]'
                        : 'border-[#1e332b]/15 bg-[#eae1cf] text-[#283831] hover:bg-[#e1d6bf]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`text-[10px] ${
                        active ? 'text-[#e8c373]' : 'text-[#5b6a63]'
                      }`}
                    >
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-[#5b6a63]">
              {
                (
                  ASSIST_OPTIONS.find((o) => o.value === (settings.orderAssistMode ?? 'auto')) ??
                  ASSIST_OPTIONS[0]
                ).hint
              }
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#3c4d45]">
              <span>Ukuran Teks Layar</span>
              <span className="text-[11px] font-normal text-[#5b6a63]">
                {(settings.textSize ?? 'normal') === 'large' ? 'Besar (Nyaman HP)' : 'Normal'}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(
                [
                  { value: 'normal', label: 'Normal', desc: 'Ringkas standar' },
                  { value: 'large', label: 'Besar', desc: 'Lebih mudah dibaca' },
                ] as const
              ).map((opt) => {
                const active = (settings.textSize ?? 'normal') === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange({ ...settings, textSize: opt.value })}
                    className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-[#1e332b] bg-[#1e332b] text-[#f4efe4]'
                        : 'border-[#1e332b]/18 bg-[#efe6d4] text-[#182620] hover:bg-[#e5d9c3]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`text-[10px] font-normal ${
                        active ? 'text-[#e8c373]' : 'text-[#5b6a63]'
                      }`}
                    >
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#3c4d45]">
              <span>Kualitas Grafik / Baterai</span>
              <span className="text-[11px] font-normal text-[#5b6a63]">
                {(settings.graphicsQuality ?? 'normal') === 'low' ? 'Hemat Baterai' : 'Normal'}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(
                [
                  { value: 'normal', label: 'Normal', desc: 'Bayangan & hujan penuh' },
                  { value: 'low', label: 'Hemat Baterai', desc: 'Adem & ringan di HP' },
                ] as const
              ).map((opt) => {
                const active = (settings.graphicsQuality ?? 'normal') === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange({ ...settings, graphicsQuality: opt.value })}
                    className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-[#1e332b] bg-[#1e332b] text-[#f4efe4]'
                        : 'border-[#1e332b]/18 bg-[#efe6d4] text-[#182620] hover:bg-[#e5d9c3]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`text-[10px] font-normal ${
                        active ? 'text-[#e8c373]' : 'text-[#5b6a63]'
                      }`}
                    >
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#3c4d45]">
              <span>Gaya Suasana</span>
              <span className="text-[11px] font-normal text-[#5b6a63]">
                {(settings.visualMood ?? 'cozy') === 'crisp' ? 'Bersih Cerah' : 'Cozy Hangat'}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(
                [
                  { value: 'cozy', label: 'Cozy Hangat', desc: 'Krem & amber lembut' },
                  { value: 'crisp', label: 'Bersih Cerah', desc: 'Netral lebih terang' },
                ] as const
              ).map((opt) => {
                const active = (settings.visualMood ?? 'cozy') === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange({ ...settings, visualMood: opt.value })}
                    className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-[#1e332b] bg-[#1e332b] text-[#f4efe4]'
                        : 'border-[#1e332b]/18 bg-[#efe6d4] text-[#182620] hover:bg-[#e5d9c3]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`text-[10px] font-normal ${
                        active ? 'text-[#e8c373]' : 'text-[#5b6a63]'
                      }`}
                    >
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#3c4d45]">
              <span className="flex items-center gap-1.5">
                {settings.volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
                Volume Suara
              </span>
              <span className="font-mono tabular-nums text-[#1e332b]">
                {Math.round(settings.volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.volume}
              onChange={(e) =>
                onChange({ ...settings, volume: parseFloat(e.target.value) })
              }
              aria-label="Volume suara"
              className="mt-2 h-2 w-full cursor-pointer accent-[#2b7352]"
            />
          </div>

          <div className="border-t border-[#1e332b]/12 pt-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#3c4d45]">
              <span className="flex items-center gap-1.5">
                <Radio className="h-4 w-4 text-[#a8523a]" />
                Radio Meja Mini
              </span>
              <button
                type="button"
                onClick={() => onChange({ ...settings, radioOn: !settings.radioOn })}
                className={`min-h-[44px] rounded-lg px-3.5 text-xs font-bold transition-colors ${
                  settings.radioOn
                    ? 'bg-[#2b7352] text-[#f4efe4]'
                    : 'bg-[#d8cfc0] text-[#3d4d46]'
                }`}
              >
                {settings.radioOn ? 'Nyala' : 'Mati'}
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              disabled={!settings.radioOn}
              value={settings.radioVolume}
              onChange={(e) =>
                onChange({ ...settings, radioVolume: parseFloat(e.target.value) })
              }
              aria-label="Volume radio meja"
              className="mt-2 h-2 w-full cursor-pointer accent-[#c58a2c] disabled:opacity-45"
            />
          </div>

          <div className="border-t border-[#1e332b]/12 pt-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#3c4d45]">
              <span className="flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-[#2b7352]" />
                Getar Haptik (HP)
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...settings,
                    hapticsEnabled: !(settings.hapticsEnabled ?? true),
                  })
                }
                className={`min-h-[44px] rounded-lg px-3.5 text-xs font-bold transition-colors ${
                  (settings.hapticsEnabled ?? true)
                    ? 'bg-[#2b7352] text-[#f4efe4]'
                    : 'bg-[#d8cfc0] text-[#3d4d46]'
                }`}
              >
                {(settings.hapticsEnabled ?? true) ? 'Aktif' : 'Mati'}
              </button>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-[#5b6a63]">
              Getaran singkat halus saat stempel, koin, QRIS, dan laci uang.
            </p>
          </div>

          <div className="border-t border-[#1e332b]/12 pt-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#3c4d45]">
              <span className="flex items-center gap-1.5">
                {fullscreen ? (
                  <Minimize2 className="h-4 w-4 text-[#2b7352]" />
                ) : (
                  <Maximize2 className="h-4 w-4 text-[#1e332b]" />
                )}
                Mode Layar Penuh
              </span>
              <button
                type="button"
                onClick={handleFullscreenToggle}
                className={`min-h-[44px] rounded-lg px-3.5 text-xs font-bold transition-colors ${
                  fullscreen
                    ? 'bg-[#2b7352] text-[#f4efe4]'
                    : fsSupported
                      ? 'bg-[#1e332b] text-[#f4efe4] hover:bg-[#2a473c]'
                      : 'bg-[#d8cfc0] text-[#45544d]'
                }`}
              >
                {fullscreen ? 'Keluar' : 'Aktifkan'}
              </button>
            </div>
            {fsNotice && (
              <p className="rounded-lg bg-[#fbf3e1] px-2.5 py-1.5 text-[11px] leading-snug text-[#593c0f]">
                {fsNotice}
              </p>
            )}

            {!isStandalone && (canPromptInstall || isIosSafari) && (
              <div className="pt-1">
                {canPromptInstall ? (
                  <button
                    type="button"
                    onClick={() => {
                      void promptInstall();
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#c58a2c]/60 bg-[#233d33] px-3 text-xs font-bold text-[#e8c373] transition-colors hover:bg-[#2f5244]"
                  >
                    <Smartphone className="h-4 w-4" />
                    <span>Pasang Aplikasi (Install)</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowIosGuide((v) => !v)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#c58a2c]/55 bg-[#efe6d4] px-3 text-xs font-bold text-[#1e332b] hover:bg-[#e5d9c3]"
                    >
                      <Smartphone className="h-4 w-4 text-[#c58a2c]" />
                      <span>Pasang Aplikasi (Install)</span>
                    </button>
                    {showIosGuide && (
                      <p className="mt-1.5 rounded-lg bg-[#fbf3e1] px-2.5 py-2 text-[11px] leading-snug text-[#593c0f]">
                        Di Safari iOS: ketuk ikon <strong>Bagikan (Share)</strong> di bawah layar, lalu pilih <strong>Tambah ke Layar Utama</strong>.
                      </p>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {(onExportSave || onImportSave) && (
            <div className="border-t border-[#1e332b]/12 pt-4">
              <p className="text-xs font-semibold text-[#3c4d45]">Cadangan Save JSON</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {onExportSave && (
                  <button
                    type="button"
                    onClick={onExportSave}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#1e332b]/20 bg-[#efe6d4] px-3 text-xs font-semibold text-[#182620] hover:bg-[#e5d9c3]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#2b7352]" />
                    <span>Ekspor Save</span>
                  </button>
                )}
                {onImportSave && (
                  <>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#1e332b]/20 bg-[#efe6d4] px-3 text-xs font-semibold text-[#182620] hover:bg-[#e5d9c3]"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#c58a2c]" />
                      <span>Impor Save</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </>
                )}
              </div>

              {importError && (
                <p className="mt-2 rounded-lg bg-[#f7ebe6] px-2.5 py-1.5 text-[11px] font-medium text-[#8a3c27]">
                  {importError}
                </p>
              )}
              {importSuccess && (
                <p className="mt-2 rounded-lg bg-[#e6f0eb] px-2.5 py-1.5 text-[11px] font-medium text-[#2b7352]">
                  {importSuccess}
                </p>
              )}
              {pendingImport && onImportSave && (
                <div className="mt-2 rounded-xl border border-[#c58a2c]/50 bg-[#fbf3e1] p-2.5 text-[11px] text-[#593c0f]">
                  <p className="font-semibold">
                    Timpa save saat ini dengan Tahun {pendingImport.year}, Hari{' '}
                    {pendingImport.dayOfYear}?
                  </p>
                  <div className="mt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setPendingImport(null)}
                      className="min-h-[44px] rounded-lg border border-[#593c0f]/25 px-3.5 font-semibold"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onImportSave(pendingImport);
                        setPendingImport(null);
                        setImportSuccess('Save berhasil dipulihkan!');
                      }}
                      className="min-h-[44px] rounded-lg bg-[#2b7352] px-3.5 font-semibold text-[#f7f2e8]"
                    >
                      Ya, Timpa
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {inGame && onRenameStaff && (
            <div className="border-t border-[#1e332b]/12 pt-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="settings-rename-input"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#3c4d45]"
                >
                  <UserPen className="h-3.5 w-3.5 text-[#2b7352]" />
                  <span>Ganti Nama Petugas</span>
                </label>
                <span
                  className={`text-[10px] font-bold ${
                    hasUsedFreeRename ? 'text-[#8a5520]' : 'text-[#2b7352]'
                  }`}
                >
                  {hasUsedFreeRename ? 'Biaya Rp100.000' : 'Gratis 1×'}
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  id="settings-rename-input"
                  type="text"
                  maxLength={20}
                  value={renameInput}
                  onChange={(e) => {
                    setRenameInput(e.target.value);
                    setRenameFeedback(null);
                    setRenameConfirmOpen(false);
                  }}
                  placeholder="Nama baru (2–20 karakter)"
                  className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-[#1e332b]/20 bg-[#fffaf0] px-3 text-xs font-semibold text-[#182620] placeholder:text-[#7c8982] focus:border-[#2b7352] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleRenameAttempt}
                  className="min-h-[44px] shrink-0 rounded-xl bg-[#1e332b] px-3.5 text-xs font-semibold text-[#e8c373] hover:bg-[#2a473c] whitespace-nowrap"
                >
                  Simpan
                </button>
              </div>
              <p className="text-[11px] leading-snug text-[#5b6a63]">
                {hasUsedFreeRename
                  ? 'Jatah gratis sudah dipakai. Perubahan berikutnya dipotong Rp100.000 dari M-Banking.'
                  : 'Kesempatan ganti nama pertama gratis (Rp0), selanjutnya Rp100.000.'}
              </p>
              {renameConfirmOpen && (
                <div className="rounded-xl border border-[#c58a2c]/55 bg-[#fbf3e1] p-2.5 text-[11px] text-[#593c0f]">
                  <p className="font-semibold">
                    Ubah nama menjadi <strong>{normalizedRename}</strong> dengan biaya{' '}
                    <strong>Rp100.000</strong> dari M-Banking?
                  </p>
                  <div className="mt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setRenameConfirmOpen(false)}
                      className="min-h-[44px] rounded-lg border border-[#593c0f]/25 px-3.5 font-semibold"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleRenameConfirmPaid}
                      className="min-h-[44px] rounded-lg bg-[#2b7352] px-3.5 font-semibold text-[#f7f2e8]"
                    >
                      Ya, Bayar Rp100.000
                    </button>
                  </div>
                </div>
              )}
              {renameFeedback && (
                <p
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium ${
                    renameFeedback.ok
                      ? 'bg-[#e6f0eb] text-[#2b7352]'
                      : 'bg-[#f7ebe6] text-[#8a3c27]'
                  }`}
                >
                  {renameFeedback.message}
                </p>
              )}
            </div>
          )}

          {onReplayTutorial && (
            <div className="flex items-center justify-between gap-2 border-t border-[#1e332b]/12 pt-4">
              <div>
                <p className="text-xs font-semibold text-[#3c4d45]">Tutorial Singkat</p>
                <p className="text-[11px] text-[#5b6a63]">
                  Ulangi panduan 5 langkah melayani penumpang.
                </p>
              </div>
              <button
                type="button"
                onClick={onReplayTutorial}
                className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-[#1e332b]/20 bg-[#efe6d4] px-3 text-xs font-semibold text-[#182620] hover:bg-[#e5d9c3] whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#2b7352]" />
                <span>Ulangi Tutorial</span>
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] w-full rounded-xl bg-[#2b7352] px-4 text-sm font-semibold text-[#f7f2e8] hover:bg-[#338761]"
          >
            Simpan & Lanjut
          </button>
          {inGame && (
            <button
              type="button"
              onClick={onBackToMenu}
              className="min-h-[44px] w-full rounded-xl border border-[#1e332b]/20 bg-[#efe6d4] px-4 text-sm font-semibold text-[#182620] hover:bg-[#e5d9c3]"
            >
              Kembali ke Menu Awal
            </button>
          )}
        </div>

        <p className="mt-4 text-center text-[11px] font-medium tracking-wide text-[#5b6a63]/80">
          Loket Stasiun Simulator v1.0
        </p>
      </div>
    </div>
  );
}
