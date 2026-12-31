import { createPortal } from 'react-dom';
import { HelpCircle, X } from 'lucide-react';

interface QuickGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const GUIDE_ITEMS = [
  {
    title: '1. Alur Transaksi Cepat',
    body: 'Baca pesanan di banner atas → buka Monitor (pakai Auto-Suggest bila perlu) → Cetak tiket → Stempel → selesaikan pembayaran Tunai/QRIS.',
  },
  {
    title: '2. Pemeriksaan Uang & Identitas',
    body: 'Cek KTP/KTM pelajar atau lansia (gunakan Kaca Pembesar jika KTP buram). Pada uang Rp100rb, nyalakan Sinar UV; uang koin Rp500/1rb dihitung pas di laci.',
  },
  {
    title: '3. Kamera 360° & Meja Interaktif',
    body: 'Geser kanvas saat di pandangan Depan untuk menoleh 360° ke dinding belakang (loker pribadi, jam, pintu istirahat). Semua properti meja bisa disentuh.',
  },
  {
    title: '4. Detail Kecil Harian',
    body: 'Isi ulang tinta stempel saat memudar, buang kertas gagal cetak ke tempat sampah, klik termos untuk seduh hangat, dan nyalakan sakelar lampu dinding.',
  },
  {
    title: '5. Istirahat 1 Jam & Akhir Shift',
    body: 'Klik papan ISTIRAHAT untuk jajan di selasar luar, cek mesin check-in, atau duduk di bangku. Di akhir shift, cocokkan laci pada Setoran Kas sebelum pulang.',
  },
];

export function QuickGuideModal({ open, onClose }: QuickGuideModalProps) {
  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="pointer-events-auto fixed inset-0 z-[90] flex items-center justify-center bg-[#0d1814]/82 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Cepat Petugas Loket"
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        className="flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#c58a2c]/60 bg-[#f4efe4] text-[#15241e] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#d4c8b0] bg-[#1e332b] px-4 py-3 text-[#f4efe4]">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-[#e8c468]" />
            <h2 className="text-sm font-bold">Panduan Cepat Loket (1 Halaman)</h2>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Tutup panduan"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-[#15241e] text-[#f4efe4] active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {GUIDE_ITEMS.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-[#cfc3aa] bg-[#efe6d4] p-3"
            >
              <div className="text-xs font-bold text-[#1e332b]">{item.title}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#3a4d45]">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-[#d4c8b0] bg-[#efe6d4] p-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="min-h-[44px] w-full rounded-xl bg-[#2b7352] text-sm font-bold text-[#f7f2e8] active:scale-95"
          >
            Mengerti, Lanjut Bertugas
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
