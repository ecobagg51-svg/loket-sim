import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, IdCard } from 'lucide-react';
import type { PassengerOrder, QrisStatus, TextSizeMode } from '../types/game';
import { formatCategoryLabel, formatRupiah } from '../systems/ticketSystem';
import { formatSeatRequirementLabel } from '../systems/seatMapSystem';
import { BAGGAGE_LABELS } from '../systems/ticketExtrasSystem';
import { PRIORITY_LABELS } from '../systems/priorityCashSystem';

interface ActiveOrderBannerProps {
  order: PassengerOrder;
  idVerified: boolean;
  qrisStatus: QrisStatus;
  textSize?: TextSizeMode;
  onInspectIdCard?: () => void;
  onHeightChange?: (heightPx: number) => void;
}

export function ActiveOrderBanner({
  order,
  idVerified,
  qrisStatus,
  textSize = 'normal',
  onInspectIdCard,
  onHeightChange,
}: ActiveOrderBannerProps) {
  const isLarge = textSize === 'large';
  const [collapsed, setCollapsed] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setCollapsed(false);
  }, [order.id]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !onHeightChange) return;
    const report = () => {
      onHeightChange(Math.ceil(el.getBoundingClientRect().height));
    };
    report();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => {
      ro.disconnect();
    };
  }, [onHeightChange, collapsed, order.id, textSize]);
  const payText =
    order.serviceType === 'wrong_counter'
      ? 'Salah Antre'
      : order.serviceType === 'refund'
        ? `Kembali ${formatRupiah(order.refundAmount)}`
        : order.isFreeReschedule
          ? 'Gratis (Delay)'
          : order.paymentMethod === 'qris'
            ? `QRIS (${qrisStatus === 'paid' ? 'Lunas' : 'Proses'}) · ${formatRupiah(order.totalPrice)}`
            : `Tunai · Total ${formatRupiah(order.totalPrice)} · Terima ${formatRupiah(order.cashGiven)}`;

  const renderPrimaryRow = () => {
    if (order.serviceType === 'topup') {
      return (
        <>
          <strong className="text-[#15241e]">{order.passengerName}</strong>
          <span className="text-[#182620]/35">|</span>
          <span className="font-semibold text-[#2b7352]">Top-Up Komuter</span>
          <span className="text-[#182620]/35">|</span>
          <span className="font-mono font-bold tabular-nums">
            Nominal {formatRupiah(order.topUpAmount)}
          </span>
        </>
      );
    }

    if (order.serviceType === 'refund') {
      return (
        <>
          <strong className="text-[#15241e]">{order.passengerName}</strong>
          <span className="text-[#182620]/35">|</span>
          <span className="font-semibold text-[#a8523a]">Refund / Batal</span>
          <span className="text-[#182620]/35">|</span>
          <span>
            Asal <strong>{order.trainClass}</strong> → <strong>{order.destinationName}</strong> (
            <span className="font-mono tabular-nums">{order.existingDepartureTime}</span>)
          </span>
        </>
      );
    }

    if (order.serviceType === 'reschedule') {
      return (
        <>
          <strong className="text-[#15241e]">{order.passengerName}</strong>
          <span className="text-[#182620]/35">|</span>
          <span className="font-semibold text-[#8a5710]">Reschedule</span>
          <span className="text-[#182620]/35">|</span>
          <span>
            <strong>{order.trainClass}</strong> → <strong>{order.destinationName}</strong>
          </span>
          <span className="text-[#182620]/35">|</span>
          <span className="font-mono font-semibold tabular-nums">
            {order.existingDepartureTime} → {order.departureTime}
          </span>
        </>
      );
    }

    if (order.serviceType === 'upgrade') {
      return (
        <>
          <strong className="text-[#15241e]">{order.passengerName}</strong>
          <span className="text-[#182620]/35">|</span>
          <span className="font-semibold text-[#2b7352]">Upgrade Kelas</span>
          <span className="text-[#182620]/35">|</span>
          <span>
            {order.quantity}× {formatCategoryLabel(order.category)}
          </span>
          <span className="text-[#182620]/35">|</span>
          <strong>
            {order.existingTrainClass} → {order.trainClass}
          </strong>
          <span className="text-[#182620]/35">|</span>
          <span>
            <strong>{order.destinationName}</strong> ({order.departureTime})
          </span>
        </>
      );
    }

    if (order.serviceType === 'wrong_counter') {
      return (
        <>
          <strong className="text-[#15241e]">{order.passengerName}</strong>
          <span className="text-[#182620]/35">|</span>
          <span className="font-semibold text-[#a8523a]">Salah Loket</span>
          <span className="text-[#182620]/35">|</span>
          <span>Arahkan ke {order.wrongCounterDestination ?? 'Loket Sebelah'}</span>
        </>
      );
    }

    const tripLabel =
      order.tripMode === 'round_trip'
        ? `PP (+${order.returnDateOffsetDays}h)`
        : order.tripMode === 'connecting'
          ? `Terusan (${order.transitStationName})`
          : 'Sekali Jalan';

    const timeLabel =
      order.tripMode === 'round_trip' && order.returnDepartureTime
        ? `${order.departureTime} / Plg ${order.returnDepartureTime}`
        : order.tripMode === 'connecting' && order.connectingTrainTime
          ? `${order.departureTime} + ${order.connectingTrainTime}`
          : order.departureTime;

    return (
      <>
        <strong className="text-[#15241e]">{order.passengerName}</strong>
        {order.priorityType && order.priorityType !== 'none' && (
          <span className="rounded bg-[#2b7352] px-1 py-0.5 text-[9px] font-bold text-[#f4efe4]">
            {PRIORITY_LABELS[order.priorityType]}
          </span>
        )}
        <span className="text-[#182620]/35">|</span>
        <span className="font-semibold text-[#2b7352]">{tripLabel}</span>
        <span className="text-[#182620]/35">|</span>
        <span>
          {order.quantity}× {formatCategoryLabel(order.category)}
        </span>
        <span className="text-[#182620]/35">|</span>
        <strong>{order.trainClass}</strong>
        <span className="text-[#182620]/35">|</span>
        <strong>{order.destinationName}</strong>
        <span className="text-[#182620]/35">|</span>
        <strong className="font-mono tabular-nums">{timeLabel}</strong>
      </>
    );
  };

  const renderSecondaryRow = () => {
    const extras: string[] = [];
    if (order.serviceType === 'refund') {
      extras.push(
        `Tiket ${formatRupiah(order.ticketBaseFareBeforeEvent)} · Admin -${formatRupiah(order.refundAdminFee)}`,
      );
    } else if (order.serviceType === 'reschedule' && order.wrongDateLabel) {
      extras.push(order.wrongDateLabel);
    } else if (order.serviceType === 'ticket') {
      if (order.isStudyTourGroup) {
        extras.push(`Study Tour (${order.quantity} org)`);
      }
      if (order.isGoShow) {
        extras.push('Tarif Go-Show (-20%)');
      }
      if (order.seatRequirements && order.seatRequirements.length > 0) {
        extras.push(`Kursi: ${order.seatRequirements.map(formatSeatRequirementLabel).join(', ')}`);
      }
      if (order.requiresBaggageCoupon && order.baggageType) {
        extras.push(`Bagasi: ${BAGGAGE_LABELS[order.baggageType]}`);
      }
      if (order.isCoachDiverted) {
        extras.push('Alihkan Gerbong');
      }
    }

    return (
      <div
        className={`flex flex-wrap items-center gap-x-1.5 gap-y-0.5 leading-tight text-[#3d4d45] ${
          isLarge ? 'text-xs sm:text-[13px]' : 'text-[10px] sm:text-[11px]'
        }`}
      >
        {extras.length > 0 && (
          <>
            <span className="font-medium text-[#7a4b12]">{extras.join(' · ')}</span>
            <span className="text-[#182620]/35">|</span>
          </>
        )}
        <span className="font-mono font-semibold tabular-nums text-[#15241e]">{payText}</span>
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Ringkasan pesanan penumpang aktif"
      className="pointer-events-auto fixed top-12 left-0 right-0 z-30 border-b-2 border-[#c58a2c] bg-[#f4efe4] px-2.5 py-1 text-[#182620] shadow-md sm:px-4"
    >
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-1.5 sm:gap-2">
        <div className="min-w-0 flex-1 space-y-0.5">
          <div
            className={`flex flex-wrap items-center gap-x-1.5 gap-y-0.5 leading-tight ${
              isLarge ? 'text-[13px] sm:text-sm' : 'text-[11px] sm:text-xs'
            }`}
          >
            {renderPrimaryRow()}
          </div>
          {!collapsed && renderSecondaryRow()}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {order.idCard && onInspectIdCard && (
            <button
              type="button"
              onClick={onInspectIdCard}
              className={`flex min-h-[44px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition-colors active:scale-95 ${
                idVerified
                  ? 'bg-[#2b7352] text-[#f4efe4]'
                  : 'bg-[#1e332b] text-[#e8c373] hover:bg-[#2b483d]'
              }`}
            >
              <IdCard className="h-3.5 w-3.5 shrink-0" />
              <span>{idVerified ? 'Kartu OK' : 'Cek Kartu'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Perluas ringkasan pesanan' : 'Ciutkan ringkasan pesanan'}
            aria-expanded={!collapsed}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-[#1e332b]/15 bg-[#e8decb] text-[#1e332b] hover:bg-[#ddd0b8] active:scale-95"
          >
            {collapsed ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
