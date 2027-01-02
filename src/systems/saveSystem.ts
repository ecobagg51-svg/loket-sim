import type {
  CareerRank,
  GameSettings,
  GraphicsQualityMode,
  JournalStats,
  OrderAssistMode,
  PersonalRecords,
  PhotoFilterId,
  RegularId,
  RegularRelation,
  SaveData,
  StationId,
  TextSizeMode,
  ToneStats,
  VisualMoodMode,
  YearlyEventModifiers,
} from '../types/game';
import { getCalendarInfo } from './calendarSystem';
import { createEmptyMonthlyProgress, SAVINGS_GOALS } from './careerSystem';
import { generateYearlyEventModifiers } from './eventSystem';
import { createInitialRegularRelations } from './regularsSystem';
import { createEmptyJournalStats } from './stationSystem';
import { createInitialStaffRelations } from './staffSystem';
import { createInitialWeeklyReviews } from './localInfoSystem';
import { createInitialCustomization } from './customizationSystem';
import { createInitialSnackStock } from './snackSystem';
import { createInitialSavingsAccount } from './savingsSystem';
import { MAX_ALBUM_PHOTOS } from './collectionSystem';
import { createEmptyRushHourRecord } from './rushHourMode';
import { createEmptyYearlyAccumulator } from './legacySystem';
import {
  createEmptyDeskSlots,
  normalizeDeskPresets,
  normalizeDeskSlots,
} from './deskLayoutSystem';

const STORAGE_KEY = 'loket_stasiun_simulator_save_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  shiftDurationMinutes: 10,
  volume: 0.7,
  radioOn: true,
  radioVolume: 0.45,
  radioChannel: 'akustik',
  deskLampColor: 'warm',
  orderAssistMode: 'auto',
  textSize: 'normal',
  graphicsQuality: 'normal',
  visualMood: 'cozy',
  hapticsEnabled: true,
};

const VALID_RANKS: CareerRank[] = [
  'Magang',
  'Petugas Junior',
  'Petugas Senior',
  'Supervisor Loket',
];

const VALID_STATIONS: StationId[] = ['pinggiran', 'menengah', 'hub'];

export function createInitialPersonalRecords(initialBalance = 750000): PersonalRecords {
  return {
    maxPassengersInShift: 0,
    maxPassengersDate: '-',
    highestPersonalBalance: Math.max(0, initialBalance),
    highestBalanceDate: 'Awal Dinas',
    totalBaksoMieBowls: 0,
    bestAccuracyStreak: 0,
    currentAccuracyStreak: 0,
    longestServiceDays: 0,
  };
}

export function createNewSave(
  settings: GameSettings = DEFAULT_SETTINGS,
  options?: {
    staffName?: string;
    hasCompletedTutorial?: boolean;
  },
): SaveData {
  const year1Mod = generateYearlyEventModifiers(1);
  const cleanName = options?.staffName?.trim().slice(0, 24) || 'Petugas';
  return {
    version: 8,
    year: 1,
    dayOfYear: 1,
    balance: 250000,
    personalBalance: 750000,
    totalPassengersServed: 0,
    totalTicketsSold: 0,
    totalShiftsCompleted: 0,
    totalAccuracySum: 0,
    careerRank: 'Magang',
    monthlyProgress: createEmptyMonthlyProgress(1, 1),
    yearlyModifiers: { 1: year1Mod },
    ownedItems: [],
    savingsGoalId: SAVINGS_GOALS[0].id,
    activeStationId: 'pinggiran',
    mood: 88,
    hunger: 80,
    thirst: 80,
    regularRelations: createInitialRegularRelations(),
    lostFoundHistory: [],
    journalStats: createEmptyJournalStats(),
    unlockedAchievements: [],
    lastShiftSummary: null,
    settings: { ...DEFAULT_SETTINGS, ...settings },
    staffRelations: createInitialStaffRelations(),
    paperRollReserve: 3,
    inspectionHistory: [],
    catFeedCount: 0,
    quizScore: 0,
    weeklyReviews: createInitialWeeklyReviews(),
    staffLogNotes: [],
    customization: createInitialCustomization(),
    snackStock: createInitialSnackStock(),
    activeDeskSnack: null,
    unlockedMiniatures: ['mini_c28'],
    photoAlbum: [],
    savingsAccount: createInitialSavingsAccount(),
    rushHourBest: createEmptyRushHourRecord(),
    yearlyWrappedHistory: [],
    legacyHistory: [],
    legacyCount: 0,
    endlessMode: false,
    yearlyAccumulator: createEmptyYearlyAccumulator(),
    staffGroupReplies: {},
    mbankingTxns: [],
    monthlyBills: { monthKey: '1-1', paidIds: [] },
    crosswordState: { completedDayKeys: [], totalSolved: 0 },
    preferredPhotoFilter: 'normal',
    toneStats: { ramah: 0, santai: 0, tegas: 0 },
    stickyNoteText: '',
    wallLightOn: true,
    closingBalanceHistory: [],
    stampInkLevel: 20,
    lockerItems: ['dompet', 'tas_kecil', 'jas_hujan'],
    quickInquiryCount: 0,
    sleepingWokenCount: 0,
    collectedGreetingCards: [],
    windowBlindClosed: false,
    platformSafetyReports: 0,
    hasCompletedTutorial: options?.hasCompletedTutorial ?? false,
    staffName: cleanName,
    ownedTrinkets: [],
    activeTrinketId: null,
    trinketState: {
      diffuserActive: false,
      neonActive: false,
      piggySavings: 0,
      candyCount: 5,
      polaroidPhotoIndex: 0,
    },
    outdoorSittingFood: null,
    hasUsedFreeRename: false,
    personalRecords: createInitialPersonalRecords(750000),
    deskSlots: createEmptyDeskSlots(),
    deskPresets: [null, null],
  };
}

export function loadSaveData(): SaveData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (
      (parsed.version !== 1 &&
        parsed.version !== 2 &&
        parsed.version !== 3 &&
        parsed.version !== 4 &&
        parsed.version !== 5 &&
        parsed.version !== 6 &&
        parsed.version !== 7 &&
        parsed.version !== 8) ||
      typeof parsed.year !== 'number' ||
      typeof parsed.dayOfYear !== 'number'
    ) {
      return null;
    }

    const year = Math.max(1, Math.floor(parsed.year));
    const dayOfYear = Math.min(365, Math.max(1, Math.floor(parsed.dayOfYear)));
    const cal = getCalendarInfo(year, dayOfYear);

    const dur = parsed.settings?.shiftDurationMinutes;
    const validDuration = dur === 5 || dur === 10 || dur === 15 ? dur : 10;
    const vol = parsed.settings?.volume;
    const validVolume = typeof vol === 'number' && vol >= 0 && vol <= 1 ? vol : 0.7;
    const radioOn =
      typeof parsed.settings?.radioOn === 'boolean' ? parsed.settings.radioOn : true;
    const rVol = parsed.settings?.radioVolume;
    const validRadioVolume =
      typeof rVol === 'number' && rVol >= 0 && rVol <= 1 ? rVol : 0.45;
    const rawChannel = parsed.settings?.radioChannel;
    const radioChannel =
      rawChannel === 'akustik' ||
      rawChannel === 'lofi_rain' ||
      rawChannel === 'keroncong' ||
      rawChannel === 'kereta_hujan'
        ? rawChannel
        : 'akustik';
    const rawLamp = parsed.settings?.deskLampColor;
    const deskLampColor =
      rawLamp === 'warm' || rawLamp === 'neutral' || rawLamp === 'cozy' ? rawLamp : 'warm';
    const rawAssist = parsed.settings?.orderAssistMode;
    const orderAssistMode: OrderAssistMode =
      rawAssist === 'suggest' || rawAssist === 'auto' || rawAssist === 'manual'
        ? rawAssist
        : 'auto';
    const rawTextSize = parsed.settings?.textSize;
    const textSize: TextSizeMode = rawTextSize === 'large' ? 'large' : 'normal';
    const rawGraphics = parsed.settings?.graphicsQuality;
    const graphicsQuality: GraphicsQualityMode = rawGraphics === 'low' ? 'low' : 'normal';
    const rawMood = parsed.settings?.visualMood;
    const visualMood: VisualMoodMode = rawMood === 'crisp' ? 'crisp' : 'cozy';
    const hapticsEnabled =
      typeof parsed.settings?.hapticsEnabled === 'boolean'
        ? parsed.settings.hapticsEnabled
        : true;

    const yearlyModifiers: Record<number, YearlyEventModifiers> =
      parsed.yearlyModifiers && typeof parsed.yearlyModifiers === 'object'
        ? { ...parsed.yearlyModifiers }
        : {};
    if (!yearlyModifiers[year]) {
      yearlyModifiers[year] = generateYearlyEventModifiers(year);
    }

    const rank: CareerRank = VALID_RANKS.includes(parsed.careerRank as CareerRank)
      ? (parsed.careerRank as CareerRank)
      : 'Magang';

    const monthlyProgress =
      parsed.monthlyProgress &&
      typeof parsed.monthlyProgress.month === 'number' &&
      typeof parsed.monthlyProgress.year === 'number'
        ? parsed.monthlyProgress
        : createEmptyMonthlyProgress(cal.year, cal.month);

    const activeStationId: StationId = VALID_STATIONS.includes(
      parsed.activeStationId as StationId,
    )
      ? (parsed.activeStationId as StationId)
      : 'pinggiran';

    const baseRegulars = createInitialRegularRelations();
    const regularRelations: Record<RegularId, RegularRelation> = { ...baseRegulars };
    if (parsed.regularRelations && typeof parsed.regularRelations === 'object') {
      (['pegawai', 'mahasiswa', 'pedagang', 'nenek'] as RegularId[]).forEach((rid) => {
        const entry = parsed.regularRelations?.[rid];
        if (entry && typeof entry.visits === 'number') {
          regularRelations[rid] = {
            id: rid,
            visits: entry.visits,
            affinity: typeof entry.affinity === 'number' ? entry.affinity : 0,
            level: typeof entry.level === 'number' ? entry.level : 1,
            lastGiftDay: typeof entry.lastGiftDay === 'number' ? entry.lastGiftDay : 0,
          };
        }
      });
    }

    const emptyJournal = createEmptyJournalStats();
    const journalStats: JournalStats = parsed.journalStats
      ? {
          routeCounts: parsed.journalStats.routeCounts ?? {},
          weatherCounts: {
            cerah: parsed.journalStats.weatherCounts?.cerah ?? 0,
            mendung: parsed.journalStats.weatherCounts?.mendung ?? 0,
            hujan: parsed.journalStats.weatherCounts?.hujan ?? 0,
          },
          perfectShifts: parsed.journalStats.perfectShifts ?? 0,
          mudikShifts: parsed.journalStats.mudikShifts ?? 0,
          lostFoundReturned: parsed.journalStats.lostFoundReturned ?? 0,
          regularsServed: parsed.journalStats.regularsServed ?? 0,
          flawlessChangeMonths: parsed.journalStats.flawlessChangeMonths ?? 0,
          monthHadChangeError: Boolean(parsed.journalStats.monthHadChangeError),
          lastTrackedMonth: parsed.journalStats.lastTrackedMonth ?? cal.month,
          giftsReceived: parsed.journalStats.giftsReceived ?? 0,
          groupTicketsServed: parsed.journalStats.groupTicketsServed ?? 0,
          roundTripTicketsServed: parsed.journalStats.roundTripTicketsServed ?? 0,
          connectingTicketsServed: parsed.journalStats.connectingTicketsServed ?? 0,
          classUpgradesServed: parsed.journalStats.classUpgradesServed ?? 0,
          baggageCouponsIssued: parsed.journalStats.baggageCouponsIssued ?? 0,
          priorityPassengersServed: parsed.journalStats.priorityPassengersServed ?? 0,
          priorityPoints: parsed.journalStats.priorityPoints ?? 0,
          tornBillsCaught: parsed.journalStats.tornBillsCaught ?? 0,
          tornBillsMissed: parsed.journalStats.tornBillsMissed ?? 0,
          counterfeitCaught: parsed.journalStats.counterfeitCaught ?? 0,
          counterfeitMissed: parsed.journalStats.counterfeitMissed ?? 0,
          wrongCounterHelped: parsed.journalStats.wrongCounterHelped ?? 0,
          incidentsHandled: parsed.journalStats.incidentsHandled ?? 0,
          glassWipesDone: parsed.journalStats.glassWipesDone ?? 0,
          cleanerGreetings: parsed.journalStats.cleanerGreetings ?? 0,
          coworkerChats: parsed.journalStats.coworkerChats ?? 0,
          inspectionsPassed: parsed.journalStats.inspectionsPassed ?? 0,
          catFedCount: parsed.journalStats.catFedCount ?? 0,
          lostPersonsReunited: parsed.journalStats.lostPersonsReunited ?? 0,
          quizCorrect: parsed.journalStats.quizCorrect ?? 0,
          quizAnswered: parsed.journalStats.quizAnswered ?? 0,
          snacksEnjoyed: parsed.journalStats.snacksEnjoyed ?? 0,
          photosTaken: parsed.journalStats.photosTaken ?? 0,
          touristsServed: parsed.journalStats.touristsServed ?? 0,
          specialEventsExperienced: parsed.journalStats.specialEventsExperienced ?? 0,
          goShowServed: parsed.journalStats.goShowServed ?? 0,
          studyToursServed: parsed.journalStats.studyToursServed ?? 0,
          platformSafetyReports: parsed.journalStats.platformSafetyReports ?? 0,
        }
      : { ...emptyJournal, lastTrackedMonth: cal.month };

    return {
      version: 8,
      year,
      dayOfYear,
      balance: typeof parsed.balance === 'number' ? parsed.balance : 250000,
      personalBalance:
        typeof parsed.personalBalance === 'number' ? parsed.personalBalance : 750000,
      totalPassengersServed:
        typeof parsed.totalPassengersServed === 'number' ? parsed.totalPassengersServed : 0,
      totalTicketsSold:
        typeof parsed.totalTicketsSold === 'number' ? parsed.totalTicketsSold : 0,
      totalShiftsCompleted:
        typeof parsed.totalShiftsCompleted === 'number' ? parsed.totalShiftsCompleted : 0,
      totalAccuracySum:
        typeof parsed.totalAccuracySum === 'number' ? parsed.totalAccuracySum : 0,
      careerRank: rank,
      monthlyProgress,
      yearlyModifiers,
      ownedItems: Array.isArray(parsed.ownedItems) ? parsed.ownedItems : [],
      savingsGoalId:
        typeof parsed.savingsGoalId === 'string'
          ? parsed.savingsGoalId
          : SAVINGS_GOALS[0].id,
      activeStationId,
      mood: typeof parsed.mood === 'number' ? Math.max(0, Math.min(100, Math.round(parsed.mood))) : 85,
      hunger: typeof parsed.hunger === 'number' ? Math.max(0, Math.min(100, Math.round(parsed.hunger))) : 80,
      thirst: typeof parsed.thirst === 'number' ? Math.max(0, Math.min(100, Math.round(parsed.thirst))) : 80,
      regularRelations,
      lostFoundHistory: Array.isArray(parsed.lostFoundHistory)
        ? parsed.lostFoundHistory.slice(-20)
        : [],
      journalStats,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      lastShiftSummary: parsed.lastShiftSummary ?? null,
      settings: {
        shiftDurationMinutes: validDuration,
        volume: validVolume,
        radioOn,
        radioVolume: validRadioVolume,
        radioChannel,
        deskLampColor,
        orderAssistMode,
        textSize,
        graphicsQuality,
        visualMood,
        hapticsEnabled,
      },
      staffRelations: parsed.staffRelations
        ? {
            cleanerAffinity: parsed.staffRelations.cleanerAffinity ?? 15,
            coworkerAffinity: parsed.staffRelations.coworkerAffinity ?? 20,
            cleanerGreets: parsed.staffRelations.cleanerGreets ?? 0,
            coworkerChats: parsed.staffRelations.coworkerChats ?? 0,
          }
        : createInitialStaffRelations(),
      paperRollReserve:
        typeof parsed.paperRollReserve === 'number' ? parsed.paperRollReserve : 3,
      inspectionHistory: Array.isArray(parsed.inspectionHistory)
        ? parsed.inspectionHistory.slice(-15)
        : [],
      catFeedCount: typeof parsed.catFeedCount === 'number' ? parsed.catFeedCount : 0,
      quizScore: typeof parsed.quizScore === 'number' ? parsed.quizScore : 0,
      weeklyReviews:
        Array.isArray(parsed.weeklyReviews) && parsed.weeklyReviews.length > 0
          ? parsed.weeklyReviews.slice(-20)
          : createInitialWeeklyReviews(),
      staffLogNotes: Array.isArray(parsed.staffLogNotes)
        ? parsed.staffLogNotes.slice(-12)
        : [],
      customization: parsed.customization
        ? {
            ...createInitialCustomization(),
            ...parsed.customization,
            ownedUniforms: Array.isArray(parsed.customization.ownedUniforms)
              ? parsed.customization.ownedUniforms
              : ['putih_biru'],
            ownedLanyards: Array.isArray(parsed.customization.ownedLanyards)
              ? parsed.customization.ownedLanyards
              : ['hijau'],
            ownedWatches: Array.isArray(parsed.customization.ownedWatches)
              ? parsed.customization.ownedWatches
              : ['none'],
            ownedStickers: Array.isArray(parsed.customization.ownedStickers)
              ? parsed.customization.ownedStickers
              : [],
            activeStickers: Array.isArray(parsed.customization.activeStickers)
              ? parsed.customization.activeStickers
              : [],
            ownedKeychains: Array.isArray(parsed.customization.ownedKeychains)
              ? parsed.customization.ownedKeychains
              : [],
          }
        : createInitialCustomization(),
      snackStock: parsed.snackStock
        ? {
            teh_manis: parsed.snackStock.teh_manis ?? 0,
            gorengan: parsed.snackStock.gorengan ?? 0,
            roti_bakar: parsed.snackStock.roti_bakar ?? 0,
          }
        : createInitialSnackStock(),
      activeDeskSnack:
        parsed.activeDeskSnack === 'teh_manis' ||
        parsed.activeDeskSnack === 'gorengan' ||
        parsed.activeDeskSnack === 'roti_bakar'
          ? parsed.activeDeskSnack
          : null,
      unlockedMiniatures: Array.isArray(parsed.unlockedMiniatures)
        ? parsed.unlockedMiniatures
        : ['mini_c28'],
      photoAlbum: Array.isArray(parsed.photoAlbum)
        ? parsed.photoAlbum.slice(-MAX_ALBUM_PHOTOS)
        : [],
      savingsAccount: parsed.savingsAccount
        ? {
            balance: Math.max(0, Number(parsed.savingsAccount.balance) || 0),
            totalInterestEarned: Math.max(0, Number(parsed.savingsAccount.totalInterestEarned) || 0),
            monthlyRate:
              typeof parsed.savingsAccount.monthlyRate === 'number'
                ? parsed.savingsAccount.monthlyRate
                : 0.015,
            lastInterestMonth: parsed.savingsAccount.lastInterestMonth ?? cal.month,
          }
        : createInitialSavingsAccount(),
      rushHourBest: parsed.rushHourBest
        ? {
            highScore: Math.max(0, Number(parsed.rushHourBest.highScore) || 0),
            bestAccuracy: Math.max(0, Math.min(100, Number(parsed.rushHourBest.bestAccuracy) || 0)),
            bestServed: Math.max(0, Number(parsed.rushHourBest.bestServed) || 0),
          }
        : createEmptyRushHourRecord(),
      yearlyWrappedHistory: Array.isArray(parsed.yearlyWrappedHistory)
        ? parsed.yearlyWrappedHistory.slice(-10)
        : [],
      legacyHistory: Array.isArray(parsed.legacyHistory)
        ? parsed.legacyHistory.slice(-20)
        : [],
      legacyCount:
        typeof parsed.legacyCount === 'number' && parsed.legacyCount >= 0
          ? Math.floor(parsed.legacyCount)
          : 0,
      endlessMode: Boolean(parsed.endlessMode),
      yearlyAccumulator: parsed.yearlyAccumulator
        ? {
            passengersServed: parsed.yearlyAccumulator.passengersServed ?? 0,
            ticketsSold: parsed.yearlyAccumulator.ticketsSold ?? 0,
            revenue: parsed.yearlyAccumulator.revenue ?? 0,
            incidentsHandled: parsed.yearlyAccumulator.incidentsHandled ?? 0,
            counterfeitsCaught: parsed.yearlyAccumulator.counterfeitsCaught ?? 0,
            salaryEarned: parsed.yearlyAccumulator.salaryEarned ?? 0,
            busiestDay: parsed.yearlyAccumulator.busiestDay ?? 1,
            busiestDayServed: parsed.yearlyAccumulator.busiestDayServed ?? 0,
            busiestLabel: parsed.yearlyAccumulator.busiestLabel ?? 'Operasional Reguler',
            routeCounts: parsed.yearlyAccumulator.routeCounts ?? {},
          }
        : createEmptyYearlyAccumulator(),
      staffGroupReplies:
        parsed.staffGroupReplies && typeof parsed.staffGroupReplies === 'object'
          ? { ...parsed.staffGroupReplies }
          : {},
      mbankingTxns: Array.isArray(parsed.mbankingTxns)
        ? parsed.mbankingTxns.slice(-25).map((txn) =>
            (txn.category as string | undefined) === 'redeem'
              ? { ...txn, category: undefined }
              : txn,
          )
        : [],
      monthlyBills:
        parsed.monthlyBills &&
        typeof parsed.monthlyBills.monthKey === 'string' &&
        Array.isArray(parsed.monthlyBills.paidIds)
          ? {
              monthKey: parsed.monthlyBills.monthKey,
              paidIds: parsed.monthlyBills.paidIds,
            }
          : { monthKey: `${year}-${cal.month}`, paidIds: [] },
      crosswordState:
        parsed.crosswordState &&
        Array.isArray(parsed.crosswordState.completedDayKeys)
          ? {
              completedDayKeys: parsed.crosswordState.completedDayKeys.slice(-60),
              totalSolved:
                typeof parsed.crosswordState.totalSolved === 'number'
                  ? parsed.crosswordState.totalSolved
                  : 0,
            }
          : { completedDayKeys: [], totalSolved: 0 },
      preferredPhotoFilter: ((): PhotoFilterId => {
        const f = parsed.preferredPhotoFilter;
        return f === 'normal' || f === 'senja' || f === 'sepia' || f === 'bw' ? f : 'normal';
      })(),
      toneStats: ((): ToneStats => {
        const t = parsed.toneStats;
        return {
          ramah: typeof t?.ramah === 'number' ? t.ramah : 0,
          santai: typeof t?.santai === 'number' ? t.santai : 0,
          tegas: typeof t?.tegas === 'number' ? t.tegas : 0,
        };
      })(),
      stickyNoteText:
        typeof parsed.stickyNoteText === 'string' ? parsed.stickyNoteText.slice(0, 80) : '',
      wallLightOn: typeof parsed.wallLightOn === 'boolean' ? parsed.wallLightOn : true,
      closingBalanceHistory: Array.isArray(parsed.closingBalanceHistory)
        ? parsed.closingBalanceHistory.slice(-30)
        : [],
      stampInkLevel:
        typeof parsed.stampInkLevel === 'number'
          ? Math.max(0, Math.min(20, Math.round(parsed.stampInkLevel)))
          : 20,
      lockerItems: Array.isArray(parsed.lockerItems)
        ? parsed.lockerItems.filter((x): x is string => typeof x === 'string')
        : ['dompet', 'tas_kecil', 'jas_hujan'],
      quickInquiryCount:
        typeof parsed.quickInquiryCount === 'number' ? Math.max(0, parsed.quickInquiryCount) : 0,
      sleepingWokenCount:
        typeof parsed.sleepingWokenCount === 'number' ? Math.max(0, parsed.sleepingWokenCount) : 0,
      collectedGreetingCards: Array.isArray(parsed.collectedGreetingCards)
        ? parsed.collectedGreetingCards.filter((x): x is string => typeof x === 'string')
        : [],
      windowBlindClosed:
        typeof parsed.windowBlindClosed === 'boolean' ? parsed.windowBlindClosed : false,
      platformSafetyReports:
        typeof parsed.platformSafetyReports === 'number'
          ? Math.max(0, parsed.platformSafetyReports)
          : 0,
      hasCompletedTutorial:
        typeof parsed.hasCompletedTutorial === 'boolean'
          ? parsed.hasCompletedTutorial
          : true,
      staffName:
        typeof parsed.staffName === 'string' && parsed.staffName.trim().length > 0
          ? parsed.staffName.trim().slice(0, 24)
          : 'Petugas',
      ownedTrinkets: Array.isArray(parsed.ownedTrinkets)
        ? parsed.ownedTrinkets.filter((x): x is import('../types/game').DeskTrinketId => typeof x === 'string')
        : [],
      activeTrinketId:
        typeof parsed.activeTrinketId === 'string'
          ? (parsed.activeTrinketId as import('../types/game').DeskTrinketId)
          : null,
      trinketState: {
        diffuserActive: Boolean(parsed.trinketState?.diffuserActive),
        neonActive: Boolean(parsed.trinketState?.neonActive),
        piggySavings: Math.max(0, Number(parsed.trinketState?.piggySavings) || 0),
        candyCount: typeof parsed.trinketState?.candyCount === 'number'
          ? Math.max(0, Math.min(10, parsed.trinketState.candyCount))
          : 5,
        polaroidPhotoIndex: Math.max(0, Number(parsed.trinketState?.polaroidPhotoIndex) || 0),
      },
      outdoorSittingFood:
        typeof parsed.outdoorSittingFood === 'string' ? parsed.outdoorSittingFood : null,
      ownedLockerCollectibles: Array.isArray(parsed.ownedLockerCollectibles)
        ? parsed.ownedLockerCollectibles.filter((x): x is string => typeof x === 'string')
        : [],
      equippedHelmetColor:
        typeof parsed.equippedHelmetColor === 'string' ? parsed.equippedHelmetColor : null,
      outdoorNoticeText:
        typeof parsed.outdoorNoticeText === 'string' && parsed.outdoorNoticeText.trim().length > 0
          ? parsed.outdoorNoticeText.trim().slice(0, 60)
          : 'Kerja Santai Tetap Teliti',
      redeemedCodes: Array.isArray(parsed.redeemedCodes)
        ? parsed.redeemedCodes
            .filter((x): x is string => typeof x === 'string')
            .map((x) => x.trim().toUpperCase())
        : [],
      breakFoodVouchers:
        typeof parsed.breakFoodVouchers === 'number' && parsed.breakFoodVouchers >= 0
          ? Math.floor(parsed.breakFoodVouchers)
          : 0,
      deliveryVouchers:
        typeof parsed.deliveryVouchers === 'number' && parsed.deliveryVouchers >= 0
          ? Math.floor(parsed.deliveryVouchers)
          : 0,
      hasUsedFreeRename: Boolean(parsed.hasUsedFreeRename),
      personalRecords: {
        maxPassengersInShift:
          typeof parsed.personalRecords?.maxPassengersInShift === 'number'
            ? Math.max(0, Math.floor(parsed.personalRecords.maxPassengersInShift))
            : 0,
        maxPassengersDate:
          typeof parsed.personalRecords?.maxPassengersDate === 'string' &&
          parsed.personalRecords.maxPassengersDate.trim().length > 0
            ? parsed.personalRecords.maxPassengersDate
            : '-',
        highestPersonalBalance:
          typeof parsed.personalRecords?.highestPersonalBalance === 'number'
            ? Math.max(0, Math.floor(parsed.personalRecords.highestPersonalBalance))
            : typeof parsed.personalBalance === 'number'
              ? Math.max(0, Math.floor(parsed.personalBalance))
              : 750000,
        highestBalanceDate:
          typeof parsed.personalRecords?.highestBalanceDate === 'string' &&
          parsed.personalRecords.highestBalanceDate.trim().length > 0
            ? parsed.personalRecords.highestBalanceDate
            : 'Awal Dinas',
        totalBaksoMieBowls:
          typeof parsed.personalRecords?.totalBaksoMieBowls === 'number'
            ? Math.max(0, Math.floor(parsed.personalRecords.totalBaksoMieBowls))
            : 0,
        bestAccuracyStreak:
          typeof parsed.personalRecords?.bestAccuracyStreak === 'number'
            ? Math.max(0, Math.floor(parsed.personalRecords.bestAccuracyStreak))
            : 0,
        currentAccuracyStreak:
          typeof parsed.personalRecords?.currentAccuracyStreak === 'number'
            ? Math.max(0, Math.floor(parsed.personalRecords.currentAccuracyStreak))
            : 0,
        longestServiceDays: Math.max(
          typeof parsed.personalRecords?.longestServiceDays === 'number'
            ? Math.max(0, Math.floor(parsed.personalRecords.longestServiceDays))
            : 0,
          typeof parsed.totalShiftsCompleted === 'number'
            ? Math.max(0, Math.floor(parsed.totalShiftsCompleted))
            : 0,
        ),
      },
      deskSlots: normalizeDeskSlots(
        parsed.deskSlots,
        typeof parsed.activeTrinketId === 'string'
          ? (parsed.activeTrinketId as import('../types/game').DeskTrinketId)
          : null,
        Array.isArray(parsed.ownedTrinkets) ? parsed.ownedTrinkets : [],
      ),
      deskPresets: normalizeDeskPresets(
        parsed.deskPresets,
        Array.isArray(parsed.ownedTrinkets) ? parsed.ownedTrinkets : [],
      ),
    };
  } catch {
    return null;
  }
}

export function writeSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, version: 8 }));
  } catch {
    // Abaikan jika penyimpanan lokal penuh atau tidak tersedia
  }
}

export function clearSaveData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
}
