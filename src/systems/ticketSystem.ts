import type {
  ActiveIncident,
  BaggageType,
  IdCardData,
  LostItemRecord,
  PassengerAppearance,
  PassengerCategory,
  PassengerOrder,
  PriorityType,
  RegularId,
  RegularRelation,
  SeatDirection,
  SeatRequirement,
  ServiceType,
  ShiftType,
  SpecialEventInfo,
  StationId,
  StationInfo,
  TicketDraft,
  TrainClass,
  TransactionRecord,
  TripMode,
  UvCheckInfo,
  WeatherType,
} from '../types/game';
import { applyEventModifier } from './eventSystem';
import { getRegionalGiftForStation, pickRegularForMoment } from './regularsSystem';
import { pickRandomLostItemType } from './boothOpsSystem';
import {
  buildCoachLayout,
  formatSelectedSeatsLabel,
  pickSuggestedSeats,
  validateSeatSelection,
} from './seatMapSystem';
import {
  calculateUpgradeDifference,
  evaluateTransitGap,
  getAvailableUpgradeClasses,
  getBaggageFee,
  GO_SHOW_DISCOUNT_RATE,
  pickSafeConnectingTime,
  requiresBaggageCoupon,
  TRANSIT_HUBS,
} from './ticketExtrasSystem';
import {
  breakdownCashGiven,
  calculatePriorityBonus,
  maybeCreateTornBill,
} from './priorityCashSystem';
import { pickWrongCounterScenario } from './incidentSystem';
import { maybeCreateUvBill } from './uvCheckSystem';
import {
  buildTouristDialogue,
  TOURIST_NAMES,
  TOURIST_SHIRTS,
  TOURIST_SKIN_COLORS,
} from './touristSystem';

export const STATION_NAME = 'Stasiun Sukamaju';
export const STATION_CODE = 'SKM';

export const STATIONS: StationInfo[] = [
  { code: 'WTS', name: 'Wates', baseFare: 8000, distanceKm: 28, trainName: 'KA Prambanan Jaya' },
  { code: 'KTA', name: 'Kutoarjo', baseFare: 12000, distanceKm: 52, trainName: 'KA Lokomotif Pagi' },
  { code: 'LPN', name: 'Lempuyangan', baseFare: 15000, distanceKm: 64, trainName: 'KA Progo Lokal' },
  { code: 'YKT', name: 'Yogyakarta', baseFare: 18000, distanceKm: 68, trainName: 'KA Tugu Express' },
  { code: 'KBM', name: 'Kebumen', baseFare: 20000, distanceKm: 82, trainName: 'KA Serayu Lokal' },
  { code: 'KRY', name: 'Kroya', baseFare: 26000, distanceKm: 112, trainName: 'KA Kutojaya Selatan' },
  { code: 'SLO', name: 'Solo Balapan', baseFare: 30000, distanceKm: 128, trainName: 'KA Joglosemarkerto' },
  { code: 'PWT', name: 'Purwokerto', baseFare: 36000, distanceKm: 146, trainName: 'KA Sawunggalih' },
];

export const CLASS_MULTIPLIERS: Record<TrainClass, number> = {
  Ekonomi: 1,
  Bisnis: 1.5,
  Eksekutif: 2.25,
};

export const CATEGORY_MULTIPLIERS: Record<PassengerCategory, number> = {
  umum: 1,
  pelajar: 0.8, // reduksi 20%
  lansia: 0.75, // reduksi 25%
};

export const TRAIN_CLASSES: TrainClass[] = ['Ekonomi', 'Bisnis', 'Eksekutif'];
export const PASSENGER_CATEGORIES: PassengerCategory[] = ['umum', 'pelajar', 'lansia'];
export const TOPUP_NOMINALS = [20000, 50000, 100000];
export const RESCHEDULE_ADMIN_FEE = 5000;
export const REFUND_ADMIN_RATE = 0.25;

export const RUPIAH_DENOMINATIONS = [1000, 2000, 5000, 10000, 20000, 50000, 100000];

export const DEPARTURE_TIMES_PAGI = ['06:40', '08:15', '09:50', '11:20', '12:45'];
export const DEPARTURE_TIMES_SORE = ['14:10', '15:35', '17:05', '18:40', '20:15'];

const PASSENGER_NAMES = [
  'Bapak Slamet',
  'Ibu Wati',
  'Mas Dimas',
  'Mbak Rina',
  'Bapak Hartono',
  'Ibu Sulastri',
  'Mas Bagus',
  'Mbak Laras',
  'Pak Darmawan',
  'Bu Ningrum',
  'Mas Arif',
  'Mbak Dewi',
  'Pak Hendro',
  'Ibu Kartini',
  'Mas Fajar',
  'Mbak Nanda',
];

const STUDENT_NAMES = ['Dimas Pratama', 'Rina Safitri', 'Bagus Saputra', 'Nanda Putri', 'Fajar Hidayat'];
const SENIOR_NAMES = ['Slamet Riyadi', 'Sulastri Ningsih', 'Hartono Wijaya', 'Kartini Dewi', 'Darmawan Hadi'];

const GREETINGS_PAGI = [
  'Sugeng enjang, Mas.',
  'Permisi Mas, pagi.',
  'Selamat pagi, Mas.',
  'Monggo, permisi dulu nggih.',
];

const GREETINGS_SORE = [
  'Sugeng sonten, Mas.',
  'Permisi Mas, sore.',
  'Selamat sore, Mas.',
  'Ngapunten ganggu, Mas.',
];

const CLOSINGS = [
  'Nggih, matur nuwun sanget!',
  'Terima kasih banyak, Mas.',
  'Sip, makasih ya Mas, permisi.',
  'Matur nuwun, selamat bertugas!',
];

const SKIN_COLORS = [0xe6bc98, 0xd8a882, 0xc7926b, 0xecd0b6, 0xb8845d];
const SHIRT_COLORS = [
  0x2c5d4c, 0x355c7d, 0x9a4a38, 0x6e7b4b, 0x8b6240, 0x4f6d7a, 0xb57c3c, 0x7a4b5a,
];
const PANTS_COLORS = [0x2b3036, 0x3f372e, 0x26323e, 0x4b463d];
const HAIR_COLORS = [0x1b1715, 0x2d241e, 0x3f332b, 0x4b4744];
const BAG_COLORS = [0x5d3d28, 0x2d3f39, 0x7b5332, 0x404954];
const HIJAB_COLORS = [0x6e3d3a, 0x2f4f45, 0x8f6b47, 0x3b4d63, 0x7d6552];
const HAT_COLORS = [0x3d3228, 0x22362e, 0x8b7148];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getDepartureTimesForShift(shift: ShiftType): string[] {
  return shift === 'pagi' ? DEPARTURE_TIMES_PAGI : DEPARTURE_TIMES_SORE;
}

export function getStationByCode(code: string): StationInfo {
  return STATIONS.find((s) => s.code === code) ?? STATIONS[0];
}

export function formatCategoryLabel(category: PassengerCategory): string {
  if (category === 'pelajar') return 'Pelajar';
  if (category === 'lansia') return 'Lansia';
  return 'Umum';
}

export function calculateTicketFare(
  destinationCode: string,
  trainClass: TrainClass,
  quantity: number,
  category: PassengerCategory = 'umum',
  eventModifierPercent = 0,
  options?: {
    tripMode?: TripMode;
    baggageFee?: number;
    isGoShow?: boolean;
  },
): number {
  const station = getStationByCode(destinationCode);
  const unitRaw =
    station.baseFare * CLASS_MULTIPLIERS[trainClass] * CATEGORY_MULTIPLIERS[category];
  const unitRounded = Math.round(unitRaw / 1000) * 1000;
  let totalBase = unitRounded * Math.max(1, quantity);
  if (options?.tripMode === 'round_trip') {
    totalBase *= 2;
  } else if (options?.tripMode === 'connecting') {
    totalBase = Math.round((totalBase * 1.45) / 1000) * 1000;
  }
  if (options?.isGoShow) {
    totalBase = Math.round((totalBase * (1 - GO_SHOW_DISCOUNT_RATE)) / 500) * 500;
  }
  const fareAfterEvent = applyEventModifier(totalBase, eventModifierPercent);
  return fareAfterEvent + (options?.baggageFee ?? 0);
}

export function formatRupiah(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(Math.round(amount));
  return `${sign}Rp${abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function generateSeatLabel(trainClass: TrainClass, quantity: number): string {
  const coachPrefix =
    trainClass === 'Eksekutif' ? 'EKS' : trainClass === 'Bisnis' ? 'BIS' : 'EKO';
  const coachNum = 1 + Math.floor(Math.random() * 3);
  const row = 1 + Math.floor(Math.random() * 14);
  const cols = ['A', 'B', 'C', 'D'];
  const startIdx = Math.floor(Math.random() * Math.max(1, cols.length - quantity + 1));
  const seats = Array.from({ length: quantity }, (_, i) => `${row}${cols[(startIdx + i) % 4]}`);
  return `${coachPrefix}-${coachNum} / ${seats.join(', ')}`;
}

function generateCashGiven(totalPrice: number): number {
  const r = Math.random();
  if (r < 0.2) {
    return totalPrice;
  }
  const bills = [10000, 20000, 50000, 100000, 150000];
  for (const bill of bills) {
    if (bill > totalPrice && bill - totalPrice <= 50000) {
      return bill;
    }
  }
  if (totalPrice <= 100000) return 100000;
  return Math.ceil(totalPrice / 50000) * 50000;
}

const UMBRELLA_COLORS = [0x2f5d7c, 0x8f3f39, 0x2b6e52, 0xc58a2c, 0x5c4b75];

function generateAppearance(isRaining = false): PassengerAppearance {
  const nameSeed = Math.floor(Math.random() * 10000);
  const isHijab = Math.random() < 0.34;
  return {
    skinColor: pick(SKIN_COLORS),
    shirtColor: pick(SHIRT_COLORS),
    pantsColor: pick(PANTS_COLORS),
    hairColor: pick(HAIR_COLORS),
    bagColor: pick(BAG_COLORS),
    hatColor: !isHijab && Math.random() < 0.22 ? pick(HAT_COLORS) : null,
    hasBag: Math.random() < 0.72,
    heightScale: 0.94 + Math.random() * 0.14,
    isHijab,
    hijabColor: pick(HIJAB_COLORS),
    seed: nameSeed,
    hasUmbrella: isRaining && Math.random() < 0.68,
    umbrellaColor: pick(UMBRELLA_COLORS),
  };
}

function createIdCard(category: Exclude<PassengerCategory, 'umum'>): IdCardData {
  const name = category === 'pelajar' ? pick(STUDENT_NAMES) : pick(SENIOR_NAMES);
  const numPart = 100000 + Math.floor(Math.random() * 899999);
  return {
    fullName: name,
    category,
    cardTypeLabel: category === 'pelajar' ? 'Kartu Pelajar' : 'KTP / Kartu Lansia',
    idNumber: category === 'pelajar' ? `PLJ-${numPart}` : `337102-${numPart}`,
    validUntil: category === 'pelajar' ? '2028' : 'Seumur Hidup',
  };
}

let orderCounter = 1;

export interface GenerateOrderOptions {
  dayName?: string;
  dayOfYear?: number;
  weather?: WeatherType;
  stationId?: StationId;
  regularRelations?: Record<RegularId, RegularRelation>;
  unclaimedLostItem?: LostItemRecord | null;
  activeIncident?: ActiveIncident | null;
  specialEvent?: SpecialEventInfo | null;
}

const STUDY_TOUR_NAMES = [
  'Andika P.',
  'Siti Rahma',
  'Bima Pratama',
  'Kirana Putri',
  'Galih Saputra',
  'Tania Dewi',
  'Rafi Akbar',
  'Nadia Wulandari',
];

export function generatePassengerOrder(
  shift: ShiftType,
  currentMinutes: number,
  eventModifierPercent = 0,
  options: GenerateOrderOptions = {},
): PassengerOrder {
  const isRaining = options.weather === 'hujan';
  const baseId = `ORD-${orderCounter++}-${Date.now().toString(36)}`;
  const times = getDepartureTimesForShift(shift);
  const upcoming = times.filter((t) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m >= currentMinutes + 10;
  });
  const closingThanks = pick(CLOSINGS);

  // Returning owner for an unclaimed Lost & Found item (~35% chance on next passenger)
  if (options.unclaimedLostItem && Math.random() < 0.35) {
    const item = options.unclaimedLostItem;
    const station = pick(STATIONS);
    const appearance = generateAppearance(isRaining);
    const departureTime = upcoming.length > 0 ? pick(upcoming) : times[times.length - 1];
    const baseFare = calculateTicketFare(station.code, 'Ekonomi', 1, 'umum', 0);
    const totalPrice = calculateTicketFare(station.code, 'Ekonomi', 1, 'umum', eventModifierPercent);
    const cashGiven = generateCashGiven(totalPrice);
    return {
      id: baseId,
      serviceType: 'ticket',
      passengerName: item.ownerName,
      greeting: `Permisi Mas, saya tadi ketinggalan ${item.label.toLowerCase()} di loket! Sekalian beli 1 tiket ya.`,
      closingThanks: `Alhamdulillah ketemu! Makasih banyak sudah disimpan, Mas.`,
      destinationCode: station.code,
      destinationName: station.name,
      trainClass: 'Ekonomi',
      departureTime,
      quantity: 1,
      category: 'umum',
      idCard: null,
      paymentMethod: 'tunai',
      totalPrice,
      ticketBaseFareBeforeEvent: baseFare,
      eventModifierPercent,
      refundAdminFee: 0,
      refundAmount: 0,
      topUpAmount: 0,
      cashGiven,
      expectedChange: cashGiven - totalPrice,
      appearance,
      isReturningForLostItem: item.id,
      specialNote: `Pemilik ${item.label} kembali`,
    };
  }

  // Regular NPC encounter
  const pickedRegular = options.dayName
    ? pickRegularForMoment(shift, options.dayName, currentMinutes)
    : null;
  if (pickedRegular) {
    const st = getStationByCode(pickedRegular.preferredStationCode);
    const rel = options.regularRelations?.[pickedRegular.id];
    const level = rel?.level ?? 1;
    const canDropGift =
      level >= 2 &&
      typeof options.dayOfYear === 'number' &&
      (rel?.lastGiftDay ?? 0) !== options.dayOfYear &&
      Math.random() < 0.45;
    const category = pickedRegular.preferredCategory;
    const idCard: IdCardData | null =
      category === 'pelajar' || category === 'lansia'
        ? {
            fullName: pickedRegular.name,
            category,
            cardTypeLabel: category === 'pelajar' ? 'Kartu Pelajar' : 'KTP / Kartu Lansia',
            idNumber: category === 'pelajar' ? 'PLJ-RUTIN-02' : '337102-LANSIA-04',
            validUntil: category === 'pelajar' ? '2028' : 'Seumur Hidup',
          }
        : null;
    const departureTime = upcoming.length > 0 ? pick(upcoming) : times[times.length - 1];
    const baseFare = calculateTicketFare(st.code, pickedRegular.preferredClass, 1, category, 0);
    const totalPrice = calculateTicketFare(
      st.code,
      pickedRegular.preferredClass,
      1,
      category,
      eventModifierPercent,
    );
    const paymentMethod = Math.random() < 0.65 ? 'tunai' : 'qris';
    const cashGiven = paymentMethod === 'tunai' ? generateCashGiven(totalPrice) : 0;
    const gossip = level >= 2 ? pick(pickedRegular.gossipLines) : undefined;
    const regularAppearance: PassengerAppearance = {
      ...pickedRegular.appearance,
      hasUmbrella: isRaining && Math.random() < 0.72,
      umbrellaColor: pick(UMBRELLA_COLORS),
    };

    const regularGiftLabel = canDropGift
      ? getRegionalGiftForStation(options.stationId ?? 'pinggiran', pickedRegular.giftLabel)
      : undefined;

    return {
      id: baseId,
      serviceType: 'ticket',
      passengerName: pickedRegular.name,
      greeting: pick(pickedRegular.greetings),
      closingThanks: regularGiftLabel
        ? `Ini ada ${regularGiftLabel.toLowerCase()} kecil buat teman jaga, Mas!`
        : closingThanks,
      destinationCode: st.code,
      destinationName: st.name,
      trainClass: pickedRegular.preferredClass,
      departureTime,
      quantity: 1,
      category,
      idCard,
      paymentMethod,
      totalPrice,
      ticketBaseFareBeforeEvent: baseFare,
      eventModifierPercent,
      refundAdminFee: 0,
      refundAmount: 0,
      topUpAmount: 0,
      cashGiven,
      expectedChange: paymentMethod === 'tunai' ? cashGiven - totalPrice : 0,
      appearance: regularAppearance,
      regularId: pickedRegular.id,
      isRegular: true,
      regularLevel: level,
      specialNote: gossip,
      willDropGift: regularGiftLabel,
      willLeaveLostItem:
        !canDropGift && Math.random() < 0.14 ? pickRandomLostItemType(isRaining) : undefined,
    };
  }

  const roll = Math.random();
  const activeInc = options.activeIncident ?? null;
  let serviceType: ServiceType = 'ticket';
  if (activeInc?.type === 'train_delay' && roll < 0.34) {
    serviceType = 'reschedule';
  } else if (roll < 0.09) {
    serviceType = 'wrong_counter';
  } else if (roll < 0.56) {
    serviceType = 'ticket';
  } else if (roll < 0.68) {
    serviceType = 'upgrade';
  } else if (roll < 0.80) {
    serviceType = 'reschedule';
  } else if (roll < 0.90) {
    serviceType = 'refund';
  } else {
    serviceType = 'topup';
  }

  const station = pick(STATIONS);
  const trainClass = pick(TRAIN_CLASSES);
  const greeting = pick(shift === 'pagi' ? GREETINGS_PAGI : GREETINGS_SORE);
  const appearance = generateAppearance(isRaining);
  const willLeaveLostItem =
    serviceType !== 'wrong_counter' && !options.unclaimedLostItem && Math.random() < 0.16
      ? pickRandomLostItemType(isRaining)
      : undefined;

  const makeCashData = (totalPrice: number, paymentMethod: 'tunai' | 'qris') => {
    if (paymentMethod !== 'tunai' || totalPrice <= 0) {
      return {
        cashGiven: 0,
        expectedChange: 0,
        cashBillsReceived: [] as number[],
        tornBill: null,
        uvBill: null as UvCheckInfo | null,
      };
    }
    const cashGiven = generateCashGiven(totalPrice);
    const bills = breakdownCashGiven(cashGiven);
    const tornBill = maybeCreateTornBill(bills, 0.28);
    const uvBill = maybeCreateUvBill(bills, tornBill?.index);
    return {
      cashGiven,
      expectedChange: cashGiven - totalPrice,
      cashBillsReceived: bills,
      tornBill,
      uvBill,
    };
  };

  if (serviceType === 'wrong_counter') {
    const scenario = pickWrongCounterScenario();
    return {
      id: baseId,
      serviceType: 'wrong_counter',
      passengerName: pick(PASSENGER_NAMES),
      greeting: scenario.line,
      closingThanks: `Oh baik, terima kasih banyak Mas! Saya ke ${scenario.destination.toLowerCase()}.`,
      destinationCode: station.code,
      destinationName: station.name,
      trainClass: 'Ekonomi',
      departureTime: times[0],
      quantity: 1,
      category: 'umum',
      idCard: null,
      paymentMethod: 'tunai',
      totalPrice: 0,
      ticketBaseFareBeforeEvent: 0,
      eventModifierPercent: 0,
      refundAdminFee: 0,
      refundAmount: 0,
      topUpAmount: 0,
      cashGiven: 0,
      expectedChange: 0,
      cashBillsReceived: [],
      tornBill: null,
      uvBill: null,
      wrongCounterTopic: scenario.topic,
      wrongCounterDestination: scenario.destination,
      appearance,
      specialNote: `Salah antre · ${scenario.topic}`,
    };
  }

  if (serviceType === 'topup') {
    const topUpAmount = pick(TOPUP_NOMINALS);
    const paymentMethod = Math.random() < 0.55 ? 'tunai' : 'qris';
    const cashData = makeCashData(topUpAmount, paymentMethod);

    return {
      id: baseId,
      serviceType: 'topup',
      passengerName: pick(PASSENGER_NAMES),
      greeting,
      closingThanks,
      destinationCode: station.code,
      destinationName: station.name,
      trainClass: 'Ekonomi',
      departureTime: times[0],
      quantity: 1,
      category: 'umum',
      idCard: null,
      paymentMethod,
      totalPrice: topUpAmount,
      ticketBaseFareBeforeEvent: topUpAmount,
      eventModifierPercent: 0,
      refundAdminFee: 0,
      refundAmount: 0,
      topUpAmount,
      cashGiven: cashData.cashGiven,
      expectedChange: cashData.expectedChange,
      cashBillsReceived: cashData.cashBillsReceived,
      tornBill: cashData.tornBill,
      uvBill: cashData.uvBill,
      appearance,
    };
  }

  if (serviceType === 'upgrade') {
    const fromClass: TrainClass = Math.random() < 0.62 ? 'Ekonomi' : 'Bisnis';
    const possibleTargets = getAvailableUpgradeClasses(fromClass);
    const toClass = pick(possibleTargets);
    const quantity = Math.random() < 0.72 ? 1 : 2;
    const departureTime = upcoming.length > 0 ? pick(upcoming) : times[times.length - 1];
    const diffPrice = calculateUpgradeDifference(
      station.baseFare,
      fromClass,
      toClass,
      quantity,
      'umum',
      eventModifierPercent,
    );
    const paymentMethod = Math.random() < 0.6 ? 'tunai' : 'qris';
    const cashData = makeCashData(diffPrice, paymentMethod);

    return {
      id: baseId,
      serviceType: 'upgrade',
      passengerName: pick(PASSENGER_NAMES),
      greeting,
      closingThanks,
      destinationCode: station.code,
      destinationName: station.name,
      existingTrainClass: fromClass,
      trainClass: toClass,
      upgradePriceDiff: diffPrice,
      departureTime,
      existingDepartureTime: departureTime,
      quantity,
      category: 'umum',
      idCard: null,
      paymentMethod,
      totalPrice: diffPrice,
      ticketBaseFareBeforeEvent: calculateUpgradeDifference(
        station.baseFare,
        fromClass,
        toClass,
        quantity,
        'umum',
        0,
      ),
      eventModifierPercent,
      refundAdminFee: 0,
      refundAmount: 0,
      topUpAmount: 0,
      cashGiven: cashData.cashGiven,
      expectedChange: cashData.expectedChange,
      cashBillsReceived: cashData.cashBillsReceived,
      tornBill: cashData.tornBill,
      uvBill: cashData.uvBill,
      appearance,
      specialNote: `Upgrade kelas ${fromClass} → ${toClass}`,
    };
  }

  if (serviceType === 'reschedule') {
    const fromIdx = Math.floor(Math.random() * (times.length - 1));
    const toIdx = fromIdx + 1;
    const isDelayReschedule = activeInc?.type === 'train_delay';
    const isWrongDateTicket = !isDelayReschedule && Math.random() < 0.36;
    const wrongDateLabel = isWrongDateTicket
      ? Math.random() < 0.5
        ? 'Tiket online salah pilih tanggal (besok)'
        : 'Tiket online terlewat tanggal kemarin'
      : undefined;
    const targetStation = isDelayReschedule && activeInc.delayedStationCode
      ? getStationByCode(activeInc.delayedStationCode)
      : station;
    const paymentMethod = isDelayReschedule ? 'tunai' : Math.random() < 0.65 ? 'tunai' : 'qris';
    const totalPrice = isDelayReschedule ? 0 : RESCHEDULE_ADMIN_FEE;
    const cashData = makeCashData(totalPrice, paymentMethod);

    return {
      id: baseId,
      serviceType: 'reschedule',
      passengerName: pick(PASSENGER_NAMES),
      greeting: isDelayReschedule
        ? `${greeting} Kereta tujuan ${targetStation.name} sedang delay ${activeInc.delayMinutes ?? 25} menit ya? Boleh pindah jadwal gratis?`
        : isWrongDateTicket
          ? `${greeting} Aduh, saya kemarin beli tiket online tapi salah pilih tanggal. Bisa dibantu ubah jadwal ke hari ini?`
          : greeting,
      closingThanks,
      destinationCode: targetStation.code,
      destinationName: targetStation.name,
      trainClass,
      existingDepartureTime: times[fromIdx],
      departureTime: times[toIdx],
      quantity: 1,
      category: 'umum',
      idCard: null,
      paymentMethod,
      totalPrice,
      ticketBaseFareBeforeEvent: totalPrice,
      eventModifierPercent: 0,
      refundAdminFee: 0,
      refundAmount: 0,
      topUpAmount: 0,
      cashGiven: cashData.cashGiven,
      expectedChange: cashData.expectedChange,
      cashBillsReceived: cashData.cashBillsReceived,
      tornBill: cashData.tornBill,
      uvBill: cashData.uvBill,
      isDelayAffected: isDelayReschedule,
      isFreeReschedule: isDelayReschedule,
      isWrongDateTicket,
      wrongDateLabel,
      specialNote: isDelayReschedule
        ? `Delay ${activeInc.delayMinutes ?? 25} mnt · Reschedule gratis`
        : wrongDateLabel,
      appearance,
    };
  }

  if (serviceType === 'refund') {
    const originalPrice = calculateTicketFare(
      station.code,
      trainClass,
      1,
      'umum',
      eventModifierPercent,
    );
    const refundAdminFee = Math.round((originalPrice * REFUND_ADMIN_RATE) / 1000) * 1000;
    const refundAmount = Math.max(1000, originalPrice - refundAdminFee);
    const departureTime = pick(times);

    return {
      id: baseId,
      serviceType: 'refund',
      passengerName: pick(PASSENGER_NAMES),
      greeting,
      closingThanks,
      destinationCode: station.code,
      destinationName: station.name,
      trainClass,
      existingDepartureTime: departureTime,
      departureTime,
      quantity: 1,
      category: 'umum',
      idCard: null,
      paymentMethod: 'tunai',
      totalPrice: 0,
      ticketBaseFareBeforeEvent: originalPrice,
      eventModifierPercent,
      refundAdminFee,
      refundAmount,
      topUpAmount: 0,
      cashGiven: 0,
      expectedChange: refundAmount, // uang pengembalian keluar dari laci
      appearance,
    };
  }

  const activeSpecial = options.specialEvent ?? null;
  const isConcertMatch = activeSpecial?.type === 'concert_match';

  // Phase 4 Ticket Varieties: group (3-6), round-trip (PP), connecting train, specific seats, baggage, priority
  const varietyRoll = Math.random();
  let tripMode: TripMode = 'one_way';
  let isGroup = false;
  if (isConcertMatch) {
    if (varietyRoll < 0.42) isGroup = true;
    else if (varietyRoll < 0.78) tripMode = 'round_trip';
    else if (varietyRoll < 0.88) tripMode = 'connecting';
  } else {
    if (varietyRoll < 0.25) {
      isGroup = true;
    } else if (varietyRoll < 0.45) {
      tripMode = 'round_trip';
    } else if (varietyRoll < 0.62) {
      tripMode = 'connecting';
    }
  }

  const quantity = isGroup
    ? 3 + Math.floor(Math.random() * 4) // 3..6 kursi rombongan
    : Math.random() < 0.72
      ? 1
      : 2;

  // Choose destination (connecting uses longer distance stations)
  const longStations = STATIONS.filter((s) => s.distanceKm >= 80);
  const chosenStation =
    tripMode === 'connecting' && longStations.length > 0 ? pick(longStations) : station;

  const departureTime = upcoming.length > 0 ? pick(upcoming) : times[times.length - 1];
  const returnDateOffsetDays = tripMode === 'round_trip' ? 2 + Math.floor(Math.random() * 5) : undefined;
  const returnDepartureTime = tripMode === 'round_trip' ? pick(times) : undefined;

  // Go-Show tarif khusus (tersedia <= 2 jam sebelum berangkat, khusus pembelian di loket)
  const [depH, depM] = departureTime.split(':').map(Number);
  const depMins = depH * 60 + depM;
  const isGoShowEligible = depMins - currentMinutes <= 125 && depMins >= currentMinutes;
  const isGoShow =
    !isGroup &&
    tripMode === 'one_way' &&
    isGoShowEligible &&
    Math.random() < 0.28;

  const isStudyTourGroup = isGroup && Math.random() < 0.42;
  const rosterNames = isStudyTourGroup
    ? Array.from({ length: quantity }, (_, i) => STUDY_TOUR_NAMES[(appearance.seed + i) % STUDY_TOUR_NAMES.length])
    : undefined;

  const transitHub =
    tripMode === 'connecting'
      ? pick(TRANSIT_HUBS.filter((h) => h.code !== chosenStation.code))
      : null;
  const connectingTrainTime =
    tripMode === 'connecting' ? pickSafeConnectingTime(departureTime) : undefined;

  // Seat direction & specific requirements
  const seatDirection: SeatDirection = Math.random() < 0.78 ? 'maju' : 'mundur';
  const seatRequirements: SeatRequirement[] = [];
  if (isGroup) {
    seatRequirements.push(Math.random() < 0.58 ? 'adjacent' : 'facing');
    if (Math.random() < 0.45) {
      seatRequirements.push(pick(['near_outlet', 'away_from_door', 'near_toilet'] as SeatRequirement[]));
    }
  } else if (Math.random() < 0.42) {
    seatRequirements.push(
      pick(['near_outlet', 'near_toilet', 'away_from_door', 'forward'] as SeatRequirement[]),
    );
  }
  const finalSeatDirection: SeatDirection = seatRequirements.includes('forward')
    ? 'maju'
    : seatDirection;

  // Priority queue passenger (lansia / ibu_hamil / disabilitas) & study tour pelajar
  let priorityType: PriorityType = 'none';
  let category: PassengerCategory = 'umum';
  let idCard: IdCardData | null = null;

  const prioRoll = Math.random();
  if (isStudyTourGroup) {
    category = 'pelajar';
    idCard = createIdCard('pelajar');
  } else if (!isGroup && prioRoll < 0.14) {
    priorityType = 'lansia';
    category = 'lansia';
    idCard = createIdCard('lansia');
  } else if (!isGroup && prioRoll < 0.24) {
    priorityType = 'ibu_hamil';
  } else if (!isGroup && prioRoll < 0.31) {
    priorityType = 'disabilitas';
  } else if (!isGroup && prioRoll < 0.46) {
    category = 'pelajar';
    idCard = createIdCard('pelajar');
  }

  // Excess baggage (kardus / sepeda lipat / paket kerajinan / peti kayu — TANPA hewan peliharaan)
  let baggageType: BaggageType = 'none';
  const bagRoll = Math.random();
  if (!isStudyTourGroup) {
    if (bagRoll < 0.12) {
      baggageType = 'kardus';
    } else if (bagRoll < 0.21) {
      baggageType = 'paket_kerajinan';
    } else if (bagRoll < 0.29) {
      baggageType = 'peti_kayu';
    } else if (bagRoll < 0.37) {
      baggageType = 'sepeda_lipat';
    }
  }
  const baggageFee = getBaggageFee(baggageType);
  const needsBaggageCoupon = requiresBaggageCoupon(baggageType);

  const baseFareBeforeEvent = calculateTicketFare(
    chosenStation.code,
    trainClass,
    quantity,
    category,
    0,
    { tripMode, baggageFee, isGoShow },
  );
  const totalPrice = calculateTicketFare(
    chosenStation.code,
    trainClass,
    quantity,
    category,
    eventModifierPercent,
    { tripMode, baggageFee, isGoShow },
  );
  const paymentMethod = Math.random() < 0.58 ? 'tunai' : 'qris';
  const cashData = makeCashData(totalPrice, paymentMethod);

  const enrichedAppearance: PassengerAppearance = {
    ...appearance,
    groupCount: isGroup ? quantity : undefined,
    baggageType: baggageType !== 'none' ? baggageType : undefined,
    priorityType: priorityType !== 'none' ? priorityType : undefined,
    isHijab: priorityType === 'ibu_hamil' ? Math.random() < 0.65 : appearance.isHijab,
    isScoutOrTour: isStudyTourGroup || undefined,
  };

  const specialNotes: string[] = [];
  if (isStudyTourGroup) specialNotes.push(`Rombongan Study Tour / Pramuka (${quantity} org)`);
  else if (isGroup) specialNotes.push(`Rombongan ${quantity} orang`);
  if (isGoShow) specialNotes.push('Tarif Khusus Go-Show (-20%)');
  if (tripMode === 'round_trip') specialNotes.push(`PP pulang +${returnDateOffsetDays} hari`);
  if (tripMode === 'connecting' && transitHub) specialNotes.push(`Transit di ${transitHub.name}`);
  if (needsBaggageCoupon) {
    if (baggageType === 'kardus') specialNotes.push('Bawa kardus besar');
    else if (baggageType === 'paket_kerajinan') specialNotes.push('Bawa paket kerajinan tangan');
    else if (baggageType === 'peti_kayu') specialNotes.push('Bawa peti kayu besar');
    else specialNotes.push('Bawa sepeda lipat');
  }

  const isCoachDiverted =
    activeInc?.type === 'coach_diversion' && Math.random() < 0.55;
  if (isCoachDiverted) {
    specialNotes.push('Pengalihan gerbong darurat');
  }

  // Phase 8: Tourist / Bule or Concert/Match Supporter visual + English dialogue
  const touristChance =
    activeSpecial?.type === 'culinary_festival' || activeSpecial?.type === 'eclipse_meteor'
      ? 0.2
      : 0.11;
  const isTourist =
    !idCard &&
    priorityType === 'none' &&
    tripMode !== 'connecting' &&
    !isStudyTourGroup &&
    !isGoShow &&
    Math.random() < touristChance;

  const isFanPassenger = !isTourist && !isStudyTourGroup && isConcertMatch && Math.random() < 0.75;
  const fanOutfit = isFanPassenger ? (Math.random() < 0.55 ? 'supporter' : 'concert') : undefined;
  const scarfColors = [0xd63939, 0x2663a8, 0x7a48c7, 0x1e8f5b, 0xe09f24];

  const finalAppearance: PassengerAppearance = isTourist
    ? {
        ...enrichedAppearance,
        skinColor: pick(TOURIST_SKIN_COLORS),
        shirtColor: pick(TOURIST_SHIRTS),
        isHijab: false,
        eventOutfit: 'tourist',
      }
    : isFanPassenger
      ? {
          ...enrichedAppearance,
          eventOutfit: fanOutfit,
          scarfColor: pick(scarfColors),
        }
      : enrichedAppearance;

  const touristDialog = isTourist
    ? buildTouristDialogue({
        quantity,
        trainClass,
        destinationName: chosenStation.name,
        departureTime,
        seatRequirements: seatRequirements.length > 0 ? seatRequirements : undefined,
        isRoundTrip: tripMode === 'round_trip',
      })
    : null;

  if (isTourist) {
    specialNotes.push('Wisatawan Mancanegara');
  } else if (isFanPassenger) {
    specialNotes.push(fanOutfit === 'supporter' ? 'Suporter Pertandingan' : 'Penonton Konser');
  }

  const finalGreeting = touristDialog
    ? touristDialog.englishText
    : isStudyTourGroup
      ? `${greeting} Kami rombongan Study Tour / Pramuka (${quantity} peserta), ini daftar nama pesertanya ya Mas.`
      : isGoShow
        ? `${greeting} Masih ada kursi Go-Show tarif khusus untuk keberangkatan sebentar lagi ya Mas?`
        : greeting;

  return {
    id: baseId,
    serviceType: 'ticket',
    passengerName: isTourist
      ? pick(TOURIST_NAMES)
      : idCard
        ? idCard.fullName
        : pick(PASSENGER_NAMES),
    greeting: finalGreeting,
    closingThanks: isTourist ? 'Thank you so much! Have a nice day!' : closingThanks,
    destinationCode: chosenStation.code,
    destinationName: chosenStation.name,
    trainClass,
    departureTime,
    quantity,
    category,
    idCard,
    paymentMethod,
    totalPrice,
    ticketBaseFareBeforeEvent: baseFareBeforeEvent,
    eventModifierPercent,
    refundAdminFee: 0,
    refundAmount: 0,
    topUpAmount: 0,
    cashGiven: cashData.cashGiven,
    expectedChange: cashData.expectedChange,
    cashBillsReceived: cashData.cashBillsReceived,
    tornBill: cashData.tornBill,
    uvBill: cashData.uvBill,
    isCoachDiverted,
    appearance: finalAppearance,
    willLeaveLostItem,
    tripMode,
    returnDateOffsetDays,
    returnDepartureTime,
    transitStationCode: transitHub?.code,
    transitStationName: transitHub?.name,
    connectingTrainTime,
    seatRequirements: seatRequirements.length > 0 ? seatRequirements : undefined,
    seatDirection: finalSeatDirection,
    baggageType: baggageType !== 'none' ? baggageType : undefined,
    requiresBaggageCoupon: needsBaggageCoupon,
    baggageFee,
    priorityType: priorityType !== 'none' ? priorityType : undefined,
    isTourist: isTourist || undefined,
    englishText: touristDialog?.englishText,
    translatedText: touristDialog?.translatedText,
    specialEventTag: activeSpecial?.type,
    isStudyTourGroup: isStudyTourGroup || undefined,
    rosterNames,
    isGoShow: isGoShow || undefined,
    specialNote: specialNotes.length > 0 ? specialNotes.join(' · ') : undefined,
  };
}

export function createInitialDraft(shift: ShiftType): TicketDraft {
  const times = getDepartureTimesForShift(shift);
  return {
    destinationCode: STATIONS[0].code,
    trainClass: 'Ekonomi',
    departureTime: times[0],
    quantity: 1,
    seatLabel: generateSeatLabel('Ekonomi', 1),
    category: 'umum',
    idVerified: false,
    topUpAmount: 20000,
    refundConfirmed: false,
    tripMode: 'one_way',
    returnDateOffsetDays: 3,
    returnDepartureTime: times[0],
    transitStationCode: TRANSIT_HUBS[0].code,
    connectingTrainTime: pickSafeConnectingTime(times[0]),
    selectedSeats: [],
    seatDirection: 'maju',
    baggageCouponAdded: false,
    targetUpgradeClass: 'Bisnis',
  };
}

export function buildSuggestedDraft(
  order: PassengerOrder,
  shift: ShiftType,
  options?: {
    pickSeats?: boolean;
    keepIdVerified?: boolean;
    currentDraft?: TicketDraft;
  },
): TicketDraft {
  const base = createInitialDraft(shift);
  const direction = order.seatDirection ?? 'maju';
  const targetClass = order.trainClass;
  let selectedSeats: string[] = [];
  let seatLabel = generateSeatLabel(targetClass, order.quantity);

  if (options?.pickSeats && order.serviceType === 'ticket') {
    const layout = buildCoachLayout(
      targetClass,
      direction,
      order.appearance.seed,
      order.quantity,
      order.seatRequirements ?? [],
    );
    selectedSeats = pickSuggestedSeats(layout, order.quantity, order.seatRequirements ?? []);
    seatLabel = formatSelectedSeatsLabel(layout.coachCode, selectedSeats);
  } else if (
    options?.currentDraft &&
    options.currentDraft.trainClass === targetClass &&
    options.currentDraft.selectedSeats.length > 0
  ) {
    const layout = buildCoachLayout(
      targetClass,
      direction,
      order.appearance.seed,
      order.quantity,
      order.seatRequirements ?? [],
    );
    selectedSeats = options.currentDraft.selectedSeats.slice(0, order.quantity);
    seatLabel = formatSelectedSeatsLabel(layout.coachCode, selectedSeats);
  }

  return {
    ...base,
    destinationCode: order.destinationCode,
    trainClass: targetClass,
    departureTime: order.departureTime,
    quantity: order.quantity,
    seatLabel,
    category: order.category,
    idVerified: options?.keepIdVerified ? Boolean(options.currentDraft?.idVerified) : false,
    topUpAmount: order.topUpAmount > 0 ? order.topUpAmount : base.topUpAmount,
    refundConfirmed: false,
    tripMode: order.tripMode ?? 'one_way',
    returnDateOffsetDays: order.returnDateOffsetDays ?? 3,
    returnDepartureTime: order.returnDepartureTime ?? order.departureTime,
    transitStationCode: order.transitStationCode ?? TRANSIT_HUBS[0].code,
    connectingTrainTime:
      order.connectingTrainTime ?? pickSafeConnectingTime(order.departureTime),
    selectedSeats,
    seatDirection: direction,
    baggageCouponAdded: Boolean(order.requiresBaggageCoupon),
    targetUpgradeClass:
      order.serviceType === 'upgrade'
        ? order.trainClass
        : order.existingTrainClass === 'Bisnis'
          ? 'Eksekutif'
          : 'Bisnis',
  };
}

export function evaluateTransaction(
  order: PassengerOrder,
  printedDraft: TicketDraft,
  givenChange: number,
  stamped: boolean,
  idVerified: boolean,
): TransactionRecord {
  let primaryOk = true;
  let classOrDetailOk = true;
  let quantityOk = true;
  let departureOk = true;
  let changeOk = order.paymentMethod === 'qris' ? true : givenChange === order.expectedChange;
  let stampedOk = stamped;
  let idOk = order.idCard ? idVerified : true;
  let seatOk = true;
  let baggageOk = true;
  let transitOk = true;

  let friendlyNote = 'Mantap! Semua sesuai pesanan.';

  if (order.serviceType === 'wrong_counter') {
    return {
      orderId: order.id,
      serviceType: order.serviceType,
      passengerName: order.passengerName,
      destinationName: order.wrongCounterDestination ?? 'Loket Sebelah',
      trainClass: order.trainClass,
      quantity: 1,
      paymentMethod: 'tunai',
      totalPrice: 0,
      accuracyPercent: 100,
      checks: {
        primaryOk: true,
        classOrDetailOk: true,
        quantityOk: true,
        departureOk: true,
        changeOk: true,
        stampedOk: true,
        idOk: true,
        seatOk: true,
        baggageOk: true,
        transitOk: true,
      },
      friendlyNote: `Ramah! Penumpang diarahkan ke ${order.wrongCounterDestination ?? 'loket yang tepat'}.`,
      priorityBonus: 15,
      tornBillMissed: false,
      counterfeitMissed: false,
    };
  }

  if (order.serviceType === 'topup') {
    primaryOk = printedDraft.topUpAmount === order.topUpAmount;
    classOrDetailOk = true;
    quantityOk = true;
    departureOk = true;
    if (!primaryOk) {
      friendlyNote = `Nominal top-up diminta ${formatRupiah(order.topUpAmount)}.`;
    } else if (!changeOk) {
      friendlyNote = `Kembalian pasnya ${formatRupiah(order.expectedChange)}.`;
    }
  } else if (order.serviceType === 'refund') {
    primaryOk = printedDraft.refundConfirmed;
    classOrDetailOk = true;
    quantityOk = true;
    departureOk = true;
    changeOk = givenChange === order.refundAmount;
    if (!changeOk) {
      friendlyNote = `Uang refund pasnya ${formatRupiah(order.refundAmount)}.`;
    }
  } else if (order.serviceType === 'reschedule') {
    primaryOk = printedDraft.destinationCode === order.destinationCode;
    departureOk = printedDraft.departureTime === order.departureTime;
    classOrDetailOk = printedDraft.trainClass === order.trainClass;
    if (order.isFreeReschedule) {
      changeOk = true;
    }
    if (!departureOk) {
      friendlyNote = `Jadwal baru diminta jam ${order.departureTime}.`;
    } else if (!changeOk) {
      friendlyNote = `Kembalian biaya admin ${formatRupiah(order.expectedChange)}.`;
    }
  } else if (order.serviceType === 'upgrade') {
    primaryOk = printedDraft.destinationCode === order.destinationCode;
    classOrDetailOk = printedDraft.targetUpgradeClass === order.trainClass;
    quantityOk = true;
    departureOk = true;
    if (!classOrDetailOk) {
      friendlyNote = `Penumpang minta upgrade ke kelas ${order.trainClass}.`;
    } else if (!changeOk) {
      friendlyNote = `Kembalian selisih upgrade ${formatRupiah(order.expectedChange)}.`;
    }
  } else {
    primaryOk = printedDraft.destinationCode === order.destinationCode;
    classOrDetailOk = printedDraft.trainClass === order.trainClass;
    quantityOk = printedDraft.quantity === order.quantity;
    departureOk = printedDraft.departureTime === order.departureTime;
    idOk = order.idCard
      ? idVerified && printedDraft.category === order.category
      : printedDraft.category === 'umum';

    const orderTripMode = order.tripMode ?? 'one_way';
    if (orderTripMode === 'round_trip' && printedDraft.tripMode !== 'round_trip') {
      classOrDetailOk = false;
    } else if (orderTripMode === 'connecting') {
      const gapEval = evaluateTransitGap(
        printedDraft.departureTime,
        printedDraft.connectingTrainTime,
      );
      transitOk =
        printedDraft.tripMode === 'connecting' &&
        printedDraft.transitStationCode === order.transitStationCode &&
        gapEval.status === 'safe';
    }

    if (order.requiresBaggageCoupon) {
      baggageOk = printedDraft.baggageCouponAdded;
    } else if (printedDraft.baggageCouponAdded) {
      baggageOk = false;
    }

    if (order.seatRequirements && order.seatRequirements.length > 0) {
      const layout = buildCoachLayout(
        printedDraft.trainClass,
        order.seatDirection ?? 'maju',
        order.appearance.seed,
        order.quantity,
        order.seatRequirements,
      );
      const seatCheck = validateSeatSelection(
        printedDraft.selectedSeats,
        layout,
        order.quantity,
        order.seatRequirements,
      );
      seatOk = seatCheck.ok;
    }

    if (!primaryOk) {
      friendlyNote = `Tujuan seharusnya ${order.destinationName}.`;
    } else if (orderTripMode === 'round_trip' && printedDraft.tripMode !== 'round_trip') {
      friendlyNote = 'Pesanan ini tiket Pulang-Pergi (PP).';
    } else if (!transitOk) {
      friendlyNote = 'Periksa stasiun transit & jeda aman 30–60 menit.';
    } else if (!classOrDetailOk) {
      friendlyNote = `Kelas diminta ${order.trainClass}.`;
    } else if (!idOk) {
      friendlyNote = `Perlu cocokkan kartu ${formatCategoryLabel(order.category)}.`;
    } else if (!quantityOk) {
      friendlyNote = `Jumlah tiket diminta ${order.quantity} lbr.`;
    } else if (!seatOk) {
      friendlyNote = 'Periksa kembali denah kursi sesuai permintaan penumpang.';
    } else if (!baggageOk) {
      friendlyNote = order.requiresBaggageCoupon
        ? 'Jangan lupa tambah Kupon Bagasi Ekstra ya.'
        : 'Penumpang tidak membawa bagasi berlebih.';
    } else if (!departureOk) {
      friendlyNote = `Jam diminta ${order.departureTime}.`;
    } else if (!changeOk) {
      friendlyNote = `Kembalian pasnya ${formatRupiah(order.expectedChange)}.`;
    } else if (!stampedOk) {
      friendlyNote = 'Jangan lupa stempel tiketnya ya.';
    }
  }

  const tornBillMissed = Boolean(order.tornBill && !order.tornBill.replaced);
  const counterfeitMissed = Boolean(order.uvBill?.isCounterfeit && !order.uvBill.replaced);
  if (counterfeitMissed && friendlyNote === 'Mantap! Semua sesuai pesanan.') {
    friendlyNote = 'Catatan ringan: ada lembar Rp100.000 mencurigakan yang belum ditolak dengan sinar UV.';
  } else if (tornBillMissed && friendlyNote === 'Mantap! Semua sesuai pesanan.') {
    friendlyNote = 'Pelayanan baik! Catatan ringan: ada 1 uang sobek yang sempat diterima.';
  }

  const checksList = [
    primaryOk,
    classOrDetailOk,
    quantityOk,
    departureOk,
    changeOk,
    stampedOk,
    idOk,
    seatOk,
    baggageOk,
    transitOk,
  ];
  const passed = checksList.filter(Boolean).length;
  const accuracyPercent = Math.round((passed / checksList.length) * 100);
  const priorityBonus = calculatePriorityBonus(order.priorityType, accuracyPercent);

  return {
    orderId: order.id,
    serviceType: order.serviceType,
    passengerName: order.passengerName,
    destinationName: order.destinationName,
    trainClass: order.trainClass,
    quantity: order.quantity,
    paymentMethod: order.paymentMethod,
    totalPrice: order.totalPrice,
    accuracyPercent,
    checks: {
      primaryOk,
      classOrDetailOk,
      quantityOk,
      departureOk,
      changeOk,
      stampedOk,
      idOk,
      seatOk,
      baggageOk,
      transitOk,
    },
    friendlyNote,
    priorityBonus,
    tornBillMissed,
    counterfeitMissed,
  };
}
