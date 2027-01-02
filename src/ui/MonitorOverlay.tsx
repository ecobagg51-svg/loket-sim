import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Bath,
  Briefcase,
  CheckCircle2,
  DoorOpen,
  IdCard,
  Luggage,
  PlugZap,
  Printer,
  RefreshCw,
  Sparkles,
  Stamp,
  Users,
  X,
} from 'lucide-react';
import type {
  ActiveIncident,
  AnnualEvent,
  OrderAssistMode,
  PassengerCategory,
  PassengerOrder,
  ShiftType,
  TextSizeMode,
  TicketDraft,
  TrainClass,
  TripMode,
} from '../types/game';
import {
  buildSuggestedDraft,
  calculateTicketFare,
  formatCategoryLabel,
  formatRupiah,
  generateSeatLabel,
  getDepartureTimesForShift,
  getStationByCode,
  PASSENGER_CATEGORIES,
  RESCHEDULE_ADMIN_FEE,
  STATIONS,
  TOPUP_NOMINALS,
  TRAIN_CLASSES,
} from '../systems/ticketSystem';
import {
  buildCoachLayout,
  formatSeatRequirementLabel,
  formatSelectedSeatsLabel,
  pickSuggestedSeats,
  validateSeatSelection,
} from '../systems/seatMapSystem';
import {
  BAGGAGE_FEES,
  BAGGAGE_LABELS,
  calculateUpgradeDifference,
  CONNECTING_SCHEDULES,
  evaluateTransitGap,
  getAvailableUpgradeClasses,
  getBaggageFee,
  getReturnDateLabel,
  pickSafeConnectingTime,
  requiresBaggageCoupon,
  TRANSIT_HUBS,
} from '../systems/ticketExtrasSystem';

interface MonitorOverlayProps {
  shift: ShiftType;
  activeEvent: AnnualEvent | null;
  order: PassengerOrder | null;
  draft: TicketDraft;
  ticketPrinted: boolean;
  ticketStamped: boolean;
  hasPassenger: boolean;
  orderAssistMode?: OrderAssistMode;
  textSize?: TextSizeMode;
  monitorRebooting?: boolean;
  rebootProgress?: number;
  activeIncident?: ActiveIncident | null;
  onRestartMonitor?: () => void;
  onChangeDraft: (next: TicketDraft) => void;
  onAppliedSuggestions?: () => void;
  onOpenIdCard: () => void;
  onPrintTicket: () => void;
  onStampTicket: () => void;
  onClose: () => void;
  tutorialDockedTop?: boolean;
  tutorialHighlightAction?: 'suggest' | 'print' | 'stamp' | null;
}

type MonitorTab = 'order' | 'seats' | 'baggage';

function FieldSuggestBadge({
  matched,
  hintText,
}: {
  matched: boolean;
  hintText: string;
}) {
  return matched ? (
    <span className="inline-flex items-center rounded border border-[#7ae0ac]/40 bg-[#2b7352]/25 px-1.5 py-0.5 text-[9px] font-semibold text-[#9ce5bf]">
      Saran ✓
    </span>
  ) : (
    <span className="inline-flex items-center rounded border border-[#e8c373]/50 bg-[#5c4318]/60 px-1.5 py-0.5 text-[9px] font-semibold text-[#f4d28b]">
      Saran: {hintText}
    </span>
  );
}

export function MonitorOverlay({
  shift,
  activeEvent,
  order,
  draft,
  ticketPrinted,
  ticketStamped,
  hasPassenger,
  orderAssistMode = 'auto',
  textSize = 'normal',
  monitorRebooting = false,
  rebootProgress = 0,
  activeIncident = null,
  onRestartMonitor,
  onChangeDraft,
  onAppliedSuggestions,
  onOpenIdCard,
  onPrintTicket,
  onStampTicket,
  onClose,
  tutorialDockedTop = false,
  tutorialHighlightAction = null,
}: MonitorOverlayProps) {
  const isLargeText = textSize === 'large';
  const [activeTab, setActiveTab] = useState<MonitorTab>('order');
  const times = getDepartureTimesForShift(shift);
  const serviceType = order?.serviceType ?? 'ticket';
  const eventMod = activeEvent?.priceModifierPercent ?? 0;
  const showHints = Boolean(order) && orderAssistMode === 'suggest';
  const seatTargetQty =
    order && order.serviceType === 'ticket' ? order.quantity : draft.quantity;

  // Reset to primary tab whenever a new passenger arrives
  useEffect(() => {
    setActiveTab('order');
  }, [order?.id]);

  const baggageFee =
    serviceType === 'ticket' && draft.baggageCouponAdded
      ? getBaggageFee(order?.baggageType && order.baggageType !== 'none' ? order.baggageType : 'kardus')
      : 0;

  const calculatedFare = useMemo(() => {
    if (serviceType === 'topup') return draft.topUpAmount;
    if (serviceType === 'reschedule') return order?.isFreeReschedule ? 0 : RESCHEDULE_ADMIN_FEE;
    if (serviceType === 'refund') return order?.refundAmount ?? 0;
    if (serviceType === 'upgrade' && order) {
      const st = getStationByCode(order.destinationCode);
      const fromCls = order.existingTrainClass ?? 'Ekonomi';
      return calculateUpgradeDifference(
        st.baseFare,
        fromCls,
        draft.targetUpgradeClass,
        order.quantity,
        order.category,
        eventMod,
      );
    }
    return calculateTicketFare(
      draft.destinationCode,
      draft.trainClass,
      draft.quantity,
      draft.category,
      eventMod,
      { tripMode: draft.tripMode, baggageFee, isGoShow: Boolean(order?.isGoShow) },
    );
  }, [baggageFee, draft, eventMod, order, serviceType]);

  const seatLayout = useMemo(() => {
    const seed = order?.appearance.seed ?? 1024;
    const reqs = order?.seatRequirements ?? [];
    const dir = order?.seatDirection ?? draft.seatDirection;
    return buildCoachLayout(draft.trainClass, dir, seed, seatTargetQty, reqs);
  }, [draft.seatDirection, draft.trainClass, order?.appearance.seed, order?.seatDirection, order?.seatRequirements, seatTargetQty]);

  const seatValidation = useMemo(
    () =>
      validateSeatSelection(
        draft.selectedSeats,
        seatLayout,
        seatTargetQty,
        order?.seatRequirements ?? [],
      ),
    [draft.selectedSeats, order?.seatRequirements, seatLayout, seatTargetQty],
  );

  const transitEval = useMemo(
    () => evaluateTransitGap(draft.departureTime, draft.connectingTrainTime),
    [draft.connectingTrainTime, draft.departureTime],
  );

  const mismatches = useMemo(() => {
    if (!order || order.serviceType === 'wrong_counter' || order.serviceType === 'refund') {
      return [] as string[];
    }
    const list: string[] = [];
    if (order.serviceType === 'topup') {
      if (draft.topUpAmount !== order.topUpAmount) list.push('Nominal');
      return list;
    }
    if (order.serviceType === 'upgrade') {
      if (draft.targetUpgradeClass !== order.trainClass) list.push('Kelas Upgrade');
      return list;
    }
    if (order.serviceType === 'reschedule') {
      if (draft.destinationCode !== order.destinationCode) list.push('Tujuan');
      if (draft.trainClass !== order.trainClass) list.push('Kelas');
      if (draft.departureTime !== order.departureTime) list.push('Jam Baru');
      return list;
    }

    const orderMode = order.tripMode ?? 'one_way';
    if (draft.tripMode !== orderMode) list.push('Perjalanan');
    if (draft.destinationCode !== order.destinationCode) list.push('Tujuan');
    if (draft.category !== order.category) list.push('Tarif');
    if (order.idCard && !draft.idVerified) list.push('Cek Kartu');
    if (draft.trainClass !== order.trainClass) list.push('Kelas');
    if (draft.quantity !== order.quantity) list.push('Jumlah');
    if (draft.departureTime !== order.departureTime) list.push('Jam');
    if (
      orderMode === 'connecting' &&
      draft.tripMode === 'connecting' &&
      (draft.transitStationCode !== order.transitStationCode || transitEval.status !== 'safe')
    ) {
      list.push('Transit');
    }
    if (order.seatRequirements && order.seatRequirements.length > 0 && !seatValidation.ok) {
      list.push('Kursi');
    }
    if (draft.baggageCouponAdded !== Boolean(order.requiresBaggageCoupon)) {
      list.push('Bagasi');
    }
    return list;
  }, [draft, order, seatValidation.ok, transitEval.status]);

  const handleClassChange = (trainClass: TrainClass) => {
    onChangeDraft({
      ...draft,
      trainClass,
      selectedSeats: [],
      seatLabel: generateSeatLabel(trainClass, draft.quantity),
    });
  };

  const handleQtyChange = (quantity: number) => {
    const nextSeats = draft.selectedSeats.slice(0, quantity);
    onChangeDraft({
      ...draft,
      quantity,
      selectedSeats: nextSeats,
      seatLabel:
        nextSeats.length > 0
          ? formatSelectedSeatsLabel(seatLayout.coachCode, nextSeats)
          : generateSeatLabel(draft.trainClass, quantity),
    });
  };

  const handleCategoryChange = (category: PassengerCategory) => {
    onChangeDraft({ ...draft, category });
  };

  const handleTripModeChange = (tripMode: TripMode) => {
    onChangeDraft({
      ...draft,
      tripMode,
      connectingTrainTime:
        tripMode === 'connecting'
          ? pickSafeConnectingTime(draft.departureTime)
          : draft.connectingTrainTime,
    });
  };

  const handleToggleSeat = (seatId: string, occupied: boolean) => {
    if (occupied) return;
    let nextSeats: string[];
    if (draft.selectedSeats.includes(seatId)) {
      nextSeats = draft.selectedSeats.filter((s) => s !== seatId);
    } else if (draft.selectedSeats.length >= seatTargetQty) {
      nextSeats = [...draft.selectedSeats.slice(1), seatId];
    } else {
      nextSeats = [...draft.selectedSeats, seatId];
    }
    onChangeDraft({
      ...draft,
      selectedSeats: nextSeats,
      seatLabel: formatSelectedSeatsLabel(seatLayout.coachCode, nextSeats),
    });
  };

  const handleSuggestSeats = () => {
    const picked = pickSuggestedSeats(seatLayout, seatTargetQty, order?.seatRequirements ?? []);
    onChangeDraft({
      ...draft,
      selectedSeats: picked,
      seatLabel: formatSelectedSeatsLabel(seatLayout.coachCode, picked),
    });
  };

  const handleApplyAllSuggestions = () => {
    if (!order) return;
    const suggested = buildSuggestedDraft(order, shift, {
      pickSeats: true,
      keepIdVerified: true,
      currentDraft: draft,
    });
    onChangeDraft(suggested);
    onAppliedSuggestions?.();
  };

  const headerTitle =
    serviceType === 'topup'
      ? 'Top-Up Kartu Komuter'
      : serviceType === 'reschedule'
        ? 'Ubah Jadwal (Reschedule)'
        : serviceType === 'refund'
          ? 'Pembatalan / Refund'
          : serviceType === 'upgrade'
            ? 'Upgrade Kelas Tiket'
            : 'Komputer Loket';

  const upgradeOptions =
    serviceType === 'upgrade' && order
      ? getAvailableUpgradeClasses(order.existingTrainClass ?? 'Ekonomi')
      : [];

  const needsBaggage = requiresBaggageCoupon(order?.baggageType);
  const activeBaggageType = order?.baggageType ?? 'none';

  if (monitorRebooting) {
    return (
      <section
        aria-label="Monitor komputer sedang reboot"
        className={`pointer-events-auto fixed left-1/2 z-20 flex w-[calc(100%-1.25rem)] max-w-md -translate-x-1/2 flex-col items-center gap-3 animate-panel-in rounded-2xl border-2 border-[#c58a2c]/60 bg-[#121e1a] p-5 text-center text-[#f4efe4] shadow-2xl landscape:w-[calc(100%-11.5rem)] lg:landscape:w-[calc(100%-1.5rem)] ${
          order
            ? 'top-[114px] sm:top-[106px] landscape:top-[104px]'
            : 'top-14'
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#2a3832] text-[#e8c373]">
          <RefreshCw className="h-6 w-6 animate-spin" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-[#e8c373]">Sistem Komputer Sedang Reboot</h2>
          <p className="mt-1 text-xs text-[#c7d1cb]">
            Terjadi kedip listrik singkat. Lampu darurat aktif — sistem pulih otomatis atau tekan
            tombol di bawah.
          </p>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#243830]">
          <div
            className="h-full rounded-full bg-[#e8c373] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(8, rebootProgress))}%` }}
          />
        </div>
        <div className="flex w-full gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl border border-[#f4efe4]/20 bg-[#1e332b] px-3 text-xs font-semibold text-[#e5e0d5]"
          >
            Tutup
          </button>
          {onRestartMonitor && (
            <button
              type="button"
              onClick={onRestartMonitor}
              className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#c58a2c] px-4 text-xs font-bold text-[#15241e] hover:bg-[#d89b37]"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Restart Sistem</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Monitor komputer loket"
      className={`pointer-events-auto fixed left-1/2 z-20 flex w-[calc(100%-1.25rem)] max-w-md -translate-x-1/2 flex-col animate-panel-in rounded-2xl border-2 border-[#c58a2c]/60 bg-[#182c24] text-[#f4efe4] shadow-2xl landscape:w-[calc(100%-11.5rem)] landscape:max-w-lg lg:landscape:w-[calc(100%-1.5rem)] lg:landscape:max-w-xl ${
        tutorialDockedTop
          ? order
            ? 'top-[176px] max-h-[calc(100dvh-17.25rem)] sm:top-[164px] sm:max-h-[calc(100dvh-16.5rem)] landscape:top-[158px] landscape:max-h-[calc(100dvh-12.5rem)] lg:landscape:top-[164px] lg:landscape:max-h-[calc(100dvh-14.6rem)]'
            : 'top-[116px] max-h-[calc(100dvh-13.5rem)] landscape:top-[112px] landscape:max-h-[calc(100dvh-9.8rem)] lg:landscape:max-h-[calc(100dvh-11.5rem)]'
          : order
            ? 'top-[114px] max-h-[calc(100dvh-13.25rem)] sm:top-[106px] sm:max-h-[calc(100dvh-12.75rem)] landscape:top-[104px] landscape:max-h-[calc(100dvh-9.1rem)] lg:landscape:top-[106px] lg:landscape:max-h-[calc(100dvh-11rem)]'
            : 'top-14 max-h-[calc(100dvh-9.75rem)] landscape:top-14 landscape:max-h-[calc(100dvh-6.35rem)] lg:landscape:max-h-[calc(100dvh-7.75rem)]'
      }`}
    >
      {/* Fixed Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#f4efe4]/15 px-3.5 py-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className={`font-bold text-[#e8c373] ${isLargeText ? 'text-base' : 'text-sm'}`}>
              {headerTitle}
            </h2>
            {activeEvent && eventMod !== 0 && serviceType === 'ticket' && (
              <span
                className={`font-mono font-bold tabular-nums ${
                  isLargeText ? 'text-xs' : 'text-[10px]'
                } ${eventMod < 0 ? 'text-[#7ae0ac]' : 'text-[#f2a089]'}`}
              >
                {activeEvent.badgeLabel}
              </span>
            )}
          </div>
          <p className={`truncate text-[#c7d1cb] ${isLargeText ? 'text-xs' : 'text-[11px]'}`}>
            {serviceType === 'topup'
              ? 'Pilih nominal isi saldo E-Money / Kartu Komuter'
              : serviceType === 'refund'
                ? 'Konfirmasi pembatalan & potong biaya admin 25%'
              : serviceType === 'reschedule'
                ? order?.isFreeReschedule
                  ? 'Kereta delay — pindah jadwal bebas biaya admin (Rp0)'
                  : 'Pilih jadwal keberangkatan baru (admin Rp5.000)'
                : serviceType === 'upgrade'
                  ? 'Hitung selisih kelas & cetak tiket baru'
                  : 'Atur tiket, denah kursi, dan bagasi bila perlu'}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {order && serviceType !== 'refund' && serviceType !== 'wrong_counter' && (
            <button
              type="button"
              onClick={handleApplyAllSuggestions}
              title="Isi otomatis semua kolom sesuai pesanan aktif"
              className={`flex h-9 items-center gap-1 whitespace-nowrap rounded-lg border border-[#e8c373]/50 bg-[#2a4a3d] px-2.5 text-[11px] font-semibold text-[#e8c373] transition-colors hover:bg-[#355d4d] ${
                tutorialHighlightAction === 'suggest' ? 'tutorial-pulse-ring' : ''
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>Terapkan Saran</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup monitor"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#233d33] text-[#f4efe4] hover:bg-[#2f5244]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Section Tabs (Ticket mode only) */}
      {serviceType === 'ticket' && (
        <div className="grid grid-cols-3 gap-1 border-b border-[#f4efe4]/10 bg-[#12201b] p-1.5">
          {(
            [
              { id: 'order', label: 'Tiket & Rute' },
              {
                id: 'seats',
                label:
                  (order?.seatRequirements && order.seatRequirements.length > 0) ||
                  seatTargetQty > 1
                    ? `Kursi (${draft.selectedSeats.length}/${seatTargetQty})`
                    : 'Denah Kursi',
                alert:
                  Boolean(order?.seatRequirements?.length) && !seatValidation.ok,
              },
              {
                id: 'baggage',
                label: draft.baggageCouponAdded ? 'Bagasi (+OK)' : 'Bagasi',
                alert:
                  needsBaggage !== draft.baggageCouponAdded &&
                  (needsBaggage || orderAssistMode !== 'manual'),
              },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`min-h-[38px] rounded-lg px-2 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                activeTab === t.id
                  ? 'bg-[#c58a2c] text-[#15241e]'
                  : 'alert' in t && t.alert
                    ? 'bg-[#6b3c2c] text-[#ffd7c4] hover:bg-[#804835]'
                    : 'bg-[#21382f] text-[#e5e0d5] hover:bg-[#2c4a3e]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* Scrollable Body */}
      <div
        className={`flex-1 overflow-y-auto p-3.5 space-y-2.5 ${
          isLargeText ? 'text-sm leading-relaxed' : 'text-xs'
        }`}
      >
        {serviceType === 'topup' ? (
          <div
            className={
              showHints && order
                ? `rounded-xl border p-2.5 ${
                    draft.topUpAmount === order.topUpAmount
                      ? 'border-[#7ae0ac]/40 bg-[#2b7352]/10'
                      : 'border-[#e8c373]/50 bg-[#c58a2c]/10'
                  }`
                : ''
            }
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#d4cfc3]">
                Nominal Top-Up Kartu Komuter
              </span>
              {showHints && order && (
                <FieldSuggestBadge
                  matched={draft.topUpAmount === order.topUpAmount}
                  hintText={formatRupiah(order.topUpAmount)}
                />
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {TOPUP_NOMINALS.map((nom) => {
                const active = draft.topUpAmount === nom;
                const suggested = showHints && order?.topUpAmount === nom;
                return (
                  <button
                    key={nom}
                    type="button"
                    onClick={() => onChangeDraft({ ...draft, topUpAmount: nom })}
                    className={`min-h-[48px] rounded-xl font-mono text-xs font-bold tabular-nums transition-colors ${
                      active
                        ? 'bg-[#c58a2c] text-[#15241e]'
                        : suggested
                          ? 'bg-[#28473a] text-[#f8e4b2] ring-1 ring-[#e8c373]/75 hover:bg-[#325748]'
                          : 'bg-[#233d33] text-[#e5e0d5] hover:bg-[#2f5143]'
                    }`}
                  >
                    {formatRupiah(nom)}
                  </button>
                );
              })}
            </div>
          </div>
        ) : serviceType === 'refund' && order ? (
          <div className="space-y-2 rounded-xl border border-[#f4efe4]/12 bg-[#12201b] p-3">
            <div className="flex justify-between gap-2">
              <span className="text-[#a7b5ae]">Tiket Asal</span>
              <span className="font-semibold text-right">
                {order.trainClass} · {order.destinationName} ({order.existingDepartureTime})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#a7b5ae]">Harga Tiket</span>
              <span className="font-mono tabular-nums">
                {formatRupiah(order.ticketBaseFareBeforeEvent)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#a7b5ae]">Biaya Admin (25%)</span>
              <span className="font-mono tabular-nums text-[#f2a089]">
                -{formatRupiah(order.refundAdminFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#f4efe4]/15 pt-2 text-sm font-bold">
              <span>Dana Dikembalikan</span>
              <span className="font-mono tabular-nums text-[#7ae0ac]">
                {formatRupiah(order.refundAmount)}
              </span>
            </div>
          </div>
        ) : serviceType === 'upgrade' && order ? (
          <div className="space-y-2.5">
            <div className="space-y-1.5 rounded-xl border border-[#f4efe4]/12 bg-[#12201b] p-3">
              <div className="flex justify-between">
                <span className="text-[#a7b5ae]">Tiket Lama</span>
                <span className="font-semibold">
                  {order.existingTrainClass} · {order.destinationName} ({order.departureTime})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#a7b5ae]">Jumlah Penumpang</span>
                <span className="font-mono tabular-nums">{order.quantity} lbr</span>
              </div>
            </div>

            <div
              className={
                showHints
                  ? `rounded-xl border p-2 ${
                      draft.targetUpgradeClass === order.trainClass
                        ? 'border-[#7ae0ac]/40 bg-[#2b7352]/10'
                        : 'border-[#e8c373]/50 bg-[#c58a2c]/10'
                    }`
                  : ''
              }
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-[#d4cfc3]">
                  Pilih Kelas Upgrade Baru
                </span>
                {showHints && (
                  <FieldSuggestBadge
                    matched={draft.targetUpgradeClass === order.trainClass}
                    hintText={order.trainClass}
                  />
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {upgradeOptions.map((cls) => {
                  const active = draft.targetUpgradeClass === cls;
                  const suggested = showHints && order.trainClass === cls;
                  const diff = calculateUpgradeDifference(
                    getStationByCode(order.destinationCode).baseFare,
                    order.existingTrainClass ?? 'Ekonomi',
                    cls,
                    order.quantity,
                    order.category,
                    eventMod,
                  );
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() =>
                        onChangeDraft({
                          ...draft,
                          targetUpgradeClass: cls,
                          trainClass: cls,
                        })
                      }
                      className={`flex min-h-[54px] flex-col items-center justify-center rounded-xl px-3 py-2 transition-colors ${
                        active
                          ? 'bg-[#c58a2c] text-[#15241e]'
                          : suggested
                            ? 'bg-[#28473a] text-[#f8e4b2] ring-1 ring-[#e8c373]/75 hover:bg-[#325748]'
                            : 'bg-[#233d33] text-[#e5e0d5] hover:bg-[#2f5143]'
                      }`}
                    >
                      <span className="flex items-center gap-1 font-bold">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        {cls}
                      </span>
                      <span className="mt-0.5 font-mono text-[11px] tabular-nums opacity-90">
                        +{formatRupiah(diff)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : activeTab === 'seats' && serviceType === 'ticket' ? (
          <div className="space-y-2.5">
            {/* Train Direction & Requirements Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f4efe4]/12 bg-[#12201b] px-3 py-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                {seatLayout.direction === 'maju' ? (
                  <ArrowUp className="h-4 w-4 text-[#7ae0ac]" />
                ) : (
                  <ArrowDown className="h-4 w-4 text-[#f2c46d]" />
                )}
                <span>
                  {seatLayout.coachCode} · Laju{' '}
                  {seatLayout.direction === 'maju' ? 'Maju (↑)' : 'Mundur (↓)'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSuggestSeats}
                className="min-h-[30px] rounded-md bg-[#2a4a3d] px-2.5 text-[10px] font-semibold text-[#e8c373] hover:bg-[#355e4d]"
              >
                {order?.isCoachDiverted || activeIncident?.type === 'coach_diversion'
                  ? 'Cari Kursi Alternatif'
                  : 'Pilih Cepat'}
              </button>
            </div>
            {(order?.isCoachDiverted || activeIncident?.type === 'coach_diversion') && (
              <div className="rounded-lg border border-[#c58a2c]/40 bg-[#4f3b21]/55 px-3 py-1.5 text-[11px] text-[#f7dca8]">
                Gerbong awal dialihkan. Klik <strong>Cari Kursi Alternatif</strong> untuk memilih
                kursi pengganti yang tersedia.
              </div>
            )}

            {order?.seatRequirements && order.seatRequirements.length > 0 && (
              <div className="rounded-lg border border-[#c58a2c]/35 bg-[#26382f] px-3 py-1.5 text-[11px]">
                <span className="font-semibold text-[#e8c373]">Permintaan Kursi: </span>
                <span>
                  {order.seatRequirements.map(formatSeatRequirementLabel).join(' · ')}
                </span>
              </div>
            )}

            {/* Legend */}
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-[#c7d1cb]">
              <span className="flex items-center gap-1">
                <DoorOpen className="h-3 w-3 text-[#e8c373]" /> Pintu (Brs 1,6)
              </span>
              <span className="flex items-center gap-1">
                <Bath className="h-3 w-3 text-[#7fb7e6]" /> Toilet (Brs 6)
              </span>
              <span className="flex items-center gap-1">
                <PlugZap className="h-3 w-3 text-[#7ae0ac]" /> Colokan (A/D)
              </span>
            </div>

            {/* Interactive Mini Coach Grid */}
            <div className="rounded-xl border border-[#f4efe4]/15 bg-[#12201b] p-2.5">
              <div className="mb-1.5 flex items-center justify-between px-1 text-[10px] text-[#a7b5ae]">
                <span className="flex items-center gap-1">
                  <DoorOpen className="h-3 w-3 text-[#e8c373]" /> Pintu Depan
                </span>
                <span className="font-mono">Lorong</span>
                <span>Baris 2↔3 & 4↔5 Berhadapan</span>
              </div>

              <div className="space-y-1.5">
                {Array.from({ length: seatLayout.rows }, (_, idx) => {
                  const row = idx + 1;
                  const rowSeats = seatLayout.seats.filter((s) => s.row === row);
                  const isFacingGap = row === 2 || row === 4;
                  const renderBtn = (col: 'A' | 'B' | 'C' | 'D') => {
                    const seat = rowSeats.find((s) => s.col === col)!;
                    const selected = draft.selectedSeats.includes(seat.id);
                    return (
                      <button
                        key={seat.id}
                        type="button"
                        disabled={seat.occupied}
                        onClick={() => handleToggleSeat(seat.id, seat.occupied)}
                        className={`relative flex min-h-[40px] flex-col items-center justify-center rounded-lg border font-mono text-[11px] font-bold transition-colors ${
                          seat.occupied
                            ? 'cursor-not-allowed border-[#f4efe4]/8 bg-[#222926] text-[#5e6863]'
                            : selected
                              ? 'border-[#e8c373] bg-[#c58a2c] text-[#15241e]'
                              : 'border-[#f4efe4]/18 bg-[#243d33] text-[#f4efe4] hover:bg-[#315446]'
                        }`}
                      >
                        <span>{seat.id}</span>
                        <span className="flex items-center gap-0.5 text-[9px] leading-none">
                          {seat.hasOutlet && (
                            <PlugZap
                              className={`h-2.5 w-2.5 ${selected ? 'text-[#15241e]' : 'text-[#7ae0ac]'}`}
                            />
                          )}
                          {seat.nearToilet && row === 6 && (
                            <Bath
                              className={`h-2.5 w-2.5 ${selected ? 'text-[#15241e]' : 'text-[#7fb7e6]'}`}
                            />
                          )}
                        </span>
                      </button>
                    );
                  };

                  return (
                    <div key={row}>
                      <div className="grid grid-cols-[1fr_1fr_24px_1fr_1fr] items-center gap-1.5">
                        {renderBtn('A')}
                        {renderBtn('B')}
                        <span className="text-center font-mono text-[10px] text-[#7f9289]">
                          {row}
                        </span>
                        {renderBtn('C')}
                        {renderBtn('D')}
                      </div>
                      {isFacingGap && (
                        <div className="my-1 border-b border-dashed border-[#c58a2c]/35 text-center text-[9px] text-[#e8c373]/75">
                          meja / berhadapan
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-[#a7b5ae]">
                <span className="flex items-center gap-1">
                  <DoorOpen className="h-3 w-3 text-[#e8c373]" /> Pintu Belakang
                </span>
                <span className="flex items-center gap-1 text-[#7fb7e6]">
                  <Bath className="h-3 w-3" /> Toilet
                </span>
              </div>
            </div>

            {/* Live Seat Validation Feedback */}
            <div
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-[11px] font-medium ${
                seatValidation.ok
                  ? 'bg-[#2b7352]/30 text-[#9ce5bf]'
                  : 'bg-[#5c3a25]/60 text-[#f7c8a0]'
              }`}
            >
              {seatValidation.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0" />
              )}
              <span>{seatValidation.message}</span>
            </div>
          </div>
        ) : activeTab === 'baggage' && serviceType === 'ticket' ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-[#f4efe4]/12 bg-[#12201b] p-3">
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#233d33] text-[#e8c373]">
                    <Luggage className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#f4efe4]">
                      {BAGGAGE_LABELS[activeBaggageType]}
                    </div>
                    <div className="text-[11px] text-[#b9c6bf]">
                      {needsBaggage
                        ? `Melebihi batas bawaan standar · Biaya ${formatRupiah(BAGGAGE_FEES[activeBaggageType])}`
                        : 'Ukuran barang bawaan masih dalam batas gratis.'}
                    </div>
                  </div>
                </div>
                {showHints && (
                  <FieldSuggestBadge
                    matched={draft.baggageCouponAdded === needsBaggage}
                    hintText={needsBaggage ? 'Perlu Kupon' : 'Tanpa Kupon'}
                  />
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onChangeDraft({
                  ...draft,
                  baggageCouponAdded: !draft.baggageCouponAdded,
                })
              }
              className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold transition-colors ${
                draft.baggageCouponAdded
                  ? 'bg-[#2b7352] text-[#f4efe4] hover:bg-[#338761]'
                  : needsBaggage
                    ? 'bg-[#c58a2c] text-[#15241e] hover:bg-[#d89b37]'
                    : 'bg-[#233d33] text-[#d9d2c4] hover:bg-[#2f5143]'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              <span>
                {draft.baggageCouponAdded
                  ? `Kupon Bagasi Ditambahkan (+${formatRupiah(baggageFee)})`
                  : `Tambah Kupon Bagasi (+${formatRupiah(
                      BAGGAGE_FEES[activeBaggageType === 'none' ? 'kardus' : activeBaggageType],
                    )})`}
              </span>
            </button>

            <p className="text-[11px] text-[#a7b5ae]">
              Kupon bagasi otomatis ditambahkan ke total harga tiket saat penumpang membawa kardus
              besar atau sepeda lipat.
            </p>
          </div>
        ) : (
          <>
            {/* Trip Mode Segmented Tabs (Sekali Jalan / Pulang-Pergi / Terusan) */}
            {serviceType === 'ticket' && (
              <div
                className={
                  showHints && order
                    ? `rounded-xl border p-2 ${
                        draft.tripMode === (order.tripMode ?? 'one_way')
                          ? 'border-[#7ae0ac]/35 bg-[#2b7352]/10'
                          : 'border-[#e8c373]/50 bg-[#c58a2c]/10'
                      }`
                    : ''
                }
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#d4cfc3]">
                    Jenis Perjalanan
                  </span>
                  {showHints && order && (
                    <FieldSuggestBadge
                      matched={draft.tripMode === (order.tripMode ?? 'one_way')}
                      hintText={
                        order.tripMode === 'round_trip'
                          ? 'Pulang-Pergi'
                          : order.tripMode === 'connecting'
                            ? 'Terusan'
                            : 'Sekali Jalan'
                      }
                    />
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'one_way', label: 'Sekali Jalan' },
                      { id: 'round_trip', label: 'Pulang-Pergi' },
                      { id: 'connecting', label: 'Terusan' },
                    ] as const
                  ).map((mode) => {
                    const active = draft.tripMode === mode.id;
                    const suggested =
                      showHints && (order?.tripMode ?? 'one_way') === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => handleTripModeChange(mode.id)}
                        className={`flex min-h-[38px] items-center justify-center gap-1 rounded-lg px-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-[#c58a2c] text-[#15241e]'
                            : suggested
                              ? 'bg-[#28473a] text-[#f8e4b2] ring-1 ring-[#e8c373]/75 hover:bg-[#325748]'
                              : 'bg-[#233d33] text-[#e5e0d5] hover:bg-[#2f5143]'
                        }`}
                      >
                        <span>{mode.label}</span>
                        {suggested && !active && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e8c373]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Destination */}
            <div
              className={
                showHints && order
                  ? `rounded-xl border p-2 ${
                      draft.destinationCode === order.destinationCode
                        ? 'border-[#7ae0ac]/35 bg-[#2b7352]/10'
                        : 'border-[#e8c373]/50 bg-[#c58a2c]/10'
                    }`
                  : ''
              }
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <label
                  htmlFor="select-station"
                  className="text-[11px] font-medium text-[#d4cfc3]"
                >
                  Stasiun Tujuan
                </label>
                {showHints && order && (
                  <FieldSuggestBadge
                    matched={draft.destinationCode === order.destinationCode}
                    hintText={order.destinationName}
                  />
                )}
              </div>
              <select
                id="select-station"
                value={draft.destinationCode}
                onChange={(e) =>
                  onChangeDraft({ ...draft, destinationCode: e.target.value })
                }
                className={`min-h-[40px] w-full rounded-lg border bg-[#f4efe4] px-3 text-sm font-semibold text-[#182620] focus:outline-none ${
                  showHints && order
                    ? draft.destinationCode === order.destinationCode
                      ? 'border-[#2b7352]'
                      : 'border-[#c58a2c]'
                    : 'border-[#c58a2c]/40 focus:border-[#e8c373]'
                }`}
              >
                {STATIONS.map((st) => {
                  const isOrderTarget =
                    orderAssistMode !== 'manual' && order?.destinationCode === st.code;
                  return (
                    <option key={st.code} value={st.code}>
                      {st.code} · {st.name}
                      {isOrderTarget ? ' ← Tujuan Pesanan' : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Category & ID Card Row (for standard ticket) */}
            {serviceType === 'ticket' && (
              <div
                className={`flex flex-col gap-1.5 sm:flex-row sm:items-end ${
                  showHints && order
                    ? `rounded-xl border p-2 ${
                        draft.category === order.category && (!order.idCard || draft.idVerified)
                          ? 'border-[#7ae0ac]/35 bg-[#2b7352]/10'
                          : 'border-[#e8c373]/50 bg-[#c58a2c]/10'
                      }`
                    : ''
                }`}
              >
                <div className="flex-1">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#d4cfc3]">
                      Kategori Tarif
                    </span>
                    {showHints && order && (
                      <FieldSuggestBadge
                        matched={draft.category === order.category}
                        hintText={formatCategoryLabel(order.category)}
                      />
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {PASSENGER_CATEGORIES.map((cat) => {
                      const active = draft.category === cat;
                      const suggested = showHints && order?.category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => handleCategoryChange(cat)}
                          className={`flex min-h-[38px] items-center justify-center gap-1 rounded-lg px-1.5 text-[11px] font-semibold transition-colors ${
                            active
                              ? 'bg-[#c58a2c] text-[#15241e]'
                              : suggested
                                ? 'bg-[#28473a] text-[#f8e4b2] ring-1 ring-[#e8c373]/75 hover:bg-[#325748]'
                                : 'bg-[#233d33] text-[#e5e0d5] hover:bg-[#2f5143]'
                          }`}
                        >
                          <span>{formatCategoryLabel(cat)}</span>
                          {suggested && !active && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e8c373]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {order?.idCard && (
                  <button
                    type="button"
                    onClick={onOpenIdCard}
                    className={`flex min-h-[38px] shrink-0 items-center justify-center gap-1 rounded-lg px-3 text-[11px] font-semibold ${
                      draft.idVerified
                        ? 'bg-[#2b7352]/40 text-[#9ce5bf]'
                        : showHints
                          ? 'bg-[#f4efe4] text-[#182620] ring-2 ring-[#e8c373] hover:bg-[#e5d9c3]'
                          : 'bg-[#f4efe4] text-[#182620] hover:bg-[#e5d9c3]'
                    }`}
                  >
                    <IdCard className="h-3.5 w-3.5" />
                    <span>{draft.idVerified ? 'Kartu OK' : 'Cek Kartu'}</span>
                  </button>
                )}
              </div>
            )}

            {/* Class & Quantity (1-6 seats for group bookings!) */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div
                className={
                  showHints && order
                    ? `rounded-xl border p-2 ${
                        draft.trainClass === order.trainClass
                          ? 'border-[#7ae0ac]/35 bg-[#2b7352]/10'
                          : 'border-[#e8c373]/50 bg-[#c58a2c]/10'
                      }`
                    : ''
                }
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#d4cfc3]">
                    Kelas Kereta
                  </span>
                  {showHints && order && (
                    <FieldSuggestBadge
                      matched={draft.trainClass === order.trainClass}
                      hintText={order.trainClass}
                    />
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {TRAIN_CLASSES.map((cls) => {
                    const active = draft.trainClass === cls;
                    const suggested = showHints && order?.trainClass === cls;
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => handleClassChange(cls)}
                        className={`flex min-h-[38px] items-center justify-center gap-1 rounded-lg px-1.5 text-[11px] font-semibold transition-colors ${
                          active
                            ? 'bg-[#c58a2c] text-[#15241e]'
                            : suggested
                              ? 'bg-[#28473a] text-[#f8e4b2] ring-1 ring-[#e8c373]/75 hover:bg-[#325748]'
                              : 'bg-[#233d33] text-[#e5e0d5] hover:bg-[#2f5143]'
                        }`}
                      >
                        <span>{cls}</span>
                        {suggested && !active && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e8c373]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {serviceType === 'ticket' && (
                <div
                  className={
                    showHints && order
                      ? `rounded-xl border p-2 ${
                          draft.quantity === order.quantity
                            ? 'border-[#7ae0ac]/35 bg-[#2b7352]/10'
                            : 'border-[#e8c373]/50 bg-[#c58a2c]/10'
                        }`
                      : ''
                  }
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1 text-[11px] font-medium text-[#d4cfc3]">
                      <Users className="h-3 w-3 text-[#e8c373]" />
                      <span>Jumlah Kursi (Rombongan 3–6)</span>
                    </span>
                    {showHints && order && (
                      <FieldSuggestBadge
                        matched={draft.quantity === order.quantity}
                        hintText={`${order.quantity}x`}
                      />
                    )}
                  </div>
                  <div className="grid grid-cols-6 gap-1">
                    {[1, 2, 3, 4, 5, 6].map((qty) => {
                      const active = draft.quantity === qty;
                      const suggested = showHints && order?.quantity === qty;
                      return (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => handleQtyChange(qty)}
                          className={`min-h-[38px] rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors ${
                            active
                              ? 'bg-[#c58a2c] text-[#15241e]'
                              : suggested
                                ? 'bg-[#28473a] text-[#f8e4b2] ring-1 ring-[#e8c373]/80 hover:bg-[#325748]'
                                : 'bg-[#233d33] text-[#e5e0d5] hover:bg-[#2f5143]'
                          }`}
                        >
                          {qty}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Departure Time */}
            <div
              className={
                showHints && order
                  ? `rounded-xl border p-2 ${
                      draft.departureTime === order.departureTime
                        ? 'border-[#7ae0ac]/35 bg-[#2b7352]/10'
                        : 'border-[#e8c373]/50 bg-[#c58a2c]/10'
                    }`
                  : ''
              }
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-[#d4cfc3]">
                  {serviceType === 'reschedule'
                    ? 'Jam Keberangkatan Baru'
                    : 'Jam Keberangkatan (Kereta 1)'}
                </span>
                {showHints && order && (
                  <FieldSuggestBadge
                    matched={draft.departureTime === order.departureTime}
                    hintText={order.departureTime}
                  />
                )}
              </div>
              <div className="grid grid-cols-5 gap-1">
                {times.map((t) => {
                  const active = draft.departureTime === t;
                  const suggested = showHints && order?.departureTime === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => onChangeDraft({ ...draft, departureTime: t })}
                      className={`min-h-[36px] rounded-lg font-mono text-[11px] font-semibold tabular-nums transition-colors ${
                        active
                          ? 'bg-[#c58a2c] text-[#15241e]'
                          : suggested
                            ? 'bg-[#28473a] text-[#f8e4b2] ring-1 ring-[#e8c373]/75 hover:bg-[#325748]'
                            : 'bg-[#233d33] text-[#e5e0d5] hover:bg-[#2f5143]'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Round-trip return date & time */}
            {serviceType === 'ticket' && draft.tripMode === 'round_trip' && (
              <div className="space-y-2 rounded-xl border border-[#c58a2c]/30 bg-[#12201b] p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#e8c373]">
                    Jadwal Pulang (PP)
                  </span>
                  <div className="flex items-center gap-1.5">
                    {showHints && order?.returnDepartureTime && (
                      <FieldSuggestBadge
                        matched={draft.returnDepartureTime === order.returnDepartureTime}
                        hintText={order.returnDepartureTime}
                      />
                    )}
                    <span className="font-mono text-[11px] text-[#c7d1cb]">
                      {getReturnDateLabel(draft.returnDateOffsetDays)}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {times.map((t) => {
                    const active = draft.returnDepartureTime === t;
                    const suggested = showHints && order?.returnDepartureTime === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() =>
                          onChangeDraft({ ...draft, returnDepartureTime: t })
                        }
                        className={`min-h-[34px] rounded-lg font-mono text-[10px] font-semibold tabular-nums ${
                          active
                            ? 'bg-[#2b7352] text-[#f4efe4]'
                            : suggested
                              ? 'bg-[#28473a] text-[#f8e4b2] ring-1 ring-[#e8c373]/75'
                              : 'bg-[#233d33] text-[#d9d2c4]'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-[#a7b5ae]">
                  Mencetak 2 lembar tiket sekaligus (Berangkat & Pulang).
                </p>
              </div>
            )}

            {/* Connecting Train Transit Selector */}
            {serviceType === 'ticket' && draft.tripMode === 'connecting' && (
              <div className="space-y-2 rounded-xl border border-[#c58a2c]/30 bg-[#12201b] p-2.5">
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label
                      htmlFor="select-transit"
                      className="text-[11px] font-semibold text-[#e8c373]"
                    >
                      Stasiun Transit
                    </label>
                    {showHints && order?.transitStationName && (
                      <FieldSuggestBadge
                        matched={draft.transitStationCode === order.transitStationCode}
                        hintText={order.transitStationName}
                      />
                    )}
                  </div>
                  <select
                    id="select-transit"
                    value={draft.transitStationCode}
                    onChange={(e) =>
                      onChangeDraft({ ...draft, transitStationCode: e.target.value })
                    }
                    className="min-h-[36px] w-full rounded-lg border border-[#c58a2c]/40 bg-[#f4efe4] px-2.5 text-xs font-semibold text-[#182620]"
                  >
                    {TRANSIT_HUBS.map((h) => {
                      const isTransitTarget =
                        orderAssistMode !== 'manual' && order?.transitStationCode === h.code;
                      return (
                        <option key={h.code} value={h.code}>
                          {h.code} · {h.name}
                          {isTransitTarget ? ' ← Transit Pesanan' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <span className="mb-1 block text-[11px] font-medium text-[#d4cfc3]">
                    Jadwal Kereta Sambungan (Kereta 2)
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {CONNECTING_SCHEDULES.slice(0, 8).map((ct) => {
                      const active = draft.connectingTrainTime === ct;
                      const suggested = showHints && order?.connectingTrainTime === ct;
                      return (
                        <button
                          key={ct}
                          type="button"
                          onClick={() =>
                            onChangeDraft({ ...draft, connectingTrainTime: ct })
                          }
                          className={`min-h-[34px] rounded-lg font-mono text-[10px] font-semibold tabular-nums ${
                            active
                              ? 'bg-[#c58a2c] text-[#15241e]'
                              : suggested
                                ? 'bg-[#28473a] text-[#f8e4b2] ring-1 ring-[#e8c373]/75'
                                : 'bg-[#233d33] text-[#d9d2c4]'
                          }`}
                        >
                          {ct}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] ${
                    transitEval.status === 'safe'
                      ? 'bg-[#2b7352]/30 text-[#9ce5bf]'
                      : transitEval.status === 'tight'
                        ? 'bg-[#735622]/45 text-[#f4d28b]'
                        : 'bg-[#7a3126]/55 text-[#ffb8a8]'
                  }`}
                >
                  {transitEval.status === 'safe' ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{transitEval.label}</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Fixed Bottom Summary & Actions */}
      <div className="space-y-2 border-t border-[#f4efe4]/15 bg-[#13221d] px-3.5 py-2.5 rounded-b-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {serviceType === 'ticket' ? (
              <>
                <div className="min-w-0">
                  <div className="text-[10px] text-[#a7b5ae]">Nomor Kursi</div>
                  <div className="truncate font-mono text-xs font-semibold text-[#f4efe4]">
                    {draft.seatLabel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      ...draft,
                      selectedSeats: [],
                      seatLabel: generateSeatLabel(draft.trainClass, seatTargetQty),
                    })
                  }
                  aria-label="Acak nomor kursi"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#233d33] text-[#e8c373] hover:bg-[#2f5143]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <div className="text-[11px] text-[#b9c6bf]">
                {serviceType === 'refund'
                  ? 'Cetak bukti batal'
                  : serviceType === 'reschedule'
                    ? 'Cetak tiket jadwal baru'
                    : serviceType === 'upgrade'
                      ? `Selisih ${order?.existingTrainClass} → ${draft.targetUpgradeClass}`
                      : 'Cetak struk isi saldo'}
              </div>
            )}
          </div>
          <div className="text-right shrink-0">
            <div className="text-[10px] text-[#a7b5ae]">
              {serviceType === 'refund'
                ? 'Pengembalian'
                : serviceType === 'upgrade'
                  ? 'Selisih Harga'
                  : order?.isGoShow
                    ? 'Tarif Go-Show (-20%)'
                    : 'Total Harga'}
            </div>
            <div className="font-mono text-sm font-bold tabular-nums text-[#e8c373]">
              {formatRupiah(calculatedFare)}
            </div>
          </div>
        </div>

        {order && serviceType !== 'wrong_counter' && orderAssistMode !== 'manual' && (
          <div
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
              mismatches.length === 0
                ? 'border-[#7ae0ac]/35 bg-[#2b7352]/25 text-[#9ce5bf]'
                : 'border-[#e8c373]/45 bg-[#5c4318]/45 text-[#f4d28b]'
            }`}
          >
            {mismatches.length === 0 ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>Pesanan Sesuai</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Cek: {mismatches.join(', ')}</span>
              </>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!hasPassenger}
            onClick={onPrintTicket}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
              !hasPassenger
                ? 'cursor-not-allowed bg-[#2c3b35] text-[#f4efe4]/40'
                : ticketPrinted
                  ? 'bg-[#2a4a3d] text-[#d9ebe1] hover:bg-[#355d4d]'
                  : 'bg-[#2b7352] text-[#f6f1e7] hover:bg-[#338761]'
            } ${tutorialHighlightAction === 'print' && hasPassenger ? 'tutorial-pulse-ring' : ''}`}
          >
            <Printer className="h-4 w-4 shrink-0" />
            <span>
              {serviceType === 'refund'
                ? ticketPrinted
                  ? 'Sudah Dikonfirmasi'
                  : 'Proses Refund'
                : draft.tripMode === 'round_trip' || draft.tripMode === 'connecting'
                  ? ticketPrinted
                    ? 'Cetak 2 Tiket Lagi'
                    : 'Cetak 2 Tiket'
                  : ticketPrinted
                    ? 'Cetak Ulang'
                    : 'Cetak Bukti'}
            </span>
          </button>

          <button
            type="button"
            disabled={!ticketPrinted || ticketStamped}
            onClick={onStampTicket}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
              ticketStamped
                ? 'bg-[#c58a2c]/25 text-[#e8c373]'
                : !ticketPrinted
                  ? 'cursor-not-allowed bg-[#2c3b35] text-[#f4efe4]/40'
                  : 'bg-[#c58a2c] text-[#15241e] hover:bg-[#d89b37]'
            } ${
              tutorialHighlightAction === 'stamp' && ticketPrinted && !ticketStamped
                ? 'tutorial-pulse-ring'
                : ''
            }`}
          >
            <Stamp className="h-4 w-4 shrink-0" />
            <span>{ticketStamped ? 'Sudah Distempel' : 'Stempel Validasi'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
