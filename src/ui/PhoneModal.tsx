import { useState } from 'react';
import {
  BatteryCharging,
  Bike,
  BookMarked,
  Building2,
  CalendarDays,
  Camera,
  Clock,
  Flame,
  HelpCircle,
  Landmark,
  Medal,
  MessageCircle,
  Palette,
  ShoppingBag,
  Smartphone,
  Stamp,
  Wifi,
  X,
} from 'lucide-react';
import { formatCareerRankLabel } from '../systems/careerSystem';
import type {
  CareerRank,
  GroupChatReplyRecord,
  MBankingTxn,
  MonthlyBillsState,
  SavingsAccountState,
  ShiftType,
  TextSizeMode,
} from '../types/game';
import {
  formatRemainingGameMinutes,
  formatShiftLabel,
  formatShiftRange,
} from '../systems/calendarSystem';
import { getBreakSchedule } from '../systems/breakModeSystem';
import type { DeliveryItemDef, GroupChatMessage } from '../systems/phoneAppsSystem';
import { formatRupiah } from '../systems/ticketSystem';
import { StaffChatApp } from './apps/StaffChatApp';
import { MBankingApp } from './apps/MBankingApp';
import { DeliveryApp, type ActiveDeliveryState } from './apps/DeliveryApp';
import { PersonalBalanceAlert } from './PersonalBalanceAlert';

type EmbeddedAppId = 'home' | 'chat' | 'mbanking' | 'delivery';

interface PhoneModalProps {
  clockLabel: string;
  dateLabel: string;
  monthName: string;
  stationName: string;
  careerRank: CareerRank;
  personalBalance: number;
  baseSalary?: number;
  daysUntilPayday?: number;
  legacyCount?: number;
  textSize?: TextSizeMode;
  // New embedded apps data/handlers
  groupMessages: GroupChatMessage[];
  groupReplies: GroupChatReplyRecord;
  savingsAccount: SavingsAccountState;
  monthlyBills: MonthlyBillsState;
  mbankingTxns: MBankingTxn[];
  activeDelivery: ActiveDeliveryState | null;
  deliveryVouchers?: number;
  onReplyGroupChat: (messageId: string, optionIndex: number) => void;
  onPayBill: (billId: string) => void;
  onDepositSavings: (amount: number) => void;
  onOrderDelivery: (item: DeliveryItemDef, useVoucher?: boolean) => void;
  // Existing apps
  onOpenShop: () => void;
  onOpenCalendar: () => void;
  onOpenJournal: () => void;
  onOpenStationTransfer: () => void;
  onOpenCustomize: () => void;
  onOpenAlbum: () => void;
  onOpenStampBook?: () => void;
  collectedCardCount?: number;
  onOpenRushHour: () => void;
  onOpenLegacy: () => void;
  onOpenGuide?: () => void;
  onQuickSnapshot?: () => void;
  onClose: () => void;
  shift?: ShiftType;
  currentMinutes?: number;
  shiftEndMinutes?: number;
  breakUsedThisShift?: boolean;
  nextWeekShiftText?: string;
}

export function PhoneModal({
  clockLabel,
  dateLabel,
  monthName,
  stationName,
  careerRank,
  personalBalance,
  baseSalary = 2500000,
  daysUntilPayday = 15,
  legacyCount = 0,
  textSize = 'normal',
  groupMessages,
  groupReplies,
  savingsAccount,
  monthlyBills,
  mbankingTxns,
  activeDelivery,
  deliveryVouchers = 0,
  onReplyGroupChat,
  onPayBill,
  onDepositSavings,
  onOrderDelivery,
  onOpenShop,
  onOpenCalendar,
  onOpenJournal,
  onOpenStationTransfer,
  onOpenCustomize,
  onOpenAlbum,
  onOpenStampBook,
  collectedCardCount = 0,
  onOpenRushHour,
  onOpenLegacy,
  onOpenGuide,
  onQuickSnapshot,
  onClose,
  shift = 'pagi',
  currentMinutes = 6 * 60,
  shiftEndMinutes = 13 * 60 + 30,
  breakUsedThisShift = false,
  nextWeekShiftText = 'Minggu depan: Shift Sore (13:30–21:00)',
}: PhoneModalProps) {
  const [activeApp, setActiveApp] = useState<EmbeddedAppId>('home');
  const isLargeText = textSize === 'large';

  const breakSched = getBreakSchedule(shift);
  const minsToBreak = breakSched.startMinutes - currentMinutes;
  const minsToEnd = Math.max(0, shiftEndMinutes - currentMinutes);
  const countdownText =
    !breakUsedThisShift && minsToBreak > 0
      ? `Istirahat ${formatRemainingGameMinutes(minsToBreak)}`
      : !breakUsedThisShift && currentMinutes < breakSched.endMinutes
        ? 'Waktunya istirahat'
        : `Pulang ${formatRemainingGameMinutes(minsToEnd)}`;

  const unreadChatCount = groupMessages.filter(
    (m) => m.options && groupReplies[m.id] === undefined,
  ).length;

  const apps = [
    {
      id: 'chat',
      label: 'Grup Rekan',
      icon: MessageCircle,
      bg: 'bg-[#2a6b54] text-[#f4efe4]',
      badge: unreadChatCount > 0 ? String(unreadChatCount) : undefined,
      onClick: () => setActiveApp('chat'),
    },
    {
      id: 'mbanking',
      label: 'M-Banking',
      icon: Landmark,
      bg: 'bg-[#b37b22] text-[#15241e]',
      onClick: () => setActiveApp('mbanking'),
    },
    {
      id: 'delivery',
      label: 'Pesan Antar',
      icon: Bike,
      bg: 'bg-[#a8523a] text-[#fff8ee]',
      badge: activeDelivery ? '•' : undefined,
      onClick: () => setActiveApp('delivery'),
    },
    {
      id: 'shop',
      label: 'Toko Meja',
      icon: ShoppingBag,
      bg: 'bg-[#2b7352] text-[#f4efe4]',
      onClick: onOpenShop,
    },
    {
      id: 'calendar',
      label: 'Kalender Event',
      icon: CalendarDays,
      bg: 'bg-[#8d4b3a] text-[#fff8ee]',
      onClick: onOpenCalendar,
    },
    {
      id: 'journal',
      label: 'Jurnal & Lencana',
      icon: BookMarked,
      bg: 'bg-[#c58a2c] text-[#15241e]',
      onClick: onOpenJournal,
    },
    {
      id: 'transfer',
      label: 'Mutasi Stasiun',
      icon: Building2,
      bg: 'bg-[#355c7d] text-[#f4f8fc]',
      onClick: onOpenStationTransfer,
    },
    {
      id: 'customize',
      label: 'Kustomisasi',
      icon: Palette,
      bg: 'bg-[#2f6e5c] text-[#f4efe4]',
      onClick: onOpenCustomize,
    },
    {
      id: 'album',
      label: 'Album Foto',
      icon: Camera,
      bg: 'bg-[#8d5a2b] text-[#fff7ec]',
      onClick: onOpenAlbum,
    },
    ...(onOpenStampBook
      ? [
          {
            id: 'stamp_book',
            label: 'Kartu Ucapan',
            icon: Stamp,
            bg: 'bg-[#6c4f2b] text-[#fdecc8]',
            badge: collectedCardCount > 0 ? String(collectedCardCount) : undefined,
            onClick: onOpenStampBook,
          },
        ]
      : []),
    {
      id: 'rush_hour',
      label: 'Rush Hour',
      icon: Flame,
      bg: 'bg-[#9c3e2b] text-[#fff4ee]',
      onClick: onOpenRushHour,
    },
    {
      id: 'legacy',
      label: 'Pensiun & Legacy',
      icon: Medal,
      bg: 'bg-[#5c4c26] text-[#f7dca8]',
      onClick: onOpenLegacy,
    },
  ];

  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#0b1410]/70 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="phone-title"
        className="flex h-[min(88dvh,590px)] w-full max-w-[356px] flex-col overflow-hidden animate-panel-in rounded-[30px] border-[3px] border-[#c58a2c]/65 bg-[#12201b] text-[#f4efe4] shadow-2xl landscape:max-w-[490px]"
      >
        {/* Smartphone Status Bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#f4efe4]/10 bg-[#0d1814] px-3 py-1 text-[11px]">
          <span className="font-mono font-bold tabular-nums text-[#e8c373]">{clockLabel}</span>
          <div className="flex items-center gap-1.5 text-[#c9d3cd]">
            <Smartphone className="h-3.5 w-3.5 text-[#9ce5bf]" />
            <span id="phone-title" className="font-semibold">
              HP Pribadi
            </span>
          </div>
          <div className="flex items-center gap-1 text-[#c9d3cd]">
            <Wifi className="hidden h-3.5 w-3.5 text-[#9ce5bf] sm:inline" />
            <BatteryCharging className="h-3.5 w-3.5 text-[#7ae0ac]" />
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                aria-label="Panduan Cepat"
                title="Panduan Cepat"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#1e332b] text-[#e8c468] hover:bg-[#2d4a3f] active:scale-95"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup HP Pribadi"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#1e332b] text-[#f4efe4] hover:bg-[#2d4a3f] active:scale-95"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Active Embedded App or Home Grid */}
        {activeApp === 'chat' ? (
          <div className="min-h-0 flex-1 overflow-hidden">
            <StaffChatApp
              messages={groupMessages}
              replies={groupReplies}
              onReply={onReplyGroupChat}
              onBack={() => setActiveApp('home')}
            />
          </div>
        ) : activeApp === 'mbanking' ? (
          <div className="min-h-0 flex-1 overflow-hidden">
            <MBankingApp
              monthName={monthName}
              personalBalance={personalBalance}
              savingsAccount={savingsAccount}
              monthlyBills={monthlyBills}
              txns={mbankingTxns}
              onPayBill={onPayBill}
              onDepositSavings={onDepositSavings}
              onBack={() => setActiveApp('home')}
            />
          </div>
        ) : activeApp === 'delivery' ? (
          <div className="min-h-0 flex-1 overflow-hidden">
            <DeliveryApp
              personalBalance={personalBalance}
              deliveryVouchers={deliveryVouchers}
              baseSalary={baseSalary}
              daysUntilPayday={daysUntilPayday}
              activeDelivery={activeDelivery}
              onOrder={onOrderDelivery}
              onBack={() => setActiveApp('home')}
            />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
            {/* Compact Shift Schedule & Next-Week Reminder Card */}
            <div className="rounded-2xl border border-[#2b7352]/45 bg-[#162a22] px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#e8c373]" />
                  <span
                    className={`truncate font-bold text-[#f4efe4] ${
                      isLargeText ? 'text-xs' : 'text-[11px]'
                    }`}
                  >
                    Shift {formatShiftLabel(shift)} · {formatShiftRange(shift)}
                  </span>
                </div>
                <span
                  className={`shrink-0 font-mono font-semibold tabular-nums text-[#9ce5bf] ${
                    isLargeText ? 'text-[11px]' : 'text-[10px]'
                  }`}
                >
                  {countdownText}
                </span>
              </div>
              <p
                className={`mt-0.5 truncate text-[#c7d5ce] ${
                  isLargeText ? 'text-[11px]' : 'text-[10px]'
                }`}
              >
                {nextWeekShiftText}
              </p>
            </div>

            {/* Compact Home Widget */}
            <div className="rounded-2xl border border-[#c58a2c]/30 bg-[#1a2e26] px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p
                    className={`truncate font-semibold text-[#e8c373] ${
                      isLargeText ? 'text-xs' : 'text-[11px]'
                    }`}
                  >
                    {dateLabel}
                  </p>
                  <p
                    className={`truncate text-[#bfd0c7] ${
                      isLargeText ? 'text-xs' : 'text-[11px]'
                    }`}
                  >
                    {stationName} · {formatCareerRankLabel(careerRank)}
                    {legacyCount > 0 ? ` · Gen #${legacyCount + 1}` : ''}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className={`text-[#9fb2a8] ${isLargeText ? 'text-[11px]' : 'text-[10px]'}`}>
                    Saldo Pribadi
                  </p>
                  <p
                    className={`font-mono font-bold tabular-nums text-[#9ce5bf] ${
                      isLargeText ? 'text-sm' : 'text-xs'
                    }`}
                  >
                    {formatRupiah(personalBalance)}
                  </p>
                </div>
              </div>
            </div>

            {/* Pengingat Tanggal Gajian (H-3 / H-1 / Hari Gajian) */}
            {daysUntilPayday <= 3 && (
              <div className="flex items-center gap-2.5 rounded-2xl border border-[#e8c373]/55 bg-[#2a2c1c] px-3 py-2 text-[11px] text-[#f9e7bc]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#c58a2c] text-[#14201b]">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <div className="min-w-0 leading-snug">
                  <div className="font-bold text-[#ffe299]">
                    {daysUntilPayday <= 0
                      ? 'Hari Gajian Tiba!'
                      : `Pengingat Gajian: H-${daysUntilPayday}`}
                  </div>
                  <div className="text-[10px] text-[#ded0aa]">
                    {daysUntilPayday <= 0
                      ? 'Slip gaji masuk otomatis ke M-Banking di akhir shift.'
                      : 'Sebentar lagi tanggal 30 — atur jajan biar tetap aman ya.'}
                  </div>
                </div>
              </div>
            )}

            <PersonalBalanceAlert
              personalBalance={personalBalance}
              baseSalary={baseSalary}
              daysUntilPayday={daysUntilPayday}
              variant="dark"
              compact
            />

            {activeDelivery && (
              <button
                type="button"
                onClick={() => setActiveApp('delivery')}
                className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[#c58a2c]/45 bg-[#293d32] px-3 py-2 text-left text-[11px] text-[#f4efe4] active:scale-[0.99]"
              >
                <span className="font-semibold">
                  Kurir mengantar {activeDelivery.itemName}...
                </span>
                <span className="font-mono text-[#e8c373]">
                  {Math.max(0, Math.ceil(activeDelivery.remainingSec))}d
                </span>
              </button>
            )}

            {/* 11-App Grid */}
            <div className="grid grid-cols-4 gap-x-2 gap-y-3 pt-0.5">
              {apps.map((app) => {
                const Icon = app.icon;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={app.onClick}
                    className="group relative flex flex-col items-center gap-1.5 rounded-xl p-1 text-center transition-transform active:scale-95"
                  >
                    <span
                      className={`relative flex h-11 w-11 items-center justify-center rounded-2xl shadow-md ring-1 ring-white/15 transition-transform group-hover:scale-105 ${app.bg}`}
                    >
                      <Icon className="h-5 w-5" />
                      {app.badge && (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#d65a47] px-1 text-[9px] font-bold text-white shadow">
                          {app.badge}
                        </span>
                      )}
                    </span>
                    <span
                      className={`font-semibold leading-tight text-[#eae4d7] ${
                        isLargeText ? 'text-[11px]' : 'text-[10px]'
                      }`}
                    >
                      {app.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {onQuickSnapshot && (
              <button
                type="button"
                onClick={onQuickSnapshot}
                className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#c58a2c]/45 bg-[#1e332b] px-3 text-xs font-semibold text-[#e8c373] hover:bg-[#29443a] active:scale-[0.98]"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Jepret Foto Momen Stasiun</span>
              </button>
            )}
          </div>
        )}

        {/* Smartphone Bottom Navigation Bar */}
        <div className="shrink-0 border-t border-[#f4efe4]/10 bg-[#0d1814] px-4 py-1.5 flex justify-center">
          <button
            type="button"
            onClick={() => {
              if (activeApp !== 'home') {
                setActiveApp('home');
              } else {
                onClose();
              }
            }}
            className="flex min-h-[44px] w-40 items-center justify-center rounded-full bg-[#243c33] text-xs font-semibold text-[#d9d2c4] hover:bg-[#315245] active:scale-95"
          >
            {activeApp !== 'home' ? 'Beranda HP' : 'Tutup HP'}
          </button>
        </div>
      </div>
    </div>
  );
}
