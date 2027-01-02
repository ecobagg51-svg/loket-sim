import { useEffect, useRef } from 'react';
import { Calculator, Flashlight, HandCoins, RotateCcw, ShieldAlert, Sparkles, Undo2, X } from 'lucide-react';
import type { OrderAssistMode, PassengerOrder, ResponseToneId } from '../types/game';
import { formatRupiah, RUPIAH_DENOMINATIONS } from '../systems/ticketSystem';
import { getRupiahBreakdown } from '../systems/shopSystem';
import { drawBillTextureToCanvas } from '../systems/priorityCashSystem';
import { drawUvBillCanvas } from '../systems/uvCheckSystem';
import { RESPONSE_TONES } from '../systems/toneSystem';
import { drawCoinCanvas } from '../systems/quickInquirySystem';

interface CashDrawerOverlayProps {
  order: PassengerOrder | null;
  changeBills: number[];
  orderAssistMode?: OrderAssistMode;
  shiftCashRevenue?: number;
  shiftQrisRevenue?: number;
  hasCashCounter: boolean;
  uvActive?: boolean;
  drawerMessy?: boolean;
  onTidyDrawer?: () => void;
  smallBillCount?: number;
  onBundleSmallBills?: () => void;
  onToggleUv?: () => void;
  onRejectCounterfeit?: (tone?: ResponseToneId) => void;
  onAddBill: (nominal: number) => void;
  onUndoBill: () => void;
  onClearBills: () => void;
  onAutoFillChange?: () => void;
  onRequestReplaceTornBill: (tone?: ResponseToneId) => void;
  onClose: () => void;
  tutorialDockedTop?: boolean;
}

const BILL_COLORS: Record<number, string> = {
  1000: 'bg-[#b5ae72] text-[#1c1b10]',
  2000: 'bg-[#8d9196] text-[#17191c]',
  5000: 'bg-[#bc884f] text-[#211509]',
  10000: 'bg-[#7c619c] text-[#fbf8ff]',
  20000: 'bg-[#4f916a] text-[#f5fff8]',
  50000: 'bg-[#467cb0] text-[#f5faff]',
  100000: 'bg-[#c25454] text-[#fff6f6]',
};

function BillCanvasPreview({
  nominal,
  isTorn,
  uvActive,
  isCounterfeit,
}: {
  nominal: number;
  isTorn: boolean;
  uvActive: boolean;
  isCounterfeit: boolean;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    if (nominal === 100000 && uvActive) {
      drawUvBillCanvas(ref.current, nominal, {
        uvActive: true,
        isCounterfeit,
        isTorn,
      });
    } else {
      drawBillTextureToCanvas(ref.current, nominal, isTorn);
    }
  }, [isCounterfeit, isTorn, nominal, uvActive]);

  return (
    <canvas
      ref={ref}
      width={168}
      height={84}
      aria-label={`Uang Rp${nominal}${isTorn ? ' kondisi sobek' : uvActive && nominal === 100000 ? (isCounterfeit ? ' tanpa pendar UV' : ' berpendar UV asli') : ' kondisi baik'}`}
      className={`h-11 w-[88px] rounded border shadow-sm ${
        isTorn
          ? 'border-[#a8523a] ring-1 ring-[#a8523a]/60'
          : uvActive && nominal === 100000
            ? isCounterfeit
              ? 'border-[#d65a47] ring-1 ring-[#d65a47]/65'
              : 'border-[#7c61e8] ring-1 ring-[#8a70f5]/70'
            : 'border-[#1e332b]/25'
      }`}
    />
  );
}

function CoinCanvasButton({
  nominal,
  disabled,
  onClick,
}: {
  nominal: 500 | 1000;
  disabled: boolean;
  onClick: () => void;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (ref.current) {
      drawCoinCanvas(ref.current, nominal);
    }
  }, [nominal]);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={`Tambah koin Rp${nominal}`}
      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#1e332b]/18 bg-[#efe6d4] px-2 text-xs font-bold text-[#182620] shadow-sm transition-transform active:scale-95 disabled:opacity-45"
    >
      <canvas ref={ref} width={56} height={56} className="h-7 w-7 shrink-0" />
      <span className="font-mono text-[11px]">{nominal === 500 ? '500' : '1rb'}</span>
    </button>
  );
}

export function CashDrawerOverlay({
  order,
  changeBills,
  orderAssistMode = 'manual',
  shiftCashRevenue = 0,
  shiftQrisRevenue = 0,
  hasCashCounter,
  uvActive = false,
  drawerMessy = false,
  onTidyDrawer,
  smallBillCount = 0,
  onBundleSmallBills,
  onToggleUv,
  onRejectCounterfeit,
  onAddBill,
  onUndoBill,
  onClearBills,
  onAutoFillChange,
  onRequestReplaceTornBill,
  onClose,
  tutorialDockedTop = false,
}: CashDrawerOverlayProps) {
  const totalSelected = changeBills.reduce((acc, v) => acc + v, 0);
  const isRefund = order?.serviceType === 'refund';
  const isCashOrder = Boolean(order && (order.paymentMethod === 'tunai' || isRefund));
  const expected = isCashOrder && order ? (isRefund ? order.refundAmount : order.expectedChange) : 0;
  const remaining = expected - totalSelected;
  const suggested = hasCashCounter && expected > 0 ? getRupiahBreakdown(expected) : [];
  const shiftTotalRevenue = shiftCashRevenue + shiftQrisRevenue;

  const receivedBills = order?.cashBillsReceived ?? [];
  const tornBill = order?.tornBill ?? null;
  const uvBill = order?.uvBill ?? null;
  const has100kBill = receivedBills.includes(100000);
  const hasUnreplacedTorn = Boolean(tornBill && !tornBill.replaced);
  const hasDetectedCounterfeit = Boolean(
    uvActive && uvBill && uvBill.isCounterfeit && !uvBill.replaced,
  );

  return (
    <section
      aria-label="Laci uang kembalian"
      className={`pointer-events-auto fixed left-1/2 z-20 w-[calc(100%-1.25rem)] max-w-md -translate-x-1/2 overflow-y-auto animate-panel-in rounded-2xl border-2 border-[#c58a2c]/60 bg-[#f4efe4] p-3.5 text-[#182620] shadow-2xl landscape:w-[calc(100%-11.5rem)] landscape:max-w-lg lg:landscape:w-[calc(100%-1.5rem)] lg:landscape:max-w-xl ${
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
        <div>
          <h2 className="text-sm font-bold text-[#1e332b]">
            {isRefund ? 'Laci Pengembalian (Refund)' : 'Laci Uang Rupiah'}
          </h2>
          <p className="text-[11px] text-[#52615a]">
            {isRefund
              ? 'Pilih pecahan untuk dana pengembalian penumpang'
              : isCashOrder
                ? 'Periksa kondisi uang masuk & siapkan kembalian'
                : order
                  ? 'Penumpang membayar via QRIS (tanpa kembalian)'
                  : 'Belum ada transaksi tunai aktif'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup laci uang"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e6dcc8] text-[#182620] hover:bg-[#d9ccb2]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Real-time Shift Revenue Accumulation (Cash vs QRIS) */}
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-lg border border-[#1e332b]/12 bg-[#ebe2cf] px-2.5 py-1.5 text-[11px] text-[#3e4e47]">
        <span className="whitespace-nowrap">
          Tunai Shift:{' '}
          <strong className="font-mono tabular-nums text-[#182620]">
            {formatRupiah(shiftCashRevenue)}
          </strong>
        </span>
        <span aria-hidden="true" className="text-[#1e332b]/30">
          |
        </span>
        <span className="whitespace-nowrap">
          QRIS:{' '}
          <strong className="font-mono tabular-nums text-[#182620]">
            {formatRupiah(shiftQrisRevenue)}
          </strong>
        </span>
        <span aria-hidden="true" className="text-[#1e332b]/30">
          |
        </span>
        <span className="whitespace-nowrap">
          Total:{' '}
          <strong className="font-mono tabular-nums text-[#2b7352]">
            {formatRupiah(shiftTotalRevenue)}
          </strong>
        </span>
      </div>

      {/* Received Banknotes Visual Check (CanvasTexture style with torn-bill detection) */}
      {!isRefund && isCashOrder && receivedBills.length > 0 && (
        <div className="mt-2.5 rounded-xl border border-[#1e332b]/12 bg-[#ebe2cf] p-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-semibold text-[#1e332b]">Uang Diterima dari Penumpang</span>
            <div className="flex items-center gap-1.5">
              {tornBill?.replaced && (
                <span className="font-semibold text-[#2b7352]">Sobek ditukar</span>
              )}
              {uvBill?.replaced && (
                <span className="font-semibold text-[#2b7352]">100rb diganti</span>
              )}
              {has100kBill && onToggleUv && !uvBill?.replaced && (
                <button
                  type="button"
                  onClick={onToggleUv}
                  className={`flex min-h-[28px] items-center gap-1 rounded-md px-2 text-[10px] font-bold transition-colors ${
                    uvActive
                      ? 'bg-[#4f3b96] text-[#f5f2ff]'
                      : 'bg-[#2a2440] text-[#d6c9ff] hover:bg-[#3a3258]'
                  }`}
                >
                  <Flashlight className="h-3 w-3" />
                  <span>{uvActive ? 'UV Aktif' : 'Sinar UV'}</span>
                </button>
              )}
            </div>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {receivedBills.map((nom, idx) => {
              const isThisTorn = Boolean(tornBill && tornBill.index === idx && !tornBill.replaced);
              const isThisUvFlagged = Boolean(
                uvBill && uvBill.index === idx && uvBill.isCounterfeit && !uvBill.replaced,
              );
              return (
                <div key={`${nom}-${idx}`} className="flex flex-col items-center gap-0.5">
                  <BillCanvasPreview
                    nominal={nom}
                    isTorn={isThisTorn}
                    uvActive={uvActive}
                    isCounterfeit={isThisUvFlagged}
                  />
                  {isThisTorn && (
                    <span className="text-[10px] font-bold text-[#a8523a]">Lecek / Sobek</span>
                  )}
                  {!isThisTorn && uvActive && nom === 100000 && !uvBill?.replaced && (
                    <span
                      className={`text-[10px] font-bold ${
                        isThisUvFlagged ? 'text-[#a8382e]' : 'text-[#4f3b96]'
                      }`}
                    >
                      {isThisUvFlagged ? 'Tanpa Pendar UV' : 'UV Asli'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          {hasUnreplacedTorn && (
            <div className="mt-2 rounded-lg border border-[#a8523a]/35 bg-[#f7eae4] p-2">
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold text-[#7c3523]">
                <HandCoins className="h-3.5 w-3.5 shrink-0" />
                <span>Minta ganti uang lecek / sobek dengan nada:</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {RESPONSE_TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onRequestReplaceTornBill(t.id)}
                    className={`min-h-[38px] rounded-lg px-2 text-[11px] font-bold shadow-sm transition-transform active:scale-95 ${t.buttonClass}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {hasDetectedCounterfeit && onRejectCounterfeit && (
            <div className="mt-2 rounded-lg border border-[#7d2e2b]/40 bg-[#f6e4e4] p-2">
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold text-[#6e2422]">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                <span>Tolak uang tanpa pendar UV dengan nada:</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {RESPONSE_TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onRejectCounterfeit(t.id)}
                    className={`min-h-[38px] rounded-lg px-2 text-[11px] font-bold shadow-sm transition-transform active:scale-95 ${t.buttonClass}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {isCashOrder && order && (
        <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-xl border border-[#1e332b]/12 bg-[#ebe2cf] px-3 py-2 text-center">
          <div>
            <div className="text-[10px] text-[#56665f]">
              {isRefund ? 'Tiket Awal' : 'Tagihan'}
            </div>
            <div className="font-mono text-xs font-bold tabular-nums text-[#182620]">
              {formatRupiah(isRefund ? order.ticketBaseFareBeforeEvent : order.totalPrice)}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#56665f]">
              {isRefund ? 'Biaya Admin' : 'Uang Masuk'}
            </div>
            <div className="font-mono text-xs font-bold tabular-nums text-[#1e332b]">
              {formatRupiah(isRefund ? order.refundAdminFee : order.cashGiven)}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#56665f]">
              {isRefund ? 'Refund Pas' : 'Kembalian Pas'}
            </div>
            <div className="font-mono text-xs font-bold tabular-nums text-[#2b7352]">
              {formatRupiah(expected)}
            </div>
          </div>
        </div>
      )}

      {/* Auto-suggestion from Mesin Hitung Uang upgrade */}
      {suggested.length > 0 && (
        <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-[#2b7352]/25 bg-[#e6f0eb] px-2.5 py-1.5 text-[11px] text-[#1e332b]">
          <Calculator className="h-3.5 w-3.5 shrink-0 text-[#2b7352]" />
          <span className="font-semibold">Saran pecahan:</span>
          <span className="font-mono tabular-nums">
            {suggested
              .map((s) => `${s.count}×${s.nominal >= 1000 ? `${s.nominal / 1000}rb` : s.nominal}`)
              .join(' + ')}
          </span>
        </div>
      )}

      {/* Selected Change Status */}
      <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#1e332b]/15 bg-[#182c24] px-3 py-2 text-[#f4efe4]">
        <div>
          <div className="text-[10px] text-[#b9c6bf]">
            {isRefund ? 'Refund Dipilih' : 'Kembalian Dipilih'}
          </div>
          <div className="font-mono text-base font-bold tabular-nums text-[#e8c373]">
            {formatRupiah(totalSelected)}
          </div>
        </div>
        <div className="flex items-center gap-2 text-right text-[11px] font-medium">
          {!isCashOrder ? (
            <span className="text-[#c7d1cb]">Siap</span>
          ) : remaining === 0 ? (
            <span className="text-[#78d6a8]">
              {orderAssistMode === 'auto' && expected > 0 ? 'Pas · Otomatis' : 'Pas'}
            </span>
          ) : remaining > 0 ? (
            <span className="font-mono tabular-nums text-[#f2c46d]">
              Kurang {formatRupiah(remaining)}
            </span>
          ) : (
            <span className="font-mono tabular-nums text-[#f0967f]">
              Lebih {formatRupiah(Math.abs(remaining))}
            </span>
          )}
          {orderAssistMode === 'auto' && isCashOrder && remaining !== 0 && onAutoFillChange && (
            <button
              type="button"
              onClick={onAutoFillChange}
              className="min-h-[30px] shrink-0 rounded-lg bg-[#2b7352] px-2.5 text-[10px] font-bold text-[#f4efe4] transition active:scale-95 hover:bg-[#358a63]"
            >
              Isi Pas
            </button>
          )}
        </div>
      </div>

      {/* Rapikan Uang action when banknote stacks look tilted/messy */}
      {drawerMessy && onTidyDrawer && (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-[#c58a2c]/55 bg-[#faefd6] px-2.5 py-1.5 text-[11px] text-[#5e400e]">
          <span className="font-semibold">Tumpukan uang agak miring nih.</span>
          <button
            type="button"
            onClick={onTidyDrawer}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-[#1e332b] px-2.5 text-[10px] font-bold text-[#e8c373] shadow active:scale-95"
          >
            <Sparkles className="h-3 w-3" />
            <span>Rapikan Uang</span>
          </button>
        </div>
      )}

      {/* Ikat Bundel action when small bills (Rp2rb/Rp5rb) accumulate */}
      {smallBillCount >= 3 && onBundleSmallBills && (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-[#2b7352]/40 bg-[#e6f0eb] px-2.5 py-1.5 text-[11px] text-[#1e332b]">
          <span className="font-semibold">
            Uang receh menumpuk ({smallBillCount} lembar Rp2rb/5rb)
          </span>
          <button
            type="button"
            onClick={onBundleSmallBills}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-[#c58a2c] px-2.5 text-[10px] font-bold text-[#15241e] shadow active:scale-95"
          >
            <span>Ikat Bundel</span>
          </button>
        </div>
      )}

      {/* Rupiah Denomination Buttons */}
      <div className="mt-2.5 grid grid-cols-4 gap-1.5">
        {RUPIAH_DENOMINATIONS.map((nom, idx) => {
          const messyRot = drawerMessy
            ? idx % 3 === 0
              ? '-rotate-2 translate-y-[1px]'
              : idx % 3 === 1
                ? 'rotate-2 -translate-y-[1px]'
                : '-rotate-1'
            : 'rotate-0 translate-y-0';
          return (
            <button
              key={nom}
              type="button"
              disabled={!isCashOrder}
              onClick={() => onAddBill(nom)}
              className={`min-h-[44px] rounded-lg px-1.5 font-mono text-xs font-bold tabular-nums shadow-sm transition-all duration-300 active:scale-95 ${messyRot} ${
                !isCashOrder
                  ? 'cursor-not-allowed bg-[#ded5c2] text-[#7a7568]'
                  : BILL_COLORS[nom]
              }`}
            >
              {nom >= 1000 ? `${nom / 1000}rb` : nom}
            </button>
          );
        })}

        <button
          type="button"
          disabled={changeBills.length === 0}
          onClick={onUndoBill}
          aria-label="Hapus pecahan terakhir"
          className="flex min-h-[44px] items-center justify-center gap-1 rounded-lg border border-[#1e332b]/20 bg-[#efe6d4] text-xs font-semibold text-[#182620] hover:bg-[#e1d5bc] disabled:opacity-40"
        >
          <Undo2 className="h-3.5 w-3.5" />
          <span>Hapus</span>
        </button>
      </div>

      {/* Koin Logam Receh (Rp500 & Rp1.000) */}
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <CoinCanvasButton
          nominal={500}
          disabled={!isCashOrder}
          onClick={() => onAddBill(500)}
        />
        <CoinCanvasButton
          nominal={1000}
          disabled={!isCashOrder}
          onClick={() => onAddBill(1000)}
        />
      </div>

      {changeBills.length > 0 && (
        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#4e5f57]">
          <span className="truncate font-mono tabular-nums">
            {changeBills.map((v) => (v >= 1000 ? `${v / 1000}rb` : `${v}`)).join(' + ')}
          </span>
          <button
            type="button"
            onClick={onClearBills}
            className="flex shrink-0 items-center gap-1 font-semibold text-[#8a3c27] hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Kosongkan</span>
          </button>
        </div>
      )}
    </section>
  );
}
