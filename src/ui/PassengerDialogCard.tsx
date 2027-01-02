import { useEffect, useState } from 'react';
import { Accessibility, ChevronDown, ChevronUp, Compass, Heart, IdCard, Languages, Luggage, Users } from 'lucide-react';
import type { CameraPreset, PassengerOrder, QrisStatus, ResponseToneId } from '../types/game';
import { formatCategoryLabel, formatRupiah } from '../systems/ticketSystem';
import { formatSeatRequirementLabel } from '../systems/seatMapSystem';
import { BAGGAGE_LABELS } from '../systems/ticketExtrasSystem';
import { PRIORITY_COLORS, PRIORITY_LABELS } from '../systems/priorityCashSystem';
import { RESPONSE_TONES } from '../systems/toneSystem';

interface PassengerDialogCardProps {
  order: PassengerOrder;
  activePreset: CameraPreset;
  ticketPrinted: boolean;
  ticketStamped: boolean;
  idVerified: boolean;
  qrisStatus: QrisStatus;
  cashChangeGiven: number;
  topPx?: number;
  onInspectIdCard: () => void;
  onRedirectWrongCounter?: (tone?: ResponseToneId) => void;
  onRespondTone?: (tone: ResponseToneId) => void;
}

export function PassengerDialogCard({
  order,
  activePreset,
  ticketPrinted,
  ticketStamped,
  idVerified,
  qrisStatus,
  cashChangeGiven,
  topPx,
  onInspectIdCard,
  onRedirectWrongCounter,
  onRespondTone,
}: PassengerDialogCardProps) {
  const [showTranslation, setShowTranslation] = useState(false);
  const [hurryResponded, setHurryResponded] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(false);
    setShowTranslation(false);
  }, [order.id]);
  const stepParts: string[] = [];
  if (order.idCard && !idVerified) stepParts.push('Cek Kartu');
  if (!ticketPrinted) {
    stepParts.push(order.serviceType === 'refund' ? 'Konfirmasi di Monitor' : 'Monitor');
  } else if (!ticketStamped) {
    stepParts.push('Stempel');
  }
  if (order.serviceType !== 'refund') {
    if (order.paymentMethod === 'qris' && qrisStatus !== 'paid') stepParts.push('Cek QRIS');
    if (order.paymentMethod === 'tunai' && order.expectedChange > 0 && order.expectedChange !== cashChangeGiven) {
      stepParts.push('Kembalian di Laci');
    }
  } else if (cashChangeGiven !== order.refundAmount) {
    stepParts.push('Uang Refund di Laci');
  }

  const renderMessage = () => {
    if (order.isTourist && order.englishText) {
      return (
        <>
          “{showTranslation && order.translatedText ? order.translatedText : order.englishText}”
        </>
      );
    }
    if (order.serviceType === 'wrong_counter') {
      return <>“{order.greeting}”</>;
    }
    if (order.dialogLine) {
      return <>“{order.dialogLine}”</>;
    }
    if (order.serviceType === 'topup') {
      return (
        <>
          “{order.greeting} Mau <strong>top-up Kartu Komuter</strong> sebesar{' '}
          <strong className="font-mono tabular-nums">{formatRupiah(order.topUpAmount)}</strong>.”
        </>
      );
    }
    if (order.serviceType === 'upgrade') {
      return (
        <>
          “{order.greeting} Boleh <strong>upgrade kelas</strong> tiket ke{' '}
          <strong>{order.destinationName}</strong> dari {order.existingTrainClass} naik ke{' '}
          <strong>{order.trainClass}</strong> ({order.quantity} lbr)?”
        </>
      );
    }
    if (order.serviceType === 'reschedule') {
      return (
        <>
          “{order.greeting} Boleh <strong>ubah jadwal</strong> tiket {order.trainClass} ke{' '}
          <strong>{order.destinationName}</strong> dari{' '}
          <span className="font-mono tabular-nums">{order.existingDepartureTime}</span> ke jam{' '}
          <strong className="font-mono tabular-nums">{order.departureTime}</strong>
          {order.isFreeReschedule ? ' (bebas biaya karena delay)' : ''}?”
        </>
      );
    }
    if (order.serviceType === 'refund') {
      return (
        <>
          “{order.greeting} Maaf, mau <strong>refund / batal</strong> tiket {order.trainClass} ke{' '}
          <strong>{order.destinationName}</strong> jam{' '}
          <span className="font-mono tabular-nums">{order.existingDepartureTime}</span>.”
        </>
      );
    }

    const modeText =
      order.tripMode === 'round_trip'
        ? ` Pulang-Pergi (+${order.returnDateOffsetDays} hari)`
        : order.tripMode === 'connecting'
          ? ` Terusan transit ${order.transitStationName}`
          : '';
    const seatReqText =
      order.seatRequirements && order.seatRequirements.length > 0
        ? ` Kursi: ${order.seatRequirements.map(formatSeatRequirementLabel).join(', ')}.`
        : '';

    return (
      <>
        “{order.greeting} Pesan{' '}
        <strong>
          {order.quantity} tiket {order.trainClass}
        </strong>{' '}
        ke <strong>{order.destinationName}</strong>
        {modeText} jam <strong className="font-mono tabular-nums">{order.departureTime}</strong>
        {order.category !== 'umum' ? ` (${formatCategoryLabel(order.category)})` : ''}.
        {seatReqText}
        {order.requiresBaggageCoupon && order.baggageType
          ? ` Bawa ${BAGGAGE_LABELS[order.baggageType].toLowerCase()}.`
          : ''}
        ”
      </>
    );
  };

  const paymentLabel =
    order.serviceType === 'wrong_counter'
      ? 'Salah Antre'
      : order.isFreeReschedule
        ? 'Gratis · Delay'
        : order.serviceType === 'refund'
          ? `Kembali ${formatRupiah(order.refundAmount)}`
          : order.paymentMethod === 'qris'
            ? 'Bayar QRIS'
            : `Tunai ${formatRupiah(order.cashGiven)}`;

  const hasPriority = order.priorityType && order.priorityType !== 'none';
  const prioStyle = PRIORITY_COLORS[order.priorityType ?? 'none'];

  // ActiveOrderBanner covers Monitor / Cash Drawer / QRIS views permanently
  if (activePreset !== 'front') {
    return null;
  }

  return (
    <aside
      style={topPx !== undefined ? { top: `${topPx}px` } : undefined}
      className="pointer-events-auto w-full max-w-md animate-panel-in rounded-xl border border-[#c58a2c]/45 bg-[#f4efe4] px-3.5 py-2 text-[#182620] shadow-lg landscape:max-h-[42dvh] landscape:max-w-sm landscape:overflow-y-auto lg:fixed lg:left-1/2 lg:z-20 lg:w-[calc(100%-1.5rem)] lg:-translate-x-1/2 lg:px-4 lg:py-2.5 lg:landscape:max-h-none lg:landscape:max-w-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="font-semibold text-xs text-[#1e332b] sm:text-sm">
            {order.passengerName}
          </span>
          {hasPriority && (
            <span
              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${prioStyle.bg} ${prioStyle.text}`}
            >
              {order.priorityType === 'disabilitas' ? (
                <Accessibility className="h-3 w-3" />
              ) : (
                <Heart className="h-3 w-3" />
              )}
              {PRIORITY_LABELS[order.priorityType!]}
            </span>
          )}
          {order.quantity >= 3 && order.serviceType === 'ticket' && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#8a5710]">
              <Users className="h-3 w-3" />
              {order.quantity} org
            </span>
          )}
          {order.requiresBaggageCoupon && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#a8523a]">
              <Luggage className="h-3 w-3" />
              Bagasi
            </span>
          )}
          {order.isFreeReschedule && (
            <span className="rounded bg-[#e6f0eb] px-1.5 py-0.5 text-[10px] font-semibold text-[#2b7352]">
              Delay · Gratis
            </span>
          )}
          {order.isCoachDiverted && (
            <span className="rounded bg-[#f5e6cc] px-1.5 py-0.5 text-[10px] font-semibold text-[#8a5710]">
              Alihkan Gerbong
            </span>
          )}
          {order.isStudyTourGroup && (
            <span className="rounded bg-[#b9382f] px-1.5 py-0.5 text-[10px] font-semibold text-[#fff8f2]">
              Study Tour / Pramuka
            </span>
          )}
          {order.isGoShow && (
            <span className="rounded bg-[#2b7352] px-1.5 py-0.5 text-[10px] font-semibold text-[#f4efe4]">
              Go-Show -20%
            </span>
          )}
          {order.isWrongDateTicket && (
            <span className="rounded bg-[#f5e6cc] px-1.5 py-0.5 text-[10px] font-semibold text-[#8a5710]">
              Salah Tanggal
            </span>
          )}
          {order.isTourist && (
            <span className="rounded bg-[#dcebf2] px-1.5 py-0.5 text-[10px] font-semibold text-[#23546b]">
              Wisatawan
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {order.isTourist && order.translatedText && (
            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg bg-[#1e332b] px-2.5 text-[11px] font-semibold text-[#e8c373] hover:bg-[#2b483d] active:scale-95"
              title="Terjemahkan dialog"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{showTranslation ? 'EN' : 'ID'}</span>
            </button>
          )}
          <span className="text-[11px] font-medium text-[#52615a]">{paymentLabel}</span>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Perluas dialog penumpang' : 'Ciutkan dialog penumpang'}
            aria-expanded={!collapsed}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#1e332b]/15 bg-[#e8decb] text-[#1e332b] hover:bg-[#ddd0b8] active:scale-95"
          >
            {collapsed ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          <p className="mt-1 text-xs leading-snug text-[#273831] sm:text-[13px]">{renderMessage()}</p>
          {order.contextualNoteLine && !order.isTourist && (
            <p className="mt-0.5 text-[11px] leading-snug text-[#4d5d55]">{order.contextualNoteLine}</p>
          )}
          {order.isStudyTourGroup && order.rosterNames && order.rosterNames.length > 0 && (
            <div className="mt-1.5 rounded-lg border border-[#c58a2c]/35 bg-[#ebe2cf] px-2.5 py-1 text-[10px] text-[#2c3f36]">
              <span className="font-bold">Daftar Peserta ({order.rosterNames.length}): </span>
              <span>{order.rosterNames.join(', ')}</span>
            </div>
          )}
          {order.isRegular && order.specialNote && (
            <p className="mt-1 text-[11px] italic text-[#5e655d]">“{order.specialNote}”</p>
          )}

          <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-[#1e332b]/12 pt-1.5 text-[11px] text-[#4e5f57]">
            <span className="font-mono font-semibold tabular-nums text-[#1e332b]">
              {order.serviceType === 'wrong_counter'
                ? order.wrongCounterDestination ?? 'Loket Sebelah'
                : order.serviceType === 'refund'
                  ? `Admin ${formatRupiah(order.refundAdminFee)}`
                  : `Total ${formatRupiah(order.totalPrice)}`}
            </span>

            {order.serviceType === 'wrong_counter' && onRedirectWrongCounter ? (
              <div className="flex flex-wrap items-center justify-end gap-1">
                {RESPONSE_TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onRedirectWrongCounter(t.id)}
                    className={`inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold shadow-sm active:scale-95 ${t.buttonClass}`}
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            ) : order.idCard ? (
              <button
                type="button"
                onClick={onInspectIdCard}
                className={`flex min-h-[44px] items-center gap-1 rounded-lg px-3 text-[11px] font-semibold active:scale-95 ${
                  idVerified
                    ? 'bg-[#2b7352]/15 text-[#2b7352]'
                    : 'bg-[#1e332b] text-[#e8c373] hover:bg-[#2b483d]'
                }`}
              >
                <IdCard className="h-3.5 w-3.5" />
                <span>{idVerified ? 'Kartu Terverifikasi' : 'Lihat Kartu'}</span>
              </button>
            ) : (
              <span className="truncate">
                {stepParts.length > 0 ? stepParts.join(' · ') : 'Siap diserahkan'}
              </span>
            )}
          </div>

          {/* Optional quick tone buttons for hurried/delay-affected/wrong-date passengers */}
          {order.serviceType !== 'wrong_counter' &&
            (order.isDelayAffected ||
              order.isFreeReschedule ||
              order.isWrongDateTicket ||
              order.quantity >= 3) &&
            onRespondTone &&
            hurryResponded !== order.id && (
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#1e332b]/10 pt-1.5">
                <span className="text-[10px] font-semibold text-[#5a665f]">Nada tanggapan:</span>
                <div className="flex flex-wrap gap-1">
                  {RESPONSE_TONES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setHurryResponded(order.id);
                        onRespondTone(t.id);
                      }}
                      className={`min-h-[44px] rounded-lg px-2.5 text-[11px] font-bold active:scale-95 ${t.buttonClass}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
        </>
      )}
    </aside>
  );
}
