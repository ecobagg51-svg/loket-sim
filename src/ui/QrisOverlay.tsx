import { CheckCircle2, Clock, QrCode, X } from 'lucide-react';
import type { PassengerOrder, QrisStatus } from '../types/game';
import { formatRupiah } from '../systems/ticketSystem';

interface QrisOverlayProps {
  order: PassengerOrder | null;
  status: QrisStatus;
  shiftCashRevenue?: number;
  shiftQrisRevenue?: number;
  onClose: () => void;
  tutorialDockedTop?: boolean;
}

export function QrisOverlay({
  order,
  status,
  shiftCashRevenue = 0,
  shiftQrisRevenue = 0,
  onClose,
  tutorialDockedTop = false,
}: QrisOverlayProps) {
  const isQrisOrder = order?.paymentMethod === 'qris';
  const shiftTotalRevenue = shiftCashRevenue + shiftQrisRevenue;

  return (
    <section
      aria-label="Monitor pembayaran QRIS"
      className={`pointer-events-auto fixed left-1/2 z-20 w-[calc(100%-1.5rem)] max-w-xs -translate-x-1/2 overflow-y-auto animate-panel-in rounded-2xl border-2 border-[#c58a2c]/60 bg-[#f4efe4] p-4 text-[#182620] shadow-2xl landscape:max-w-sm ${
        tutorialDockedTop
          ? order
            ? 'top-[176px] max-h-[calc(100dvh-17.25rem)] sm:top-[164px] sm:max-h-[calc(100dvh-16.5rem)] landscape:top-[158px] landscape:max-h-[calc(100dvh-12.5rem)] lg:landscape:top-[164px] lg:landscape:max-h-[calc(100dvh-14.6rem)]'
            : 'top-[116px] max-h-[calc(100dvh-13.5rem)] landscape:top-[112px] landscape:max-h-[calc(100dvh-9.8rem)] lg:landscape:max-h-[calc(100dvh-11.5rem)]'
          : order
            ? 'top-[114px] max-h-[calc(100dvh-13.25rem)] sm:top-[106px] sm:max-h-[calc(100dvh-12.75rem)] landscape:top-[104px] landscape:max-h-[calc(100dvh-9.1rem)] lg:landscape:top-[106px] lg:landscape:max-h-[calc(100dvh-11rem)]'
            : 'top-14 max-h-[calc(100dvh-9.75rem)] landscape:top-14 landscape:max-h-[calc(100dvh-6.35rem)] lg:landscape:max-h-[calc(100dvh-7.75rem)]'
      }`}
    >
      <div className="flex items-center justify-between border-b border-[#1e332b]/12 pb-2">
        <div className="flex items-center gap-1.5">
          <QrCode className="h-4 w-4 text-[#1e332b]" />
          <h2 className="text-sm font-bold text-[#1e332b]">Monitor QRIS</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup monitor QRIS"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e6dcc8] text-[#182620] hover:bg-[#d9ccb2]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Real-time Shift QRIS & Total Revenue Pill */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-lg border border-[#1e332b]/12 bg-[#ebe2cf] px-2.5 py-1 text-[11px] text-[#3e4e47]">
        <span className="whitespace-nowrap">
          QRIS Shift:{' '}
          <strong className="font-mono tabular-nums text-[#182620]">
            {formatRupiah(shiftQrisRevenue)}
          </strong>
        </span>
        <span aria-hidden="true" className="text-[#1e332b]/30">
          |
        </span>
        <span className="whitespace-nowrap">
          Total Shift:{' '}
          <strong className="font-mono tabular-nums text-[#2b7352]">
            {formatRupiah(shiftTotalRevenue)}
          </strong>
        </span>
      </div>

      {!isQrisOrder || !order ? (
        <div className="py-5 text-center text-xs text-[#4f5f58]">
          <p className="font-semibold text-[#1e332b]">Tidak ada tagihan QRIS aktif</p>
          <p className="mt-1">
            {order
              ? 'Penumpang saat ini membayar tunai lewat laci uang.'
              : 'Layar QRIS akan aktif saat penumpang memilih bayar QRIS.'}
          </p>
        </div>
      ) : (
        <div className="mt-3 flex flex-col items-center text-center">
          {/* Procedural crisp SVG QR display */}
          <div className="flex h-36 w-36 items-center justify-center rounded-xl border border-[#1e332b]/18 bg-white p-2.5">
            {status === 'paid' ? (
              <div className="flex flex-col items-center gap-1.5 text-[#2b7352]">
                <CheckCircle2 className="h-14 w-14" />
                <span className="text-xs font-bold">Lunas!</span>
              </div>
            ) : (
              <svg
                viewBox="0 0 11 11"
                className="h-full w-full"
                shapeRendering="crispEdges"
                aria-label="Kode QR Pembayaran"
              >
                {Array.from({ length: 11 * 11 }).map((_, idx) => {
                  const r = Math.floor(idx / 11);
                  const c = idx % 11;
                  const cornerTL = r < 3 && c < 3;
                  const cornerTR = r < 3 && c >= 8;
                  const cornerBL = r >= 8 && c < 3;
                  const fill =
                    cornerTL ||
                    cornerTR ||
                    cornerBL ||
                    (r * 7 + c * 11 + order.totalPrice) % 3 === 0;
                  return fill ? (
                    <rect key={idx} x={c} y={r} width={1} height={1} fill="#182620" />
                  ) : null;
                })}
              </svg>
            )}
          </div>

          <div className="mt-3 font-mono text-lg font-bold tabular-nums text-[#182620]">
            {formatRupiah(order.totalPrice)}
          </div>

          <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold">
            {status === 'paid' ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-[#2b7352]" />
                <span className="text-[#2b7352]">Pembayaran QRIS masuk</span>
              </>
            ) : (
              <>
                <Clock className="h-4 w-4 text-[#b3741c]" />
                <span className="text-[#8a5710]">Memverifikasi pembayaran...</span>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
