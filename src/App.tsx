/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createStationScene, type SceneController } from './scene/createScene';
import { soundEngine } from './audio/soundEngine';
import { setHapticsEnabled, triggerHaptic } from './systems/hapticSystem';
import {
  advanceToNextDay,
  formatClockTime,
  formatFullDate,
  formatShortDate,
  getCalendarInfo,
  getDaysUntilPayday,
  getNextWeekShiftSummary,
} from './systems/calendarSystem';
import {
  ensureYearModifiers,
  generateYearlyEventModifiers,
} from './systems/eventSystem';
import {
  calculateMonthlyPayslip,
  createEmptyMonthlyProgress,
  evaluateRank,
  getRankConfig,
  getSavingsGoalById,
  SAVINGS_GOALS,
} from './systems/careerSystem';
import { SHOP_ITEMS } from './systems/shopSystem';
import {
  buildAutoChangeBillsForOrder,
  buildSuggestedDraft,
  createInitialDraft,
  evaluateTransaction,
  formatRupiah,
  generatePassengerOrder,
  getStationByCode,
  STATIONS,
} from './systems/ticketSystem';
import { createDefaultTrinketState, DESK_TRINKETS } from './systems/deskTrinketSystem';
import {
  cloneDeskSlots,
  createEmptyDeskSlots,
  DESK_SLOT_IDS,
  findFirstEmptySlot,
  findSlotContainingItem,
  getDeskSlotDef,
  getFirstPlacedItemId,
  normalizeDeskPresets,
  normalizeDeskSlots,
  placeItemInSlot,
  removeItemFromAllSlots,
  removeSlotItem,
  rotateSlotItem,
} from './systems/deskLayoutSystem';
import {
  clearSaveData,
  createInitialPersonalRecords,
  createNewSave,
  DEFAULT_SETTINGS,
  loadSaveData,
  writeSaveData,
} from './systems/saveSystem';
import { rollDailyWeather } from './scene/weatherSystem';
import {
  createInitialRegularRelations,
  syncUnlockedGreetingCards,
  updateRegularRelationAfterService,
} from './systems/regularsSystem';
import {
  generateHtDispatch,
  generateShiftLogEntries,
  PA_ANNOUNCEMENTS,
} from './systems/shiftLogSystem';
import {
  clampMood,
  clampNeed,
  createLostItemRecord,
  getCatMoodBoost,
  LOST_ITEM_LABELS,
  pickCatSnackLabel,
  PLATFORM_SAFETY_RESPONSES,
} from './systems/boothOpsSystem';
import {
  createEmptyJournalStats,
  evaluateUnlockedAchievements,
  getStationVariant,
} from './systems/stationSystem';
import {
  calculateRoomTempC,
  createOperationalIncident,
  isRoomWarm,
} from './systems/incidentSystem';
import {
  createInitialStaffRelations,
  pickCleanerGreeting,
  pickStaffChat,
} from './systems/staffSystem';
import {
  createCourierVisit,
  createHeadInspectorVisit,
  createInspectionRecord,
  createLostPersonAnnouncement,
} from './systems/stationVisitorSystem';
import {
  createInitialWeeklyReviews,
  generateWeeklyReview,
  pickRandomQuiz,
} from './systems/localInfoSystem';
import {
  createInitialCustomization,
  getKeychainDef,
  getLanyardDef,
  getUniformTheme,
  getWatchDef,
  STICKER_CATALOG,
} from './systems/customizationSystem';
import { createInitialSnackStock, getSnackDef } from './systems/snackSystem';
import {
  appendPhotoSnapshot,
  applyPhotoFilterToDataUrl,
  evaluateUnlockedMiniatures,
} from './systems/collectionSystem';
import {
  applyMonthlyInterest,
  createInitialSavingsAccount,
  depositToSavings,
  withdrawFromSavings,
} from './systems/savingsSystem';
import {
  getDeskLampPreset,
  getRadioChannel,
  nextDeskLampColorId,
  nextRadioChannelId,
} from './audio/radioChannels';
import { resolveSpecialEvent } from './systems/specialEventsSystem';
import {
  calculateRushHourScore,
  createEmptyRushHourRecord,
  RUSH_HOUR_DURATION_SEC,
  updateRushHourBest,
} from './systems/rushHourMode';
import {
  buildYearlyWrapped,
  createEmptyYearlyAccumulator,
  createLegacyEntry,
  isLegacyEligible,
} from './systems/legacySystem';
import { exportSaveDataToFile } from './systems/saveBackupSystem';
import {
  BREAK_DURATION_GAME_MINUTES,
  getBreakSchedule,
  getFoodItemById,
  getFoodNeedBoosts,
  isWithinBreakWindow,
} from './systems/breakModeSystem';
import { getInteractiveLabel } from './systems/deskInteractionSystem';
import {
  appendMBankingTxn,
  buildStaffGroupMessages,
  MONTHLY_BILLS,
  normalizeMonthlyBills,
  type DeliveryItemDef,
} from './systems/phoneAppsSystem';
import { getToneReaction, type ToneContext } from './systems/toneSystem';
import type {
  ActiveIncident,
  ActiveVisitorEvent,
  CameraPreset,
  CareerRank,
  CatCoat,
  CrosswordState,
  CustomizationState,
  DeskLampColorId,
  DeskSlotId,
  DeskSlotsMap,
  DeskTrinketId,
  DeskTrinketState,
  FanSpeed,
  FeedbackMessage,
  FoodItemId,
  FoodStallId,
  GameScreen,
  GameSettings,
  GroupChatReplyRecord,
  HtDispatchMessage,
  InspectionRecord,
  InteractiveTarget,
  JournalStats,
  LanyardColorId,
  LegacyEntry,
  LostItemRecord,
  LostItemType,
  LostPersonAnnouncement,
  MBankingTxn,
  MonthlyBillsState,
  MonthlyProgress,
  PassengerOrder,
  PassengerReview,
  PayslipData,
  ClosingBalanceRecord,
  PersonalRecords,
  PhotoFilterId,
  PhotoSnapshot,
  QrisStatus,
  RadioChannelId,
  RegularId,
  RegularRelation,
  ResponseToneId,
  RushHourRecord,
  SaveData,
  SavingsAccountState,
  ShiftStats,
  SnackTypeId,
  SpecialEventInfo,
  StaffChatOption,
  StaffChatScenario,
  StaffRelations,
  StationId,
  StationQuizQuestion,
  TicketDraft,
  ToneStats,
  UniformId,
  WatchStyleId,
  YearlyEventModifiers,
  YearlyTotalsAccumulator,
  YearlyWrappedData,
} from './types/game';
import { TopBar } from './ui/TopBar';
import { ActiveOrderBanner } from './ui/ActiveOrderBanner';
import { CameraSnapBar } from './ui/CameraSnapBar';
import { PassengerDialogCard } from './ui/PassengerDialogCard';
import { MonitorOverlay } from './ui/MonitorOverlay';
import { CashDrawerOverlay } from './ui/CashDrawerOverlay';
import { QrisOverlay } from './ui/QrisOverlay';
import { Toast } from './ui/Toast';
import { ShiftSummaryModal } from './ui/ShiftSummaryModal';
import { MainMenu } from './ui/MainMenu';
import { NewGameModal, type NewGameConfig } from './ui/NewGameModal';
import { PhoneModal } from './ui/PhoneModal';
import { SettingsModal } from './ui/SettingsModal';
import { PayslipModal } from './ui/PayslipModal';
import { ShopModal } from './ui/ShopModal';
import { IdCardOverlay } from './ui/IdCardOverlay';
import { CalendarModal } from './ui/CalendarModal';
import { ShiftLogModal } from './ui/ShiftLogModal';
import { HtModal } from './ui/HtModal';
import { JournalModal } from './ui/JournalModal';
import { StationTransferModal } from './ui/StationTransferModal';
import { StaffChatModal } from './ui/StaffChatModal';
import { RatingBoardModal } from './ui/RatingBoardModal';
import { StationEventPrompt } from './ui/StationEventPrompt';
import { CustomizeModal } from './ui/CustomizeModal';
import { AlbumModal } from './ui/AlbumModal';
import { RushHourModal } from './ui/RushHourModal';
import { YearlyWrappedModal } from './ui/YearlyWrappedModal';
import { LegacyModal } from './ui/LegacyModal';
import { DeskTooltip } from './ui/DeskTooltip';
import { DeskArrangeBar } from './ui/DeskArrangeBar';
import { CrosswordModal } from './ui/CrosswordModal';
import { CalculatorModal } from './ui/CalculatorModal';
import { BreakModeHud } from './ui/BreakModeHud';
import { FoodStallModal } from './ui/FoodStallModal';
import { ClosingBalanceModal } from './ui/ClosingBalanceModal';
import { CheatSheetModal } from './ui/CheatSheetModal';
import { StickyNoteModal } from './ui/StickyNoteModal';
import { LockerModal } from './ui/LockerModal';
import { OutdoorNoticeModal } from './ui/OutdoorNoticeModal';
import { PhotoBoothOverlay } from './ui/PhotoBoothOverlay';
import { QuickGuideModal } from './ui/QuickGuideModal';
import { StampBookModal } from './ui/StampBookModal';
import { TransitionOverlay } from './ui/TransitionOverlay';
import { TutorialHint } from './ui/TutorialHint';
import { PlayerNeedsHud } from './ui/PlayerNeedsHud';
import {
  TUTORIAL_COMPLETE_AUTO_HIDE_MS,
  getTutorialStepByIndex,
  resolveTutorialHighlights,
} from './systems/tutorialSystem';
import {
  LOCKER_COLLECTIBLES,
  pickQuickInquiry,
  type QuickInquiryDef,
} from './systems/quickInquirySystem';
import {
  getSimulatedQueueCount,
  pickTrainWaveMessage,
  shouldSuggestWetFloorSign,
} from './systems/platformMomentsSystem';
import type { ActiveDeliveryState } from './ui/apps/DeliveryApp';

function createEmptyShiftStats(eventActive: boolean): ShiftStats {
  return {
    passengersServed: 0,
    ticketsSold: 0,
    revenue: 0,
    cashRevenue: 0,
    qrisRevenue: 0,
    accuracySum: 0,
    perfectCount: 0,
    eventActive,
    lostItemsReturnedThisShift: 0,
    regularsServedThisShift: 0,
    changeErrorThisShift: false,
    transactions: [],
    priorityServedThisShift: 0,
    priorityPointsThisShift: 0,
    tornBillsCaughtThisShift: 0,
    tornBillsMissedThisShift: 0,
    counterfeitCaughtThisShift: 0,
    counterfeitMissedThisShift: 0,
    wrongCounterHelpedThisShift: 0,
    incidentsHandledThisShift: 0,
    catFedThisShift: 0,
    lostPersonsReunitedThisShift: 0,
    quizCorrectThisShift: 0,
    inspectionsPassedThisShift: 0,
    refundTotalThisShift: 0,
  };
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<SceneController | null>(null);

  const initialLoaded = useMemo(() => loadSaveData(), []);
  const initialModifiersMap = useMemo<Record<number, YearlyEventModifiers>>(() => {
    if (initialLoaded?.yearlyModifiers) {
      return ensureYearModifiers(initialLoaded.yearlyModifiers, initialLoaded.year).map;
    }
    return { 1: generateYearlyEventModifiers(1) };
  }, [initialLoaded]);

  const [savedData, setSavedData] = useState<SaveData | null>(initialLoaded);
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [shopInitialTab, setShopInitialTab] = useState<'upgrade' | 'decor' | 'pajangan' | 'tabungan'>('upgrade');
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [idCardOpen, setIdCardOpen] = useState(false);
  const [logbookOpen, setLogbookOpen] = useState(false);
  const [htOpen, setHtOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const [settings, setSettings] = useState<GameSettings>(
    initialLoaded?.settings ?? DEFAULT_SETTINGS,
  );
  const [year, setYear] = useState(initialLoaded?.year ?? 1);
  const [dayOfYear, setDayOfYear] = useState(initialLoaded?.dayOfYear ?? 1);
  const [balance, setBalance] = useState(initialLoaded?.balance ?? 250000);
  const [personalBalance, setPersonalBalance] = useState(
    initialLoaded?.personalBalance ?? 750000,
  );
  const [totalPassengersServed, setTotalPassengersServed] = useState(
    initialLoaded?.totalPassengersServed ?? 0,
  );
  const [totalTicketsSold, setTotalTicketsSold] = useState(
    initialLoaded?.totalTicketsSold ?? 0,
  );
  const [totalShiftsCompleted, setTotalShiftsCompleted] = useState(
    initialLoaded?.totalShiftsCompleted ?? 0,
  );
  const [totalAccuracySum, setTotalAccuracySum] = useState(
    initialLoaded?.totalAccuracySum ?? 0,
  );
  const [careerRank, setCareerRank] = useState<CareerRank>(
    initialLoaded?.careerRank ?? 'Magang',
  );
  const [monthlyProgress, setMonthlyProgress] = useState<MonthlyProgress>(
    initialLoaded?.monthlyProgress ?? createEmptyMonthlyProgress(1, 1),
  );
  const [yearlyModifiers, setYearlyModifiers] = useState<
    Record<number, YearlyEventModifiers>
  >(initialModifiersMap);
  const [ownedItems, setOwnedItems] = useState<string[]>(
    initialLoaded?.ownedItems ?? [],
  );
  const [savingsGoalId, setSavingsGoalId] = useState<string>(
    initialLoaded?.savingsGoalId ?? SAVINGS_GOALS[0].id,
  );
  const [activeStationId, setActiveStationId] = useState<StationId>(
    initialLoaded?.activeStationId ?? 'pinggiran',
  );
  const [mood, setMood] = useState<number>(initialLoaded?.mood ?? 85);
  const [hunger, setHunger] = useState<number>(initialLoaded?.hunger ?? 80);
  const [thirst, setThirst] = useState<number>(initialLoaded?.thirst ?? 80);
  const [deskCoffeeFull, setDeskCoffeeFull] = useState<boolean>(true);
  const [regularRelations, setRegularRelations] = useState<Record<RegularId, RegularRelation>>(
    initialLoaded?.regularRelations ?? createInitialRegularRelations(),
  );
  const [lostFoundHistory, setLostFoundHistory] = useState<LostItemRecord[]>(
    initialLoaded?.lostFoundHistory ?? [],
  );
  const [journalStats, setJournalStats] = useState<JournalStats>(
    initialLoaded?.journalStats ?? createEmptyJournalStats(),
  );
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>(
    initialLoaded?.unlockedAchievements ?? [],
  );
  const [pendingPayslip, setPendingPayslip] = useState<PayslipData | null>(null);
  const [showPayslipModal, setShowPayslipModal] = useState(false);

  // Live in-shift Phase 3 states
  const [trayLostItem, setTrayLostItem] = useState<{
    type: LostItemType;
    ownerName: string;
    ownerId?: RegularId;
  } | null>(null);
  const [trayGiftLabel, setTrayGiftLabel] = useState<string | null>(null);
  const [htMessages, setHtMessages] = useState<HtDispatchMessage[]>([]);
  const [isResting, setIsResting] = useState(false);
  const [paperOut, setPaperOut] = useState(false);
  const printsSinceRefillRef = useRef(0);

  // Live in-shift Phase 5 states
  const [fanSpeed, setFanSpeed] = useState<FanSpeed>(2);
  const [windowSmudge, setWindowSmudge] = useState(0);
  const [activeIncident, setActiveIncident] = useState<ActiveIncident | null>(null);
  const [monitorRebooting, setMonitorRebooting] = useState(false);
  const [rebootProgress, setRebootProgress] = useState(0);
  const [uvActive, setUvActive] = useState(false);

  // Persistent Phase 6 states
  const [staffRelations, setStaffRelations] = useState<StaffRelations>(
    initialLoaded?.staffRelations ?? createInitialStaffRelations(),
  );
  const [paperRollReserve, setPaperRollReserve] = useState<number>(
    initialLoaded?.paperRollReserve ?? 3,
  );
  const [inspectionHistory, setInspectionHistory] = useState<InspectionRecord[]>(
    initialLoaded?.inspectionHistory ?? [],
  );
  const [catFeedCount, setCatFeedCount] = useState<number>(
    initialLoaded?.catFeedCount ?? 0,
  );
  const [quizScore, setQuizScore] = useState<number>(initialLoaded?.quizScore ?? 0);
  const [weeklyReviews, setWeeklyReviews] = useState<PassengerReview[]>(
    initialLoaded?.weeklyReviews && initialLoaded.weeklyReviews.length > 0
      ? initialLoaded.weeklyReviews
      : createInitialWeeklyReviews(),
  );
  const [staffLogNotes, setStaffLogNotes] = useState<string[]>(
    initialLoaded?.staffLogNotes ?? [],
  );

  // Live in-shift Phase 6 states
  const [ratingBoardOpen, setRatingBoardOpen] = useState(false);
  const [staffChat, setStaffChat] = useState<StaffChatScenario | null>(null);
  const [activeVisitor, setActiveVisitor] = useState<ActiveVisitorEvent | null>(null);
  const [lostPerson, setLostPerson] = useState<LostPersonAnnouncement | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<StationQuizQuestion | null>(null);

  // Persistent Phase 7 states
  const [customization, setCustomization] = useState<CustomizationState>(
    initialLoaded?.customization ?? createInitialCustomization(),
  );
  const [snackStock, setSnackStock] = useState<Record<SnackTypeId, number>>(
    initialLoaded?.snackStock ?? createInitialSnackStock(),
  );
  const [activeDeskSnack, setActiveDeskSnack] = useState<SnackTypeId | null>(
    initialLoaded?.activeDeskSnack ?? null,
  );
  const [unlockedMiniatures, setUnlockedMiniatures] = useState<string[]>(
    initialLoaded?.unlockedMiniatures ?? ['mini_c28'],
  );
  const [photoAlbum, setPhotoAlbum] = useState<PhotoSnapshot[]>(
    initialLoaded?.photoAlbum ?? [],
  );
  const [savingsAccount, setSavingsAccount] = useState<SavingsAccountState>(
    initialLoaded?.savingsAccount ?? createInitialSavingsAccount(),
  );
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [albumOpen, setAlbumOpen] = useState(false);

  // Phase 8 persistent & transient state
  const [rushHourBest, setRushHourBest] = useState<RushHourRecord>(
    initialLoaded?.rushHourBest ?? createEmptyRushHourRecord(),
  );
  const [yearlyWrappedHistory, setYearlyWrappedHistory] = useState<YearlyWrappedData[]>(
    initialLoaded?.yearlyWrappedHistory ?? [],
  );
  const [legacyHistory, setLegacyHistory] = useState<LegacyEntry[]>(
    initialLoaded?.legacyHistory ?? [],
  );
  const [legacyCount, setLegacyCount] = useState<number>(initialLoaded?.legacyCount ?? 0);
  const [endlessMode, setEndlessMode] = useState<boolean>(Boolean(initialLoaded?.endlessMode));
  const [yearlyAccumulator, setYearlyAccumulator] = useState<YearlyTotalsAccumulator>(
    initialLoaded?.yearlyAccumulator ?? createEmptyYearlyAccumulator(),
  );
  const [rushHourOpen, setRushHourOpen] = useState(false);
  const [rushHourActive, setRushHourActive] = useState(false);
  const [rushHourRemainingSec, setRushHourRemainingSec] = useState(RUSH_HOUR_DURATION_SEC);
  const [rushHourStats, setRushHourStats] = useState({ served: 0, accuracySum: 0 });
  const [rushHourLastRun, setRushHourLastRun] = useState<{
    score: number;
    accuracy: number;
    served: number;
  } | null>(null);
  const [wrappedModalData, setWrappedModalData] = useState<YearlyWrappedData | null>(null);
  const [legacyOpen, setLegacyOpen] = useState(false);

  // Break mode, interactive desk tools & tooltip state
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [breakUsedThisShift, setBreakUsedThisShift] = useState(false);
  const [breakRemainingMinutes, setBreakRemainingMinutes] = useState<number>(
    BREAK_DURATION_GAME_MINUTES,
  );
  const [activeFoodStall, setActiveFoodStall] = useState<FoodStallId | null>(null);
  const [ttsOpen, setTtsOpen] = useState(false);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [deskTooltip, setDeskTooltip] = useState<string | null>(null);

  // Phase 9 phone apps, crossword, photo filters, tone stats, drawer tidy & delivery state
  const [staffGroupReplies, setStaffGroupReplies] = useState<GroupChatReplyRecord>(
    initialLoaded?.staffGroupReplies ?? {},
  );
  const [mbankingTxns, setMBankingTxns] = useState<MBankingTxn[]>(
    initialLoaded?.mbankingTxns ?? [],
  );
  const [monthlyBills, setMonthlyBills] = useState<MonthlyBillsState>(
    initialLoaded?.monthlyBills ?? { monthKey: '1-1', paidIds: [] },
  );
  const [crosswordState, setCrosswordState] = useState<CrosswordState>(
    initialLoaded?.crosswordState ?? { completedDayKeys: [], totalSolved: 0 },
  );
  const [preferredPhotoFilter, setPreferredPhotoFilter] = useState<PhotoFilterId>(
    initialLoaded?.preferredPhotoFilter ?? 'normal',
  );
  const [toneStats, setToneStats] = useState<ToneStats>(
    initialLoaded?.toneStats ?? { ramah: 0, santai: 0, tegas: 0 },
  );
  const [drawerMessy, setDrawerMessy] = useState(false);
  const [smallBillCount, setSmallBillCount] = useState(0);
  const [stickyNoteText, setStickyNoteText] = useState<string>(
    initialLoaded?.stickyNoteText ?? '',
  );
  const [wallLightOn, setWallLightOn] = useState<boolean>(
    initialLoaded?.wallLightOn ?? true,
  );
  const [closingBalanceHistory, setClosingBalanceHistory] = useState<ClosingBalanceRecord[]>(
    initialLoaded?.closingBalanceHistory ?? [],
  );
  const [closingBalanceOpen, setClosingBalanceOpen] = useState(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [stickyNoteOpen, setStickyNoteOpen] = useState(false);
  const [failedTicketOnDesk, setFailedTicketOnDesk] = useState(false);
  const [wetFloorSignOn, setWetFloorSignOn] = useState(false);
  const [trainWaveAvailable, setTrainWaveAvailable] = useState(false);
  const [stampInkLevel, setStampInkLevel] = useState<number>(
    initialLoaded?.stampInkLevel ?? 20,
  );
  const [lockerItems, setLockerItems] = useState<string[]>(
    initialLoaded?.lockerItems ?? ['dompet', 'tas_kecil', 'jas_hujan'],
  );
  const [quickInquiryCount, setQuickInquiryCount] = useState<number>(
    initialLoaded?.quickInquiryCount ?? 0,
  );
  const [sleepingWokenCount, setSleepingWokenCount] = useState<number>(
    initialLoaded?.sleepingWokenCount ?? 0,
  );
  const [lockerOpen, setLockerOpen] = useState(false);
  const lockerCooldownRef = useRef(0);
  const [ownedLockerCollectibles, setOwnedLockerCollectibles] = useState<string[]>(
    initialLoaded?.ownedLockerCollectibles ?? [],
  );
  const [equippedHelmetColor, setEquippedHelmetColor] = useState<string | null>(
    initialLoaded?.equippedHelmetColor ?? null,
  );
  const [outdoorNoticeText, setOutdoorNoticeText] = useState<string>(
    initialLoaded?.outdoorNoticeText ?? 'Kerja Santai Tetap Teliti',
  );
  const [outdoorNoticeOpen, setOutdoorNoticeOpen] = useState(false);
  const [photoBoothOpen, setPhotoBoothOpen] = useState(false);
  // Preserved passively for backward compatibility with saves that claimed vouchers/codes earlier
  const [redeemedCodes, setRedeemedCodes] = useState<string[]>(
    initialLoaded?.redeemedCodes ?? [],
  );
  const [breakFoodVouchers, setBreakFoodVouchers] = useState<number>(
    initialLoaded?.breakFoodVouchers ?? 0,
  );
  const [deliveryVouchers, setDeliveryVouchers] = useState<number>(
    initialLoaded?.deliveryVouchers ?? 0,
  );
  const [quickGuideOpen, setQuickGuideOpen] = useState(false);
  const [stampBookOpen, setStampBookOpen] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);
  const [orderBannerHeight, setOrderBannerHeight] = useState(58);
  const [collectedGreetingCards, setCollectedGreetingCards] = useState<string[]>(
    initialLoaded?.collectedGreetingCards ?? [],
  );
  const [windowBlindClosed, setWindowBlindClosed] = useState<boolean>(
    initialLoaded?.windowBlindClosed ?? false,
  );
  const [platformSafetyReports, setPlatformSafetyReports] = useState<number>(
    initialLoaded?.platformSafetyReports ?? 0,
  );
  const [hasCompletedTutorial, setHasCompletedTutorial] = useState<boolean>(
    initialLoaded?.hasCompletedTutorial ?? true,
  );
  const [staffName, setStaffName] = useState<string>(
    initialLoaded?.staffName ?? 'Petugas',
  );
  const [hasUsedFreeRename, setHasUsedFreeRename] = useState<boolean>(
    Boolean(initialLoaded?.hasUsedFreeRename),
  );
  const [personalRecords, setPersonalRecords] = useState<PersonalRecords>(
    initialLoaded?.personalRecords ??
      createInitialPersonalRecords(initialLoaded?.personalBalance ?? 750000),
  );
  const [ownedTrinkets, setOwnedTrinkets] = useState<DeskTrinketId[]>(
    initialLoaded?.ownedTrinkets ?? [],
  );
  const [activeTrinketId, setActiveTrinketId] = useState<DeskTrinketId | null>(
    initialLoaded?.activeTrinketId ?? null,
  );
  const [deskSlots, setDeskSlots] = useState<DeskSlotsMap>(() =>
    normalizeDeskSlots(
      initialLoaded?.deskSlots,
      initialLoaded?.activeTrinketId ?? null,
      initialLoaded?.ownedTrinkets ?? [],
    ),
  );
  const [deskPresets, setDeskPresets] = useState<Array<DeskSlotsMap | null>>(() =>
    normalizeDeskPresets(initialLoaded?.deskPresets, initialLoaded?.ownedTrinkets ?? []),
  );
  const [arrangeMode, setArrangeMode] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<DeskSlotId>('right-1');
  const [trinketState, setTrinketState] = useState<DeskTrinketState>(
    initialLoaded?.trinketState ?? createDefaultTrinketState(),
  );
  const [newGameModalOpen, setNewGameModalOpen] = useState<boolean>(false);
  const [tutorialStepIndex, setTutorialStepIndex] = useState<number | null>(() =>
    initialLoaded && initialLoaded.hasCompletedTutorial === false ? 0 : null,
  );
  const [isSeatedOutdoor, setIsSeatedOutdoor] = useState(false);
  const [outdoorDialogue, setOutdoorDialogue] = useState<{
    speaker: string;
    role: string;
    text: string;
  } | null>(null);
  const outdoorDialogueTimerRef = useRef<number | null>(null);
  const carriedOutdoorFoodRef = useRef<{
    id: FoodItemId;
    name: string;
    at: number;
  } | null>(null);
  const outdoorChatCooldownRef = useRef<Record<string, number>>({});
  const outdoorCatCooldownRef = useRef<number>(0);
  const activeSeatRef = useRef<'courtyard' | 'roadside'>('courtyard');
  const [sleepingPassengerVisible, setSleepingPassengerVisible] = useState(false);
  const [activeQuickInquiry, setActiveQuickInquiry] = useState<QuickInquiryDef | null>(null);
  const [activeDelivery, setActiveDelivery] = useState<
    (ActiveDeliveryState & { snackTarget: SnackTypeId; moodBoost: number }) | null
  >(null);

  // Polishing Final states
  const [htMuted, setHtMuted] = useState(false);
  const [queueCounter, setQueueCounter] = useState(1);
  const [waitingForQueueCall, setWaitingForQueueCall] = useState(false);
  const [hasPickedPaperRoll, setHasPickedPaperRoll] = useState(false);
  const [printerLidOpen, setPrinterLidOpen] = useState(false);
  const [deskCrumbsVisible, setDeskCrumbsVisible] = useState(false);
  const [coffeeWarmth, setCoffeeWarmth] = useState(1.0);
  const [transitionOverlay, setTransitionOverlay] = useState<{ visible: boolean; label: string }>({
    visible: false,
    label: '',
  });

  const activeYearModifiers = useMemo(
    () => yearlyModifiers[year] ?? generateYearlyEventModifiers(year),
    [year, yearlyModifiers],
  );
  const calendar = useMemo(
    () => getCalendarInfo(year, dayOfYear, activeYearModifiers),
    [activeYearModifiers, dayOfYear, year],
  );
  const specialEvent: SpecialEventInfo | null = useMemo(
    () => resolveSpecialEvent(year, dayOfYear, calendar.dayName, calendar.shift),
    [calendar.dayName, calendar.shift, dayOfYear, year],
  );
  const currentWeather = useMemo(
    () => rollDailyWeather(calendar.shift, year * 401 + dayOfYear),
    [calendar.shift, dayOfYear, year],
  );
  const activeStation = useMemo(
    () => getStationVariant(activeStationId),
    [activeStationId],
  );
  const shiftLogEntries = useMemo(
    () => generateShiftLogEntries(calendar, activeYearModifiers, currentWeather),
    [activeYearModifiers, calendar, currentWeather],
  );
  const nextDayCoords = useMemo(() => advanceToNextDay(year, dayOfYear), [dayOfYear, year]);
  const nextYearModifiers = useMemo(
    () =>
      yearlyModifiers[nextDayCoords.year] ??
      generateYearlyEventModifiers(nextDayCoords.year),
    [nextDayCoords.year, yearlyModifiers],
  );
  const nextCalendar = useMemo(
    () =>
      getCalendarInfo(
        nextDayCoords.year,
        nextDayCoords.dayOfYear,
        nextYearModifiers,
      ),
    [nextDayCoords.dayOfYear, nextDayCoords.year, nextYearModifiers],
  );
  const savedCalendar = useMemo(() => {
    if (!savedData) return null;
    const mod = savedData.yearlyModifiers?.[savedData.year] ?? activeYearModifiers;
    return getCalendarInfo(savedData.year, savedData.dayOfYear, mod);
  }, [activeYearModifiers, savedData]);

  const [currentMinutes, setCurrentMinutes] = useState<number>(calendar.shiftStartMinutes);
  const [activePreset, setActivePreset] = useState<CameraPreset>('front');
  const [shiftStats, setShiftStats] = useState<ShiftStats>(() =>
    createEmptyShiftStats(Boolean(calendar.activeEvent)),
  );

  // Active passenger & transaction state
  const [activeOrder, setActiveOrder] = useState<PassengerOrder | null>(null);
  const [passengerAtWindow, setPassengerAtWindow] = useState(false);
  const [isPassengerLeaving, setIsPassengerLeaving] = useState(false);
  const [draft, setDraft] = useState<TicketDraft>(() => createInitialDraft(calendar.shift));
  const [printedDraft, setPrintedDraft] = useState<TicketDraft | null>(null);
  const [ticketStamped, setTicketStamped] = useState(false);
  const [changeBills, setChangeBills] = useState<number[]>([]);
  const [qrisStatus, setQrisStatus] = useState<QrisStatus>('idle');
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const feedbackIdRef = useRef(1);
  const nextSpawnTimerRef = useRef<number | null>(null);
  const qrisTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const incidentEndTimerRef = useRef<number | null>(null);
  const powerFlickerTimerRef = useRef<number | null>(null);
  const rebootIntervalRef = useRef<number | null>(null);
  const lostPersonTimerRef = useRef<number | null>(null);
  const staffChatTimerRef = useRef<number | null>(null);
  const deskTooltipTimerRef = useRef<number | null>(null);
  const catFeedToggleRef = useRef(false);
  const shiftEndedPendingRef = useRef(false);
  const autoFilledOrderIdRef = useRef<string | null>(null);
  const autoFilledCashOrderIdRef = useRef<string | null>(null);
  const transitionMidTimerRef = useRef<number | null>(null);
  const transitionEndTimerRef = useRef<number | null>(null);
  const tutorialInteractTriggeredRef = useRef(false);
  const tutorialAutoTimerRef = useRef<number | null>(null);
  const hungerDecayAccRef = useRef(0);
  const thirstDecayAccRef = useRef(0);

  const anyModalOpen =
    settingsOpen ||
    shopOpen ||
    calendarOpen ||
    idCardOpen ||
    logbookOpen ||
    htOpen ||
    journalOpen ||
    transferOpen ||
    ratingBoardOpen ||
    customizeOpen ||
    albumOpen ||
    rushHourOpen ||
    Boolean(wrappedModalData) ||
    legacyOpen ||
    phoneOpen ||
    ttsOpen ||
    calculatorOpen ||
    Boolean(activeFoodStall) ||
    Boolean(staffChat) ||
    closingBalanceOpen ||
    cheatSheetOpen ||
    stickyNoteOpen ||
    lockerOpen ||
    outdoorNoticeOpen ||
    quickGuideOpen ||
    stampBookOpen ||
    newGameModalOpen ||
    showPayslipModal;

  // Refs for latest state inside Three.js callbacks
  const stateRef = useRef({
    screen,
    activeOrder,
    passengerAtWindow,
    printedDraft,
    ticketStamped,
    calendar,
    currentMinutes,
    anyModalOpen,
    currentWeather,
    regularRelations,
    lostFoundHistory,
    activeStation,
    trayLostItem,
    trayGiftLabel,
    isResting,
    settings,
    fanSpeed,
    activeIncident,
    windowSmudge,
    staffRelations,
    paperRollReserve,
    paperOut,
    isOnBreak,
    breakUsedThisShift,
    activeVisitor,
    lostPerson,
    activeQuiz,
    mood,
    hunger,
    thirst,
    deskCoffeeFull,
    shiftStats,
    activeDeskSnack,
    specialEvent,
    stampInkLevel,
    sleepingPassengerVisible,
    isSeatedOutdoor,
    htMuted,
    hasPickedPaperRoll,
    printerLidOpen,
    deskCrumbsVisible,
    isPassengerLeaving,
    waitingForQueueCall,
    hasCompletedTutorial,
    tutorialStepIndex,
    arrangeMode,
    deskSlots,
  });
  stateRef.current = {
    screen,
    activeOrder,
    passengerAtWindow,
    printedDraft,
    ticketStamped,
    calendar,
    currentMinutes,
    anyModalOpen,
    currentWeather,
    regularRelations,
    lostFoundHistory,
    activeStation,
    trayLostItem,
    trayGiftLabel,
    isResting,
    settings,
    fanSpeed,
    activeIncident,
    windowSmudge,
    staffRelations,
    paperRollReserve,
    paperOut,
    isOnBreak,
    breakUsedThisShift,
    activeVisitor,
    lostPerson,
    activeQuiz,
    mood,
    hunger,
    thirst,
    deskCoffeeFull,
    shiftStats,
    activeDeskSnack,
    specialEvent,
    stampInkLevel,
    sleepingPassengerVisible,
    isSeatedOutdoor,
    htMuted,
    hasPickedPaperRoll,
    printerLidOpen,
    deskCrumbsVisible,
    isPassengerLeaving,
    waitingForQueueCall,
    hasCompletedTutorial,
    tutorialStepIndex,
    arrangeMode,
    deskSlots,
  };

  const roomTempC = useMemo(
    () => calculateRoomTempC(currentMinutes, currentWeather, fanSpeed),
    [currentMinutes, currentWeather, fanSpeed],
  );

  const persistCurrentSave = useCallback(
    (overrides?: Partial<SaveData>) => {
      const data: SaveData = {
        version: 8,
        year,
        dayOfYear,
        balance,
        personalBalance,
        totalPassengersServed,
        totalTicketsSold,
        totalShiftsCompleted,
        totalAccuracySum,
        careerRank,
        monthlyProgress,
        yearlyModifiers,
        ownedItems,
        savingsGoalId,
        activeStationId,
        mood,
        hunger,
        thirst,
        regularRelations,
        lostFoundHistory,
        journalStats,
        unlockedAchievements,
        lastShiftSummary: savedData?.lastShiftSummary ?? null,
        settings,
        staffRelations,
        paperRollReserve,
        inspectionHistory,
        catFeedCount,
        quizScore,
        weeklyReviews,
        staffLogNotes,
        customization,
        snackStock,
        activeDeskSnack,
        unlockedMiniatures,
        photoAlbum,
        savingsAccount,
        rushHourBest,
        yearlyWrappedHistory,
        legacyHistory,
        legacyCount,
        endlessMode,
        yearlyAccumulator,
        staffGroupReplies,
        mbankingTxns,
        monthlyBills,
        crosswordState,
        preferredPhotoFilter,
        toneStats,
        stickyNoteText,
        wallLightOn,
        closingBalanceHistory,
        stampInkLevel,
        lockerItems,
        quickInquiryCount,
        sleepingWokenCount,
        collectedGreetingCards,
        windowBlindClosed,
        platformSafetyReports,
        hasCompletedTutorial,
        staffName,
        ownedTrinkets,
        activeTrinketId,
        deskSlots,
        deskPresets,
        trinketState,
        ownedLockerCollectibles,
        equippedHelmetColor,
        outdoorNoticeText,
        redeemedCodes,
        breakFoodVouchers,
        deliveryVouchers,
        hasUsedFreeRename,
        personalRecords,
        ...overrides,
      };
      writeSaveData(data);
      setSavedData(data);
      return data;
    },
    [
      activeDeskSnack,
      activeStationId,
      balance,
      careerRank,
      catFeedCount,
      customization,
      dayOfYear,
      endlessMode,
      inspectionHistory,
      journalStats,
      legacyCount,
      legacyHistory,
      lostFoundHistory,
      monthlyProgress,
      mood,
      hunger,
      thirst,
      ownedItems,
      paperRollReserve,
      personalBalance,
      photoAlbum,
      quizScore,
      regularRelations,
      rushHourBest,
      savedData?.lastShiftSummary,
      savingsAccount,
      savingsGoalId,
      settings,
      snackStock,
      staffLogNotes,
      staffRelations,
      totalAccuracySum,
      totalPassengersServed,
      totalShiftsCompleted,
      totalTicketsSold,
      unlockedAchievements,
      unlockedMiniatures,
      weeklyReviews,
      year,
      yearlyAccumulator,
      yearlyModifiers,
      yearlyWrappedHistory,
      staffGroupReplies,
      mbankingTxns,
      monthlyBills,
      crosswordState,
      preferredPhotoFilter,
      toneStats,
      stickyNoteText,
      wallLightOn,
      closingBalanceHistory,
      stampInkLevel,
      lockerItems,
      quickInquiryCount,
      sleepingWokenCount,
      collectedGreetingCards,
      windowBlindClosed,
      platformSafetyReports,
      hasCompletedTutorial,
      staffName,
      ownedTrinkets,
      activeTrinketId,
      deskSlots,
      deskPresets,
      trinketState,
      ownedLockerCollectibles,
      equippedHelmetColor,
      outdoorNoticeText,
      redeemedCodes,
      breakFoodVouchers,
      deliveryVouchers,
      hasUsedFreeRename,
      personalRecords,
    ],
  );

  const applySaveDataToState = useCallback(
    (
      data: SaveData,
      options?: {
        clearSavedRecord?: boolean;
        tutorialStepOverride?: number | null;
      },
    ) => {
      const ensured = ensureYearModifiers(data.yearlyModifiers ?? {}, data.year);
      const cal = getCalendarInfo(data.year, data.dayOfYear, ensured.modifiers);
      const ownedTrinketList = data.ownedTrinkets ?? [];
      const restoredSlots = normalizeDeskSlots(
        data.deskSlots,
        data.activeTrinketId ?? null,
        ownedTrinketList,
      );
      const restoredPresets = normalizeDeskPresets(data.deskPresets, ownedTrinketList);
      const restoredTrinketState = data.trinketState ?? createDefaultTrinketState();
      const restoredActiveTrinketId = getFirstPlacedItemId(restoredSlots);
      const restoredAlbum = data.photoAlbum ?? [];
      const restoredCustomization = data.customization ?? createInitialCustomization();
      const restoredMiniatures = data.unlockedMiniatures ?? ['mini_c28'];
      const restoredDeskSnack = data.activeDeskSnack ?? null;
      const restoredWallLight = data.wallLightOn ?? true;
      const restoredStickyNote = data.stickyNoteText ?? '';
      const restoredOutdoorNotice = data.outdoorNoticeText ?? 'Kerja Santai Tetap Teliti';
      const restoredBlindClosed = Boolean(data.windowBlindClosed);
      const restoredTutDone = data.hasCompletedTutorial ?? true;
      const nextSettings: GameSettings = { ...DEFAULT_SETTINGS, ...data.settings };

      setSavedData(options?.clearSavedRecord ? null : data);
      setSettings(nextSettings);
      setYear(data.year);
      setDayOfYear(data.dayOfYear);
      setBalance(data.balance);
      setPersonalBalance(data.personalBalance);
      setTotalPassengersServed(data.totalPassengersServed);
      setTotalTicketsSold(data.totalTicketsSold);
      setTotalShiftsCompleted(data.totalShiftsCompleted);
      setTotalAccuracySum(data.totalAccuracySum);
      setCareerRank(data.careerRank);
      setMonthlyProgress(data.monthlyProgress);
      setYearlyModifiers(ensured.map);
      setShiftStats(createEmptyShiftStats(Boolean(cal.activeEvent)));
      setOwnedItems(data.ownedItems);
      setSavingsGoalId(data.savingsGoalId);
      setActiveStationId(data.activeStationId);
      setMood(data.mood ?? 85);
      setHunger(data.hunger ?? 80);
      setThirst(data.thirst ?? 80);
      setDeskCoffeeFull(true);
      hungerDecayAccRef.current = 0;
      thirstDecayAccRef.current = 0;
      setRegularRelations(data.regularRelations);
      setLostFoundHistory(data.lostFoundHistory);
      setJournalStats(data.journalStats);
      setUnlockedAchievements(data.unlockedAchievements);
      setStaffRelations(data.staffRelations ?? createInitialStaffRelations());
      setPaperRollReserve(data.paperRollReserve ?? 3);
      setInspectionHistory(data.inspectionHistory ?? []);
      setCatFeedCount(data.catFeedCount ?? 0);
      setQuizScore(data.quizScore ?? 0);
      setWeeklyReviews(
        data.weeklyReviews && data.weeklyReviews.length > 0
          ? data.weeklyReviews
          : createInitialWeeklyReviews(),
      );
      setStaffLogNotes(data.staffLogNotes ?? []);
      setCustomization(restoredCustomization);
      setSnackStock(data.snackStock ?? createInitialSnackStock());
      setActiveDeskSnack(restoredDeskSnack);
      setUnlockedMiniatures(restoredMiniatures);
      setPhotoAlbum(restoredAlbum);
      setSavingsAccount(data.savingsAccount ?? createInitialSavingsAccount());
      setRushHourBest(data.rushHourBest ?? createEmptyRushHourRecord());
      setYearlyWrappedHistory(data.yearlyWrappedHistory ?? []);
      setLegacyHistory(data.legacyHistory ?? []);
      setLegacyCount(data.legacyCount ?? 0);
      setEndlessMode(Boolean(data.endlessMode));
      setYearlyAccumulator(data.yearlyAccumulator ?? createEmptyYearlyAccumulator());
      setStaffGroupReplies(data.staffGroupReplies ?? {});
      setMBankingTxns(data.mbankingTxns ?? []);
      setMonthlyBills(
        data.monthlyBills ?? { monthKey: `${cal.year}-${cal.month}`, paidIds: [] },
      );
      setCrosswordState(
        data.crosswordState ?? { completedDayKeys: [], totalSolved: 0 },
      );
      setPreferredPhotoFilter(data.preferredPhotoFilter ?? 'normal');
      setToneStats(data.toneStats ?? { ramah: 0, santai: 0, tegas: 0 });
      setStickyNoteText(restoredStickyNote);
      setWallLightOn(restoredWallLight);
      setClosingBalanceHistory(data.closingBalanceHistory ?? []);
      setStampInkLevel(data.stampInkLevel ?? 20);
      setLockerItems(data.lockerItems ?? ['dompet', 'tas_kecil', 'jas_hujan']);
      setQuickInquiryCount(data.quickInquiryCount ?? 0);
      setSleepingWokenCount(data.sleepingWokenCount ?? 0);
      setCollectedGreetingCards(data.collectedGreetingCards ?? []);
      setWindowBlindClosed(restoredBlindClosed);
      setPlatformSafetyReports(data.platformSafetyReports ?? 0);
      setHasCompletedTutorial(restoredTutDone);
      setStaffName(data.staffName ?? 'Petugas');
      setHasUsedFreeRename(Boolean(data.hasUsedFreeRename));
      setPersonalRecords(
        data.personalRecords ?? createInitialPersonalRecords(data.personalBalance),
      );
      setOwnedTrinkets(ownedTrinketList);
      setDeskSlots(restoredSlots);
      setDeskPresets(restoredPresets);
      setActiveTrinketId(restoredActiveTrinketId);
      setArrangeMode(false);
      setTrinketState(restoredTrinketState);
      setOwnedLockerCollectibles(data.ownedLockerCollectibles ?? []);
      setEquippedHelmetColor(data.equippedHelmetColor ?? null);
      setOutdoorNoticeText(restoredOutdoorNotice);
      setRedeemedCodes(data.redeemedCodes ?? []);
      setBreakFoodVouchers(data.breakFoodVouchers ?? 0);
      setDeliveryVouchers(data.deliveryVouchers ?? 0);
      setRushHourActive(false);
      setTutorialStepIndex(
        options?.tutorialStepOverride !== undefined
          ? options.tutorialStepOverride
          : restoredTutDone
            ? null
            : 0,
      );

      soundEngine.setVolume(nextSettings.volume);
      soundEngine.setRadioSettings(
        nextSettings.radioOn,
        nextSettings.radioVolume,
        nextSettings.radioChannel ?? 'akustik',
      );
      setHapticsEnabled(nextSettings.hapticsEnabled ?? true);

      sceneRef.current?.setGraphicsQuality(nextSettings.graphicsQuality ?? 'normal');
      sceneRef.current?.setVisualMood(nextSettings.visualMood ?? 'cozy');
      sceneRef.current?.setDeskLampColor(nextSettings.deskLampColor ?? 'warm');
      sceneRef.current?.setDeskRadioPower(nextSettings.radioOn);
      sceneRef.current?.setDecorations(data.ownedItems);
      sceneRef.current?.setDeskSlots(restoredSlots, restoredTrinketState, restoredAlbum);
      sceneRef.current?.setArrangeMode(false, null);
      sceneRef.current?.setStationVariant(data.activeStationId);
      sceneRef.current?.setWindowBlindClosed(restoredBlindClosed);
      sceneRef.current?.setWallLightOn(restoredWallLight);
      sceneRef.current?.updateStickyNote(restoredStickyNote);
      sceneRef.current?.setOutdoorNoticeText(restoredOutdoorNotice);
      sceneRef.current?.applyCustomization(restoredCustomization);
      sceneRef.current?.setUnlockedMiniatures(restoredMiniatures);
      sceneRef.current?.setActiveDeskSnack(restoredDeskSnack);
      sceneRef.current?.setCoffeeCupFilled(true);
    },
    [],
  );

  const resetAllGameStates = useCallback(() => {
    clearSaveData();
    const fresh = createNewSave(settings, { hasCompletedTutorial: false });
    applySaveDataToState(fresh, {
      clearSavedRecord: true,
      tutorialStepOverride: null,
    });
    setPendingPayslip(null);
    setShowPayslipModal(false);
    setConfirmingReset(false);
  }, [applySaveDataToState, settings]);

  const initialHydratedRef = useRef(false);
  useEffect(() => {
    if (initialHydratedRef.current) return;
    initialHydratedRef.current = true;
    if (initialLoaded) {
      applySaveDataToState(initialLoaded);
    }
  }, [applySaveDataToState, initialLoaded]);

  // Track highest personal balance automatically across salary, tips, and bonuses
  useEffect(() => {
    if (screen !== 'playing' && screen !== 'shift_summary') return;
    if (personalBalance > personalRecords.highestPersonalBalance) {
      const nextRec: PersonalRecords = {
        ...personalRecords,
        highestPersonalBalance: personalBalance,
        highestBalanceDate: formatShortDate(calendar),
      };
      setPersonalRecords(nextRec);
      persistCurrentSave({ personalRecords: nextRec });
    }
  }, [calendar, persistCurrentSave, personalBalance, personalRecords, screen]);

  const showFeedback = useCallback(
    (title: string, detail: string, tone: 'positive' | 'gentle' = 'positive') => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      setFeedback({
        id: feedbackIdRef.current++,
        title,
        detail,
        tone,
      });
      feedbackTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
      }, 2000);
    },
    [],
  );

  const completeTutorial = useCallback(() => {
    if (tutorialAutoTimerRef.current) {
      window.clearTimeout(tutorialAutoTimerRef.current);
      tutorialAutoTimerRef.current = null;
    }
    setTutorialStepIndex(null);
    setHasCompletedTutorial(true);
    if (savedData || stateRef.current.screen === 'playing') {
      persistCurrentSave({ hasCompletedTutorial: true });
    }
  }, [persistCurrentSave, savedData]);

  const handleTutorialNext = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playClick();
    if (tutorialStepIndex === null) return;
    if (tutorialStepIndex >= 4) {
      completeTutorial();
      return;
    }
    setTutorialStepIndex(tutorialStepIndex + 1);
  }, [completeTutorial, tutorialStepIndex]);

  const handleReplayTutorial = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playClick();
    tutorialInteractTriggeredRef.current = false;
    setHasCompletedTutorial(false);
    setTutorialStepIndex(0);
    setSettingsOpen(false);
    if (savedData || stateRef.current.screen === 'playing') {
      persistCurrentSave({ hasCompletedTutorial: false });
    }
    if (stateRef.current.screen === 'playing' && !stateRef.current.isOnBreak) {
      setActivePreset('front');
      sceneRef.current?.setCameraPreset('front');
      sceneRef.current?.setCashDrawerOpen(false);
    } else if (stateRef.current.screen === 'menu') {
      showFeedback('Tutorial Aktif', 'Panduan 5 langkah akan tampil saat shift dimulai.');
    }
  }, [persistCurrentSave, savedData, showFeedback]);

  useEffect(() => {
    if (tutorialStepIndex === 0) {
      tutorialInteractTriggeredRef.current = false;
    }
  }, [tutorialStepIndex]);

  useEffect(() => {
    if (screen !== 'playing' || isOnBreak || hasCompletedTutorial) return;
    if ((tutorialStepIndex === 0 || tutorialStepIndex === 1) && activePreset === 'monitor') {
      setTutorialStepIndex(2);
    }
  }, [activePreset, hasCompletedTutorial, isOnBreak, screen, tutorialStepIndex]);

  useEffect(() => {
    if (screen !== 'playing' || isOnBreak || hasCompletedTutorial) return;
    if (tutorialStepIndex === 2 && ticketStamped) {
      setTutorialStepIndex(3);
    }
  }, [hasCompletedTutorial, isOnBreak, screen, ticketStamped, tutorialStepIndex]);

  useEffect(() => {
    if (tutorialStepIndex !== 4 || hasCompletedTutorial || screen !== 'playing') return;
    const timer = window.setTimeout(() => {
      completeTutorial();
    }, TUTORIAL_COMPLETE_AUTO_HIDE_MS);
    return () => window.clearTimeout(timer);
  }, [completeTutorial, hasCompletedTutorial, screen, tutorialStepIndex]);

  const clearTimers = useCallback(() => {
    if (nextSpawnTimerRef.current) {
      window.clearTimeout(nextSpawnTimerRef.current);
      nextSpawnTimerRef.current = null;
    }
    if (qrisTimerRef.current) {
      window.clearTimeout(qrisTimerRef.current);
      qrisTimerRef.current = null;
    }
    if (incidentEndTimerRef.current) {
      window.clearTimeout(incidentEndTimerRef.current);
      incidentEndTimerRef.current = null;
    }
    if (powerFlickerTimerRef.current) {
      window.clearTimeout(powerFlickerTimerRef.current);
      powerFlickerTimerRef.current = null;
    }
    if (rebootIntervalRef.current) {
      window.clearInterval(rebootIntervalRef.current);
      rebootIntervalRef.current = null;
    }
    if (lostPersonTimerRef.current) {
      window.clearTimeout(lostPersonTimerRef.current);
      lostPersonTimerRef.current = null;
    }
    if (staffChatTimerRef.current) {
      window.clearTimeout(staffChatTimerRef.current);
      staffChatTimerRef.current = null;
    }
    if (transitionMidTimerRef.current) {
      window.clearTimeout(transitionMidTimerRef.current);
      transitionMidTimerRef.current = null;
    }
    if (transitionEndTimerRef.current) {
      window.clearTimeout(transitionEndTimerRef.current);
      transitionEndTimerRef.current = null;
    }
    if (tutorialAutoTimerRef.current) {
      window.clearTimeout(tutorialAutoTimerRef.current);
      tutorialAutoTimerRef.current = null;
    }
  }, []);

  const triggerModeTransition = useCallback((label: string, onMidpoint: () => void) => {
    if (transitionMidTimerRef.current) window.clearTimeout(transitionMidTimerRef.current);
    if (transitionEndTimerRef.current) window.clearTimeout(transitionEndTimerRef.current);
    setTransitionOverlay({ visible: true, label });
    transitionMidTimerRef.current = window.setTimeout(() => {
      transitionMidTimerRef.current = null;
      onMidpoint();
      transitionEndTimerRef.current = window.setTimeout(() => {
        transitionEndTimerRef.current = null;
        setTransitionOverlay({ visible: false, label: '' });
      }, 240);
    }, 170);
  }, []);

  const showDeskTooltip = useCallback((target: InteractiveTarget | null) => {
    if (deskTooltipTimerRef.current) {
      window.clearTimeout(deskTooltipTimerRef.current);
      deskTooltipTimerRef.current = null;
    }
    if (!target) {
      setDeskTooltip(null);
      return;
    }
    const baseLabel = getInteractiveLabel(target);
    if (!baseLabel) {
      setDeskTooltip(null);
      return;
    }
    const label =
      target === 'stamp' || target === 'ink_bottle'
        ? `${baseLabel} · Tinta ${Math.round((stateRef.current.stampInkLevel / 20) * 100)}%`
        : baseLabel;
    setDeskTooltip(label);
    deskTooltipTimerRef.current = window.setTimeout(() => {
      setDeskTooltip(null);
      deskTooltipTimerRef.current = null;
    }, 1050);
  }, []);

  const handleStartBreak = useCallback(() => {
    const st = stateRef.current;
    if (st.isOnBreak) return;
    if (st.activeOrder) {
      showFeedback(
        'Masih Ada Antrean',
        'Selesaikan penumpang yang sedang dilayani dulu sebelum istirahat.',
        'gentle',
      );
      return;
    }
    if (st.breakUsedThisShift) {
      showFeedback(
        'Jatah Istirahat Terpakai',
        'Istirahat 1 jam untuk shift ini sudah digunakan.',
        'gentle',
      );
      return;
    }
    if (nextSpawnTimerRef.current) {
      window.clearTimeout(nextSpawnTimerRef.current);
      nextSpawnTimerRef.current = null;
    }
    soundEngine.unlock();
    soundEngine.playDoorOpen();
    triggerModeTransition('Menuju Pelataran Stasiun...', () => {
      setIsOnBreak(true);
      setBreakUsedThisShift(true);
      setBreakRemainingMinutes(BREAK_DURATION_GAME_MINUTES);
      setActiveFoodStall(null);
      setActivePreset('front');
      sceneRef.current?.setCameraPreset('front');
      sceneRef.current?.setCashDrawerOpen(false);
      sceneRef.current?.setBreakMode(true);
      sceneRef.current?.setBreakUsedVisual(true);
      soundEngine.setOutdoorAmbience(true);
      setIsSeatedOutdoor(false);
      showFeedback(
        'Sesi Istirahat 1 Jam',
        'Silakan jalan-jalan & jajan di depan stasiun. Geser layar untuk menoleh.',
      );
    });
  }, [showFeedback, triggerModeTransition]);

  const handleExitBreak = useCallback(
    (autoExpired = false) => {
      if (!stateRef.current.isOnBreak) return;
      soundEngine.unlock();
      soundEngine.playDoorOpen();
      triggerModeTransition('Kembali ke Ruang Loket...', () => {
        setIsOnBreak(false);
        setIsSeatedOutdoor(false);
        setOutdoorDialogue(null);
        setActiveFoodStall(null);
        sceneRef.current?.setOutdoorTableFood(null);
        sceneRef.current?.setSeatedOutdoor(false);
        sceneRef.current?.setJoystickInput(0, 0);
        sceneRef.current?.setBreakMode(false);
        soundEngine.setOutdoorAmbience(false);
        sceneRef.current?.setCameraPreset('front');
        setActivePreset('front');
        if (autoExpired) {
          showFeedback(
            'Waktu Istirahat Habis',
            'Selamat kembali bertugas di loket! Tetap semangat ya.',
            'gentle',
          );
        } else {
          showFeedback('Kembali ke Loket', 'Siap menyambut penumpang berikutnya.');
        }
        if (!shiftEndedPendingRef.current && !stateRef.current.activeOrder) {
          scheduleNextRef.current(1500);
        }
      });
    },
    [showFeedback, triggerModeTransition],
  );

  const handleBuyFood = useCallback(
    (itemId: FoodItemId, useVoucher = false) => {
      const item = getFoodItemById(itemId);
      if (!item) return;
      const payingWithVoucher = useVoucher && breakFoodVouchers > 0;
      if (!payingWithVoucher && personalBalance < item.price) {
        showFeedback(
          'Saldo Pribadi Kurang',
          `Butuh ${formatRupiah(item.price)} untuk membeli ${item.name}.`,
          'gentle',
        );
        return;
      }
      soundEngine.unlock();
      if (item.isDrink) {
        soundEngine.playCoffeeSip();
      } else {
        soundEngine.playSnackCrunch();
      }
      const nextPersonal = payingWithVoucher ? personalBalance : personalBalance - item.price;
      const nextVouchers = payingWithVoucher
        ? Math.max(0, breakFoodVouchers - 1)
        : breakFoodVouchers;
      const { hungerBoost, thirstBoost, moodBoost } = getFoodNeedBoosts(item);
      const nextMood = clampMood(mood + moodBoost);
      const nextHunger = clampNeed(hunger + hungerBoost);
      const nextThirst = clampNeed(thirst + thirstBoost);
      const nextTxns = payingWithVoucher
        ? mbankingTxns
        : appendMBankingTxn(mbankingTxns, {
            title: `Jajan: ${item.name}`,
            amount: item.price,
            kind: 'out',
            dateLabel: formatShortDate(calendar),
            category: 'jajan',
          });
      setPersonalBalance(nextPersonal);
      setBreakFoodVouchers(nextVouchers);
      setMood(nextMood);
      setHunger(nextHunger);
      setThirst(nextThirst);
      setMBankingTxns(nextTxns);
      setJournalStats((prev) => ({
        ...prev,
        snacksEnjoyed: (prev.snacksEnjoyed ?? 0) + 1,
      }));
      const isBaksoMie =
        itemId === 'bakso_kuah' ||
        itemId === 'bakso_kuah_sapi' ||
        itemId === 'mie_ayam' ||
        itemId === 'mie_ayam_bakso';
      const nextRecords = isBaksoMie
        ? {
            ...personalRecords,
            totalBaksoMieBowls: personalRecords.totalBaksoMieBowls + 1,
          }
        : personalRecords;
      if (isBaksoMie) {
        setPersonalRecords(nextRecords);
      }
      persistCurrentSave({
        personalBalance: nextPersonal,
        breakFoodVouchers: nextVouchers,
        mood: nextMood,
        hunger: nextHunger,
        thirst: nextThirst,
        mbankingTxns: nextTxns,
        personalRecords: nextRecords,
      });
      setActiveFoodStall(null);
      carriedOutdoorFoodRef.current = {
        id: item.id,
        name: item.name,
        at: Date.now(),
      };
      if (!item.isDrink) {
        sceneRef.current?.setOutdoorTableFood(item.id);
      }
      const needParts: string[] = [];
      if (hungerBoost > 0) needParts.push(`Kenyang +${hungerBoost}%`);
      if (thirstBoost > 0) needParts.push(`Segar +${thirstBoost}%`);
      needParts.push(`Mood +${moodBoost}%`);
      const needSummary = needParts.join(' · ');
      showFeedback(
        item.isDrink ? `Segar! ${item.name}` : `Nikmat! ${item.name}`,
        payingWithVoucher
          ? `Gratis pakai voucher (sisa ${nextVouchers}) · ${needSummary}`
          : `${needSummary} (${formatRupiah(item.price)})`,
      );
    },
    [
      breakFoodVouchers,
      calendar,
      hunger,
      mbankingTxns,
      mood,
      persistCurrentSave,
      personalBalance,
      personalRecords,
      showFeedback,
      thirst,
    ],
  );

  const handleCrosswordSolved = useCallback(
    (puzzleTitle: string, dayKey: string) => {
      soundEngine.unlock();
      soundEngine.playComplete();
      const nextMood = clampMood(mood + 8);
      const nextCrossword: CrosswordState = {
        completedDayKeys: crosswordState.completedDayKeys.includes(dayKey)
          ? crosswordState.completedDayKeys
          : [...crosswordState.completedDayKeys.slice(-59), dayKey],
        totalSolved: crosswordState.totalSolved + 1,
      };
      setMood(nextMood);
      setCrosswordState(nextCrossword);
      persistCurrentSave({ mood: nextMood, crosswordState: nextCrossword });
      showFeedback('TTS Selesai!', `${puzzleTitle} terjawab benar (+8 mood).`);
    },
    [crosswordState, mood, persistCurrentSave, showFeedback],
  );

  const handleSelectPreset = useCallback((preset: CameraPreset) => {
    soundEngine.unlock();
    soundEngine.playClick();
    if (preset === 'monitor') {
      const st = stateRef.current;
      if (
        (st.settings.orderAssistMode ?? 'auto') === 'auto' &&
        st.activeOrder &&
        !st.printedDraft &&
        autoFilledOrderIdRef.current !== st.activeOrder.id
      ) {
        const currentOrder = st.activeOrder;
        setDraft((prev) =>
          buildSuggestedDraft(currentOrder, st.calendar.shift, {
            pickSeats: true,
            keepIdVerified: true,
            currentDraft: prev,
          }),
        );
        autoFilledOrderIdRef.current = currentOrder.id;
      }
    } else if (preset === 'cash_drawer') {
      const st = stateRef.current;
      if (
        (st.settings.orderAssistMode ?? 'auto') === 'auto' &&
        st.activeOrder &&
        autoFilledCashOrderIdRef.current !== st.activeOrder.id
      ) {
        setChangeBills(buildAutoChangeBillsForOrder(st.activeOrder));
        autoFilledCashOrderIdRef.current = st.activeOrder.id;
      }
    }
    setActivePreset(preset);
    sceneRef.current?.setCameraPreset(preset);
    sceneRef.current?.setCashDrawerOpen(preset === 'cash_drawer');
    if (preset === 'cash_drawer') {
      soundEngine.playCashDrawer();
    }
  }, []);

  const handleStampTicket = useCallback(() => {
    const st = stateRef.current;
    if (!st.printedDraft || st.ticketStamped) return;
    soundEngine.unlock();
    soundEngine.playStamp();
    triggerHaptic('stamp');
    sceneRef.current?.triggerStampAnimation();
    sceneRef.current?.triggerCameraDip(0.85);
    setTicketStamped(true);
    const nextInk = Math.max(0, st.stampInkLevel - 1);
    setStampInkLevel(nextInk);
    persistCurrentSave({ stampInkLevel: nextInk });
    if (nextInk === 0) {
      showFeedback(
        'Tinta Stempel Habis!',
        'Cap memudar — klik botol tinta kecil di samping bantal stempel untuk isi ulang.',
        'gentle',
      );
    } else if (nextInk <= 4) {
      showFeedback(
        'Tinta Stempel Menipis',
        `Sisa ±${nextInk} cap. Klik botol tinta di meja saat sempat untuk isi ulang.`,
        'gentle',
      );
    } else {
      showFeedback('Tiket Tervalidasi', 'Stempel berhasil dibubuhkan.');
    }
  }, [persistCurrentSave, showFeedback]);

  const spawnNextPassenger = useCallback(() => {
    const st = stateRef.current;
    if (st.screen !== 'playing' || shiftEndedPendingRef.current || st.isResting || st.isOnBreak) return;
    const modPct = st.calendar.activeEvent?.priceModifierPercent ?? 0;
    const unclaimed = st.lostFoundHistory.find((i) => !i.returned) ?? null;
    const order = generatePassengerOrder(st.calendar.shift, st.currentMinutes, modPct, {
      dayName: st.calendar.dayName,
      dayOfYear: st.calendar.dayOfYear,
      weather: st.currentWeather,
      regularRelations: st.regularRelations,
      unclaimedLostItem: unclaimed,
      activeIncident: st.activeIncident,
      specialEvent: st.specialEvent,
      stationId: st.activeStation.id,
    });
    setActiveOrder(order);
    setPassengerAtWindow(false);
    setIsPassengerLeaving(false);
    setPrintedDraft(null);
    setTicketStamped(false);
    setQrisStatus('idle');
    setIdCardOpen(false);
    setUvActive(false);
    autoFilledOrderIdRef.current = null;
    autoFilledCashOrderIdRef.current = null;
    const isAutoAssist = (st.settings.orderAssistMode ?? 'auto') === 'auto';
    if (isAutoAssist) {
      setChangeBills(buildAutoChangeBillsForOrder(order));
      autoFilledCashOrderIdRef.current = order.id;
      setDraft(buildSuggestedDraft(order, st.calendar.shift, { pickSeats: true }));
      autoFilledOrderIdRef.current = order.id;
    } else {
      setChangeBills([]);
      const fresh = createInitialDraft(st.calendar.shift);
      setDraft({
        ...fresh,
        returnDateOffsetDays: order.returnDateOffsetDays ?? fresh.returnDateOffsetDays,
        seatDirection: order.seatDirection ?? 'maju',
        targetUpgradeClass:
          order.serviceType === 'upgrade'
            ? order.existingTrainClass === 'Bisnis'
              ? 'Eksekutif'
              : 'Bisnis'
            : 'Bisnis',
      });
    }
    sceneRef.current?.setPrintedTicketVisible(false, false);
    sceneRef.current?.setIdCardOnTray(false);
    sceneRef.current?.setTrayCashVisible(false);
    sceneRef.current?.setQrisState(
      'idle',
      order.paymentMethod === 'qris' ? formatRupiah(order.totalPrice) : 'Rp0',
    );
    sceneRef.current?.spawnPassenger(order.appearance);
  }, []);

  const scheduleNextPassenger = useCallback(
    (baseDelayMs: number) => {
      if (nextSpawnTimerRef.current) {
        window.clearTimeout(nextSpawnTimerRef.current);
      }
      const eventTraffic = stateRef.current.calendar.activeEvent?.trafficMultiplier ?? 1;
      const stationTraffic = stateRef.current.activeStation.trafficMultiplier ?? 1;
      const adjusted = Math.max(1200, Math.round(baseDelayMs / (eventTraffic * stationTraffic)));
      nextSpawnTimerRef.current = window.setTimeout(() => {
        setWaitingForQueueCall(false);
        setQueueCounter((c) => c + 1);
        spawnNextPassenger();
      }, adjusted);
    },
    [spawnNextPassenger],
  );

  const handleCallNextPassenger = useCallback(() => {
    const st = stateRef.current;
    if (
      st.screen !== 'playing' ||
      st.activeOrder ||
      st.isPassengerLeaving ||
      st.isOnBreak ||
      shiftEndedPendingRef.current
    ) {
      return;
    }
    if (nextSpawnTimerRef.current) {
      window.clearTimeout(nextSpawnTimerRef.current);
      nextSpawnTimerRef.current = null;
    }
    soundEngine.unlock();
    soundEngine.playQueueBell();
    triggerHaptic('tap');
    sceneRef.current?.triggerQueueBellAnim();
    setWaitingForQueueCall(false);
    setQueueCounter((c) => c + 1);
    spawnNextPassenger();
  }, [spawnNextPassenger]);

  const finalizeShift = useCallback(() => {
    clearTimers();
    shiftEndedPendingRef.current = false;
    setActiveOrder(null);
    setPassengerAtWindow(false);
    setIsPassengerLeaving(false);
    setPrintedDraft(null);
    setTicketStamped(false);
    setChangeBills([]);
    setQrisStatus('idle');
    setIdCardOpen(false);
    setUvActive(false);
    setActiveIncident(null);
    setMonitorRebooting(false);
    setRebootProgress(0);
    setActiveVisitor(null);
    setLostPerson(null);
    setActiveQuiz(null);
    setStaffChat(null);
    setRatingBoardOpen(false);
    setIsOnBreak(false);
    setActiveFoodStall(null);
    setTtsOpen(false);
    setClosingBalanceOpen(false);
    setCheatSheetOpen(false);
    setStickyNoteOpen(false);
    setFailedTicketOnDesk(false);
    setTrainWaveAvailable(false);
    setCalculatorOpen(false);
    setActivePreset('front');
    sceneRef.current?.setJoystickInput(0, 0);
    sceneRef.current?.setBreakMode(false);
    sceneRef.current?.setCameraPreset('front');
    sceneRef.current?.setCashDrawerOpen(false);
    sceneRef.current?.setPrintedTicketVisible(false);
    sceneRef.current?.setIdCardOnTray(false);
    sceneRef.current?.setPowerMode('normal');
    sceneRef.current?.setPlatformOutage(false);
    sceneRef.current?.clearPassenger();

    setScreen('shift_summary');
    soundEngine.playStationBell();

    const avgAcc =
      shiftStats.passengersServed > 0
        ? Math.round(shiftStats.accuracySum / shiftStats.passengersServed)
        : 100;

    const nextDay = advanceToNextDay(year, dayOfYear);
    const { map: nextModsMap } = ensureYearModifiers(yearlyModifiers, nextDay.year);
    const nextMonthInfo = getCalendarInfo(nextDay.year, nextDay.dayOfYear, nextModsMap[nextDay.year]);

    const nextTotalShifts = totalShiftsCompleted + 1;
    const nextTotalAccSum = totalAccuracySum + avgAcc;
    const globalAvgAcc = Math.round(nextTotalAccSum / nextTotalShifts);
    const newRank = evaluateRank(nextTotalShifts, globalAvgAcc);

    const updatedMonthly: MonthlyProgress = {
      ...monthlyProgress,
      shiftsCompleted: monthlyProgress.shiftsCompleted + 1,
      accuracySum: monthlyProgress.accuracySum + avgAcc,
      overtimeEventShifts:
        monthlyProgress.overtimeEventShifts +
        (calendar.activeEvent && calendar.activeEvent.priceModifierPercent !== 0 ? 1 : 0),
      ticketsSold: monthlyProgress.ticketsSold + shiftStats.ticketsSold,
    };

    let generatedPayslip: PayslipData | null = null;
    let updatedPersonalBalance = personalBalance;
    let savedMonthly = updatedMonthly;

    const updatedJournal: JournalStats = {
      ...journalStats,
      weatherCounts: {
        ...journalStats.weatherCounts,
        [currentWeather]: (journalStats.weatherCounts[currentWeather] ?? 0) + 1,
      },
      perfectShifts:
        journalStats.perfectShifts + (avgAcc === 100 && shiftStats.passengersServed > 0 ? 1 : 0),
      mudikShifts:
        journalStats.mudikShifts +
        (calendar.activeEvent && calendar.activeEvent.priceModifierPercent > 0 ? 1 : 0),
      lostFoundReturned: journalStats.lostFoundReturned + shiftStats.lostItemsReturnedThisShift,
      regularsServed: journalStats.regularsServed + shiftStats.regularsServedThisShift,
      specialEventsExperienced:
        (journalStats.specialEventsExperienced ?? 0) + (specialEvent ? 1 : 0),
      monthHadChangeError: journalStats.monthHadChangeError || shiftStats.changeErrorThisShift,
      lastTrackedMonth: nextMonthInfo.month,
    };

    let nextSavingsAccount = savingsAccount;
    let nextMBankingTxns = mbankingTxns;
    if (nextDay.monthChanged) {
      if (!updatedJournal.monthHadChangeError && updatedMonthly.shiftsCompleted > 0) {
        updatedJournal.flawlessChangeMonths += 1;
      }
      updatedJournal.monthHadChangeError = false;
      const interestRes = applyMonthlyInterest(savingsAccount, nextMonthInfo.month);
      nextSavingsAccount = interestRes.nextAccount;
      const lebaranMonth = getCalendarInfo(
        year,
        activeYearModifiers.lebaranDayOfYear,
        activeYearModifiers,
      ).month;
      const closingAccurateCount = closingBalanceHistory.filter((c) => c.accurate).length;
      generatedPayslip = {
        ...calculateMonthlyPayslip(
          updatedMonthly,
          careerRank,
          newRank,
          ownedItems.includes('ergo_chair'),
          {
            stationId: activeStationId,
            stationName: activeStation.name,
            isLebaranMonth: calendar.month === lebaranMonth,
            closingAccurateCount,
          },
        ),
        savingsInterestEarned: interestRes.interestEarned,
      };
      updatedPersonalBalance += generatedPayslip.totalPay;
      nextMBankingTxns = appendMBankingTxn(mbankingTxns, {
        title: `Gaji Bulanan (${calendar.monthName})`,
        amount: generatedPayslip.totalPay,
        kind: 'in',
        dateLabel: formatShortDate(calendar),
        category: 'gaji',
      });
      soundEngine.playSalaryChime();
      savedMonthly = createEmptyMonthlyProgress(nextMonthInfo.year, nextMonthInfo.month);
    }

    const weekNumber = Math.max(1, Math.ceil(dayOfYear / 7));
    const newReview = generateWeeklyReview(
      weekNumber,
      avgAcc,
      shiftStats.catFedThisShift ?? 0,
      mood,
    );
    const updatedReviews = [...weeklyReviews.slice(-19), newReview];
    soundEngine.playReviewPing();

    const nextAchievements = evaluateUnlockedAchievements({
      totalShiftsCompleted: nextTotalShifts,
      totalTicketsSold,
      careerRank: newRank,
      journalStats: updatedJournal,
      alreadyUnlocked: unlockedAchievements,
    });
    const nextMiniatures = evaluateUnlockedMiniatures(
      newRank,
      nextAchievements,
      unlockedMiniatures,
    );

    // Phase 8: Yearly Wrapped accumulator & year rollover
    const shiftRouteCounts: Record<string, number> = { ...yearlyAccumulator.routeCounts };
    for (const tx of shiftStats.transactions) {
      const code = STATIONS.find((s) => s.name === tx.destinationName)?.code;
      if (code) {
        shiftRouteCounts[code] = (shiftRouteCounts[code] ?? 0) + 1;
      }
    }
    const isNewBusiest = shiftStats.passengersServed >= yearlyAccumulator.busiestDayServed;
    const accumulatedYear: YearlyTotalsAccumulator = {
      passengersServed: yearlyAccumulator.passengersServed + shiftStats.passengersServed,
      ticketsSold: yearlyAccumulator.ticketsSold + shiftStats.ticketsSold,
      revenue: yearlyAccumulator.revenue + shiftStats.revenue,
      incidentsHandled:
        yearlyAccumulator.incidentsHandled + (shiftStats.incidentsHandledThisShift ?? 0),
      counterfeitsCaught:
        yearlyAccumulator.counterfeitsCaught + (shiftStats.counterfeitCaughtThisShift ?? 0),
      salaryEarned: yearlyAccumulator.salaryEarned + (generatedPayslip?.totalPay ?? 0),
      busiestDay: isNewBusiest ? dayOfYear : yearlyAccumulator.busiestDay,
      busiestDayServed: isNewBusiest
        ? shiftStats.passengersServed
        : yearlyAccumulator.busiestDayServed,
      busiestLabel: isNewBusiest
        ? specialEvent?.title ?? calendar.activeEvent?.name ?? 'Operasional Reguler'
        : yearlyAccumulator.busiestLabel,
      routeCounts: shiftRouteCounts,
    };

    let nextWrappedHistory = yearlyWrappedHistory;
    let nextYearlyAcc = accumulatedYear;
    if (nextDay.year > year) {
      const wrapped = buildYearlyWrapped(
        year,
        accumulatedYear,
        updatedPersonalBalance + nextSavingsAccount.balance,
      );
      nextWrappedHistory = [...yearlyWrappedHistory.slice(-9), wrapped];
      nextYearlyAcc = createEmptyYearlyAccumulator();
      setWrappedModalData(wrapped);
    }

    const activeGoalTarget =
      SAVINGS_GOALS.find((g) => g.id === savingsGoalId)?.targetAmount ??
      SAVINGS_GOALS[0].targetAmount;
    if (
      !endlessMode &&
      isLegacyEligible(newRank, updatedPersonalBalance + nextSavingsAccount.balance, activeGoalTarget)
    ) {
      setLegacyOpen(true);
    }

    setYearlyModifiers(nextModsMap);
    setTotalShiftsCompleted(nextTotalShifts);
    setTotalAccuracySum(nextTotalAccSum);
    setCareerRank(newRank);
    setMonthlyProgress(savedMonthly);
    setPersonalBalance(updatedPersonalBalance);
    setMBankingTxns(nextMBankingTxns);
    setSavingsAccount(nextSavingsAccount);
    setJournalStats(updatedJournal);
    setUnlockedAchievements(nextAchievements);
    setUnlockedMiniatures(nextMiniatures);
    setWeeklyReviews(updatedReviews);
    setYearlyWrappedHistory(nextWrappedHistory);
    setYearlyAccumulator(nextYearlyAcc);
    setPendingPayslip(generatedPayslip);
    setIsResting(false);
    sceneRef.current?.setRestSignVisible(false);

    const shiftDateLabel = formatShortDate(calendar);
    const nextFinalRecords: PersonalRecords = {
      ...personalRecords,
      maxPassengersInShift:
        shiftStats.passengersServed > personalRecords.maxPassengersInShift
          ? shiftStats.passengersServed
          : personalRecords.maxPassengersInShift,
      maxPassengersDate:
        shiftStats.passengersServed > personalRecords.maxPassengersInShift
          ? shiftDateLabel
          : personalRecords.maxPassengersDate,
      highestPersonalBalance: Math.max(
        personalRecords.highestPersonalBalance,
        updatedPersonalBalance,
      ),
      highestBalanceDate:
        updatedPersonalBalance > personalRecords.highestPersonalBalance
          ? shiftDateLabel
          : personalRecords.highestBalanceDate,
      longestServiceDays: Math.max(personalRecords.longestServiceDays, nextTotalShifts),
    };

    const nextSave: SaveData = {
      version: 8,
      year: nextDay.year,
      dayOfYear: nextDay.dayOfYear,
      balance,
      personalBalance: updatedPersonalBalance,
      totalPassengersServed,
      totalTicketsSold,
      totalShiftsCompleted: nextTotalShifts,
      totalAccuracySum: nextTotalAccSum,
      careerRank: newRank,
      monthlyProgress: savedMonthly,
      yearlyModifiers: nextModsMap,
      ownedItems,
      savingsGoalId,
      activeStationId,
      mood,
      hunger,
      thirst,
      regularRelations,
      lostFoundHistory,
      journalStats: updatedJournal,
      unlockedAchievements: nextAchievements,
      lastShiftSummary: {
        year,
        dayOfYear,
        shift: calendar.shift,
        passengersServed: shiftStats.passengersServed,
        revenue: shiftStats.revenue,
        avgAccuracy: avgAcc,
      },
      settings,
      staffRelations,
      paperRollReserve,
      inspectionHistory,
      catFeedCount,
      quizScore,
      weeklyReviews: updatedReviews,
      staffLogNotes,
      customization,
      snackStock,
      activeDeskSnack,
      unlockedMiniatures: nextMiniatures,
      photoAlbum,
      savingsAccount: nextSavingsAccount,
      rushHourBest,
      yearlyWrappedHistory: nextWrappedHistory,
      legacyHistory,
      legacyCount,
      endlessMode,
      yearlyAccumulator: nextYearlyAcc,
      staffGroupReplies,
      mbankingTxns: nextMBankingTxns,
      monthlyBills,
      crosswordState,
      preferredPhotoFilter,
      toneStats,
      stickyNoteText,
      wallLightOn,
      closingBalanceHistory,
      stampInkLevel,
      lockerItems,
      quickInquiryCount,
      sleepingWokenCount,
      collectedGreetingCards,
      windowBlindClosed,
      platformSafetyReports,
      hasCompletedTutorial,
      staffName,
      ownedTrinkets,
      activeTrinketId,
      deskSlots,
      deskPresets,
      trinketState,
      ownedLockerCollectibles,
      equippedHelmetColor,
      outdoorNoticeText,
      redeemedCodes,
      breakFoodVouchers,
      deliveryVouchers,
      hasUsedFreeRename,
      personalRecords: nextFinalRecords,
    };
    setPersonalRecords(nextFinalRecords);
    writeSaveData(nextSave);
    setSavedData(nextSave);
  }, [
    activeDeskSnack,
    activeStation,
    activeStationId,
    activeYearModifiers,
    balance,
    calendar,
    careerRank,
    catFeedCount,
    clearTimers,
    closingBalanceHistory,
    collectedGreetingCards,
    crosswordState,
    currentWeather,
    customization,
    dayOfYear,
    inspectionHistory,
    journalStats,
    lockerItems,
    lostFoundHistory,
    mbankingTxns,
    monthlyBills,
    monthlyProgress,
    mood,
    hunger,
    thirst,
    ownedItems,
    paperRollReserve,
    personalBalance,
    photoAlbum,
    platformSafetyReports,
    preferredPhotoFilter,
    quickInquiryCount,
    quizScore,
    regularRelations,
    savingsAccount,
    savingsGoalId,
    settings,
    shiftStats.accuracySum,
    shiftStats.catFedThisShift,
    shiftStats.changeErrorThisShift,
    shiftStats.lostItemsReturnedThisShift,
    shiftStats.passengersServed,
    shiftStats.regularsServedThisShift,
    shiftStats.revenue,
    shiftStats.ticketsSold,
    sleepingWokenCount,
    snackStock,
    staffGroupReplies,
    staffLogNotes,
    staffRelations,
    stampInkLevel,
    stickyNoteText,
    toneStats,
    totalAccuracySum,
    totalPassengersServed,
    totalShiftsCompleted,
    totalTicketsSold,
    unlockedAchievements,
    unlockedMiniatures,
    deskPresets,
    deskSlots,
    wallLightOn,
    weeklyReviews,
    windowBlindClosed,
    year,
    yearlyAccumulator,
    yearlyModifiers,
    yearlyWrappedHistory,
    endlessMode,
    legacyCount,
    legacyHistory,
    rushHourBest,
    shiftStats.counterfeitCaughtThisShift,
    shiftStats.incidentsHandledThisShift,
    shiftStats.transactions,
    specialEvent,
    hasCompletedTutorial,
    staffName,
    ownedTrinkets,
    activeTrinketId,
    trinketState,
    ownedLockerCollectibles,
    equippedHelmetColor,
    outdoorNoticeText,
    redeemedCodes,
    breakFoodVouchers,
    deliveryVouchers,
    hasUsedFreeRename,
    personalRecords,
  ]);

  const stampRef = useRef(handleStampTicket);
  stampRef.current = handleStampTicket;
  const presetRef = useRef(handleSelectPreset);
  presetRef.current = handleSelectPreset;
  const scheduleNextRef = useRef(scheduleNextPassenger);
  scheduleNextRef.current = scheduleNextPassenger;
  const finalizeRef = useRef(finalizeShift);
  finalizeRef.current = finalizeShift;
  const startBreakRef = useRef(handleStartBreak);
  startBreakRef.current = handleStartBreak;
  const exitBreakRef = useRef(handleExitBreak);
  exitBreakRef.current = handleExitBreak;
  const callNextRef = useRef(handleCallNextPassenger);
  callNextRef.current = handleCallNextPassenger;
  const announceLostPersonRef = useRef<() => void>(() => {});

  // Mount Three.js scene once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const handleDeskSlotClick = (slotId: DeskSlotId) => {
      if (stateRef.current.screen !== 'playing' || stateRef.current.anyModalOpen) return;
      soundEngine.unlock();
      if (stateRef.current.arrangeMode) {
        soundEngine.playWoodTap(1.15);
        setSelectedSlotId(slotId);
        return;
      }
      const itemId = stateRef.current.deskSlots[slotId]?.itemId;
      if (!itemId) return;
      if (
        itemId === 'trinket_maneki' ||
        itemId === 'trinket_signal' ||
        itemId === 'trinket_sunflower'
      ) {
        soundEngine.playTrinketFidget();
      } else if (itemId === 'trinket_piggy') {
        soundEngine.playCoinKrincing();
      } else if (itemId === 'trinket_candy') {
        soundEngine.playCandyCrinkle();
      } else if (itemId === 'trinket_fan') {
        soundEngine.playWindBreeze();
      } else {
        soundEngine.playClick();
      }
      sceneRef.current?.triggerSlotInteraction(slotId);
      const def = DESK_TRINKETS.find((t) => t.id === itemId);
      if (def && def.moodBonus) {
        const nextMood = clampMood(stateRef.current.mood + def.moodBonus);
        setMood(nextMood);
        persistCurrentSave({ mood: nextMood });
        showFeedback(def.name, `${def.description} (+${def.moodBonus} mood)`);
      } else if (def) {
        showFeedback(def.name, def.description);
      }
    };

    const controller = createStationScene(mount, calendar, {
      onObjectHover: (target: InteractiveTarget | null) => {
        if (stateRef.current.screen !== 'playing' || stateRef.current.anyModalOpen) return;
        if (!target) return;
        showDeskTooltip(target);
      },
      onFootstep: () => {
        soundEngine.playFootstep();
      },
      onFlapTick: () => {
        if (stateRef.current.screen === 'playing') {
          soundEngine.playFlapTick();
        }
      },
      onTrainDeparting: () => {
        if (stateRef.current.screen === 'playing' && !stateRef.current.anyModalOpen) {
          soundEngine.playTrainDepartureSequence();
        }
      },
      onTrainWaveOpportunity: () => {
        if (stateRef.current.screen === 'playing' && !stateRef.current.anyModalOpen) {
          soundEngine.playTrainWaveHorn();
          setTrainWaveAvailable(true);
        }
      },
      onOutdoorTrainPass: () => {
        if (
          stateRef.current.screen === 'playing' &&
          stateRef.current.isOnBreak &&
          !stateRef.current.anyModalOpen
        ) {
          soundEngine.playOutdoorPassingTrain();
        }
      },
      onBaksoTing: () => {
        if (
          stateRef.current.screen === 'playing' &&
          stateRef.current.isOnBreak &&
          !stateRef.current.anyModalOpen
        ) {
          soundEngine.playBaksoBowlTing();
        }
      },
      onRoadVehiclePass: (kind) => {
        if (
          stateRef.current.screen === 'playing' &&
          stateRef.current.isOnBreak &&
          !stateRef.current.anyModalOpen
        ) {
          soundEngine.playRoadVehiclePass(kind);
        }
      },
      onCashDrawerClosed: () => {
        soundEngine.playDrawerCloseThud();
        triggerHaptic('drawer_close');
        sceneRef.current?.triggerCameraDip(0.6);
      },
      onCameraPresetChanged: () => {
        soundEngine.playChairSqueak();
      },
      onCameraInteract: () => {
        if (
          stateRef.current.screen === 'playing' &&
          !stateRef.current.isOnBreak &&
          !stateRef.current.anyModalOpen &&
          stateRef.current.tutorialStepIndex === 0 &&
          !tutorialInteractTriggeredRef.current
        ) {
          tutorialInteractTriggeredRef.current = true;
          if (tutorialAutoTimerRef.current) {
            window.clearTimeout(tutorialAutoTimerRef.current);
          }
          tutorialAutoTimerRef.current = window.setTimeout(() => {
            tutorialAutoTimerRef.current = null;
            setTutorialStepIndex((prev) => (prev === 0 ? 1 : prev));
          }, 420);
        }
      },
      onObjectClick: (target: InteractiveTarget) => {
        if (stateRef.current.screen !== 'playing' || stateRef.current.anyModalOpen) return;
        showDeskTooltip(target);
        if (target === 'stall_jajan') {
          soundEngine.unlock();
          soundEngine.playClick();
          setActiveFoodStall('jajan');
          return;
        }
        if (target === 'stall_makan') {
          soundEngine.unlock();
          soundEngine.playClick();
          setActiveFoodStall('makan');
          return;
        }
        if (target === 'stall_bakso') {
          soundEngine.unlock();
          soundEngine.playClick();
          setActiveFoodStall('bakso');
          return;
        }
        if (target === 'stall_kelapa') {
          soundEngine.unlock();
          soundEngine.playClick();
          setActiveFoodStall('kelapa');
          return;
        }
        if (target === 'desk_trinket') {
          const placedSlotId = DESK_SLOT_IDS.find((id) =>
            Boolean(stateRef.current.deskSlots[id]?.itemId),
          );
          if (!placedSlotId) return;
          handleDeskSlotClick(placedSlotId);
          return;
        }
        if (target === 'return_door') {
          exitBreakRef.current(false);
          return;
        }
        if (target === 'checkin_kiosk') {
          soundEngine.unlock();
          soundEngine.playTicketPrint();
          showFeedback(
            'Mesin Check-in Mandiri',
            'Penumpang cetak boarding pass dari kode booking di sini agar antrean loket lebih ringan.',
          );
          return;
        }
        if (target === 'route_map_board') {
          soundEngine.unlock();
          soundEngine.playPaperRustle();
          setCheatSheetOpen(true);
          return;
        }
        if (target === 'outdoor_notice_board') {
          soundEngine.unlock();
          soundEngine.playClick();
          setOutdoorNoticeOpen(true);
          return;
        }
        if (target === 'rest_bench' || target === 'roadside_bench') {
          soundEngine.unlock();
          soundEngine.playClick();
          const seatType: 'courtyard' | 'roadside' =
            target === 'roadside_bench' ? 'roadside' : 'courtyard';
          setIsSeatedOutdoor((prev) => {
            const next = prev && activeSeatRef.current === seatType ? false : true;
            activeSeatRef.current = seatType;
            sceneRef.current?.setSeatedOutdoor(next, seatType);
            if (next) {
              setMood((m) => clampMood(m + 8));
              showFeedback(
                seatType === 'roadside'
                  ? 'Duduk di Bangku Pinggir Jalan'
                  : 'Duduk Santai di Bangku',
                seatType === 'roadside'
                  ? 'Santai menonton angkot & motor lalu lalang sambil rehat (+8 mood).'
                  : 'Rehat sejenak menikmati suasana pelataran stasiun (+8 mood).',
              );
            }
            return next;
          });
          return;
        }
        if (target === 'ojek_driver' || target === 'parking_guard') {
          soundEngine.unlock();
          soundEngine.playClick();
          const now = Date.now();
          const weather = stateRef.current.currentWeather;
          const isGuard = target === 'parking_guard';
          const guardLines =
            weather === 'hujan'
              ? [
                  'Hati-hati licin ya, Mas/Mbak! Zebra cross agak basah habis hujan.',
                  'Lampu kuning sudah saya nyalakan, kendaraan pada pelan-pelan lewat.',
                  'Ngopi dulu biar hangat, parkiran aman saya pantau!',
                ]
              : [
                  'Pagi/sore begini parkiran penuh terus. Semangat jaga loketnya!',
                  'Kalau mau istirahat nyebrang, tunggu lampu kuning & zebra cross kosong ya.',
                  'Alhamdulillah hari ini lalu lintas tertib, penumpang juga ramai.',
                ];
          const ojekLines =
            weather === 'hujan'
              ? [
                  'Wah hujan turun, sedia jas hujan dulu deh. Selamat istirahat!',
                  'Biasanya habis hujan penumpang stasiun langsung rame nyari ojek nih.',
                  'Enak banget ya makan bakso panas Pak Min cuaca dingin begini.',
                ]
              : weather === 'mendung'
                ? [
                    'Langit agak mendung, semoga sempat narik beberapa penumpang sebelum hujan.',
                    'Mampir dulu nggak apa-apa, sambil ngobrol nunggu kereta masuk.',
                    'Parkiran stasiun kelihatan rapi banget hari ini!',
                  ]
                : [
                    'Panas terik gini paling mantap minum Es Kelapa Muda di ujung selasar!',
                    'Monggo istirahat dulu, Mas/Mbak. Angkot dari arah timur lancar jaya.',
                    'Habis shift kalau butuh ojek ke arah kota, pangkalan kami siap!',
                  ];
          const pool = isGuard ? guardLines : ojekLines;
          const line = pool[Math.floor(Math.random() * pool.length)];
          setOutdoorDialogue({
            speaker: isGuard ? 'Pak Slamet' : 'Kang Asep',
            role: isGuard ? 'Satpam & Penjaga Parkir' : 'Abang Ojek Pangkalan',
            text: line,
          });
          if (outdoorDialogueTimerRef.current) {
            window.clearTimeout(outdoorDialogueTimerRef.current);
          }
          outdoorDialogueTimerRef.current = window.setTimeout(() => {
            setOutdoorDialogue(null);
            outdoorDialogueTimerRef.current = null;
          }, 6800);
          const lastBonus = outdoorChatCooldownRef.current[target] ?? 0;
          if (now - lastBonus > 20000) {
            outdoorChatCooldownRef.current[target] = now;
            setMood((m) => clampMood(m + 4));
            showFeedback(
              isGuard ? 'Obrolan Hangat · Pak Slamet' : 'Obrolan Hangat · Kang Asep',
              'Suasana sekitar stasiun terasa makin akrab (+4 mood).',
            );
          }
          return;
        }
        if (target === 'outdoor_cat') {
          soundEngine.unlock();
          soundEngine.playCatMeow();
          sceneRef.current?.triggerOutdoorCatHappy();
          const now = Date.now();
          const carried = carriedOutdoorFoodRef.current;
          if (carried && now - carried.at < 120000) {
            carriedOutdoorFoodRef.current = null;
            setMood((m) => clampMood(m + 12));
            setOutdoorDialogue({
              speaker: 'Oyen Gerobak',
              role: 'Kucing Kampung Stasiun',
              text: `Meong~! Senang banget dikasih sedikit ${carried.name}!`,
            });
            showFeedback(
              'Berbagi ke Kucing Kampung',
              `Oyen melompat senang mencicipi sisa ${carried.name} (+12 mood).`,
            );
          } else if (now - outdoorCatCooldownRef.current > 20000) {
            outdoorCatCooldownRef.current = now;
            setMood((m) => clampMood(m + 4));
            setOutdoorDialogue({
              speaker: 'Oyen Gerobak',
              role: 'Kucing Kampung Stasiun',
              text: 'Meong~ Kalau habis beli bakso atau cilok, bagi sedikit ya!',
            });
            showFeedback('Kucing Kampung Menggeliat', 'Elusan lembut bikin suasana makin adem (+4 mood).');
          } else {
            setOutdoorDialogue({
              speaker: 'Oyen Gerobak',
              role: 'Kucing Kampung Stasiun',
              text: 'Prrr... meong~!',
            });
          }
          if (outdoorDialogueTimerRef.current) {
            window.clearTimeout(outdoorDialogueTimerRef.current);
          }
          outdoorDialogueTimerRef.current = window.setTimeout(() => {
            setOutdoorDialogue(null);
            outdoorDialogueTimerRef.current = null;
          }, 5500);
          return;
        }
        if (stateRef.current.isOnBreak) return;
        if (target === 'back_door') {
          startBreakRef.current();
          return;
        }
        if (target === 'personal_locker') {
          const now = performance.now();
          if (now < lockerCooldownRef.current || stateRef.current.anyModalOpen) return;
          lockerCooldownRef.current = now + 400;
          soundEngine.unlock();
          soundEngine.playClick();
          setLockerOpen(true);
          return;
        }
        if (target === 'ink_bottle') {
          soundEngine.unlock();
          soundEngine.playInkRefill();
          sceneRef.current?.triggerInkRefillAnim();
          setStampInkLevel(20);
          persistCurrentSave({ stampInkLevel: 20 });
          showFeedback(
            'Tinta Stempel Diisi Ulang',
            'Bantal stempel kembali pekat & siap pakai.',
          );
          return;
        }
        if (target === 'calendar') {
          soundEngine.playClick();
          sceneRef.current?.triggerCalendarWobble();
          setCalendarOpen(true);
          return;
        }
        if (target === 'wall_clock') {
          soundEngine.unlock();
          soundEngine.playClockTick();
          sceneRef.current?.triggerClockWobble();
          showFeedback('Jam Stasiun', `Waktu operasional: ${formatClockTime(stateRef.current.currentMinutes)} WIB.`);
          return;
        }
        if (target === 'click_pen') {
          soundEngine.unlock();
          soundEngine.playPenClick();
          sceneRef.current?.triggerPenClick();
          triggerHaptic('tap');
          return;
        }
        if (target === 'queue_bell') {
          if (
            !stateRef.current.activeOrder &&
            !stateRef.current.isPassengerLeaving &&
            !shiftEndedPendingRef.current
          ) {
            callNextRef.current();
          } else {
            soundEngine.unlock();
            soundEngine.playQueueBell();
            sceneRef.current?.triggerQueueBellAnim();
          }
          return;
        }
        if (target === 'ht_mute') {
          soundEngine.unlock();
          soundEngine.playClick();
          setHtMuted((prev) => {
            const next = !prev;
            showFeedback(
              next ? 'Statik HT Disenyapkan' : 'Statik HT Aktif',
              next ? 'Suara chirp radio HT dimatikan.' : 'Suara notifikasi radio HT dinyalakan.',
            );
            return next;
          });
          return;
        }
        if (target === 'desk_crumbs') {
          soundEngine.unlock();
          soundEngine.playGlassWipe();
          setDeskCrumbsVisible(false);
          setMood((m) => clampMood(m + 2));
          showFeedback('Meja Bersih', 'Noda kopi & remah camilan sudah dilap rapi (+2 mood).');
          return;
        }
        if (target === 'logbook') {
          soundEngine.unlock();
          soundEngine.playClick();
          setLogbookOpen(true);
          return;
        }
        if (target === 'ht_radio') {
          soundEngine.unlock();
          soundEngine.playHtChirp();
          sceneRef.current?.setHtAlertActive(false);
          setHtOpen(true);
          return;
        }
        if (target === 'mic_button') {
          if (stateRef.current.sleepingPassengerVisible) {
            soundEngine.unlock();
            soundEngine.playPaAnnouncement();
            setSleepingPassengerVisible(false);
            setSleepingWokenCount((prev) => {
              const next = prev + 1;
              persistCurrentSave({ sleepingWokenCount: next });
              return next;
            });
            setMood((m) => clampMood(m + 6));
            showFeedback(
              'Penumpang Dibangunkan',
              'Pengumuman sopan berhasil membangunkan penumpang di bangku peron (+6 mood).',
            );
            return;
          }
          if (stateRef.current.lostPerson && !stateRef.current.lostPerson.announced) {
            announceLostPersonRef.current();
            return;
          }
          soundEngine.unlock();
          soundEngine.playPaAnnouncement();
          const line =
            PA_ANNOUNCEMENTS[Math.floor(Math.random() * PA_ANNOUNCEMENTS.length)];
          showFeedback('Pengumuman Pengeras Suara', line);
          return;
        }
        if (target === 'desk_radio') {
          soundEngine.unlock();
          soundEngine.playClick();
          const cur = stateRef.current.settings;
          const curCh = cur.radioChannel ?? 'akustik';
          // Cycle: OFF -> Akustik -> Lo-Fi Hujan -> Keroncong -> Suara Kereta & Hujan -> OFF
          let nextOn = true;
          let nextCh: RadioChannelId = curCh;
          if (!cur.radioOn) {
            nextOn = true;
            nextCh = 'akustik';
          } else if (curCh === 'kereta_hujan') {
            nextOn = false;
            nextCh = 'akustik';
          } else {
            nextOn = true;
            nextCh = nextRadioChannelId(curCh);
          }
          const nextSettings = { ...cur, radioOn: nextOn, radioChannel: nextCh };
          setSettings(nextSettings);
          soundEngine.setRadioSettings(
            nextSettings.radioOn,
            nextSettings.radioVolume,
            nextSettings.radioChannel,
          );
          sceneRef.current?.setDeskRadioPower(nextSettings.radioOn);
          const ch = getRadioChannel(nextSettings.radioChannel);
          showFeedback(
            nextSettings.radioOn ? `Radio: ${ch.name}` : 'Radio Meja Dimatikan',
            nextSettings.radioOn ? ch.subtitle : 'Suasana ruang loket tenang.',
          );
          return;
        }
        if (target === 'lost_item') {
          const item = stateRef.current.trayLostItem;
          if (!item) return;
          soundEngine.playComplete();
          const rec = createLostItemRecord(
            item.type,
            item.ownerName,
            stateRef.current.calendar.dayOfYear,
            item.ownerId,
            stateRef.current.calendar.year,
          );
          setLostFoundHistory((prev) => [...prev.slice(-19), rec]);
          setTrayLostItem(null);
          sceneRef.current?.setLostItemOnTray(null);
          showFeedback(
            'Disimpan ke Lost & Found',
            `${rec.label} milik ${rec.ownerName} diamankan.`,
          );
          return;
        }
        if (target === 'gift_snack') {
          const gift = stateRef.current.trayGiftLabel;
          if (!gift) return;
          soundEngine.playCoffeeSip();
          setTrayGiftLabel(null);
          sceneRef.current?.setGiftSnackOnTray(false);
          const nextMood = clampMood(stateRef.current.mood + 14);
          const nextHunger = clampNeed(stateRef.current.hunger + 18);
          const nextThirst = clampNeed(stateRef.current.thirst + 8);
          setMood(nextMood);
          setHunger(nextHunger);
          setThirst(nextThirst);
          if (Math.random() < 0.45) setDeskCrumbsVisible(true);
          setJournalStats((j) => ({ ...j, giftsReceived: j.giftsReceived + 1 }));
          persistCurrentSave({ mood: nextMood, hunger: nextHunger, thirst: nextThirst });
          showFeedback(
            `Oleh-oleh: ${gift}`,
            'Catatan pelanggan: "Makasih banyak ya, semangat terus!" (+18% Kenyang, +8% Segar, +14% Mood).',
          );
          return;
        }
        if (target === 'rest_sign') {
          startBreakRef.current();
          return;
        }
        if (target === 'coffee') {
          soundEngine.unlock();
          if (stateRef.current.deskCoffeeFull) {
            soundEngine.playCoffeeSip();
            setDeskCoffeeFull(false);
            setCoffeeWarmth(0);
            sceneRef.current?.triggerCameraDip(0.55);
            if (Math.random() < 0.45) setDeskCrumbsVisible(true);
            const nextMood = clampMood(stateRef.current.mood + 12);
            const nextThirst = clampNeed(stateRef.current.thirst + 30);
            setMood(nextMood);
            setThirst(nextThirst);
            persistCurrentSave({ mood: nextMood, thirst: nextThirst });
            showFeedback(
              'Seruput Kopi/Teh Meja (Gratis)',
              'Segar +30% & Mood +12%! Klik termos di samping gelas untuk seduh ulang gratis.',
            );
          } else {
            soundEngine.playWoodTap(1.1);
            showFeedback(
              'Gelas Kopi/Teh Kosong',
              'Klik Termos Air Panas di meja untuk menyeduh ulang secara gratis.',
              'gentle',
            );
          }
          return;
        }
        if (target === 'water_bottle') {
          soundEngine.unlock();
          soundEngine.playCoffeeSip();
          const nextMood = clampMood(stateRef.current.mood + 5);
          const nextThirst = clampNeed(stateRef.current.thirst + 18);
          setMood(nextMood);
          setThirst(nextThirst);
          persistCurrentSave({ mood: nextMood, thirst: nextThirst });
          showFeedback('Minum Air Putih (Gratis)', 'Tenggorokan segar kembali (+18% Segar, +5% Mood).');
          return;
        }
        if (target === 'newspaper') {
          soundEngine.unlock();
          soundEngine.playPaperRustle();
          setTtsOpen(true);
          return;
        }
        if (target === 'calculator') {
          soundEngine.unlock();
          soundEngine.playClick();
          setCalculatorOpen(true);
          return;
        }
        if (target === 'lanyard_badge') {
          soundEngine.unlock();
          soundEngine.playClick();
          setCustomizeOpen(true);
          return;
        }
        if (target === 'pencil_holder') {
          soundEngine.unlock();
          soundEngine.playPaperRustle();
          setMood((m) => clampMood(m + 3));
          showFeedback('Meja Loket Rapi', 'Alat tulis & klip kertas tertata bersih (+3 mood).');
          return;
        }
        if (target === 'thermos') {
          soundEngine.unlock();
          soundEngine.playPourAndStir();
          const wasEmpty = !stateRef.current.deskCoffeeFull;
          setDeskCoffeeFull(true);
          setCoffeeWarmth(1.0);
          sceneRef.current?.triggerThermosSteam();
          sceneRef.current?.triggerCameraDip(0.6);
          const nextMood = clampMood(stateRef.current.mood + (wasEmpty ? 6 : 4));
          setMood(nextMood);
          persistCurrentSave({ mood: nextMood });
          showFeedback(
            wasEmpty ? 'Seduh Kopi/Teh Gratis' : 'Hangatkan Kopi/Teh (Gratis)',
            wasEmpty
              ? 'Gelas di meja terisi penuh & hangat! Klik gelas kopi/teh untuk minum.'
              : 'Air panas dituang dari termos (+4% Mood). Klik gelas untuk menikmati.',
          );
          return;
        }
        if (target === 'cheat_sheet') {
          soundEngine.unlock();
          soundEngine.playPaperRustle();
          setCheatSheetOpen(true);
          return;
        }
        if (target === 'sticky_note') {
          soundEngine.unlock();
          soundEngine.playClick();
          setStickyNoteOpen(true);
          return;
        }
        if (target === 'wall_switch') {
          soundEngine.unlock();
          soundEngine.playWallSwitch();
          setWallLightOn((prev) => {
            const next = !prev;
            sceneRef.current?.setWallLightOn(next);
            persistCurrentSave({ wallLightOn: next });
            showFeedback(
              next ? 'Lampu Neon Nyala' : 'Lampu Neon Redup',
              next
                ? 'Ruang loket terang kembali.'
                : 'Hanya lampu meja yang menyala — suasana makin cozy.',
            );
            return next;
          });
          return;
        }
        if (target === 'window_blind') {
          soundEngine.unlock();
          soundEngine.playPaperRustle();
          setWindowBlindClosed((prev) => {
            const next = !prev;
            sceneRef.current?.setWindowBlindClosed(next);
            persistCurrentSave({ windowBlindClosed: next });
            showFeedback(
              next ? 'Tirai Jendela Ditutup' : 'Tirai Jendela Dibuka',
              next
                ? 'Silau matahari luar diredam, ruang loket lebih teduh.'
                : 'Cahaya alami stasiun kembali masuk ke ruang loket.',
            );
            return next;
          });
          return;
        }
        if (target === 'waste_bin' || target === 'failed_ticket') {
          soundEngine.unlock();
          if (failedTicketRef.current) {
            soundEngine.playPaperCrumple();
            sceneRef.current?.triggerPaperToss();
            setFailedTicketOnDesk(false);
            setMood((m) => clampMood(m + 3));
            showFeedback('Kertas Dibuang', 'Kertas gagal cetak diremas & masuk tempat sampah (+3 mood).');
          } else {
            soundEngine.playClick();
            showFeedback('Tempat Sampah Bersih', 'Tidak ada kertas gagal cetak di meja.');
          }
          return;
        }
        if (target === 'paper_roll') {
          soundEngine.unlock();
          soundEngine.playPaperRustle();
          if (stateRef.current.paperOut) {
            setHasPickedPaperRoll(true);
            setPrinterLidOpen(true);
            showFeedback(
              stateRef.current.paperRollReserve > 0 ? 'Rol Kertas Diambil' : 'Rol Darurat Diambil',
              'Tutup printer terbuka — klik tutup printer untuk memasang rol baru.',
            );
          } else {
            showFeedback(
              'Stok Kertas Cadangan',
              `Tersedia ${stateRef.current.paperRollReserve} rol cadangan untuk printer tiket.`,
            );
          }
          return;
        }
        if (target === 'printer_lid') {
          soundEngine.unlock();
          soundEngine.playPrinterSnap();
          const st = stateRef.current;
          if (st.paperOut) {
            if (st.hasPickedPaperRoll) {
              setHasPickedPaperRoll(false);
              setPrinterLidOpen(true);
              setPaperRollReserve((r) => Math.max(0, r - 1));
              showFeedback(
                'Rol Kertas Terpasang!',
                'Klik tutup printer sekali lagi untuk mengunci penutup.',
              );
            } else if (st.printerLidOpen) {
              setPrinterLidOpen(false);
              setPaperOut(false);
              printsSinceRefillRef.current = 0;
              showFeedback(
                'Printer Terkunci Siap',
                'Rol kertas baru terpasang rapi & siap mencetak tiket!',
              );
            } else {
              setPrinterLidOpen(true);
              showFeedback(
                'Tutup Printer Dibuka',
                'Klik rol kertas cadangan di meja untuk mengganti.',
              );
            }
          } else {
            setPrinterLidOpen((prev) => !prev);
          }
          return;
        }
        if (target === 'stamp') {
          if (stateRef.current.stampInkLevel === 0) {
            soundEngine.unlock();
            soundEngine.playInkRefill();
            sceneRef.current?.triggerInkRefillAnim();
            setStampInkLevel(20);
            persistCurrentSave({ stampInkLevel: 20 });
            showFeedback(
              'Tinta Stempel Diisi Ulang (100%)',
              'Bantal stempel kembali pekat & siap digunakan.',
            );
            return;
          }
          if (stateRef.current.printedDraft && !stateRef.current.ticketStamped) {
            stampRef.current();
          } else if (stateRef.current.stampInkLevel <= 4) {
            soundEngine.unlock();
            soundEngine.playInkRefill();
            sceneRef.current?.triggerInkRefillAnim();
            setStampInkLevel(20);
            persistCurrentSave({ stampInkLevel: 20 });
            showFeedback(
              'Tinta Stempel Diisi Ulang (100%)',
              'Bantal stempel kembali pekat & siap digunakan.',
            );
          } else {
            showFeedback(
              'Stempel Validasi',
              `Level tinta: ${Math.round((stateRef.current.stampInkLevel / 20) * 100)}%.`,
            );
          }
          return;
        }
        if (target === 'fan') {
          soundEngine.unlock();
          soundEngine.playClick();
          const nextSpeed = (((stateRef.current.fanSpeed + 1) % 4) as FanSpeed);
          setFanSpeed(nextSpeed);
          soundEngine.setFanSpeed(nextSpeed);
          sceneRef.current?.setFanSpeed(nextSpeed);
          showFeedback(
            nextSpeed === 0 ? 'Kipas Angin Dimatikan' : `Kipas Angin Kecepatan ${nextSpeed}`,
            nextSpeed === 0
              ? 'Suasana loket makin tenang.'
              : 'Udara loket terasa lebih sejuk dan nyaman.',
          );
          return;
        }
        if (target === 'wipe_cloth' || target === 'tissue_box') {
          soundEngine.unlock();
          soundEngine.playGlassWipe();
          setWindowSmudge(0);
          setDeskCrumbsVisible(false);
          sceneRef.current?.setWindowSmudge(0);
          setMood((m) => clampMood(m + 4));
          setJournalStats((j) => ({ ...j, glassWipesDone: (j.glassWipesDone ?? 0) + 1 }));
          showFeedback('Kaca & Meja Kinclong', 'Embun kaca dan noda meja sudah dibersihkan.');
          return;
        }
        if (target === 'cleaner') {
          soundEngine.unlock();
          soundEngine.playBroomSweep();
          setMood((m) => clampMood(m + 5));
          setStaffRelations((prev) => ({
            ...prev,
            cleanerAffinity: Math.min(100, prev.cleanerAffinity + 5),
            cleanerGreets: prev.cleanerGreets + 1,
          }));
          setJournalStats((j) => ({
            ...j,
            cleanerGreetings: (j.cleanerGreetings ?? 0) + 1,
          }));
          showFeedback('Sapaan Petugas Kebersihan', pickCleanerGreeting());
          return;
        }
        if (target === 'station_cat') {
          soundEngine.unlock();
          soundEngine.playCatMeow();
          sceneRef.current?.triggerCatHappy();
          const isFeed = catFeedToggleRef.current;
          catFeedToggleRef.current = !catFeedToggleRef.current;
          const boost = getCatMoodBoost(isFeed);
          setMood((m) => clampMood(m + boost));
          if (isFeed) {
            const snack = pickCatSnackLabel();
            setCatFeedCount((c) => c + 1);
            setJournalStats((j) => ({
              ...j,
              catFedCount: (j.catFedCount ?? 0) + 1,
            }));
            setShiftStats((s) => ({
              ...s,
              catFedThisShift: (s.catFedThisShift ?? 0) + 1,
            }));
            showFeedback(
              'Kucing Stasiun Senang!',
              `Kamu memberi ${snack}. Suara dengkuran lembut menambah +${boost} energi.`,
            );
          } else {
            showFeedback(
              'Mengelus Kucing Stasiun',
              `Kucing belang melompat manja di bibir loket (+${boost} energi).`,
            );
          }
          return;
        }
        if (target === 'rating_board') {
          soundEngine.unlock();
          soundEngine.playClick();
          setRatingBoardOpen(true);
          return;
        }
        if (target === 'desk_lamp') {
          soundEngine.unlock();
          soundEngine.playClick();
          const cur = stateRef.current.settings;
          const nextColor = nextDeskLampColorId(cur.deskLampColor);
          const nextSettings = { ...cur, deskLampColor: nextColor };
          setSettings(nextSettings);
          sceneRef.current?.setDeskLampColor(nextColor);
          const preset = getDeskLampPreset(nextColor);
          showFeedback('Lampu Meja', `Warna cahaya diubah ke ${preset.name}.`);
          return;
        }
        if (target === 'desk_snack') {
          const snack = stateRef.current.activeDeskSnack;
          if (!snack) return;
          const def = getSnackDef(snack);
          soundEngine.unlock();
          if (snack === 'teh_manis') {
            soundEngine.playCoffeeSip();
          } else {
            soundEngine.playSnackCrunch();
          }
          const hungerGain = snack === 'roti_bakar' ? 38 : snack === 'gorengan' ? 28 : 0;
          const thirstGain = snack === 'teh_manis' ? 28 : 0;
          const nextMood = clampMood(stateRef.current.mood + def.moodBoost);
          const nextHunger = clampNeed(stateRef.current.hunger + hungerGain);
          const nextThirst = clampNeed(stateRef.current.thirst + thirstGain);
          setMood(nextMood);
          setHunger(nextHunger);
          setThirst(nextThirst);
          if (Math.random() < 0.45) setDeskCrumbsVisible(true);
          setActiveDeskSnack(null);
          sceneRef.current?.setActiveDeskSnack(null);
          setJournalStats((j) => {
            const nextJournal = {
              ...j,
              snacksEnjoyed: (j.snacksEnjoyed ?? 0) + 1,
            };
            persistCurrentSave({
              activeDeskSnack: null,
              mood: nextMood,
              hunger: nextHunger,
              thirst: nextThirst,
              journalStats: nextJournal,
            });
            return nextJournal;
          });
          const snackNeedNote =
            thirstGain > 0
              ? `Segar +${thirstGain}% · Mood +${def.moodBoost}%`
              : `Kenyang +${hungerGain}% · Mood +${def.moodBoost}%`;
          showFeedback(`Menikmati ${def.name}`, `${snackNeedNote}! Suasana kerja makin hangat.`);
          return;
        }
        if (target === 'mini_shelf') {
          soundEngine.unlock();
          soundEngine.playClick();
          setCustomizeOpen(true);
          return;
        }
        presetRef.current(target);
      },
      onDeskSlotClick: handleDeskSlotClick,
      onTrinketStateChange: (nextState: DeskTrinketState) => {
        setTrinketState(nextState);
        persistCurrentSave({ trinketState: nextState });
      },
      onPassengerArrived: () => {
        if (stateRef.current.screen !== 'playing') return;
        setPassengerAtWindow(true);
        soundEngine.playStationBell();
        if (stateRef.current.activeOrder?.idCard) {
          sceneRef.current?.setIdCardOnTray(true);
        }
        if (
          stateRef.current.activeOrder?.paymentMethod === 'tunai' &&
          stateRef.current.activeOrder?.serviceType !== 'refund'
        ) {
          sceneRef.current?.setTrayCashVisible(true, stateRef.current.activeOrder.totalPrice);
          soundEngine.playCashLand();
        }
      },
      onPassengerLeft: () => {
        setActiveOrder(null);
        setPassengerAtWindow(false);
        setIsPassengerLeaving(false);
        sceneRef.current?.setIdCardOnTray(false);
        sceneRef.current?.setTrayCashVisible(false);
        if (shiftEndedPendingRef.current) {
          setClosingBalanceOpen(true);
        } else {
          setWaitingForQueueCall(true);
          scheduleNextRef.current(15000);
        }
      },
    });
    sceneRef.current = controller;

    return () => {
      clearTimers();
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      if (deskTooltipTimerRef.current) {
        window.clearTimeout(deskTooltipTimerRef.current);
      }
      controller.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync audio, haptics, radio, weather, station variant, 3D decor, events, calendar, lighting
  useEffect(() => {
    soundEngine.setVolume(settings.volume);
    soundEngine.setRadioSettings(
      settings.radioOn,
      settings.radioVolume,
      settings.radioChannel ?? 'akustik',
    );
    setHapticsEnabled(settings.hapticsEnabled ?? true);
    sceneRef.current?.setDeskRadioPower(settings.radioOn);
    sceneRef.current?.setDeskLampColor(settings.deskLampColor ?? 'warm');
  }, [
    settings.deskLampColor,
    settings.hapticsEnabled,
    settings.radioChannel,
    settings.radioOn,
    settings.radioVolume,
    settings.volume,
  ]);

  useEffect(() => {
    sceneRef.current?.applyCustomization(customization);
  }, [customization]);

  useEffect(() => {
    sceneRef.current?.setActiveDeskSnack(activeDeskSnack);
  }, [activeDeskSnack]);

  useEffect(() => {
    sceneRef.current?.setPaperLowHighlight(paperOut);
  }, [paperOut]);

  useEffect(() => {
    sceneRef.current?.setBreakUsedVisual(breakUsedThisShift);
  }, [breakUsedThisShift]);

  useEffect(() => {
    sceneRef.current?.setWallLightOn(wallLightOn);
  }, [wallLightOn]);

  useEffect(() => {
    sceneRef.current?.updateStickyNote(stickyNoteText);
  }, [stickyNoteText]);

  useEffect(() => {
    sceneRef.current?.setOutdoorNoticeText(outdoorNoticeText);
  }, [outdoorNoticeText]);

  useEffect(() => {
    sceneRef.current?.setWetFloorSignVisible(wetFloorSignOn);
  }, [wetFloorSignOn]);

  useEffect(() => {
    sceneRef.current?.setFailedTicketVisible(failedTicketOnDesk);
  }, [failedTicketOnDesk]);

  useEffect(() => {
    sceneRef.current?.setGraphicsQuality(settings.graphicsQuality ?? 'normal');
  }, [settings.graphicsQuality]);

  useEffect(() => {
    sceneRef.current?.setVisualMood(settings.visualMood ?? 'cozy');
  }, [settings.visualMood]);

  useEffect(() => {
    sceneRef.current?.setDeskSlots(deskSlots, trinketState, photoAlbum);
  }, [deskSlots, photoAlbum, trinketState]);

  useEffect(() => {
    sceneRef.current?.setArrangeMode(arrangeMode, arrangeMode ? selectedSlotId : null);
  }, [arrangeMode, selectedSlotId]);

  useEffect(() => {
    sceneRef.current?.setStampInkLow(stampInkLevel <= 4);
  }, [stampInkLevel]);

  useEffect(() => {
    sceneRef.current?.setSleepingPassengerVisible(sleepingPassengerVisible);
  }, [sleepingPassengerVisible]);

  useEffect(() => {
    sceneRef.current?.setWindowBlindClosed(windowBlindClosed);
  }, [windowBlindClosed]);

  // Polishing Final sync effects: LED, muffle, HT mute, printer lid, crumbs, coffee warmth, queue, screensaver
  useEffect(() => {
    sceneRef.current?.setBoothStatusLed(screen === 'playing' && !isResting && !isOnBreak);
  }, [isOnBreak, isResting, screen]);

  useEffect(() => {
    soundEngine.setExteriorMuffled(!isOnBreak);
  }, [isOnBreak]);

  useEffect(() => {
    soundEngine.setHtMuted(htMuted);
    sceneRef.current?.setHtMutedVisual(htMuted);
  }, [htMuted]);

  useEffect(() => {
    sceneRef.current?.setPrinterLidOpen(printerLidOpen);
    sceneRef.current?.setPrinterRollHighlight(hasPickedPaperRoll);
    sceneRef.current?.setPrinterRollInstalled(!paperOut || (!hasPickedPaperRoll && printerLidOpen));
  }, [hasPickedPaperRoll, paperOut, printerLidOpen]);

  useEffect(() => {
    sceneRef.current?.setDeskCrumbsVisible(deskCrumbsVisible);
  }, [deskCrumbsVisible]);

  useEffect(() => {
    sceneRef.current?.setCoffeeWarmth(coffeeWarmth);
  }, [coffeeWarmth]);

  useEffect(() => {
    sceneRef.current?.setCoffeeCupFilled(deskCoffeeFull);
  }, [deskCoffeeFull]);

  useEffect(() => {
    const code = `A-${String(queueCounter).padStart(3, '0')}`;
    sceneRef.current?.updateQueueDisplay(code, waitingForQueueCall);
  }, [queueCounter, waitingForQueueCall]);

  useEffect(() => {
    sceneRef.current?.setScreensaverContext(
      Boolean(activeOrder),
      anyModalOpen,
      formatClockTime(currentMinutes),
      activeStation.name,
    );
  }, [activeOrder, activeStation.name, anyModalOpen, currentMinutes]);

  useEffect(() => {
    if (screen !== 'playing' || isOnBreak || !deskCoffeeFull) return;
    const t = window.setInterval(() => {
      setCoffeeWarmth((w) => Math.max(0.02, w - 0.06));
    }, 12000);
    return () => window.clearInterval(t);
  }, [deskCoffeeFull, isOnBreak, screen]);

  useEffect(() => {
    if (screen !== 'playing' || anyModalOpen) {
      setHudHidden(false);
    }
  }, [anyModalOpen, screen]);

  useEffect(() => {
    if (!hudHidden || screen !== 'playing') return;
    let armed = false;
    let downX = 0;
    let downY = 0;
    const rafId = window.requestAnimationFrame(() => {
      armed = true;
    });
    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };
    const onPointerUp = (ev: PointerEvent) => {
      if (!armed) return;
      const dx = ev.clientX - downX;
      const dy = ev.clientY - downY;
      if (dx * dx + dy * dy < 64) {
        soundEngine.playClick();
        setHudHidden(false);
      }
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setHudHidden(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('pointerup', onPointerUp, true);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointerup', onPointerUp, true);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [hudHidden, screen]);

  useEffect(() => {
    if (screen !== 'playing' || anyModalOpen || isOnBreak) return;
    const t = window.setInterval(() => {
      const st = stateRef.current;
      if (st.anyModalOpen || st.isOnBreak) return;
      // Munculkan penumpang tertidur di bangku peron saat sore/malam atau jam sepi
      if (
        !st.sleepingPassengerVisible &&
        (st.currentMinutes >= 15 * 60 || !st.activeOrder) &&
        Math.random() < 0.22
      ) {
        setSleepingPassengerVisible(true);
        showFeedback(
          'Penumpang Tertidur di Peron',
          'Klik tombol mikrofon di meja untuk membangunkannya dengan sopan.',
          'gentle',
        );
      }
      // Sesekali muncul penumpang numpang tanya cepat saat jam tenang
      if (!activeQuickInquiry && !st.activeOrder && Math.random() < 0.28) {
        setActiveQuickInquiry(pickQuickInquiry());
      }
    }, 28000);
    return () => window.clearInterval(t);
  }, [activeQuickInquiry, anyModalOpen, isOnBreak, screen, showFeedback]);

  const failedTicketRef = useRef(failedTicketOnDesk);
  failedTicketRef.current = failedTicketOnDesk;

  useEffect(() => {
    if (!trainWaveAvailable) return;
    const t = window.setTimeout(() => setTrainWaveAvailable(false), 8500);
    return () => window.clearTimeout(t);
  }, [trainWaveAvailable]);

  useEffect(() => {
    sceneRef.current?.setUnlockedMiniatures(unlockedMiniatures);
  }, [unlockedMiniatures]);

  useEffect(() => {
    sceneRef.current?.setDecorations(ownedItems);
  }, [ownedItems]);

  useEffect(() => {
    sceneRef.current?.setStationVariant(activeStationId);
  }, [activeStationId]);

  useEffect(() => {
    sceneRef.current?.setWeather(currentWeather);
    soundEngine.setRainActive(currentWeather === 'hujan');
  }, [currentWeather]);

  useEffect(() => {
    soundEngine.setAmbienceActive(screen === 'playing' && !anyModalOpen);
  }, [anyModalOpen, screen]);

  useEffect(() => {
    sceneRef.current?.setCalendar(calendar);
    sceneRef.current?.setScheduleEvent(calendar.activeEvent);
    sceneRef.current?.setHutRiDecor(Boolean(calendar.activeEvent?.isHutRi));
  }, [calendar]);

  useEffect(() => {
    sceneRef.current?.setTimeOfDay(currentMinutes);
    soundEngine.setTimeOfDay(currentMinutes);
  }, [currentMinutes]);

  useEffect(() => {
    sceneRef.current?.setSpecialEvent(specialEvent?.type ?? 'none');
  }, [specialEvent]);

  // Phase 8: Isolated 3-minute Rush Hour timer (never mutates main career save)
  useEffect(() => {
    if (!rushHourActive || screen !== 'playing' || anyModalOpen) return;
    const timer = window.setInterval(() => {
      setRushHourRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [anyModalOpen, rushHourActive, screen]);

  useEffect(() => {
    if (!rushHourActive || rushHourRemainingSec > 0) return;
    clearTimers();
    const avgAcc =
      rushHourStats.served > 0
        ? Math.round(rushHourStats.accuracySum / rushHourStats.served)
        : 0;
    const score = calculateRushHourScore(rushHourStats.served, avgAcc);
    const nextBest = updateRushHourBest(rushHourBest, score, avgAcc, rushHourStats.served);
    setRushHourActive(false);
    setRushHourBest(nextBest);
    setRushHourLastRun({ score, accuracy: avgAcc, served: rushHourStats.served });
    setActiveOrder(null);
    setPassengerAtWindow(false);
    setIsPassengerLeaving(false);
    setPrintedDraft(null);
    setTicketStamped(false);
    setChangeBills([]);
    setQrisStatus('idle');
    setActivePreset('front');
    sceneRef.current?.setCameraPreset('front');
    sceneRef.current?.clearPassenger();
    setScreen('menu');
    setRushHourOpen(true);
    soundEngine.playStationBell();
    if (savedData) {
      const updated = { ...savedData, rushHourBest: nextBest };
      writeSaveData(updated);
      setSavedData(updated);
    }
  }, [
    clearTimers,
    rushHourActive,
    rushHourBest,
    rushHourRemainingSec,
    rushHourStats.accuracySum,
    rushHourStats.served,
    savedData,
  ]);

  // Sync fan speed & window smudge into 3D scene and audio
  useEffect(() => {
    sceneRef.current?.setFanSpeed(fanSpeed);
    soundEngine.setFanSpeed(fanSpeed);
  }, [fanSpeed]);

  useEffect(() => {
    sceneRef.current?.setWindowSmudge(windowSmudge);
  }, [windowSmudge]);

  // Gradual window smudge build-up, room temperature comfort & hunger/thirst decay loop
  useEffect(() => {
    if (screen !== 'playing' || anyModalOpen || rushHourActive) return;
    const timer = window.setInterval(() => {
      const st = stateRef.current;
      const weather = st.currentWeather;
      const inc = weather === 'hujan' ? 0.045 : weather === 'mendung' ? 0.025 : 0.02;
      setWindowSmudge((prev) => Math.min(0.88, prev + inc));

      const temp = calculateRoomTempC(
        st.currentMinutes,
        weather,
        st.fanSpeed,
      );
      if (isRoomWarm(temp) && st.fanSpeed === 0) {
        setMood((m) => clampMood(m - 1));
      }

      if (!st.isOnBreak && !st.isResting) {
        const isSunnyMidday =
          weather === 'cerah' && st.currentMinutes >= 10 * 60 && st.currentMinutes <= 15 * 60;
        const warmRoom = isRoomWarm(temp);
        hungerDecayAccRef.current += 0.5;
        thirstDecayAccRef.current += isSunnyMidday || warmRoom ? 0.85 : 0.6;

        const hungerDrop = Math.floor(hungerDecayAccRef.current);
        if (hungerDrop > 0) {
          hungerDecayAccRef.current -= hungerDrop;
          setHunger((prev) => clampNeed(prev - hungerDrop));
        }

        const thirstDrop = Math.floor(thirstDecayAccRef.current);
        if (thirstDrop > 0) {
          thirstDecayAccRef.current -= thirstDrop;
          setThirst((prev) => clampNeed(prev - thirstDrop));
        }
      }
    }, 9000);
    return () => window.clearInterval(timer);
  }, [anyModalOpen, rushHourActive, screen]);

  const finishPowerFlicker = useCallback(() => {
    if (powerFlickerTimerRef.current) {
      window.clearTimeout(powerFlickerTimerRef.current);
      powerFlickerTimerRef.current = null;
    }
    if (rebootIntervalRef.current) {
      window.clearInterval(rebootIntervalRef.current);
      rebootIntervalRef.current = null;
    }
    setMonitorRebooting(false);
    setRebootProgress(0);
    sceneRef.current?.setPowerMode('normal');
    setActiveIncident((prev) => (prev?.type === 'power_flicker' ? null : prev));
    setJournalStats((j) => ({ ...j, incidentsHandled: (j.incidentsHandled ?? 0) + 1 }));
    setShiftStats((s) => ({
      ...s,
      incidentsHandledThisShift: (s.incidentsHandledThisShift ?? 0) + 1,
    }));
  }, []);

  const handleRestartMonitor = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playClick();
    finishPowerFlicker();
    showFeedback('Komputer Pulih', 'Lampu utama & sistem tiket kembali normal.');
  }, [finishPowerFlicker, showFeedback]);

  // Occasional HT radio dispatch & calm non-overlapping operational incidents
  useEffect(() => {
    if (screen !== 'playing' || anyModalOpen) return;
    const timer = window.setInterval(() => {
      const st = stateRef.current;
      // Trigger calm Fase 5 operational incident if none is active
      if (!st.activeIncident && Math.random() < 0.42) {
        const inc = createOperationalIncident(st.currentMinutes, st.currentWeather);
        setActiveIncident(inc);
        const dispatchMsg: HtDispatchMessage = {
          id: `HT-INC-${Date.now()}`,
          sender: inc.type === 'platform_outage' ? 'Teknisi Peron' : 'Pusat Kendali',
          channel: 'CH-1 Ops',
          text: inc.detail,
          timeLabel: `${String(Math.floor(st.currentMinutes / 60)).padStart(2, '0')}:${String(
            Math.floor(st.currentMinutes % 60),
          ).padStart(2, '0')}`,
        };
        setHtMessages((prev) => [dispatchMsg, ...prev.slice(0, 7)]);
        sceneRef.current?.setHtAlertActive(true);
        soundEngine.playHtChirp();
        showFeedback(inc.title, inc.detail, 'gentle');

        const durationMs = Math.max(12000, inc.endsAtMs - inc.startedAtMs);
        if (inc.type === 'power_flicker') {
          soundEngine.playEmergencySwitch();
          sceneRef.current?.setPowerMode('flicker');
          setMonitorRebooting(true);
          setRebootProgress(10);
          powerFlickerTimerRef.current = window.setTimeout(() => {
            sceneRef.current?.setPowerMode('emergency');
          }, 1400);
          let pct = 10;
          rebootIntervalRef.current = window.setInterval(() => {
            pct += 15;
            setRebootProgress(pct);
            if (pct >= 100) {
              finishPowerFlicker();
              showFeedback('Listrik Stabil', 'Sistem loket otomatis menyala kembali.');
            }
          }, 1000);
        } else if (inc.type === 'platform_outage') {
          sceneRef.current?.setPlatformOutage(true);
          incidentEndTimerRef.current = window.setTimeout(() => {
            sceneRef.current?.setPlatformOutage(false);
            setActiveIncident(null);
            setJournalStats((j) => ({ ...j, incidentsHandled: (j.incidentsHandled ?? 0) + 1 }));
            setShiftStats((s) => ({
              ...s,
              incidentsHandledThisShift: (s.incidentsHandledThisShift ?? 0) + 1,
            }));
            showFeedback('Lampu Peron Menyala', 'Perbaikan teknis lampu peron selesai.');
          }, durationMs);
        } else {
          incidentEndTimerRef.current = window.setTimeout(() => {
            setActiveIncident(null);
            setJournalStats((j) => ({ ...j, incidentsHandled: (j.incidentsHandled ?? 0) + 1 }));
            setShiftStats((s) => ({
              ...s,
              incidentsHandledThisShift: (s.incidentsHandledThisShift ?? 0) + 1,
            }));
          }, durationMs);
        }
        return;
      }

      if (Math.random() < 0.35) {
        const msg = generateHtDispatch(st.currentMinutes);
        setHtMessages((prev) => [msg, ...prev.slice(0, 7)]);
        sceneRef.current?.setHtAlertActive(true);
        soundEngine.playHtChirp();
        showFeedback(`Radio HT · ${msg.sender}`, 'Klik HT di meja kanan untuk baca pesan.');
      }
    }, 58000);
    return () => window.clearInterval(timer);
  }, [anyModalOpen, finishPowerFlicker, screen, showFeedback]);

  // Sync weekly rating board canvas texture & rotating cat coat
  useEffect(() => {
    const avgStars =
      weeklyReviews.length > 0
        ? weeklyReviews.reduce((acc, r) => acc + r.stars, 0) / weeklyReviews.length
        : 5;
    sceneRef.current?.updateRatingBoard(avgStars, weeklyReviews.length);
  }, [weeklyReviews]);

  // Sync Split-Flap board delay banner with active train_delay incident
  useEffect(() => {
    if (activeIncident?.type === 'train_delay') {
      sceneRef.current?.setScheduleDelay(true, activeIncident.delayMinutes ?? 15);
    } else {
      sceneRef.current?.setScheduleDelay(false);
    }
  }, [activeIncident]);

  // Keep monthly bills aligned with current year/month
  const activeMonthlyBills = useMemo(
    () => normalizeMonthlyBills(monthlyBills, calendar.year, calendar.month),
    [calendar.month, calendar.year, monthlyBills],
  );

  // Dynamic group chat threads based on day/shift/weather/event
  const staffGroupMessages = useMemo(
    () => buildStaffGroupMessages(calendar, currentWeather),
    [calendar, currentWeather],
  );

  // Delivery courier countdown timer (HP Pesan Antar)
  useEffect(() => {
    if (!activeDelivery) return;
    const timer = window.setInterval(() => {
      setActiveDelivery((prev) => {
        if (!prev) return null;
        if (prev.remainingSec <= 1) {
          soundEngine.playSignPackage();
          soundEngine.playComplete();
          setActiveDeskSnack(prev.snackTarget);
          sceneRef.current?.setActiveDeskSnack(prev.snackTarget);
          showFeedback(
            'Pesanan Antar Tiba!',
            `${prev.itemName} diletakkan kurir di meja loket. Klik untuk menikmati!`,
          );
          return null;
        }
        return { ...prev, remainingSec: prev.remainingSec - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeDelivery, showFeedback]);

  useEffect(() => {
    const coats: CatCoat[] = ['orange', 'white', 'black'];
    sceneRef.current?.setCatCoat(coats[dayOfYear % coats.length]);
    sceneRef.current?.setCatVisible(true);
  }, [dayOfYear]);

  const handleStaffChatOption = useCallback(
    (opt: StaffChatOption) => {
      soundEngine.unlock();
      soundEngine.playComplete();
      setMood((m) => clampMood(m + opt.moodDelta));
      setStaffLogNotes((prev) => [...prev.slice(-11), opt.logNote]);
      setStaffRelations((prev) => ({
        ...prev,
        coworkerAffinity: Math.min(100, prev.coworkerAffinity + 6),
        coworkerChats: prev.coworkerChats + 1,
      }));
      setJournalStats((j) => ({
        ...j,
        coworkerChats: (j.coworkerChats ?? 0) + 1,
      }));
      setStaffChat(null);
      showFeedback('Obrolan Rekan Shift', `${opt.reply} (+${opt.moodDelta} Energi)`);
    },
    [showFeedback],
  );

  const handleAcknowledgeVisitor = useCallback(() => {
    if (!activeVisitor) return;
    soundEngine.unlock();
    if (activeVisitor.type === 'courier') {
      const added = activeVisitor.paperRollsAdded ?? 2;
      soundEngine.playSignPackage();
      setPaperRollReserve((prev) => prev + added);
      showFeedback(
        'Paket Diterima',
        `Tanda tangan selesai. Cadangan rol kertas bertambah +${added}.`,
      );
    } else {
      soundEngine.playComplete();
      const record = createInspectionRecord(dayOfYear, activeVisitor);
      setInspectionHistory((prev) => [...prev.slice(-14), record]);
      if (record.passed) {
        if (record.bonusPay > 0) {
          setPersonalBalance((b) => b + record.bonusPay);
        }
        setJournalStats((j) => ({
          ...j,
          inspectionsPassed: (j.inspectionsPassed ?? 0) + 1,
        }));
        setShiftStats((s) => ({
          ...s,
          inspectionsPassedThisShift: (s.inspectionsPassedThisShift ?? 0) + 1,
        }));
        showFeedback(
          'Inspeksi Kepala Stasiun Lulus!',
          `Skor ${record.score}/100 · Bonus apresiasi +${formatRupiah(record.bonusPay)}.`,
        );
      } else {
        showFeedback(
          'Catatan Inspeksi Santai',
          `Skor ${record.score}/100. Sempatkan lap kaca depan saat luang ya.`,
          'gentle',
        );
      }
    }
    setActiveVisitor(null);
  }, [activeVisitor, dayOfYear, showFeedback]);

  const handleAnnounceLostPerson = useCallback(() => {
    const current = stateRef.current.lostPerson;
    if (!current || current.announced) return;
    soundEngine.unlock();
    soundEngine.playPaAnnouncement();
    setLostPerson({ ...current, announced: true });
    showFeedback('Pengumuman Pengeras Suara', current.announcementText);

    if (lostPersonTimerRef.current) {
      window.clearTimeout(lostPersonTimerRef.current);
    }
    lostPersonTimerRef.current = window.setTimeout(() => {
      lostPersonTimerRef.current = null;
      soundEngine.playComplete();
      setMood((m) => clampMood(m + 6));
      setJournalStats((j) => ({
        ...j,
        lostPersonsReunited: (j.lostPersonsReunited ?? 0) + 1,
        priorityPoints: (j.priorityPoints ?? 0) + 15,
      }));
      setShiftStats((s) => ({
        ...s,
        lostPersonsReunitedThisShift: (s.lostPersonsReunitedThisShift ?? 0) + 1,
        priorityPointsThisShift: (s.priorityPointsThisShift ?? 0) + 15,
      }));
      setLostPerson(null);
      showFeedback(
        'Rombongan Kembali Bertemu!',
        `${current.reporterName} sangat berterima kasih atas pengumuman ramahmu (+15 Poin).`,
      );
    }, 5200);
  }, [showFeedback]);

  announceLostPersonRef.current = handleAnnounceLostPerson;

  const handleAnswerQuiz = useCallback(
    (index: number) => {
      if (!activeQuiz) return;
      soundEngine.unlock();
      const correct = index === activeQuiz.correctIndex;
      setJournalStats((j) => ({
        ...j,
        quizAnswered: (j.quizAnswered ?? 0) + 1,
        quizCorrect: (j.quizCorrect ?? 0) + (correct ? 1 : 0),
      }));
      if (correct) {
        soundEngine.playComplete();
        setQuizScore((s) => s + 10);
        setMood((m) => clampMood(m + 4));
        setShiftStats((s) => ({
          ...s,
          quizCorrectThisShift: (s.quizCorrectThisShift ?? 0) + 1,
        }));
        showFeedback('Info Tepat (+10 pt)', activeQuiz.feedbackCorrect);
      } else {
        soundEngine.playClick();
        showFeedback('Terima Kasih Sudah Menjawab', activeQuiz.feedbackGentle, 'gentle');
      }
      setActiveQuiz(null);
    },
    [activeQuiz, showFeedback],
  );

  // Calm non-overlapping station ecosystem event scheduler (Fase 6)
  useEffect(() => {
    if (screen !== 'playing' || anyModalOpen) return;
    const timer = window.setInterval(() => {
      const st = stateRef.current;
      if (st.anyModalOpen || st.isOnBreak || st.activeVisitor || st.lostPerson || st.activeQuiz) return;
      const roll = Math.random();
      if (roll < 0.27) {
        const avgAcc =
          st.shiftStats.passengersServed > 0
            ? Math.round(st.shiftStats.accuracySum / st.shiftStats.passengersServed)
            : 100;
        const visitor = createHeadInspectorVisit({
          windowSmudge: st.windowSmudge,
          mood: st.mood,
          hasLogbookReady: true,
          avgAccuracy: avgAcc,
        });
        setActiveVisitor(visitor);
        soundEngine.playStationBell();
        showFeedback('Kunjungan Kepala Stasiun', `${visitor.name} mampir memeriksa loket.`);
      } else if (roll < 0.54) {
        const courier = createCourierVisit();
        setActiveVisitor(courier);
        soundEngine.playClick();
        showFeedback('Kurir Perlengkapan Tiba', `${courier.name} mengantar rol kertas cadangan.`);
      } else if (roll < 0.77) {
        const report = createLostPersonAnnouncement();
        setLostPerson(report);
        soundEngine.playHtChirp();
        showFeedback(
          'Laporan Kehilangan',
          `${report.reporterName} butuh bantuan pengumuman lewat mikrofon.`,
          'gentle',
        );
      } else {
        const quiz = pickRandomQuiz();
        setActiveQuiz(quiz);
        soundEngine.playClick();
        showFeedback('Tanya Info Stasiun', `${quiz.askerName} meminta info lokal.`);
      }
    }, 68000);
    return () => window.clearInterval(timer);
  }, [anyModalOpen, screen, showFeedback]);

  useEffect(() => {
    const st = getStationByCode(draft.destinationCode);
    const serviceLabel =
      activeOrder?.serviceType === 'topup'
        ? `Top-Up ${formatRupiah(draft.topUpAmount)}`
        : activeOrder?.serviceType === 'refund'
          ? 'Proses Refund'
          : activeOrder?.serviceType === 'upgrade'
            ? `Upgrade ${draft.targetUpgradeClass}`
            : activeOrder?.serviceType === 'reschedule'
              ? `Reschedule ${draft.departureTime}`
              : `${st.name}${
                  draft.tripMode === 'round_trip'
                    ? ' (PP)'
                    : draft.tripMode === 'connecting'
                      ? ' (Terusan)'
                      : ''
                }`;

    const statusText = printedDraft
      ? ticketStamped
        ? 'Tervalidasi'
        : 'Sudah Dicetak · Stempel!'
      : activeOrder && passengerAtWindow
        ? 'Pesanan Menunggu...'
        : 'Siap Melayani';

    sceneRef.current?.setMonitorState({
      destinationName: serviceLabel,
      trainClass: draft.trainClass,
      departureTime: draft.departureTime,
      quantity: draft.quantity,
      statusText,
      eventBadge:
        calendar.activeEvent && calendar.activeEvent.priceModifierPercent !== 0
          ? calendar.activeEvent.badgeLabel
          : null,
    });
  }, [activeOrder, calendar.activeEvent, draft, passengerAtWindow, printedDraft, ticketStamped]);

  // Auto-verify QRIS (faster with qris_turbo upgrade!)
  useEffect(() => {
    if (
      screen !== 'playing' ||
      !activeOrder ||
      !passengerAtWindow ||
      activeOrder.paymentMethod !== 'qris' ||
      activeOrder.serviceType === 'refund' ||
      qrisStatus === 'paid'
    ) {
      return;
    }

    if (activePreset === 'qris' && qrisStatus === 'idle') {
      setQrisStatus('waiting');
      sceneRef.current?.setQrisState('waiting', formatRupiah(activeOrder.totalPrice));
      const baseDelay = ownedItems.includes('qris_turbo') ? 1000 : 2400;
      const slowNetwork = Math.random() < 0.18;
      const delayMs = slowNetwork ? baseDelay + 1700 : baseDelay;
      if (slowNetwork) {
        showFeedback('Jaringan QRIS Sedang Padat', 'Tunggu sebentar, verifikasi sedang diproses.', 'gentle');
      }
      qrisTimerRef.current = window.setTimeout(() => {
        setQrisStatus('paid');
        soundEngine.playQrisPaid();
        triggerHaptic('qris');
        sceneRef.current?.setQrisState('paid', formatRupiah(activeOrder.totalPrice));
        showFeedback('QRIS Diterima', `${formatRupiah(activeOrder.totalPrice)} sudah masuk.`);
      }, delayMs);
    }
  }, [activeOrder, activePreset, ownedItems, passengerAtWindow, qrisStatus, screen, showFeedback]);

  // Clock advancement scaled to 5 / 10 / 15 real-life minutes per shift
  useEffect(() => {
    if (screen !== 'playing' || anyModalOpen || rushHourActive) return;
    const totalShiftMinutes = calendar.shiftEndMinutes - calendar.shiftStartMinutes;
    const shiftDurationSeconds = settings.shiftDurationMinutes * 60;
    const gameMinutesPerSecond = totalShiftMinutes / shiftDurationSeconds;

    const interval = window.setInterval(() => {
      const deltaGameMinutes = gameMinutesPerSecond * 0.5;
      if (stateRef.current.isOnBreak) {
        setBreakRemainingMinutes((prevBreak) => {
          const nextBreak = prevBreak - deltaGameMinutes;
          if (nextBreak <= 0) {
            window.setTimeout(() => exitBreakRef.current(true), 0);
            return 0;
          }
          return nextBreak;
        });
      }
      setCurrentMinutes((prev) => {
        const next = Math.min(calendar.shiftEndMinutes, prev + deltaGameMinutes);
        if (next >= calendar.shiftEndMinutes && !shiftEndedPendingRef.current) {
          shiftEndedPendingRef.current = true;
          if (stateRef.current.isOnBreak) {
            window.setTimeout(() => {
              exitBreakRef.current(true);
              finalizeRef.current();
            }, 0);
          } else if (!stateRef.current.activeOrder) {
            setClosingBalanceOpen(true);
          } else {
            showFeedback(
              'Waktu Shift Selesai',
              'Selesaikan penumpang terakhir di kaca loket.',
              'gentle',
            );
          }
        }
        return next;
      });
    }, 500);

    return () => window.clearInterval(interval);
  }, [
    anyModalOpen,
    calendar.shiftEndMinutes,
    calendar.shiftStartMinutes,
    rushHourActive,
    screen,
    settings.shiftDurationMinutes,
    showFeedback,
  ]);

  // Desktop shortcuts (1-4 camera snap, Esc back to front)
  useEffect(() => {
    if (screen !== 'playing' || anyModalOpen || isOnBreak) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === '1' || e.key === 'Escape') handleSelectPreset('front');
      if (e.key === '2') handleSelectPreset('monitor');
      if (e.key === '3') handleSelectPreset('cash_drawer');
      if (e.key === '4') handleSelectPreset('qris');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anyModalOpen, handleSelectPreset, isOnBreak, screen]);

  const startShift = useCallback(
    (
      targetYear: number,
      targetDayOfYear: number,
      nextBalance: number,
      nextServed: number,
      nextTickets: number,
      nextSettings: GameSettings,
      modsMap: Record<number, YearlyEventModifiers>,
      tutorialCompletedOverride?: boolean,
    ) => {
      clearTimers();
      shiftEndedPendingRef.current = false;
      const ensured = ensureYearModifiers(modsMap, targetYear);
      const cal = getCalendarInfo(targetYear, targetDayOfYear, ensured.modifiers);

      setYearlyModifiers(ensured.map);
      setYear(targetYear);
      setDayOfYear(targetDayOfYear);
      setBalance(nextBalance);
      setTotalPassengersServed(nextServed);
      setTotalTicketsSold(nextTickets);
      setSettings(nextSettings);
      setCurrentMinutes(cal.shiftStartMinutes);
      setShiftStats(createEmptyShiftStats(Boolean(cal.activeEvent)));
      setDraft(createInitialDraft(cal.shift));
      setActiveOrder(null);
      setPassengerAtWindow(false);
      setIsPassengerLeaving(false);
      setPrintedDraft(null);
      setTicketStamped(false);
      setChangeBills([]);
      setQrisStatus('idle');
      setIdCardOpen(false);
      setShowPayslipModal(false);
      setPendingPayslip(null);
      setIsResting(false);
      setIsOnBreak(false);
      setBreakUsedThisShift(false);
      setBreakRemainingMinutes(BREAK_DURATION_GAME_MINUTES);
      setActiveFoodStall(null);
      setTtsOpen(false);
      setCalculatorOpen(false);
      setPaperOut(false);
      setHasPickedPaperRoll(false);
      setPrinterLidOpen(false);
      setDeskCrumbsVisible(false);
      setDeskCoffeeFull(true);
      setCoffeeWarmth(1.0);
      hungerDecayAccRef.current = 0;
      thirstDecayAccRef.current = 0;
      setQueueCounter(1);
      setWaitingForQueueCall(false);
      printsSinceRefillRef.current = 0;
      setHtMessages([]);
      setTrayLostItem(null);
      setTrayGiftLabel(null);
      setFanSpeed(2);
      setWindowSmudge(0);
      setActiveIncident(null);
      setMonitorRebooting(false);
      setRebootProgress(0);
      setUvActive(false);
      setActiveVisitor(null);
      setLostPerson(null);
      setActiveQuiz(null);
      setStaffChat(null);
      setRatingBoardOpen(false);
      setActivePreset('front');
      setSettingsOpen(false);
      setLogbookOpen(false);
      setHtOpen(false);
      setJournalOpen(false);
      setTransferOpen(false);
      setPhoneOpen(false);
      setConfirmingReset(false);
      const isTutDone = tutorialCompletedOverride ?? hasCompletedTutorial;
      setTutorialStepIndex(isTutDone ? null : 0);
      setScreen('playing');

      sceneRef.current?.setCalendar(cal);
      sceneRef.current?.setScheduleEvent(cal.activeEvent);
      sceneRef.current?.setHutRiDecor(Boolean(cal.activeEvent?.isHutRi));
      sceneRef.current?.setTimeOfDay(cal.shiftStartMinutes);
      sceneRef.current?.setJoystickInput(0, 0);
      sceneRef.current?.setBreakMode(false);
      sceneRef.current?.setBreakUsedVisual(false);
      sceneRef.current?.setPaperLowHighlight(false);
      sceneRef.current?.setCameraPreset('front');
      sceneRef.current?.setCashDrawerOpen(false);
      sceneRef.current?.setPrintedTicketVisible(false);
      sceneRef.current?.setIdCardOnTray(false);
      sceneRef.current?.setTrayCashVisible(false);
      sceneRef.current?.setLostItemOnTray(null);
      sceneRef.current?.setGiftSnackOnTray(false);
      sceneRef.current?.setRestSignVisible(false);
      sceneRef.current?.setHtAlertActive(false);
      sceneRef.current?.setFanSpeed(2);
      sceneRef.current?.setWindowSmudge(0);
      sceneRef.current?.setPowerMode('normal');
      sceneRef.current?.setPlatformOutage(false);
      sceneRef.current?.clearPassenger();

      soundEngine.unlock();
      soundEngine.setVolume(nextSettings.volume);
      soundEngine.setRadioSettings(
        nextSettings.radioOn,
        nextSettings.radioVolume,
        nextSettings.radioChannel ?? 'akustik',
      );
      sceneRef.current?.setDeskLampColor(nextSettings.deskLampColor ?? 'warm');
      soundEngine.playClick();

      scheduleNextPassenger(1400);
      staffChatTimerRef.current = window.setTimeout(() => {
        staffChatTimerRef.current = null;
        if (
          stateRef.current.screen === 'playing' &&
          !stateRef.current.anyModalOpen &&
          stateRef.current.hasCompletedTutorial
        ) {
          setStaffChat(pickStaffChat('start', cal.shift));
        }
      }, 2600);
    },
    [clearTimers, hasCompletedTutorial, scheduleNextPassenger],
  );

  const handleContinue = () => {
    if (!savedData) return;
    const tutDone = savedData.hasCompletedTutorial ?? true;
    setHasCompletedTutorial(tutDone);
    triggerModeTransition('Membuka Loket Shift...', () => {
      startShift(
        savedData.year,
        savedData.dayOfYear,
        savedData.balance,
        savedData.totalPassengersServed,
        savedData.totalTicketsSold,
        settings,
        savedData.yearlyModifiers ?? yearlyModifiers,
        tutDone,
      );
    });
  };

  const handleNewGame = (config: NewGameConfig) => {
    const nextSettings: GameSettings = {
      ...settings,
      shiftDurationMinutes: config.shiftDurationMinutes,
      orderAssistMode: config.orderAssistMode,
      graphicsQuality: config.graphicsQuality,
      textSize: config.textSize,
    };
    const tutorialCompleted = !config.enableTutorial;
    const fresh = createNewSave(nextSettings, {
      staffName: config.staffName,
      hasCompletedTutorial: tutorialCompleted,
    });
    writeSaveData(fresh);
    const freshSlots = createEmptyDeskSlots();
    const initialTrinketState = fresh.trinketState ?? createDefaultTrinketState();
    applySaveDataToState(fresh, {
      tutorialStepOverride: tutorialCompleted ? null : 0,
    });
    setNewGameModalOpen(false);
    sceneRef.current?.setDeskSlots(freshSlots, initialTrinketState, []);
    triggerModeTransition('Memulai Karier Baru...', () => {
      startShift(
        fresh.year,
        fresh.dayOfYear,
        fresh.balance,
        fresh.totalPassengersServed,
        fresh.totalTicketsSold,
        fresh.settings,
        fresh.yearlyModifiers,
        tutorialCompleted,
      );
    });
  };

  const handleNextShiftButton = () => {
    if (pendingPayslip) {
      setShowPayslipModal(true);
      return;
    }
    const next = advanceToNextDay(year, dayOfYear);
    triggerModeTransition('Membuka Shift Berikutnya...', () => {
      startShift(
        next.year,
        next.dayOfYear,
        balance,
        totalPassengersServed,
        totalTicketsSold,
        settings,
        yearlyModifiers,
      );
    });
  };

  const handlePayslipContinue = () => {
    setShowPayslipModal(false);
    setPendingPayslip(null);
    const next = advanceToNextDay(year, dayOfYear);
    triggerModeTransition('Membuka Shift Berikutnya...', () => {
      startShift(
        next.year,
        next.dayOfYear,
        balance,
        totalPassengersServed,
        totalTicketsSold,
        settings,
        yearlyModifiers,
      );
    });
  };

  const handleBuyItem = (itemId: string) => {
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item || ownedItems.includes(itemId) || personalBalance < item.price) return;
    soundEngine.unlock();
    soundEngine.playComplete();
    const nextPersonal = personalBalance - item.price;
    const nextOwned = [...ownedItems, itemId];
    const nextTxns = appendMBankingTxn(mbankingTxns, {
      title: `Toko: ${item.name}`,
      amount: item.price,
      kind: 'out',
      dateLabel: formatShortDate(calendar),
      category: 'dekorasi',
    });
    setPersonalBalance(nextPersonal);
    setOwnedItems(nextOwned);
    setMBankingTxns(nextTxns);
    sceneRef.current?.setDecorations(nextOwned);
    persistCurrentSave({
      personalBalance: nextPersonal,
      ownedItems: nextOwned,
      mbankingTxns: nextTxns,
    });
    showFeedback('Pembelian Berhasil', `${item.name} sudah terpasang.`);
  };

  const handleBuyTrinket = (trinketId: DeskTrinketId) => {
    const trinket = DESK_TRINKETS.find((t) => t.id === trinketId);
    if (!trinket || ownedTrinkets.includes(trinketId) || personalBalance < trinket.price) return;
    soundEngine.unlock();
    soundEngine.playComplete();
    const nextPersonal = personalBalance - trinket.price;
    const nextOwned = [...ownedTrinkets, trinketId];
    const targetSlot = findFirstEmptySlot(deskSlots) ?? 'right-1';
    const nextSlots = placeItemInSlot(deskSlots, targetSlot, trinketId);
    const nextActive = getFirstPlacedItemId(nextSlots);
    const nextTxns = appendMBankingTxn(mbankingTxns, {
      title: `Pajangan: ${trinket.name}`,
      amount: trinket.price,
      kind: 'out',
      dateLabel: formatShortDate(calendar),
      category: 'dekorasi',
    });
    setPersonalBalance(nextPersonal);
    setOwnedTrinkets(nextOwned);
    setDeskSlots(nextSlots);
    setActiveTrinketId(nextActive);
    setMBankingTxns(nextTxns);
    sceneRef.current?.setDeskSlots(nextSlots, trinketState, photoAlbum);
    persistCurrentSave({
      personalBalance: nextPersonal,
      ownedTrinkets: nextOwned,
      activeTrinketId: nextActive,
      deskSlots: nextSlots,
      mbankingTxns: nextTxns,
    });
    const slotLabel = getDeskSlotDef(targetSlot).label;
    showFeedback('Pajangan Terpasang!', `${trinket.name} dipasang di ${slotLabel}.`);
  };

  const handleEquipTrinket = (trinketId: DeskTrinketId | null) => {
    if (trinketId && !ownedTrinkets.includes(trinketId)) return;
    soundEngine.unlock();
    soundEngine.playWoodTap(trinketId ? 1.05 : 0.85);
    let nextSlots: DeskSlotsMap;
    let feedbackDetail = 'Pajangan disimpan dari meja.';
    if (trinketId) {
      const existingSlot = findSlotContainingItem(deskSlots, trinketId);
      const targetSlot = existingSlot ?? findFirstEmptySlot(deskSlots) ?? 'right-1';
      nextSlots = placeItemInSlot(deskSlots, targetSlot, trinketId);
      const def = DESK_TRINKETS.find((t) => t.id === trinketId);
      feedbackDetail = `${def?.name ?? 'Pajangan'} sekarang di ${getDeskSlotDef(targetSlot).label}.`;
    } else {
      nextSlots = removeSlotItem(deskSlots, 'right-1');
    }
    const nextActive = getFirstPlacedItemId(nextSlots);
    setDeskSlots(nextSlots);
    setActiveTrinketId(nextActive);
    sceneRef.current?.setDeskSlots(nextSlots, trinketState, photoAlbum);
    persistCurrentSave({ activeTrinketId: nextActive, deskSlots: nextSlots });
    showFeedback(trinketId ? 'Pajangan Ditempatkan' : 'Pajangan Disimpan', feedbackDetail);
  };

  const handleEnterArrangeMode = () => {
    if (isOnBreak) return;
    soundEngine.unlock();
    soundEngine.playWoodTap(1.0);
    setShopOpen(false);
    setPhoneOpen(false);
    setSelectedSlotId(findFirstEmptySlot(deskSlots) ?? 'right-1');
    setActivePreset('front');
    sceneRef.current?.setCameraPreset('front');
    setArrangeMode(true);
  };

  const handleExitArrangeMode = () => {
    soundEngine.unlock();
    soundEngine.playWoodTap(0.9);
    setArrangeMode(false);
    persistCurrentSave({
      deskSlots,
      deskPresets,
      activeTrinketId: getFirstPlacedItemId(deskSlots),
    });
  };

  const handlePlaceInSlot = (slotId: DeskSlotId, itemId: DeskTrinketId) => {
    if (!ownedTrinkets.includes(itemId)) return;
    soundEngine.unlock();
    soundEngine.playWoodTap(1.08);
    const nextSlots = placeItemInSlot(deskSlots, slotId, itemId);
    const nextActive = getFirstPlacedItemId(nextSlots);
    setDeskSlots(nextSlots);
    setActiveTrinketId(nextActive);
    sceneRef.current?.setDeskSlots(nextSlots, trinketState, photoAlbum);
    persistCurrentSave({ deskSlots: nextSlots, activeTrinketId: nextActive });
  };

  const handleRotateSlot = (slotId: DeskSlotId) => {
    if (!deskSlots[slotId]) return;
    soundEngine.unlock();
    soundEngine.playWoodTap(1.22);
    const nextSlots = rotateSlotItem(deskSlots, slotId);
    setDeskSlots(nextSlots);
    sceneRef.current?.setDeskSlots(nextSlots, trinketState, photoAlbum);
    persistCurrentSave({ deskSlots: nextSlots });
  };

  const handleRemoveSlot = (slotId: DeskSlotId) => {
    if (!deskSlots[slotId]) return;
    soundEngine.unlock();
    soundEngine.playWoodTap(0.84);
    const nextSlots = removeSlotItem(deskSlots, slotId);
    const nextActive = getFirstPlacedItemId(nextSlots);
    setDeskSlots(nextSlots);
    setActiveTrinketId(nextActive);
    sceneRef.current?.setDeskSlots(nextSlots, trinketState, photoAlbum);
    persistCurrentSave({ deskSlots: nextSlots, activeTrinketId: nextActive });
  };

  const handleRemoveTrinketFromAll = (itemId: DeskTrinketId) => {
    soundEngine.unlock();
    soundEngine.playWoodTap(0.84);
    const nextSlots = removeItemFromAllSlots(deskSlots, itemId);
    const nextActive = getFirstPlacedItemId(nextSlots);
    setDeskSlots(nextSlots);
    setActiveTrinketId(nextActive);
    sceneRef.current?.setDeskSlots(nextSlots, trinketState, photoAlbum);
    persistCurrentSave({ deskSlots: nextSlots, activeTrinketId: nextActive });
    const def = DESK_TRINKETS.find((t) => t.id === itemId);
    showFeedback('Pajangan Disimpan', `${def?.name ?? 'Pajangan'} disimpan ke koleksi.`);
  };

  const handleSaveDeskPreset = (index: 0 | 1) => {
    soundEngine.unlock();
    soundEngine.playComplete();
    const nextPresets = [...deskPresets];
    nextPresets[index] = cloneDeskSlots(deskSlots);
    setDeskPresets(nextPresets);
    persistCurrentSave({ deskPresets: nextPresets });
    showFeedback(`Preset ${index + 1} Tersimpan`, 'Susunan pajangan meja berhasil disimpan.');
  };

  const handleApplyDeskPreset = (index: 0 | 1) => {
    const preset = deskPresets[index];
    if (!preset) return;
    soundEngine.unlock();
    soundEngine.playWoodTap(1.1);
    const nextSlots = normalizeDeskSlots(preset, null, ownedTrinkets);
    const nextActive = getFirstPlacedItemId(nextSlots);
    setDeskSlots(nextSlots);
    setActiveTrinketId(nextActive);
    sceneRef.current?.setDeskSlots(nextSlots, trinketState, photoAlbum);
    persistCurrentSave({ deskSlots: nextSlots, activeTrinketId: nextActive });
    showFeedback(`Preset ${index + 1} Diterapkan`, 'Susunan meja langsung diperbarui.');
  };

  const handleReplyGroupChat = (messageId: string, optionIndex: number) => {
    const msg = staffGroupMessages.find((m) => m.id === messageId);
    const opt = msg?.options?.[optionIndex];
    if (!msg || !opt || staffGroupReplies[messageId] !== undefined) return;
    soundEngine.unlock();
    soundEngine.playReviewPing();
    const nextReplies: GroupChatReplyRecord = {
      ...staffGroupReplies,
      [messageId]: optionIndex,
    };
    const nextMood = clampMood(mood + opt.moodDelta);
    setStaffGroupReplies(nextReplies);
    setMood(nextMood);
    persistCurrentSave({ staffGroupReplies: nextReplies, mood: nextMood });
    showFeedback(`Balasan ke ${msg.sender}`, `Suasana kerja makin akrab (+${opt.moodDelta} mood).`);
  };

  const handlePayBill = (billId: string) => {
    const bill = MONTHLY_BILLS.find((b) => b.id === billId);
    if (!bill) return;
    if (activeMonthlyBills.paidIds.includes(bill.id)) return;
    if (personalBalance < bill.amount) {
      showFeedback('Saldo Kurang', `Butuh ${formatRupiah(bill.amount)} untuk membayar ${bill.title}.`, 'gentle');
      return;
    }
    soundEngine.unlock();
    soundEngine.playQrisPaid();
    const nextPersonal = personalBalance - bill.amount;
    const nextBills: MonthlyBillsState = {
      monthKey: activeMonthlyBills.monthKey,
      paidIds: [...activeMonthlyBills.paidIds, bill.id],
    };
    const nextTxns = appendMBankingTxn(mbankingTxns, {
      title: bill.category === 'keluarga' ? 'Transfer Keluarga' : bill.title,
      amount: bill.amount,
      kind: 'out',
      dateLabel: formatShortDate(calendar),
      category: 'tagihan',
    });
    const nextMood = clampMood(mood + (bill.category === 'keluarga' ? 10 : 5));
    setPersonalBalance(nextPersonal);
    setMonthlyBills(nextBills);
    setMBankingTxns(nextTxns);
    setMood(nextMood);
    persistCurrentSave({
      personalBalance: nextPersonal,
      monthlyBills: nextBills,
      mbankingTxns: nextTxns,
      mood: nextMood,
    });
    showFeedback(
      bill.category === 'keluarga' ? 'Kiriman Terkirim!' : 'Tagihan Lunas',
      `${bill.title} (${formatRupiah(bill.amount)}) berhasil dibayar.`,
    );
  };

  const handleOrderDelivery = (item: DeliveryItemDef, useVoucher = false) => {
    if (activeDelivery) return;
    const payingWithVoucher = useVoucher && deliveryVouchers > 0;
    if (!payingWithVoucher && personalBalance < item.price) {
      showFeedback('Saldo Kurang', `Butuh ${formatRupiah(item.price)} untuk memesan ${item.name}.`, 'gentle');
      return;
    }
    soundEngine.unlock();
    soundEngine.playQrisPaid();
    const nextPersonal = payingWithVoucher ? personalBalance : personalBalance - item.price;
    const nextVouchers = payingWithVoucher
      ? Math.max(0, deliveryVouchers - 1)
      : deliveryVouchers;
    const nextTxns = payingWithVoucher
      ? mbankingTxns
      : appendMBankingTxn(mbankingTxns, {
          title: `Antar: ${item.name}`,
          amount: item.price,
          kind: 'out',
          dateLabel: formatShortDate(calendar),
          category: 'delivery',
        });
    setPersonalBalance(nextPersonal);
    setDeliveryVouchers(nextVouchers);
    setMBankingTxns(nextTxns);
    setActiveDelivery({
      itemName: item.name,
      snackTarget: item.snackTarget,
      moodBoost: item.moodBoost,
      remainingSec: item.etaSeconds,
      totalSec: item.etaSeconds,
    });
    persistCurrentSave({
      personalBalance: nextPersonal,
      deliveryVouchers: nextVouchers,
      mbankingTxns: nextTxns,
    });
    showFeedback(
      'Pesanan Dikonfirmasi',
      payingWithVoucher
        ? `Gratis pakai voucher (sisa ${nextVouchers}) — kurir mengantar ${item.name} (~${item.etaSeconds} dtk).`
        : `Kurir sedang mengantar ${item.name} (~${item.etaSeconds} dtk).`,
    );
  };

  const handleRenameStaff = (rawName: string): { ok: boolean; message: string } => {
    const cleanName = rawName.trim().replace(/\s+/g, ' ');
    if (cleanName.length < 2) {
      return { ok: false, message: 'Nama minimal 2 karakter.' };
    }
    if (cleanName.length > 20) {
      return { ok: false, message: 'Nama maksimal 20 karakter.' };
    }
    if (cleanName === staffName) {
      return { ok: false, message: 'Nama masih sama dengan yang sekarang.' };
    }
    const RENAME_FEE = 100000;
    const isFree = !hasUsedFreeRename;
    if (!isFree && personalBalance < RENAME_FEE) {
      return { ok: false, message: 'Uang pribadi belum cukup (butuh Rp100.000).' };
    }
    const nextPersonal = isFree ? personalBalance : personalBalance - RENAME_FEE;
    const nextTxns = isFree
      ? mbankingTxns
      : appendMBankingTxn(mbankingTxns, {
          title: `Ganti Nama Petugas: ${cleanName}`,
          amount: RENAME_FEE,
          kind: 'out',
          dateLabel: formatShortDate(calendar),
          category: 'tagihan',
        });
    setStaffName(cleanName);
    setHasUsedFreeRename(true);
    setPersonalBalance(nextPersonal);
    setMBankingTxns(nextTxns);
    persistCurrentSave({
      staffName: cleanName,
      hasUsedFreeRename: true,
      personalBalance: nextPersonal,
      mbankingTxns: nextTxns,
    });
    soundEngine.unlock();
    soundEngine.playComplete();
    showFeedback(
      'Nama Petugas Diperbarui',
      isFree
        ? `Sekarang bertugas sebagai ${cleanName} (ganti nama pertama gratis).`
        : `Sekarang bertugas sebagai ${cleanName} (biaya Rp100.000).`,
    );
    return {
      ok: true,
      message: isFree
        ? `Berhasil! Nama diubah ke ${cleanName} (Gratis).`
        : `Berhasil! Nama diubah ke ${cleanName} (-Rp100.000).`,
    };
  };

  const recordToneChoice = useCallback(
    (context: ToneContext, tone: ResponseToneId) => {
      const reaction = getToneReaction(context, tone);
      const nextToneStats: ToneStats = {
        ...toneStats,
        [tone]: toneStats[tone] + 1,
      };
      const nextMood = clampMood(mood + reaction.moodDelta);
      setToneStats(nextToneStats);
      setMood(nextMood);
      if (Math.random() < 0.45) {
        const rev: PassengerReview = {
          id: `REV-T-${Date.now().toString(36)}`,
          author: activeOrder?.passengerName ?? 'Penumpang',
          stars: reaction.reviewStars,
          comment: reaction.reviewSnippet,
          weekNumber: calendar.weekNumber,
        };
        setWeeklyReviews((prev) => [...prev.slice(-19), rev]);
      }
      persistCurrentSave({ toneStats: nextToneStats, mood: nextMood });
      showFeedback(reaction.title, reaction.passengerReply, 'positive');
    },
    [activeOrder?.passengerName, calendar.weekNumber, mood, persistCurrentSave, showFeedback, toneStats],
  );

  const handleTidyDrawer = () => {
    soundEngine.unlock();
    soundEngine.playPaperRustle();
    setDrawerMessy(false);
    setMood((m) => clampMood(m + 4));
    showFeedback('Laci Uang Rapi!', 'Pecahan Rupiah tersusun sejajar (+4 mood).');
  };

  const handleSelectGoal = (goalId: string) => {
    soundEngine.playClick();
    setSavingsGoalId(goalId);
    persistCurrentSave({ savingsGoalId: goalId });
  };

  const handleSelectStation = (id: StationId) => {
    soundEngine.playComplete();
    setActiveStationId(id);
    sceneRef.current?.setStationVariant(id);
    persistCurrentSave({ activeStationId: id });
    setTransferOpen(false);
    showFeedback('Mutasi Berhasil', `Sekarang bertugas di ${getStationVariant(id).name}.`);
  };

  const handleResetConfirm = () => {
    resetAllGameStates();
    soundEngine.playClick();
  };

  const handleUpdateSettings = (next: GameSettings) => {
    const prevAssist = settings.orderAssistMode ?? 'auto';
    const nextAssist = next.orderAssistMode ?? 'auto';
    setSettings(next);
    soundEngine.setVolume(next.volume);
    soundEngine.setRadioSettings(next.radioOn, next.radioVolume, next.radioChannel);
    setHapticsEnabled(next.hapticsEnabled ?? true);
    sceneRef.current?.setDeskRadioPower(next.radioOn);
    sceneRef.current?.setDeskLampColor(next.deskLampColor ?? 'warm');
    sceneRef.current?.setVisualMood(next.visualMood ?? 'cozy');
    if (nextAssist !== 'auto') {
      autoFilledOrderIdRef.current = null;
      autoFilledCashOrderIdRef.current = null;
    } else if (activeOrder) {
      if (
        !printedDraft &&
        (prevAssist !== 'auto' || autoFilledOrderIdRef.current !== activeOrder.id)
      ) {
        setDraft((prev) =>
          buildSuggestedDraft(activeOrder, calendar.shift, {
            pickSeats: true,
            keepIdVerified: true,
            currentDraft: prev,
          }),
        );
        autoFilledOrderIdRef.current = activeOrder.id;
      }
      if (prevAssist !== 'auto' || autoFilledCashOrderIdRef.current !== activeOrder.id) {
        setChangeBills(buildAutoChangeBillsForOrder(activeOrder));
        autoFilledCashOrderIdRef.current = activeOrder.id;
      }
    }
    if (savedData) {
      persistCurrentSave({ settings: next });
    }
  };

  const handleStartRushHour = () => {
    soundEngine.unlock();
    soundEngine.playStationBell();
    clearTimers();
    setRushHourOpen(false);
    setPhoneOpen(false);
    setRushHourActive(true);
    setRushHourRemainingSec(RUSH_HOUR_DURATION_SEC);
    setRushHourStats({ served: 0, accuracySum: 0 });
    setActiveOrder(null);
    setPassengerAtWindow(false);
    setIsPassengerLeaving(false);
    setPrintedDraft(null);
    setTicketStamped(false);
    setChangeBills([]);
    setQrisStatus('idle');
    setActivePreset('front');
    setScreen('playing');
    sceneRef.current?.setCameraPreset('front');
    sceneRef.current?.clearPassenger();
    scheduleNextPassenger(900);
  };

  const handleExportSave = () => {
    soundEngine.playClick();
    const dataToExport = savedData ?? persistCurrentSave();
    exportSaveDataToFile(dataToExport);
  };

  const handleImportSave = (imported: SaveData) => {
    writeSaveData(imported);
    const restored = loadSaveData() ?? imported;
    applySaveDataToState(restored);
    soundEngine.playComplete();
    showFeedback('Save Dipulihkan', `Tahun ${restored.year}, Hari ${restored.dayOfYear} aktif.`);
  };

  const handleArchiveLostItem = (itemId: string) => {
    soundEngine.unlock();
    soundEngine.playComplete();
    let archivedLabel = 'Barang temuan';
    const nextHistory = lostFoundHistory.map((item) => {
      if (item.id !== itemId) return item;
      archivedLabel = item.label;
      return { ...item, archived: true, archivedDay: calendar.dayOfYear };
    });
    const nextMood = clampMood(mood + 2);
    setLostFoundHistory(nextHistory);
    setMood(nextMood);
    persistCurrentSave({ lostFoundHistory: nextHistory, mood: nextMood });
    showFeedback(
      'Diarsipkan ke Kantor Pusat',
      `${archivedLabel} dikirim ke arsip digital Lost & Found pusat (+2 mood).`,
    );
  };

  const handleReportPlatformSafety = () => {
    soundEngine.unlock();
    soundEngine.playPaAnnouncement();
    soundEngine.playHtChirp();
    const reply =
      PLATFORM_SAFETY_RESPONSES[Math.floor(Math.random() * PLATFORM_SAFETY_RESPONSES.length)];
    const msg: HtDispatchMessage = {
      id: `HT-SAFE-${Date.now().toString(36)}`,
      sender: 'Petugas Peron',
      channel: 'CH-2 KESELAMATAN',
      text: reply,
      timeLabel: formatClockTime(currentMinutes),
    };
    const nextReports = platformSafetyReports + 1;
    const nextMood = clampMood(mood + 3);
    const nextJournal: JournalStats = {
      ...journalStats,
      platformSafetyReports: (journalStats.platformSafetyReports ?? 0) + 1,
    };
    setHtMessages((prev) => [msg, ...prev].slice(0, 14));
    setPlatformSafetyReports(nextReports);
    setMood(nextMood);
    setJournalStats(nextJournal);
    persistCurrentSave({
      platformSafetyReports: nextReports,
      mood: nextMood,
      journalStats: nextJournal,
    });
    showFeedback('Imbauan Batas Aman Peron', reply);
  };

  const handleChooseEndless = () => {
    soundEngine.playComplete();
    setEndlessMode(true);
    setLegacyOpen(false);
    persistCurrentSave({ endlessMode: true });
    showFeedback('Mode Endless Aktif', 'Semua koleksi dan dekorasi tetap tersimpan!');
  };

  const handleRetireNewLegacy = (staffName: string) => {
    soundEngine.playStationBell();
    const nextGen = legacyCount + 1;
    const entry = createLegacyEntry({
      generation: nextGen,
      staffName,
      finalRank: careerRank,
      yearsServed: year,
      totalPassengers: totalPassengersServed,
      totalSavings: personalBalance + savingsAccount.balance,
    });
    const nextHistory = [entry, ...legacyHistory].slice(0, 20);
    const fresh = createNewSave(settings);
    const merged: SaveData = {
      ...fresh,
      rushHourBest,
      yearlyWrappedHistory,
      legacyHistory: nextHistory,
      legacyCount: nextGen,
      endlessMode: false,
      yearlyAccumulator: createEmptyYearlyAccumulator(),
    };
    writeSaveData(merged);
    applySaveDataToState(merged, { tutorialStepOverride: null });
    setPendingPayslip(null);
    setShowPayslipModal(false);
    setLegacyOpen(false);
    setScreen('menu');
    showFeedback('Legacy Tercatat!', `${entry.staffName} masuk papan kenangan.`);
  };

  // Fase 7 handlers (Kustomisasi, Camilan Meja, Radio & Lampu, Album Foto, Tabungan Berbunga)
  const handleBuyOrEquipUniform = (id: UniformId) => {
    const def = getUniformTheme(id);
    if (customization.ownedUniforms.includes(id)) {
      const next = { ...customization, uniformId: id };
      setCustomization(next);
      persistCurrentSave({ customization: next });
      soundEngine.playClick();
      sceneRef.current?.triggerHandAction();
      return;
    }
    if (personalBalance < def.price) return;
    const nextBal = personalBalance - def.price;
    const nextCust: CustomizationState = {
      ...customization,
      uniformId: id,
      ownedUniforms: [...customization.ownedUniforms, id],
    };
    setPersonalBalance(nextBal);
    setCustomization(nextCust);
    persistCurrentSave({ personalBalance: nextBal, customization: nextCust });
    soundEngine.playComplete();
    sceneRef.current?.triggerHandAction();
    showFeedback('Seragam Baru Dipasang', `${def.name} sekarang terlihat di POV.`);
  };

  const handleBuyOrEquipLanyard = (id: LanyardColorId) => {
    const def = getLanyardDef(id);
    if (customization.ownedLanyards.includes(id)) {
      const next = { ...customization, lanyardId: id };
      setCustomization(next);
      persistCurrentSave({ customization: next });
      soundEngine.playClick();
      return;
    }
    if (personalBalance < def.price) return;
    const nextBal = personalBalance - def.price;
    const nextCust: CustomizationState = {
      ...customization,
      lanyardId: id,
      ownedLanyards: [...customization.ownedLanyards, id],
    };
    setPersonalBalance(nextBal);
    setCustomization(nextCust);
    persistCurrentSave({ personalBalance: nextBal, customization: nextCust });
    soundEngine.playComplete();
    showFeedback('Lanyard Baru', `${def.name} sudah dipasang di meja.`);
  };

  const handleBuyOrEquipWatch = (id: WatchStyleId) => {
    const def = getWatchDef(id);
    if (customization.ownedWatches.includes(id)) {
      const next = { ...customization, watchId: id };
      setCustomization(next);
      persistCurrentSave({ customization: next });
      soundEngine.playClick();
      sceneRef.current?.triggerHandAction();
      return;
    }
    if (personalBalance < def.price) return;
    const nextBal = personalBalance - def.price;
    const nextCust: CustomizationState = {
      ...customization,
      watchId: id,
      ownedWatches: [...customization.ownedWatches, id],
    };
    setPersonalBalance(nextBal);
    setCustomization(nextCust);
    persistCurrentSave({ personalBalance: nextBal, customization: nextCust });
    soundEngine.playComplete();
    sceneRef.current?.triggerHandAction();
    showFeedback('Aksesoris Pergelangan', `${def.name} sekarang dipakai.`);
  };

  const handleToggleOrBuySticker = (id: string) => {
    const def = STICKER_CATALOG.find((s) => s.id === id);
    if (!def) return;
    const achOk =
      !def.unlockAchievementId || unlockedAchievements.includes(def.unlockAchievementId);
    const alreadyOwned =
      customization.ownedStickers.includes(id) ||
      (Boolean(def.unlockAchievementId) && achOk);
    if (alreadyOwned) {
      const isActive = customization.activeStickers.includes(id);
      const nextActive = isActive
        ? customization.activeStickers.filter((s) => s !== id)
        : [...customization.activeStickers, id];
      const nextOwned = customization.ownedStickers.includes(id)
        ? customization.ownedStickers
        : [...customization.ownedStickers, id];
      const nextCust = { ...customization, ownedStickers: nextOwned, activeStickers: nextActive };
      setCustomization(nextCust);
      persistCurrentSave({ customization: nextCust });
      soundEngine.playClick();
      return;
    }
    if (!achOk || personalBalance < def.price) return;
    const nextBal = personalBalance - def.price;
    const nextCust = {
      ...customization,
      ownedStickers: [...customization.ownedStickers, id],
      activeStickers: [...customization.activeStickers, id],
    };
    setPersonalBalance(nextBal);
    setCustomization(nextCust);
    persistCurrentSave({ personalBalance: nextBal, customization: nextCust });
    soundEngine.playComplete();
    showFeedback('Stiker Terpasang', `${def.name} ditempel rapi di ${def.target === 'monitor' ? 'bingkai monitor' : 'laci'}.`);
  };

  const handleBuyOrEquipKeychain = (id: string) => {
    const def = getKeychainDef(id);
    if (!def) return;
    if (customization.ownedKeychains.includes(id)) {
      const nextId = customization.activeKeychainId === id ? null : id;
      const nextCust = { ...customization, activeKeychainId: nextId };
      setCustomization(nextCust);
      persistCurrentSave({ customization: nextCust });
      soundEngine.playClick();
      return;
    }
    if (personalBalance < def.price) return;
    const nextBal = personalBalance - def.price;
    const nextCust = {
      ...customization,
      ownedKeychains: [...customization.ownedKeychains, id],
      activeKeychainId: id,
    };
    setPersonalBalance(nextBal);
    setCustomization(nextCust);
    persistCurrentSave({ personalBalance: nextBal, customization: nextCust });
    soundEngine.playComplete();
    showFeedback('Gantungan Kunci Baru', `${def.name} terpasang di sudut laci.`);
  };

  const handleBuyOrServeSnack = (id: SnackTypeId) => {
    const def = getSnackDef(id);
    const qty = snackStock[id] ?? 0;
    if (qty > 0) {
      const nextStock = { ...snackStock, [id]: qty - 1 };
      setSnackStock(nextStock);
      setActiveDeskSnack(id);
      persistCurrentSave({ snackStock: nextStock, activeDeskSnack: id });
      soundEngine.playClick();
      showFeedback('Camilan Tersaji', `${def.name} ditaruh di meja. Klik saat luang untuk dinikmati!`);
      return;
    }
    if (personalBalance < def.price) return;
    const nextBal = personalBalance - def.price;
    setPersonalBalance(nextBal);
    setActiveDeskSnack(id);
    persistCurrentSave({ personalBalance: nextBal, activeDeskSnack: id });
    soundEngine.playComplete();
    showFeedback('Camilan Hangat Tiba', `${def.name} siap dinikmati di meja loket!`);
  };

  const handleSelectRadioChannel = (channel: RadioChannelId) => {
    const nextSettings = { ...settings, radioChannel: channel, radioOn: true };
    setSettings(nextSettings);
    soundEngine.unlock();
    soundEngine.setRadioSettings(true, nextSettings.radioVolume, channel);
    sceneRef.current?.setDeskRadioPower(true);
    persistCurrentSave({ settings: nextSettings });
    const ch = getRadioChannel(channel);
    showFeedback(`Channel: ${ch.name}`, ch.subtitle);
  };

  const handleSelectDeskLampColor = (color: DeskLampColorId) => {
    const nextSettings = { ...settings, deskLampColor: color };
    setSettings(nextSettings);
    sceneRef.current?.setDeskLampColor(color);
    persistCurrentSave({ settings: nextSettings });
    soundEngine.playClick();
    showFeedback('Lampu Meja', `Warna cahaya: ${getDeskLampPreset(color).name}.`);
  };

  const handleCaptureSnapshot = (filterOverride?: PhotoFilterId) => {
    soundEngine.unlock();
    const rawDataUrl = sceneRef.current?.captureSnapshot();
    if (!rawDataUrl) {
      showFeedback('Kamera Belum Siap', 'Coba beberapa detik lagi saat tampilan 3D aktif.', 'gentle');
      return;
    }
    const useFilter: PhotoFilterId = filterOverride ?? preferredPhotoFilter;
    soundEngine.playCameraShutter();
    void applyPhotoFilterToDataUrl(rawDataUrl, useFilter).then((filteredUrl) => {
      const weatherMap = { cerah: 'Cerah', mendung: 'Mendung', hujan: 'Hujan' };
      const shiftLabel = calendar.shift === 'pagi' ? 'Pagi' : 'Sore';
      const caption = calendar.activeEvent
        ? `${calendar.activeEvent.name} — Hari ${dayOfYear}`
        : `${shiftLabel} ${weatherMap[currentWeather]} — Hari ${dayOfYear}`;
      const snap: PhotoSnapshot = {
        id: `SNAP-${Date.now().toString(36)}`,
        dataUrl: filteredUrl,
        caption,
        dateLabel: `${calendar.dayOfMonth} ${calendar.monthName}`,
        shiftLabel: `Shift ${shiftLabel}`,
        weatherLabel: weatherMap[currentWeather],
        filter: useFilter,
      };
      const nextAlbum = appendPhotoSnapshot(photoAlbum, snap);
      const nextJournal = {
        ...journalStats,
        photosTaken: (journalStats.photosTaken ?? 0) + 1,
      };
      setPhotoAlbum(nextAlbum);
      setJournalStats(nextJournal);
      persistCurrentSave({
        photoAlbum: nextAlbum,
        journalStats: nextJournal,
        preferredPhotoFilter: useFilter,
      });
      showFeedback('Foto Tersimpan!', `"${caption}" masuk ke Album Foto.`);
    });
  };

  const handleDeletePhoto = (id: string) => {
    const nextAlbum = photoAlbum.filter((p) => p.id !== id);
    setPhotoAlbum(nextAlbum);
    persistCurrentSave({ photoAlbum: nextAlbum });
    soundEngine.playClick();
  };

  const handleDepositSavings = (amount: number) => {
    const res = depositToSavings(personalBalance, savingsAccount, amount);
    if (res.moved <= 0) return;
    const nextTxns = appendMBankingTxn(mbankingTxns, {
      title: 'Setor Tabungan',
      amount: res.moved,
      kind: 'out',
      dateLabel: formatShortDate(calendar),
      category: 'tabungan',
    });
    setPersonalBalance(res.personalBalance);
    setSavingsAccount(res.account);
    setMBankingTxns(nextTxns);
    persistCurrentSave({
      personalBalance: res.personalBalance,
      savingsAccount: res.account,
      mbankingTxns: nextTxns,
    });
    soundEngine.playComplete();
    showFeedback('Tabungan Bertambah', `+${formatRupiah(res.moved)} masuk Dana Darurat berbunga.`);
  };

  const handleWithdrawSavings = (amount: number) => {
    const res = withdrawFromSavings(personalBalance, savingsAccount, amount);
    if (res.moved <= 0) return;
    setPersonalBalance(res.personalBalance);
    setSavingsAccount(res.account);
    persistCurrentSave({
      personalBalance: res.personalBalance,
      savingsAccount: res.account,
    });
    soundEngine.playClick();
    showFeedback('Penarikan Berhasil', `${formatRupiah(res.moved)} kembali ke Saldo Pribadi.`);
  };

  const handleBackToMenu = () => {
    clearTimers();
    shiftEndedPendingRef.current = false;
    setSettingsOpen(false);
    setShopOpen(false);
    setCalendarOpen(false);
    setIdCardOpen(false);
    setShowPayslipModal(false);
    setRatingBoardOpen(false);
    setCustomizeOpen(false);
    setAlbumOpen(false);
    setRushHourOpen(false);
    setRushHourActive(false);
    setLegacyOpen(false);
    setPhoneOpen(false);
    setIsOnBreak(false);
    setActiveFoodStall(null);
    setTtsOpen(false);
    setCalculatorOpen(false);
    setStaffChat(null);
    setActiveVisitor(null);
    setLostPerson(null);
    setActiveQuiz(null);
    setActivePreset('front');
    setActiveOrder(null);
    setPassengerAtWindow(false);
    setIsPassengerLeaving(false);
    setActiveIncident(null);
    setMonitorRebooting(false);
    setRebootProgress(0);
    setUvActive(false);
    setWindowSmudge(0);
    sceneRef.current?.setJoystickInput(0, 0);
    sceneRef.current?.setBreakMode(false);
    sceneRef.current?.setCameraPreset('front');
    sceneRef.current?.setCashDrawerOpen(false);
    sceneRef.current?.setPrintedTicketVisible(false);
    sceneRef.current?.setIdCardOnTray(false);
    sceneRef.current?.setPowerMode('normal');
    sceneRef.current?.setPlatformOutage(false);
    sceneRef.current?.setWindowSmudge(0);
    sceneRef.current?.clearPassenger();
    setScreen('menu');
  };

  const handlePrintTicket = () => {
    if (!activeOrder || !passengerAtWindow) return;
    if (paperOut) {
      soundEngine.playClick();
      setPaperOut(false);
      printsSinceRefillRef.current = 0;
      if (paperRollReserve > 0) {
        const nextReserve = Math.max(0, paperRollReserve - 1);
        setPaperRollReserve(nextReserve);
        showFeedback(
          'Rol Kertas Diganti',
          `Printer siap! Sisa cadangan ${nextReserve} rol. Tekan Cetak lagi.`,
        );
      } else {
        showFeedback(
          'Rol Darurat Dipasang',
          'Mengambil stok darurat gudang. Tekan Cetak sekali lagi.',
        );
      }
      return;
    }
    soundEngine.unlock();
    soundEngine.playTicketPrint();
    printsSinceRefillRef.current += 1;
    if (printsSinceRefillRef.current >= 6 && Math.random() < 0.35) {
      setPaperOut(true);
    }
    const nextDraft: TicketDraft = {
      ...draft,
      refundConfirmed: activeOrder.serviceType === 'refund' ? true : draft.refundConfirmed,
    };
    setDraft(nextDraft);
    setPrintedDraft(nextDraft);
    setTicketStamped(false);
    // Mark failed slip on desk if printed ticket differs from active order
    if (
      activeOrder.serviceType === 'ticket' &&
      (nextDraft.destinationCode !== activeOrder.destinationCode ||
        nextDraft.trainClass !== activeOrder.trainClass ||
        nextDraft.departureTime !== activeOrder.departureTime ||
        nextDraft.quantity !== activeOrder.quantity)
    ) {
      setFailedTicketOnDesk(true);
    }
    const isDoublePrint =
      activeOrder.serviceType === 'ticket' &&
      (nextDraft.tripMode === 'round_trip' || nextDraft.tripMode === 'connecting');
    sceneRef.current?.setPrintedTicketVisible(true, isDoublePrint);
    showFeedback(
      activeOrder.serviceType === 'refund'
        ? 'Refund Dikonfirmasi'
        : isDoublePrint
          ? '2 Lembar Tiket Tercetak'
          : 'Bukti Tercetak',
      ownedItems.includes('printer_fast')
        ? 'Cetak kilat selesai! Lanjut stempel.'
        : 'Sekarang tekan tombol Stempel untuk validasi.',
    );
  };

  const handleVerifyIdCard = () => {
    if (!activeOrder?.idCard) return;
    soundEngine.playClick();
    setDraft((prev) => ({
      ...prev,
      category: activeOrder.category,
      idVerified: true,
    }));
    setPrintedDraft((prev) =>
      prev ? { ...prev, category: activeOrder.category, idVerified: true } : prev,
    );
    setIdCardOpen(false);
    showFeedback(
      'Identitas Cocok',
      `Tarif ${activeOrder.category === 'pelajar' ? 'Pelajar (-20%)' : 'Lansia (-25%)'} diterapkan.`,
    );
  };

  const handleAddBill = (nominal: number) => {
    soundEngine.unlock();
    if (nominal === 500 || nominal === 1000) {
      soundEngine.playCoinClink();
      triggerHaptic('coin');
    } else {
      soundEngine.playClick();
      triggerHaptic('tap');
    }
    if (nominal === 2000 || nominal === 5000) {
      setSmallBillCount((c) => c + 1);
    }
    setChangeBills((prev) => {
      const next = [...prev, nominal];
      if (!drawerMessy && next.length >= 3 && Math.random() < 0.28) {
        setDrawerMessy(true);
      }
      return next;
    });
  };

  const handleBundleSmallBills = () => {
    soundEngine.unlock();
    soundEngine.playRubberBandSnap();
    setSmallBillCount(0);
    setMood((m) => clampMood(m + 4));
    showFeedback(
      'Bundel Uang Receh Diikat',
      'Pecahan Rp2rb/Rp5rb sudah terikat karet gelang rapi (+4 mood).',
    );
  };

  const handleConfirmClosingBalance = (countedCash: number) => {
    soundEngine.unlock();
    const expected = Math.max(0, shiftStats.cashRevenue);
    const accurate = countedCash === expected;
    const nextHistory: ClosingBalanceRecord[] = [
      ...closingBalanceHistory,
      { dayOfYear: calendar.dayOfYear, expected, counted: countedCash, accurate },
    ].slice(-30);
    setClosingBalanceHistory(nextHistory);
    persistCurrentSave({ closingBalanceHistory: nextHistory });
    setClosingBalanceOpen(false);
    if (accurate) {
      setMood((m) => clampMood(m + 3));
      showFeedback('Setoran Kas Cocok!', 'Laporan laci akurat, siap pulang dengan tenang.');
    }
    finalizeShift();
  };

  const handleSaveStickyNote = (text: string) => {
    setStickyNoteText(text);
    sceneRef.current?.updateStickyNote(text);
    persistCurrentSave({ stickyNoteText: text });
    showFeedback('Catatan Ditempel', 'Sticky note di pinggir monitor telah diperbarui.');
  };

  const handleToggleLockerItem = (id: string) => {
    soundEngine.unlock();
    soundEngine.playClick();
    setLockerItems((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      persistCurrentSave({ lockerItems: next });
      return next;
    });
  };

  const handleCloseLocker = () => {
    const now = performance.now();
    if (now < lockerCooldownRef.current) return;
    lockerCooldownRef.current = now + 400;
    setLockerOpen(false);
  };

  const handleBuyLockerCollectible = (id: string) => {
    const item = LOCKER_COLLECTIBLES.find((c) => c.id === id);
    if (!item || ownedLockerCollectibles.includes(id) || personalBalance < item.price) return;
    soundEngine.unlock();
    soundEngine.playComplete();
    const nextPersonal = personalBalance - item.price;
    const nextOwned = [...ownedLockerCollectibles, id];
    const nextHelmet = item.kind === 'helm' ? item.swatchHex : equippedHelmetColor;
    const nextTxns = appendMBankingTxn(mbankingTxns, {
      title: `Loker: ${item.label}`,
      amount: item.price,
      kind: 'out',
      dateLabel: formatShortDate(calendar),
      category: 'dekorasi',
    });
    setPersonalBalance(nextPersonal);
    setOwnedLockerCollectibles(nextOwned);
    setEquippedHelmetColor(nextHelmet);
    setMBankingTxns(nextTxns);
    persistCurrentSave({
      personalBalance: nextPersonal,
      ownedLockerCollectibles: nextOwned,
      equippedHelmetColor: nextHelmet,
      mbankingTxns: nextTxns,
    });
    showFeedback('Koleksi Tersimpan', `${item.label} masuk ke rak loker pribadi.`);
  };

  const handleEquipHelmetColor = (hex: string | null) => {
    soundEngine.unlock();
    soundEngine.playClick();
    setEquippedHelmetColor(hex);
    persistCurrentSave({ equippedHelmetColor: hex });
    showFeedback(
      hex ? 'Helm Dipasang' : 'Helm Disimpan',
      hex ? 'Warna helm pilihan siap menemani perjalanan shift.' : 'Helm disimpan kembali di loker.',
    );
  };

  const handleSaveOutdoorNotice = (text: string) => {
    const clean = text.trim().slice(0, 60) || 'Kerja Santai Tetap Teliti';
    soundEngine.unlock();
    soundEngine.playClick();
    setOutdoorNoticeText(clean);
    sceneRef.current?.setOutdoorNoticeText(clean);
    persistCurrentSave({ outdoorNoticeText: clean });
    showFeedback('Papan Diperbarui', `"${clean}" dipasang di papan pengumuman luar.`);
  };

  const handleAnswerQuickInquiry = (index: number) => {
    if (!activeQuickInquiry) return;
    soundEngine.unlock();
    soundEngine.playComplete();
    const isCorrect = index === activeQuickInquiry.correctIndex;
    const nextCount = quickInquiryCount + (isCorrect ? 1 : 0);
    if (isCorrect) {
      setQuickInquiryCount(nextCount);
      setMood((m) => clampMood(m + 5));
      persistCurrentSave({ quickInquiryCount: nextCount });
      showFeedback(
        'Arahan Tepat! (+5 mood)',
        activeQuickInquiry.staffReply
          ? `Petugas: “${activeQuickInquiry.staffReply}” — Penumpang: “${activeQuickInquiry.thankReply}”`
          : activeQuickInquiry.thankReply,
      );
    } else {
      showFeedback(
        'Arahan Dikoreksi Rekan',
        'Tidak apa-apa, petugas lain sudah bantu mengarahkan penumpang.',
        'gentle',
      );
    }
    setActiveQuickInquiry(null);
  };

  const handleWaveBack = () => {
    soundEngine.unlock();
    soundEngine.playComplete();
    setTrainWaveAvailable(false);
    setMood((m) => clampMood(m + 5));
    showFeedback('Lambaian Dibalas', pickTrainWaveMessage());
  };

  const handleUndoBill = () => {
    soundEngine.playClick();
    setChangeBills((prev) => prev.slice(0, -1));
  };

  const handleClearBills = () => {
    soundEngine.playClick();
    setChangeBills([]);
  };

  const handleAutoFillChangeBills = () => {
    if (!activeOrder) return;
    soundEngine.playClick();
    setChangeBills(buildAutoChangeBillsForOrder(activeOrder));
    autoFilledCashOrderIdRef.current = activeOrder.id;
  };

  const handleRequestReplaceTornBill = (tone: ResponseToneId = 'ramah') => {
    if (!activeOrder?.tornBill || activeOrder.tornBill.replaced) return;
    soundEngine.unlock();
    soundEngine.playComplete();
    setActiveOrder((prev) =>
      prev && prev.tornBill
        ? { ...prev, tornBill: { ...prev.tornBill, replaced: true } }
        : prev,
    );
    recordToneChoice('torn_bill', tone);
  };

  const handleCycleFan = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playClick();
    const nextSpeed = (((fanSpeed + 1) % 4) as FanSpeed);
    setFanSpeed(nextSpeed);
    soundEngine.setFanSpeed(nextSpeed);
    sceneRef.current?.setFanSpeed(nextSpeed);
  }, [fanSpeed]);

  const handleWipeGlass = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playGlassWipe();
    setWindowSmudge(0);
    sceneRef.current?.setWindowSmudge(0);
    setMood((m) => clampMood(m + 4));
    setJournalStats((j) => ({ ...j, glassWipesDone: (j.glassWipesDone ?? 0) + 1 }));
    showFeedback('Kaca Loket Kinclong', 'Embun dan noda kaca sudah dibersihkan.');
  }, [showFeedback]);

  const handleToggleUv = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playUvClick();
    setUvActive((prev) => {
      const next = !prev;
      if (next) {
        setActiveOrder((ord) =>
          ord && ord.uvBill ? { ...ord, uvBill: { ...ord.uvBill, checked: true } } : ord,
        );
      }
      return next;
    });
  }, []);

  const handleRejectCounterfeit = useCallback(
    (tone: ResponseToneId = 'ramah') => {
      if (!activeOrder?.uvBill || !activeOrder.uvBill.isCounterfeit || activeOrder.uvBill.replaced) {
        return;
      }
      soundEngine.unlock();
      soundEngine.playComplete();
      setActiveOrder((prev) =>
        prev && prev.uvBill
          ? { ...prev, uvBill: { ...prev.uvBill, replaced: true, checked: true } }
          : prev,
      );
      setUvActive(false);
      setJournalStats((j) => ({ ...j, counterfeitCaught: (j.counterfeitCaught ?? 0) + 1 }));
      setShiftStats((s) => ({
        ...s,
        counterfeitCaughtThisShift: (s.counterfeitCaughtThisShift ?? 0) + 1,
      }));
      recordToneChoice('counterfeit', tone);
    },
    [activeOrder, recordToneChoice],
  );

  const handleRedirectWrongCounter = useCallback(
    (tone: ResponseToneId = 'ramah') => {
      if (!activeOrder || activeOrder.serviceType !== 'wrong_counter' || isPassengerLeaving) return;
      soundEngine.unlock();
      soundEngine.playComplete();
      setJournalStats((j) => ({
        ...j,
        wrongCounterHelped: (j.wrongCounterHelped ?? 0) + 1,
        priorityPoints: (j.priorityPoints ?? 0) + 15,
      }));
      setTotalPassengersServed((prev) => prev + 1);
      setShiftStats((prev) => ({
        ...prev,
        passengersServed: prev.passengersServed + 1,
        accuracySum: prev.accuracySum + 100,
        perfectCount: prev.perfectCount + 1,
        wrongCounterHelpedThisShift: (prev.wrongCounterHelpedThisShift ?? 0) + 1,
        priorityPointsThisShift: (prev.priorityPointsThisShift ?? 0) + 15,
      }));
      recordToneChoice('wrong_counter', tone);
      setIsPassengerLeaving(true);
      setPassengerAtWindow(false);
      setPrintedDraft(null);
      setTicketStamped(false);
      setActivePreset('front');
      sceneRef.current?.setCameraPreset('front');
      sceneRef.current?.setPassengerPhase('leaving');
      setTutorialStepIndex((prev) => (prev === 3 ? 4 : prev));
    },
    [activeOrder, isPassengerLeaving, recordToneChoice],
  );

  const cashChangeGiven = useMemo(
    () => changeBills.reduce((acc, v) => acc + v, 0),
    [changeBills],
  );

  const handleHandover = () => {
    if (!activeOrder || !printedDraft || !ticketStamped || isPassengerLeaving) return;
    if (
      activeOrder.serviceType !== 'refund' &&
      activeOrder.paymentMethod === 'qris' &&
      qrisStatus !== 'paid'
    ) {
      handleSelectPreset('qris');
      showFeedback('Cek QRIS Dulu', 'Tunggu pembayaran QRIS masuk sebentar.', 'gentle');
      return;
    }

    const record = evaluateTransaction(
      activeOrder,
      printedDraft,
      cashChangeGiven,
      ticketStamped,
      draft.idVerified,
    );
    soundEngine.playComplete();

    const cashDelta =
      activeOrder.serviceType === 'refund' ? -activeOrder.refundAmount : activeOrder.totalPrice;
    const ticketCountDelta = activeOrder.serviceType === 'ticket' ? activeOrder.quantity : 0;

    // Phase 3 & 4: Track route count, Fase 4 ticket varieties, priority points, torn bills
    const routeKey = `${activeOrder.destinationCode} · ${activeOrder.destinationName}`;
    const isGroupOrder = activeOrder.serviceType === 'ticket' && activeOrder.quantity >= 3;
    const isRoundTrip = activeOrder.serviceType === 'ticket' && activeOrder.tripMode === 'round_trip';
    const isConnecting = activeOrder.serviceType === 'ticket' && activeOrder.tripMode === 'connecting';
    const isUpgrade = activeOrder.serviceType === 'upgrade';
    const hasBaggageCoupon =
      activeOrder.serviceType === 'ticket' && printedDraft.baggageCouponAdded;
    const isPriority = Boolean(activeOrder.priorityType && activeOrder.priorityType !== 'none');
    const prioBonus = record.priorityBonus ?? 0;
    const tornCaught = Boolean(activeOrder.tornBill?.replaced);
    const tornMissed = Boolean(record.tornBillMissed);
    const counterfeitMissed = Boolean(record.counterfeitMissed);

    if (rushHourActive) {
      setRushHourStats((prev) => ({
        served: prev.served + 1,
        accuracySum: prev.accuracySum + record.accuracyPercent,
      }));
    } else {
      setJournalStats((j) => ({
        ...j,
        routeCounts: {
          ...j.routeCounts,
          [routeKey]: (j.routeCounts[routeKey] ?? 0) + 1,
        },
        groupTicketsServed: (j.groupTicketsServed ?? 0) + (isGroupOrder ? 1 : 0),
        roundTripTicketsServed: (j.roundTripTicketsServed ?? 0) + (isRoundTrip ? 1 : 0),
        connectingTicketsServed: (j.connectingTicketsServed ?? 0) + (isConnecting ? 1 : 0),
        classUpgradesServed: (j.classUpgradesServed ?? 0) + (isUpgrade ? 1 : 0),
        baggageCouponsIssued: (j.baggageCouponsIssued ?? 0) + (hasBaggageCoupon ? 1 : 0),
        priorityPassengersServed: (j.priorityPassengersServed ?? 0) + (isPriority ? 1 : 0),
        priorityPoints: (j.priorityPoints ?? 0) + prioBonus,
        tornBillsCaught: (j.tornBillsCaught ?? 0) + (tornCaught ? 1 : 0),
        tornBillsMissed: (j.tornBillsMissed ?? 0) + (tornMissed ? 1 : 0),
        counterfeitMissed: (j.counterfeitMissed ?? 0) + (counterfeitMissed ? 1 : 0),
        touristsServed: (j.touristsServed ?? 0) + (activeOrder.isTourist ? 1 : 0),
        goShowServed: (j.goShowServed ?? 0) + (activeOrder.isGoShow ? 1 : 0),
        studyToursServed: (j.studyToursServed ?? 0) + (activeOrder.isStudyTourGroup ? 1 : 0),
      }));
    }

    let lostReturnedDelta = 0;
    if (!rushHourActive && activeOrder.isReturningForLostItem) {
      lostReturnedDelta = 1;
      setLostFoundHistory((prev) =>
        prev.map((it) =>
          it.id === activeOrder.isReturningForLostItem ? { ...it, returned: true } : it,
        ),
      );
      setMood((m) => clampMood(m + 10));
    }

    let regDelta = 0;
    if (!rushHourActive && activeOrder.isRegular && activeOrder.regularId) {
      regDelta = 1;
      const res = updateRegularRelationAfterService(
        regularRelations,
        activeOrder.regularId,
        record.accuracyPercent,
      );
      const nextRel = res.next;
      if (activeOrder.willDropGift) {
        nextRel[activeOrder.regularId] = {
          ...nextRel[activeOrder.regularId],
          lastGiftDay: dayOfYear,
        };
      }
      setRegularRelations(nextRel);
      const cardSync = syncUnlockedGreetingCards(nextRel, collectedGreetingCards);
      if (cardSync.newlyUnlocked.length > 0) {
        setCollectedGreetingCards(cardSync.nextCardIds);
        persistCurrentSave({
          regularRelations: nextRel,
          collectedGreetingCards: cardSync.nextCardIds,
        });
        showFeedback(
          'Kartu Ucapan Baru Terkumpul!',
          `Dari ${cardSync.newlyUnlocked[0].senderName} — cek Buku Stempel di HP Pribadi.`,
        );
      }
    }

    if (!rushHourActive) {
      if (activeOrder.willDropGift) {
        setTrayGiftLabel(activeOrder.willDropGift);
        sceneRef.current?.setGiftSnackOnTray(true);
      } else if (activeOrder.willLeaveLostItem) {
        setTrayLostItem({
          type: activeOrder.willLeaveLostItem,
          ownerName: activeOrder.passengerName,
          ownerId: activeOrder.regularId,
        });
        sceneRef.current?.setLostItemOnTray(activeOrder.willLeaveLostItem);
      }

      const isRefundTx = activeOrder.serviceType === 'refund';
      const cashRevDelta = isRefundTx
        ? -activeOrder.refundAmount
        : activeOrder.paymentMethod === 'tunai'
          ? activeOrder.totalPrice
          : 0;
      const qrisRevDelta =
        !isRefundTx && activeOrder.paymentMethod === 'qris'
          ? activeOrder.totalPrice
          : 0;

      setMood((m) => clampMood(m - 2));
      hungerDecayAccRef.current += 0.45;
      thirstDecayAccRef.current += 0.95;
      const serveHungerDrop = Math.floor(hungerDecayAccRef.current);
      if (serveHungerDrop > 0) {
        hungerDecayAccRef.current -= serveHungerDrop;
        setHunger((prev) => clampNeed(prev - serveHungerDrop));
      }
      const serveThirstDrop = Math.floor(thirstDecayAccRef.current);
      if (serveThirstDrop > 0) {
        thirstDecayAccRef.current -= serveThirstDrop;
        setThirst((prev) => clampNeed(prev - serveThirstDrop));
      }
      setBalance((prev) => Math.max(0, prev + cashDelta));
      setTotalPassengersServed((prev) => prev + 1);
      setTotalTicketsSold((prev) => prev + ticketCountDelta);
      setShiftStats((prev) => ({
        ...prev,
        passengersServed: prev.passengersServed + 1,
        ticketsSold: prev.ticketsSold + ticketCountDelta,
        revenue: prev.revenue + Math.max(0, cashDelta),
        cashRevenue: prev.cashRevenue + cashRevDelta,
        qrisRevenue: prev.qrisRevenue + qrisRevDelta,
        refundTotalThisShift:
          (prev.refundTotalThisShift ?? 0) +
          (isRefundTx ? activeOrder.refundAmount : 0),
        accuracySum: prev.accuracySum + record.accuracyPercent,
        perfectCount: prev.perfectCount + (record.accuracyPercent === 100 ? 1 : 0),
        lostItemsReturnedThisShift: prev.lostItemsReturnedThisShift + lostReturnedDelta,
        regularsServedThisShift: prev.regularsServedThisShift + regDelta,
        changeErrorThisShift: prev.changeErrorThisShift || !record.checks.changeOk,
        priorityServedThisShift: (prev.priorityServedThisShift ?? 0) + (isPriority ? 1 : 0),
        priorityPointsThisShift: (prev.priorityPointsThisShift ?? 0) + prioBonus,
        tornBillsCaughtThisShift: (prev.tornBillsCaughtThisShift ?? 0) + (tornCaught ? 1 : 0),
        tornBillsMissedThisShift: (prev.tornBillsMissedThisShift ?? 0) + (tornMissed ? 1 : 0),
        counterfeitMissedThisShift: (prev.counterfeitMissedThisShift ?? 0) + (counterfeitMissed ? 1 : 0),
        transactions: [...prev.transactions, record],
      }));
      setPersonalRecords((prev) => {
        const nextStreak =
          record.accuracyPercent === 100 ? prev.currentAccuracyStreak + 1 : 0;
        const nextBestStreak = Math.max(prev.bestAccuracyStreak, nextStreak);
        const servedNow = shiftStats.passengersServed + 1;
        const isNewShiftRecord = servedNow > prev.maxPassengersInShift;
        const updated: PersonalRecords = {
          ...prev,
          currentAccuracyStreak: nextStreak,
          bestAccuracyStreak: nextBestStreak,
          maxPassengersInShift: isNewShiftRecord ? servedNow : prev.maxPassengersInShift,
          maxPassengersDate: isNewShiftRecord
            ? formatShortDate(calendar)
            : prev.maxPassengersDate,
        };
        persistCurrentSave({ personalRecords: updated });
        return updated;
      });
    }

    const amountText =
      activeOrder.serviceType === 'refund'
        ? `Refund ${formatRupiah(activeOrder.refundAmount)}`
        : `+${formatRupiah(activeOrder.totalPrice)}`;
    const prioHint = prioBonus > 0 ? ` +${prioBonus} pt ramah!` : '';
    const extraHint = activeOrder.willDropGift
      ? ` Ada ${activeOrder.willDropGift} di meja!`
      : activeOrder.willLeaveLostItem
        ? ` ${LOST_ITEM_LABELS[activeOrder.willLeaveLostItem]} tertinggal di kaca!`
        : '';

    const isCleanTransaction =
      record.accuracyPercent === 100 && !tornMissed && !counterfeitMissed;
    showFeedback(
      `Akurasi ${record.accuracyPercent}% · ${amountText}${prioHint}`,
      `${isCleanTransaction ? activeOrder.closingThanks : record.friendlyNote}${extraHint}`.trim(),
      isCleanTransaction ? 'positive' : 'gentle',
    );

    const isDoubleSlide =
      activeOrder.serviceType === 'ticket' &&
      (printedDraft.tripMode === 'round_trip' || printedDraft.tripMode === 'connecting');
    soundEngine.playTraySlide();
    triggerHaptic('tap');
    setIsPassengerLeaving(true);
    setPassengerAtWindow(false);
    setPrintedDraft(null);
    setTicketStamped(false);
    setChangeBills([]);
    setQrisStatus('idle');
    setIdCardOpen(false);
    setActivePreset('front');
    sceneRef.current?.setCameraPreset('front');
    sceneRef.current?.setCashDrawerOpen(false);
    sceneRef.current?.setPrintedTicketVisible(false);
    sceneRef.current?.triggerTicketSlide(isDoubleSlide);
    sceneRef.current?.setTrayCashVisible(false);
    sceneRef.current?.setIdCardOnTray(false);
    sceneRef.current?.setQrisState('idle', 'Rp0');
    sceneRef.current?.setPassengerPhase('leaving');
    setTutorialStepIndex((prev) => (prev === 3 ? 4 : prev));
  };

  // Single contextual action button in CameraSnapBar
  const contextAction = useMemo(() => {
    if (screen !== 'playing') return null;

    if (!activeOrder || !passengerAtWindow) {
      if (isPassengerLeaving) return null;
      if (waitingForQueueCall && !shiftEndedPendingRef.current) {
        const nextCode = `A-${String(queueCounter + 1).padStart(3, '0')}`;
        return {
          label: `Panggil ${nextCode}`,
          icon: 'call_next' as const,
          onClick: handleCallNextPassenger,
        };
      }
      return {
        label: 'Selesaikan Shift',
        icon: 'finish_shift' as const,
        onClick: () => setClosingBalanceOpen(true),
      };
    }

    if (activeOrder.serviceType === 'wrong_counter') {
      return {
        label: 'Arahkan',
        icon: 'handover' as const,
        onClick: handleRedirectWrongCounter,
      };
    }

    if (!printedDraft) {
      if (activePreset === 'monitor') {
        return {
          label: paperOut
            ? 'Ganti Kertas'
            : activeOrder.serviceType === 'refund'
              ? 'Proses'
              : 'Cetak',
          icon: 'print' as const,
          onClick: handlePrintTicket,
        };
      }
      return {
        label: paperOut
          ? 'Ganti Kertas'
          : activeOrder.serviceType === 'refund'
            ? 'Proses Refund'
            : 'Cetak Bukti',
        icon: 'print' as const,
        onClick: () => handleSelectPreset('monitor'),
      };
    }

    if (!ticketStamped) {
      return {
        label: 'Stempel',
        icon: 'stamp' as const,
        onClick: handleStampTicket,
      };
    }

    const qrisPending =
      activeOrder.serviceType !== 'refund' &&
      activeOrder.paymentMethod === 'qris' &&
      qrisStatus !== 'paid';
    return {
      label: qrisPending ? 'Cek QRIS' : 'Serahkan',
      icon: 'handover' as const,
      onClick: qrisPending ? () => handleSelectPreset('qris') : handleHandover,
    };
  }, [
    activeOrder,
    activePreset,
    finalizeShift,
    handleCallNextPassenger,
    handleHandover,
    handlePrintTicket,
    handleRedirectWrongCounter,
    handleSelectPreset,
    handleStampTicket,
    isPassengerLeaving,
    paperOut,
    passengerAtWindow,
    printedDraft,
    qrisStatus,
    queueCounter,
    screen,
    ticketStamped,
    waitingForQueueCall,
  ]);

  const activeTutorialStep = useMemo(() => {
    if (
      screen !== 'playing' ||
      hudHidden ||
      isOnBreak ||
      rushHourActive ||
      anyModalOpen ||
      hasCompletedTutorial
    ) {
      return null;
    }
    return getTutorialStepByIndex(tutorialStepIndex);
  }, [
    anyModalOpen,
    hasCompletedTutorial,
    hudHidden,
    isOnBreak,
    rushHourActive,
    screen,
    tutorialStepIndex,
  ]);

  const tutorialMonitorMismatch = useMemo(() => {
    if (
      !activeOrder ||
      !passengerAtWindow ||
      activeOrder.serviceType === 'refund' ||
      activeOrder.serviceType === 'wrong_counter'
    ) {
      return false;
    }
    if (activeOrder.serviceType === 'topup') {
      return draft.topUpAmount !== activeOrder.topUpAmount;
    }
    return (
      draft.destinationCode !== activeOrder.destinationCode ||
      draft.trainClass !== activeOrder.trainClass ||
      draft.departureTime !== activeOrder.departureTime ||
      draft.quantity !== activeOrder.quantity ||
      draft.category !== activeOrder.category
    );
  }, [activeOrder, draft, passengerAtWindow]);

  const tutorialHighlights = useMemo(
    () =>
      resolveTutorialHighlights({
        step: activeTutorialStep,
        activePreset,
        activeOrder,
        passengerAtWindow,
        ticketPrinted: Boolean(printedDraft),
        ticketStamped,
        hasMonitorMismatch: tutorialMonitorMismatch,
      }),
    [
      activeOrder,
      activePreset,
      activeTutorialStep,
      passengerAtWindow,
      printedDraft,
      ticketStamped,
      tutorialMonitorMismatch,
    ],
  );

  const hasActiveOrderBanner =
    !arrangeMode && !isOnBreak && Boolean(activeOrder && passengerAtWindow);
  const hudSafeTopPx = hasActiveOrderBanner
    ? 48 + Math.max(52, orderBannerHeight) + 6
    : 56;

  const queueCount = getSimulatedQueueCount({
    hasWaitingPassenger: Boolean(activeOrder && passengerAtWindow),
    gameMinutes: currentMinutes,
    trafficMultiplier: calendar.activeEvent?.trafficMultiplier ?? 1,
    specialEvent: specialEvent?.type ?? 'none',
    weather: currentWeather,
  });

  const leftActionChips = (
    <>
      <div className="rounded-lg border border-[#c58a2c]/40 bg-[#15241e]/88 px-2.5 py-1 text-[10px] font-semibold text-[#efe6d4]">
        Antrean:{' '}
        <span className="font-mono font-bold text-[#e8c468]">{queueCount}</span>
      </div>
      {!breakUsedThisShift && isWithinBreakWindow(calendar.shift, currentMinutes) && (
        <button
          type="button"
          onClick={() => handleStartBreak()}
          className="pointer-events-auto min-h-[44px] rounded-xl border border-[#e8c468]/80 bg-[#254437]/95 px-3 py-1.5 text-[11px] font-bold text-[#f4efe4] shadow active:scale-95"
        >
          Waktunya Istirahat · {getBreakSchedule(calendar.shift).label}
        </button>
      )}
      {trainWaveAvailable && (
        <button
          type="button"
          onClick={handleWaveBack}
          className="pointer-events-auto min-h-[44px] rounded-xl border border-[#e8c468]/70 bg-[#1e332b] px-3 text-[11px] font-bold text-[#f4e4bd] shadow-md active:scale-95"
        >
          Balas Lambai Masinis
        </button>
      )}
      {shouldSuggestWetFloorSign(currentWeather, wetFloorSignOn) && (
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playClick();
            setWetFloorSignOn((prev) => !prev);
          }}
          className={`pointer-events-auto min-h-[44px] rounded-xl border px-3 text-[11px] font-bold shadow-md active:scale-95 ${
            wetFloorSignOn
              ? 'border-[#15241e] bg-[#f2bf24] text-[#15241e]'
              : 'border-[#f2bf24]/60 bg-[#1e332b] text-[#f2d06b]'
          }`}
        >
          {wetFloorSignOn ? 'Tanda Basah: ON' : 'Pasang Lantai Basah'}
        </button>
      )}
    </>
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#182620]">
      {/* Isolated Full-Viewport WebGL Container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Playing HUD (hidden cleanly during Photo / Free-Cam Mode or Outdoor Photo Booth) */}
      {screen === 'playing' && !hudHidden && !photoBoothOpen && (
        <>
          {!arrangeMode && (
            <TopBar
              calendar={calendar}
              currentMinutes={currentMinutes}
              balance={balance}
              shiftTotalRevenue={shiftStats.cashRevenue + shiftStats.qrisRevenue}
              ticketsSold={shiftStats.ticketsSold}
              weather={currentWeather}
              mood={mood}
              roomTempC={roomTempC}
              fanSpeed={fanSpeed}
              windowSmudge={windowSmudge}
              rushHourStatus={
                rushHourActive
                  ? { remainingSec: rushHourRemainingSec, served: rushHourStats.served }
                  : null
              }
              specialEventTitle={specialEvent?.title ?? null}
              onCycleFan={handleCycleFan}
              onWipeGlass={handleWipeGlass}
              onOpenPhone={() => {
                soundEngine.playClick();
                setPhoneOpen(true);
              }}
              onTogglePhotoMode={() => {
                soundEngine.playClick();
                setHudHidden(true);
              }}
              onOpenSettings={() => setSettingsOpen(true)}
              onFullscreenUnsupported={(msg) => showFeedback('Info Layar Penuh', msg, 'gentle')}
              pulsePhone={tutorialHighlights.pulsePhone}
            />
          )}

          {hasActiveOrderBanner && activeOrder && (
            <ActiveOrderBanner
              order={activeOrder}
              idVerified={draft.idVerified}
              qrisStatus={qrisStatus}
              textSize={settings.textSize ?? 'normal'}
              onHeightChange={setOrderBannerHeight}
              onInspectIdCard={() => {
                soundEngine.playClick();
                setIdCardOpen(true);
              }}
            />
          )}

          {hasActiveOrderBanner && activeOrder && activePreset === 'front' && (
            <div
              style={{ top: `${hudSafeTopPx}px` }}
              className="pointer-events-none fixed inset-x-3 z-20 flex flex-col items-center gap-1.5 landscape:inset-x-[94px] lg:contents"
            >
              <PassengerDialogCard
                order={activeOrder}
                activePreset={activePreset}
                ticketPrinted={Boolean(printedDraft)}
                ticketStamped={ticketStamped}
                idVerified={draft.idVerified}
                qrisStatus={qrisStatus}
                cashChangeGiven={cashChangeGiven}
                topPx={hudSafeTopPx}
                onInspectIdCard={() => {
                  soundEngine.playClick();
                  setIdCardOpen(true);
                }}
                onRedirectWrongCounter={handleRedirectWrongCounter}
                onRespondTone={(tone) => recordToneChoice('hurry', tone)}
              />

              {!anyModalOpen && (
                <div className="pointer-events-none flex w-full max-w-md items-start justify-start gap-2 landscape:max-w-sm lg:contents">
                  <div
                    style={{ top: `${hudSafeTopPx}px` }}
                    className="pointer-events-none flex flex-wrap items-center gap-1.5 lg:fixed lg:left-3 lg:z-20 lg:flex-col lg:items-start"
                  >
                    {leftActionChips}
                  </div>
                </div>
              )}
            </div>
          )}

          {!isOnBreak && activePreset === 'monitor' && (
            <MonitorOverlay
              shift={calendar.shift}
              activeEvent={calendar.activeEvent}
              order={passengerAtWindow ? activeOrder : null}
              draft={draft}
              ticketPrinted={Boolean(printedDraft)}
              ticketStamped={ticketStamped}
              hasPassenger={Boolean(activeOrder && passengerAtWindow)}
              orderAssistMode={settings.orderAssistMode ?? 'auto'}
              textSize={settings.textSize ?? 'normal'}
              monitorRebooting={monitorRebooting}
              rebootProgress={rebootProgress}
              activeIncident={activeIncident}
              onRestartMonitor={handleRestartMonitor}
              onChangeDraft={setDraft}
              onAppliedSuggestions={() => {
                soundEngine.playClick();
                showFeedback('Saran Diterapkan', 'Semua kolom diisi sesuai pesanan aktif.');
              }}
              onOpenIdCard={() => setIdCardOpen(true)}
              onPrintTicket={handlePrintTicket}
              onStampTicket={handleStampTicket}
              onClose={() => handleSelectPreset('front')}
              tutorialDockedTop={Boolean(activeTutorialStep && activePreset === 'monitor')}
              tutorialHighlightAction={tutorialHighlights.monitorAction}
            />
          )}

          {!isOnBreak && activePreset === 'cash_drawer' && (
            <CashDrawerOverlay
              order={passengerAtWindow ? activeOrder : null}
              changeBills={changeBills}
              orderAssistMode={settings.orderAssistMode ?? 'auto'}
              shiftCashRevenue={shiftStats.cashRevenue}
              shiftQrisRevenue={shiftStats.qrisRevenue}
              hasCashCounter={ownedItems.includes('cash_counter')}
              uvActive={uvActive}
              drawerMessy={drawerMessy}
              onTidyDrawer={handleTidyDrawer}
              smallBillCount={smallBillCount}
              onBundleSmallBills={handleBundleSmallBills}
              onToggleUv={handleToggleUv}
              onRejectCounterfeit={handleRejectCounterfeit}
              onAddBill={handleAddBill}
              onUndoBill={handleUndoBill}
              onClearBills={handleClearBills}
              onAutoFillChange={handleAutoFillChangeBills}
              onRequestReplaceTornBill={handleRequestReplaceTornBill}
              onClose={() => handleSelectPreset('front')}
              tutorialDockedTop={Boolean(activeTutorialStep && activePreset === 'cash_drawer')}
            />
          )}

          {!isOnBreak && activePreset === 'qris' && (
            <QrisOverlay
              order={passengerAtWindow ? activeOrder : null}
              status={qrisStatus}
              shiftCashRevenue={shiftStats.cashRevenue}
              shiftQrisRevenue={shiftStats.qrisRevenue}
              onClose={() => handleSelectPreset('front')}
              tutorialDockedTop={Boolean(activeTutorialStep && activePreset === 'qris')}
            />
          )}

          {!arrangeMode && !anyModalOpen && <DeskTooltip label={deskTooltip} />}

          {/* Queue badge & quiet platform micro-moments when no PassengerDialogCard is active */}
          {!arrangeMode &&
            !isOnBreak &&
            !anyModalOpen &&
            activePreset === 'front' &&
            !hasActiveOrderBanner && (
              <div
                style={{ top: `${hudSafeTopPx}px` }}
                className="pointer-events-none fixed left-3 z-20 flex flex-col items-start gap-1.5 landscape:left-[92px] lg:landscape:left-3"
              >
                {leftActionChips}
              </div>
            )}

          {!arrangeMode && !anyModalOpen && (
            <PlayerNeedsHud
              mood={mood}
              hunger={hunger}
              thirst={thirst}
              isOnBreak={isOnBreak}
              coffeeEmpty={!deskCoffeeFull}
            />
          )}

          <Toast
            feedback={feedback}
            hasOrderBanner={hasActiveOrderBanner}
            bannerBottomPx={hudSafeTopPx}
          />

          {/* Compact +/- Zoom Controls (only shown in Front 360° or Outdoor Break Mode) */}
          {!anyModalOpen && (activePreset === 'front' || isOnBreak) && (
            <div
              className={`fixed right-3 z-20 flex gap-1.5 ${
                isOnBreak
                  ? 'top-1/2 -translate-y-1/2 flex-col'
                  : `${
                      hasActiveOrderBanner && activePreset === 'front'
                        ? 'top-[62%] -translate-y-1/2'
                        : 'top-1/2 -translate-y-1/2'
                    } flex-col landscape:bottom-2 landscape:right-2 landscape:top-auto landscape:translate-y-0 landscape:flex-row lg:landscape:bottom-auto lg:landscape:right-3 lg:landscape:top-1/2 lg:landscape:-translate-y-1/2 lg:landscape:flex-col`
              }`}
            >
              <button
                type="button"
                aria-label="Perbesar kamera"
                onClick={() => sceneRef.current?.adjustZoom(-6)}
                className={`flex h-11 w-11 items-center justify-center rounded-xl border border-[#c58a2c]/55 bg-[#15241e]/90 text-base font-bold text-[#f4efe4] shadow-md active:scale-95 ${
                  tutorialHighlights.pulseZoom ? 'tutorial-pulse-ring' : ''
                }`}
              >
                +
              </button>
              <button
                type="button"
                aria-label="Perkecil kamera"
                onClick={() => sceneRef.current?.adjustZoom(6)}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#c58a2c]/55 bg-[#15241e]/90 text-base font-bold text-[#f4efe4] shadow-md active:scale-95"
              >
                −
              </button>
            </div>
          )}

          {isOnBreak && !anyModalOpen && !photoBoothOpen && (
            <>
              <BreakModeHud
                remainingMinutes={breakRemainingMinutes}
                onJoystickChange={(x, y) => sceneRef.current?.setJoystickInput(x, y)}
                onExitBreak={() => {
                  setPhotoBoothOpen(false);
                  handleExitBreak(false);
                }}
                onOpenPhotoBooth={() => {
                  soundEngine.playClick();
                  setPhotoBoothOpen(true);
                }}
              />
              {isSeatedOutdoor && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setIsSeatedOutdoor(false);
                    sceneRef.current?.setSeatedOutdoor(false, activeSeatRef.current);
                  }}
                  className="fixed bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-full border border-[#c58a2c] bg-[#15241e] px-5 py-2.5 text-xs font-bold text-[#f4efe4] shadow-xl active:scale-95"
                >
                  Berdiri dari Bangku
                </button>
              )}
              {outdoorDialogue && (
                <button
                  type="button"
                  onClick={() => setOutdoorDialogue(null)}
                  className="fixed bottom-36 left-1/2 z-30 w-[calc(100vw-24px)] max-w-sm -translate-x-1/2 rounded-2xl border border-[#c58a2c]/70 bg-[#15241e]/95 px-3.5 py-2.5 text-left text-[#f4efe4] shadow-2xl landscape:bottom-20"
                  aria-label="Tutup obrolan"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-[#e8c468]">
                    <span>
                      {outdoorDialogue.speaker} · {outdoorDialogue.role}
                    </span>
                    <span className="text-[#c6d4cc]">Tutup</span>
                  </div>
                  <p className="mt-1 text-xs leading-snug text-[#f4efe4]">
                    “{outdoorDialogue.text}”
                  </p>
                </button>
              )}
            </>
          )}

          {!arrangeMode && !isOnBreak && !anyModalOpen && activeQuickInquiry && (
            <div className="fixed bottom-[104px] left-1/2 z-30 w-[calc(100vw-24px)] max-w-sm -translate-x-1/2 rounded-2xl border border-[#c58a2c]/70 bg-[#15241e]/95 p-3 text-[#f4efe4] shadow-2xl landscape:bottom-14">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#e8c468]">
                  Numpang Tanya · {activeQuickInquiry.askerName}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveQuickInquiry(null)}
                  className="min-h-[44px] rounded-lg bg-[#1e332b] px-3 text-[11px] font-semibold text-[#c6d4cc] active:scale-95"
                >
                  Lewati
                </button>
              </div>
              <p className="mb-2.5 text-xs leading-snug text-[#f4efe4]">
                “{activeQuickInquiry.question}”
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {activeQuickInquiry.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswerQuickInquiry(idx)}
                    className="min-h-[44px] rounded-xl border border-[#3a5a4c] bg-[#1e332b] px-3 py-2 text-[11px] font-bold text-[#f4efe4] active:scale-[0.98]"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!arrangeMode && activeTutorialStep && (
            <TutorialHint
              step={activeTutorialStep}
              dockPosition={activePreset === 'front' ? 'bottom' : 'below_banner'}
              hasOrderBanner={Boolean(activeOrder && passengerAtWindow)}
              onNext={handleTutorialNext}
              onSkip={completeTutorial}
            />
          )}

          {!arrangeMode && !isOnBreak && (
            <CameraSnapBar
              activePreset={activePreset}
              onSelectPreset={handleSelectPreset}
              contextAction={contextAction}
              pulsePreset={tutorialHighlights.pulsePreset}
              pulseContextAction={tutorialHighlights.pulseContextAction}
            />
          )}

          {arrangeMode && !isOnBreak && !anyModalOpen && (
            <DeskArrangeBar
              selectedSlotId={selectedSlotId}
              deskSlots={deskSlots}
              ownedTrinkets={ownedTrinkets}
              deskPresets={deskPresets}
              onSelectSlot={(slotId) => {
                soundEngine.unlock();
                soundEngine.playWoodTap(1.15);
                setSelectedSlotId(slotId);
              }}
              onPlaceItem={handlePlaceInSlot}
              onRotateSlot={handleRotateSlot}
              onRemoveSlot={handleRemoveSlot}
              onSavePreset={handleSaveDeskPreset}
              onApplyPreset={handleApplyDeskPreset}
              onOpenShopTrinkets={() => {
                soundEngine.playClick();
                setArrangeMode(false);
                setShopInitialTab('pajangan');
                setShopOpen(true);
              }}
              onDone={handleExitArrangeMode}
            />
          )}
        </>
      )}

      {/* Main Menu over Live 3D Scene */}
      {screen === 'menu' && (
        <MainMenu
          hasSave={Boolean(savedData)}
          savedData={savedData}
          savedCalendar={savedCalendar}
          careerRank={careerRank}
          personalBalance={personalBalance}
          activeStationName={activeStation.name}
          staffName={staffName}
          legacyCount={legacyCount}
          onContinue={handleContinue}
          onNewGame={() => {
            soundEngine.unlock();
            soundEngine.playClick();
            setNewGameModalOpen(true);
          }}
          onOpenSettings={() => setSettingsOpen(true)}
          confirmingReset={confirmingReset}
          onTriggerReset={() => setConfirmingReset(true)}
          onCancelReset={() => setConfirmingReset(false)}
          onResetConfirm={handleResetConfirm}
        />
      )}

      {screen === 'menu' && newGameModalOpen && (
        <NewGameModal
          hasSave={Boolean(savedData)}
          savedLabel={savedCalendar ? formatFullDate(savedCalendar) : null}
          initialStaffName={staffName}
          onCancel={() => {
            soundEngine.playClick();
            setNewGameModalOpen(false);
          }}
          onConfirmStart={handleNewGame}
        />
      )}

      {/* Shift Summary Modal */}
      {screen === 'shift_summary' && !showPayslipModal && (
        <ShiftSummaryModal
          completedCalendar={calendar}
          nextCalendar={nextCalendar}
          stats={shiftStats}
          totalBalance={balance}
          personalBalance={personalBalance}
          careerRank={careerRank}
          hasPendingPayslip={Boolean(pendingPayslip)}
          onOpenShop={() => setShopOpen(true)}
          onOpenJournal={() => setJournalOpen(true)}
          onStartNextShift={handleNextShiftButton}
          onBackToMenu={handleBackToMenu}
        />
      )}

      {/* Monthly Payslip Modal */}
      {showPayslipModal && pendingPayslip && (
        <PayslipModal
          payslip={pendingPayslip}
          personalBalance={personalBalance}
          savingsBalance={savingsAccount.balance}
          savingsGoal={getSavingsGoalById(savingsGoalId)}
          onContinue={handlePayslipContinue}
        />
      )}

      {/* Shop / Desk Catalog Modal */}
      {shopOpen && (
        <ShopModal
          personalBalance={personalBalance}
          careerRank={careerRank}
          baseSalary={getRankConfig(careerRank).baseSalary}
          daysUntilPayday={getDaysUntilPayday(calendar)}
          ownedItems={ownedItems}
          ownedTrinkets={ownedTrinkets}
          activeTrinketId={activeTrinketId}
          deskSlots={deskSlots}
          initialTab={shopInitialTab}
          onEnterArrangeMode={isOnBreak ? undefined : handleEnterArrangeMode}
          onBuyTrinket={handleBuyTrinket}
          onEquipTrinket={handleEquipTrinket}
          onRemoveTrinket={handleRemoveTrinketFromAll}
          savingsGoalId={savingsGoalId}
          savingsAccount={savingsAccount}
          onDepositSavings={handleDepositSavings}
          onWithdrawSavings={handleWithdrawSavings}
          onBuyItem={handleBuyItem}
          onSelectGoal={handleSelectGoal}
          onClose={() => {
            setShopOpen(false);
            setShopInitialTab('upgrade');
          }}
        />
      )}

      {/* Interactive Desk Calendar Modal */}
      {calendarOpen && (
        <CalendarModal
          calendar={calendar}
          modifiers={activeYearModifiers}
          onClose={() => setCalendarOpen(false)}
        />
      )}

      {/* Shift Handover Logbook Modal */}
      {logbookOpen && (
        <ShiftLogModal
          calendar={calendar}
          entries={shiftLogEntries}
          staffNotes={staffLogNotes}
          onClose={() => setLogbookOpen(false)}
        />
      )}

      {/* Handy Talky Dispatch Modal */}
      {htOpen && (
        <HtModal
          messages={htMessages}
          htMuted={htMuted}
          onToggleHtMute={() => setHtMuted((prev) => !prev)}
          onTriggerAnnouncement={() => {
            soundEngine.unlock();
            soundEngine.playPaAnnouncement();
            const line =
              PA_ANNOUNCEMENTS[Math.floor(Math.random() * PA_ANNOUNCEMENTS.length)];
            showFeedback('Pengumuman Pengeras Suara', line);
          }}
          onReportPlatformSafety={handleReportPlatformSafety}
          onClose={() => setHtOpen(false)}
        />
      )}

      {/* Journal & Achievements Modal */}
      {journalOpen && (
        <JournalModal
          totalTicketsSold={totalTicketsSold}
          totalShiftsCompleted={totalShiftsCompleted}
          totalPassengersServed={totalPassengersServed}
          journalStats={journalStats}
          unlockedAchievements={unlockedAchievements}
          regularRelations={regularRelations}
          lostFoundHistory={lostFoundHistory}
          currentDayOfYear={calendar.dayOfYear}
          currentYear={calendar.year}
          personalRecords={personalRecords}
          onArchiveLostItem={handleArchiveLostItem}
          onClose={() => setJournalOpen(false)}
        />
      )}

      {/* Station Transfer Modal */}
      {transferOpen && (
        <StationTransferModal
          activeStationId={activeStationId}
          careerRank={careerRank}
          onSelectStation={handleSelectStation}
          onClose={() => setTransferOpen(false)}
        />
      )}

      {/* ID Card Verification Overlay */}
      {idCardOpen && activeOrder?.idCard && (
        <IdCardOverlay
          card={activeOrder.idCard}
          verified={draft.idVerified}
          onVerify={handleVerifyIdCard}
          onClose={() => setIdCardOpen(false)}
        />
      )}

      {/* Station Ecosystem Event Prompt (Fase 6) */}
      {screen === 'playing' && !arrangeMode && !anyModalOpen && !isOnBreak && (
        <StationEventPrompt
          visitor={activeVisitor}
          lostPerson={lostPerson}
          quiz={activeQuiz}
          onAcknowledgeVisitor={handleAcknowledgeVisitor}
          onAnnounceLostPerson={handleAnnounceLostPerson}
          onAnswerQuiz={handleAnswerQuiz}
          onDismiss={() => {
            if (activeVisitor) setActiveVisitor(null);
            else if (lostPerson) setLostPerson(null);
            else if (activeQuiz) setActiveQuiz(null);
          }}
        />
      )}

      {/* Coworker Handover Chat Modal (Fase 6) */}
      {staffChat && (
        <StaffChatModal
          scenario={staffChat}
          onSelectOption={handleStaffChatOption}
          onClose={() => setStaffChat(null)}
        />
      )}

      {/* Weekly Rating Board Modal (Fase 6) */}
      {ratingBoardOpen && (
        <RatingBoardModal
          reviews={weeklyReviews}
          paperRollReserve={paperRollReserve}
          catFeedCount={catFeedCount}
          quizScore={quizScore}
          onClose={() => setRatingBoardOpen(false)}
        />
      )}

      {/* Customization & Collection Modal (Fase 7) */}
      {customizeOpen && (
        <CustomizeModal
          personalBalance={personalBalance}
          customization={customization}
          unlockedAchievements={unlockedAchievements}
          snackStock={snackStock}
          activeDeskSnack={activeDeskSnack}
          radioOn={settings.radioOn}
          radioChannel={settings.radioChannel ?? 'akustik'}
          deskLampColor={settings.deskLampColor ?? 'warm'}
          unlockedMiniatures={unlockedMiniatures}
          onBuyOrEquipUniform={handleBuyOrEquipUniform}
          onBuyOrEquipLanyard={handleBuyOrEquipLanyard}
          onBuyOrEquipWatch={handleBuyOrEquipWatch}
          onToggleOrBuySticker={handleToggleOrBuySticker}
          onBuyOrEquipKeychain={handleBuyOrEquipKeychain}
          onBuyOrServeSnack={handleBuyOrServeSnack}
          onSelectRadioChannel={handleSelectRadioChannel}
          onToggleRadioPower={() =>
            handleUpdateSettings({ ...settings, radioOn: !settings.radioOn })
          }
          onSelectDeskLampColor={handleSelectDeskLampColor}
          onOpenAlbum={() => {
            setCustomizeOpen(false);
            setAlbumOpen(true);
          }}
          onClose={() => setCustomizeOpen(false)}
        />
      )}

      {/* Photo Album Modal (Fase 7) */}
      {albumOpen && (
        <AlbumModal
          photos={photoAlbum}
          selectedFilter={preferredPhotoFilter}
          onSelectFilter={(filter) => {
            soundEngine.playClick();
            setPreferredPhotoFilter(filter);
            persistCurrentSave({ preferredPhotoFilter: filter });
          }}
          onCaptureNow={screen === 'playing' ? handleCaptureSnapshot : undefined}
          onDeletePhoto={handleDeletePhoto}
          onClose={() => setAlbumOpen(false)}
        />
      )}

      {/* Rush Hour Modal */}
      {rushHourOpen && (
        <RushHourModal
          record={rushHourBest}
          lastRun={rushHourLastRun}
          onStart={handleStartRushHour}
          onClose={() => setRushHourOpen(false)}
        />
      )}

      {/* Yearly Wrapped Recap Modal */}
      {wrappedModalData && (
        <YearlyWrappedModal
          data={wrappedModalData}
          onClose={() => setWrappedModalData(null)}
        />
      )}

      {/* Early Retirement & Endless Legacy Modal */}
      {legacyOpen && (
        <LegacyModal
          generationNext={legacyCount + 1}
          totalWealth={personalBalance + savingsAccount.balance}
          goalTarget={
            SAVINGS_GOALS.find((g) => g.id === savingsGoalId)?.targetAmount ??
            SAVINGS_GOALS[0].targetAmount
          }
          legacyHistory={legacyHistory}
          eligible={isLegacyEligible(
            careerRank,
            personalBalance + savingsAccount.balance,
            SAVINGS_GOALS.find((g) => g.id === savingsGoalId)?.targetAmount ??
              SAVINGS_GOALS[0].targetAmount,
          )}
          onChooseEndless={handleChooseEndless}
          onRetireNewLegacy={handleRetireNewLegacy}
          onClose={() => setLegacyOpen(false)}
        />
      )}

      {/* HP Pribadi Modal (Smartphone launcher for secondary apps) */}
      {phoneOpen && (
        <PhoneModal
          clockLabel={formatClockTime(currentMinutes)}
          dateLabel={formatShortDate(calendar)}
          monthName={calendar.monthName}
          stationName={activeStation.name}
          careerRank={careerRank}
          personalBalance={personalBalance}
          baseSalary={getRankConfig(careerRank).baseSalary}
          daysUntilPayday={getDaysUntilPayday(calendar)}
          legacyCount={legacyCount}
          textSize={settings.textSize ?? 'normal'}
          groupMessages={staffGroupMessages}
          groupReplies={staffGroupReplies}
          savingsAccount={savingsAccount}
          monthlyBills={activeMonthlyBills}
          mbankingTxns={mbankingTxns}
          activeDelivery={activeDelivery}
          deliveryVouchers={deliveryVouchers}
          onReplyGroupChat={handleReplyGroupChat}
          onPayBill={handlePayBill}
          onDepositSavings={handleDepositSavings}
          onOrderDelivery={handleOrderDelivery}
          onOpenShop={() => {
            soundEngine.playClick();
            setShopOpen(true);
          }}
          onOpenCalendar={() => {
            soundEngine.playClick();
            setCalendarOpen(true);
          }}
          onOpenJournal={() => {
            soundEngine.playClick();
            setJournalOpen(true);
          }}
          onOpenStationTransfer={() => {
            soundEngine.playClick();
            setTransferOpen(true);
          }}
          onOpenCustomize={() => {
            soundEngine.playClick();
            setCustomizeOpen(true);
          }}
          onOpenAlbum={() => {
            soundEngine.playClick();
            setAlbumOpen(true);
          }}
          onOpenStampBook={() => {
            soundEngine.playClick();
            setStampBookOpen(true);
          }}
          collectedCardCount={collectedGreetingCards.length}
          onOpenRushHour={() => {
            soundEngine.playClick();
            setRushHourOpen(true);
          }}
          onOpenLegacy={() => {
            soundEngine.playClick();
            setLegacyOpen(true);
          }}
          shift={calendar.shift}
          currentMinutes={currentMinutes}
          shiftEndMinutes={calendar.shiftEndMinutes}
          breakUsedThisShift={breakUsedThisShift}
          nextWeekShiftText={getNextWeekShiftSummary(calendar.year, calendar.dayOfYear).text}
          onQuickSnapshot={
            screen === 'playing'
              ? () => {
                  setPhoneOpen(false);
                  handleCaptureSnapshot();
                }
              : undefined
          }
          onOpenGuide={() => setQuickGuideOpen(true)}
          onClose={() => setPhoneOpen(false)}
        />
      )}

      {/* Buku Stempel & Kartu Ucapan Pelanggan */}
      {stampBookOpen && (
        <StampBookModal
          collectedIds={collectedGreetingCards}
          regularRelations={regularRelations}
          onClose={() => setStampBookOpen(false)}
        />
      )}

      {/* Koran Pagi Mini-TTS Modal */}
      {ttsOpen && (
        <CrosswordModal
          dayOfYear={calendar.dayOfYear}
          dayKey={`${calendar.year}-${calendar.dayOfYear}`}
          completedDayKeys={crosswordState.completedDayKeys}
          totalSolved={crosswordState.totalSolved}
          onSolved={handleCrosswordSolved}
          onClose={() => setTtsOpen(false)}
        />
      )}

      {/* Desk Mini Calculator Modal */}
      {calculatorOpen && (
        <CalculatorModal onClose={() => setCalculatorOpen(false)} />
      )}

      {/* Outdoor Food Court Stall Modal */}
      {activeFoodStall && (
        <FoodStallModal
          stall={activeFoodStall}
          personalBalance={personalBalance}
          breakFoodVouchers={breakFoodVouchers}
          baseSalary={getRankConfig(careerRank).baseSalary}
          daysUntilPayday={getDaysUntilPayday(calendar)}
          mood={mood}
          weather={currentWeather}
          hour={Math.floor(currentMinutes / 60)}
          stationId={activeStationId}
          onBuyFood={handleBuyFood}
          onClose={() => setActiveFoodStall(null)}
        />
      )}

      {/* Setoran Kas Akhir Shift Modal */}
      <ClosingBalanceModal
        open={closingBalanceOpen}
        expectedCash={Math.max(0, shiftStats.cashRevenue)}
        cashRevenue={shiftStats.cashRevenue}
        qrisRevenue={shiftStats.qrisRevenue}
        grossRevenue={shiftStats.revenue}
        refundTotal={shiftStats.refundTotalThisShift ?? 0}
        shiftLabel={`${formatShortDate(calendar)} · Shift ${calendar.shift === 'pagi' ? 'Pagi' : 'Sore'}`}
        passengersServed={shiftStats.passengersServed}
        onConfirm={handleConfirmClosingBalance}
        onCancel={
          shiftEndedPendingRef.current ? undefined : () => setClosingBalanceOpen(false)
        }
      />

      {/* Buku Cheat Sheet Kode & Tarif Modal */}
      <CheatSheetModal
        open={cheatSheetOpen}
        onClose={() => setCheatSheetOpen(false)}
      />

      {/* Sticky Note Monitor Modal */}
      <StickyNoteModal
        open={stickyNoteOpen}
        noteText={stickyNoteText}
        autoReminders={[
          `Besok Shift ${calendar.shift === 'pagi' ? 'Sore' : 'Pagi'}`,
          `Stok rol kertas cadangan: ${paperRollReserve}`,
          calendar.activeEvent ? `Event: ${calendar.activeEvent.name}` : 'Operasional normal',
        ]}
        onSave={handleSaveStickyNote}
        onClose={() => setStickyNoteOpen(false)}
      />

      {/* Loker Pribadi Pegawai Modal */}
      <LockerModal
        open={lockerOpen}
        storedIds={lockerItems}
        personalBalance={personalBalance}
        ownedCollectibles={ownedLockerCollectibles}
        equippedHelmetColor={equippedHelmetColor}
        onToggleItem={handleToggleLockerItem}
        onBuyCollectible={handleBuyLockerCollectible}
        onEquipHelmetColor={handleEquipHelmetColor}
        onClose={handleCloseLocker}
      />

      {/* Papan Pengumuman Luar (Editable) */}
      <OutdoorNoticeModal
        open={outdoorNoticeOpen}
        currentText={outdoorNoticeText}
        onSave={handleSaveOutdoorNotice}
        onClose={() => setOutdoorNoticeOpen(false)}
      />

      {/* Photo Booth Mode (Area Luar) */}
      {isOnBreak && photoBoothOpen && (
        <PhotoBoothOverlay
          selectedFilter={preferredPhotoFilter}
          onSelectFilter={(filter) => {
            soundEngine.playClick();
            setPreferredPhotoFilter(filter);
            persistCurrentSave({ preferredPhotoFilter: filter });
          }}
          onSnap={(filter) => handleCaptureSnapshot(filter)}
          onClose={() => {
            soundEngine.playClick();
            setPhotoBoothOpen(false);
          }}
        />
      )}

      {/* Panduan Cepat 1 Halaman */}
      <QuickGuideModal
        open={quickGuideOpen}
        onClose={() => setQuickGuideOpen(false)}
      />

      {/* Settings Modal */}
      {settingsOpen && (
        <SettingsModal
          settings={settings}
          inGame={screen === 'playing'}
          onChange={handleUpdateSettings}
          onOpenGuide={() => setQuickGuideOpen(true)}
          onReplayTutorial={handleReplayTutorial}
          onClose={() => setSettingsOpen(false)}
          onBackToMenu={handleBackToMenu}
          onExportSave={handleExportSave}
          onImportSave={handleImportSave}
          staffName={staffName}
          hasUsedFreeRename={hasUsedFreeRename}
          personalBalance={personalBalance}
          onRenameStaff={handleRenameStaff}
        />
      )}

      {/* Smooth 0.3s Mode Fade Transition */}
      <TransitionOverlay visible={transitionOverlay.visible} label={transitionOverlay.label} />
    </div>
  );
}
