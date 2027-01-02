export type GameScreen = 'menu' | 'playing' | 'shift_summary';

export type CameraPreset = 'front' | 'monitor' | 'cash_drawer' | 'qris';

export type ShiftType = 'pagi' | 'sore';

export type ShiftDurationMinutes = 5 | 10 | 15;

export type TrainClass = 'Ekonomi' | 'Bisnis' | 'Eksekutif';

export type PaymentMethod = 'tunai' | 'qris';

export type ServiceType =
  | 'ticket'
  | 'reschedule'
  | 'refund'
  | 'topup'
  | 'upgrade'
  | 'wrong_counter';

export type FanSpeed = 0 | 1 | 2 | 3;

export type IncidentType =
  | 'power_flicker'
  | 'platform_outage'
  | 'train_delay'
  | 'coach_diversion';

export interface ActiveIncident {
  id: string;
  type: IncidentType;
  title: string;
  detail: string;
  startedAtMs: number;
  endsAtMs: number;
  delayedStationCode?: string;
  delayMinutes?: number;
  affectedClass?: TrainClass;
}

export interface UvCheckInfo {
  nominal: number;
  index: number;
  isCounterfeit: boolean;
  checked: boolean;
  replaced: boolean;
  accepted: boolean;
}

export type TripMode = 'one_way' | 'round_trip' | 'connecting';

export type SeatRequirement =
  | 'adjacent'
  | 'facing'
  | 'forward'
  | 'near_outlet'
  | 'near_toilet'
  | 'away_from_door';

export type SeatDirection = 'maju' | 'mundur';

export type BaggageType =
  | 'none'
  | 'kardus'
  | 'sepeda_lipat'
  | 'paket_kerajinan'
  | 'peti_kayu';

export type PriorityType = 'none' | 'lansia' | 'ibu_hamil' | 'disabilitas';

export interface TornBillInfo {
  nominal: number;
  index: number;
  replaced: boolean;
  accepted: boolean;
}

export type PassengerCategory = 'umum' | 'pelajar' | 'lansia';

export type CareerRank =
  | 'Magang'
  | 'Petugas Junior'
  | 'Petugas Senior'
  | 'Supervisor Loket';

export type PassengerPhase = 'none' | 'approaching' | 'waiting' | 'leaving';

export type QrisStatus = 'idle' | 'waiting' | 'paid';

export type WeatherType = 'cerah' | 'mendung' | 'hujan';

export type StationId = 'pinggiran' | 'menengah' | 'hub';

export type RegularId = 'pegawai' | 'mahasiswa' | 'pedagang' | 'nenek';

export type LostItemType = 'payung' | 'kacamata' | 'dompet';

export type InteractiveTarget =
  | 'monitor'
  | 'cash_drawer'
  | 'qris'
  | 'stamp'
  | 'calendar'
  | 'logbook'
  | 'ht_radio'
  | 'mic_button'
  | 'desk_radio'
  | 'lost_item'
  | 'gift_snack'
  | 'coffee'
  | 'water_bottle'
  | 'newspaper'
  | 'tissue_box'
  | 'calculator'
  | 'lanyard_badge'
  | 'pencil_holder'
  | 'paper_roll'
  | 'rest_sign'
  | 'fan'
  | 'wipe_cloth'
  | 'cleaner'
  | 'station_cat'
  | 'rating_board'
  | 'desk_lamp'
  | 'desk_snack'
  | 'mini_shelf'
  | 'back_door'
  | 'stall_jajan'
  | 'stall_makan'
  | 'stall_bakso'
  | 'stall_kelapa'
  | 'desk_trinket'
  | 'return_door'
  | 'waste_bin'
  | 'failed_ticket'
  | 'thermos'
  | 'sticky_note'
  | 'wall_switch'
  | 'cheat_sheet'
  | 'ink_bottle'
  | 'personal_locker'
  | 'checkin_kiosk'
  | 'route_map_board'
  | 'rest_bench'
  | 'roadside_bench'
  | 'ojek_driver'
  | 'parking_guard'
  | 'outdoor_cat'
  | 'window_blind'
  | 'queue_bell'
  | 'printer_lid'
  | 'click_pen'
  | 'wall_clock'
  | 'ht_mute'
  | 'desk_crumbs'
  | 'outdoor_notice_board';

export type FoodStallId = 'jajan' | 'makan' | 'bakso' | 'kelapa';

export type FoodItemId =
  | 'cilok'
  | 'es_teh'
  | 'bakso_kuah'
  | 'bakso_kuah_sapi'
  | 'mie_ayam'
  | 'mie_ayam_bakso'
  | 'wedang_jahe'
  | 'es_jeruk'
  | 'es_kelapa_muda'
  | 'es_cincau'
  | 'ketoprak'
  | 'nasgor'
  | 'ayam_geprek'
  | 'kue_lapis_daerah'
  | 'bakpia_wingko'
  | 'lumpia_petis';

export interface FoodMenuItem {
  id: FoodItemId;
  stall: FoodStallId;
  name: string;
  price: number;
  energyBoost: number;
  moodBoost: number;
  isDrink?: boolean;
  description: string;
}

export type CatCoat = 'orange' | 'white' | 'black';

export type SpecialEventType =
  | 'none'
  | 'concert_match'
  | 'culinary_festival'
  | 'eclipse_meteor';

export interface SpecialEventInfo {
  type: SpecialEventType;
  title: string;
  badgeLabel: string;
  description: string;
  trafficMultiplier: number;
}

export interface RushHourRecord {
  highScore: number;
  bestAccuracy: number;
  bestServed: number;
}

export interface YearlyTotalsAccumulator {
  passengersServed: number;
  ticketsSold: number;
  revenue: number;
  incidentsHandled: number;
  counterfeitsCaught: number;
  salaryEarned: number;
  busiestDay: number;
  busiestDayServed: number;
  busiestLabel: string;
  routeCounts: Record<string, number>;
}

export interface YearlyWrappedData {
  year: number;
  totalPassengers: number;
  totalTicketsSold: number;
  totalRevenue: number;
  busiestEventLabel: string;
  busiestDay: number;
  topStationName: string;
  incidentsHandled: number;
  counterfeitsCaught: number;
  totalSalaryEarned: number;
  totalSavingsBalance: number;
}

export interface LegacyEntry {
  id: string;
  generation: number;
  staffName: string;
  finalRank: CareerRank;
  yearsServed: number;
  totalPassengers: number;
  totalSavings: number;
}

export type UniformId = 'putih_biru' | 'krem_kasual' | 'batik_kerja' | 'hijau_stasiun';

export type LanyardColorId = 'hijau' | 'biru' | 'emas' | 'merah';

export type WatchStyleId = 'none' | 'klasik_kulit' | 'digital_hitam' | 'gelang_kayu';

export type RadioChannelId = 'akustik' | 'lofi_rain' | 'keroncong' | 'kereta_hujan';

export type DeskLampColorId = 'warm' | 'neutral' | 'cozy';

export type SnackTypeId = 'teh_manis' | 'gorengan' | 'roti_bakar';

export interface StickerItem {
  id: string;
  name: string;
  label: string;
  price: number;
  target: 'monitor' | 'drawer';
  accentColor: string;
  unlockAchievementId?: string;
}

export interface KeychainItem {
  id: string;
  name: string;
  price: number;
  colorHex: number;
  shape: 'loko' | 'tiket' | 'bintang';
}

export interface UniformThemeDef {
  id: UniformId;
  name: string;
  price: number;
  sleeveHex: number;
  cuffHex: number;
  pattern?: 'solid' | 'batik';
  previewBg: string;
  previewAccent: string;
}

export interface LanyardColorDef {
  id: LanyardColorId;
  name: string;
  price: number;
  hex: number;
  cssColor: string;
}

export interface WatchStyleDef {
  id: WatchStyleId;
  name: string;
  price: number;
  strapHex: number;
  faceHex: number;
}

export interface DeskSnackDef {
  id: SnackTypeId;
  name: string;
  price: number;
  moodBoost: number;
  description: string;
}

export interface MiniatureLocoDef {
  id: string;
  name: string;
  series: string;
  bodyHex: number;
  stripeHex: number;
  description: string;
  unlockRank?: CareerRank;
  unlockAchievementId?: string;
}

export type PhotoFilterId = 'normal' | 'senja' | 'sepia' | 'bw';

export interface PhotoSnapshot {
  id: string;
  dataUrl: string;
  caption: string;
  dateLabel: string;
  shiftLabel: string;
  weatherLabel: string;
  filter?: PhotoFilterId;
}

export type ResponseToneId = 'ramah' | 'santai' | 'tegas';

export interface ToneStats {
  ramah: number;
  santai: number;
  tegas: number;
}

export type GroupChatReplyRecord = Record<string, number>;

export type ExpenseCategory =
  | 'jajan'
  | 'delivery'
  | 'dekorasi'
  | 'tagihan'
  | 'tabungan'
  | 'gaji';

export interface MBankingTxn {
  id: string;
  title: string;
  amount: number;
  kind: 'in' | 'out';
  dateLabel: string;
  category?: ExpenseCategory;
}

export interface MonthlyBillsState {
  monthKey: string;
  paidIds: string[];
}

export interface CrosswordState {
  completedDayKeys: string[];
  totalSolved: number;
}

export interface SavingsAccountState {
  balance: number;
  totalInterestEarned: number;
  monthlyRate: number; // e.g., 0.015 (1.5% / bulan)
  lastInterestMonth: number;
}

export interface CustomizationState {
  uniformId: UniformId;
  lanyardId: LanyardColorId;
  watchId: WatchStyleId;
  ownedUniforms: UniformId[];
  ownedLanyards: LanyardColorId[];
  ownedWatches: WatchStyleId[];
  ownedStickers: string[];
  activeStickers: string[];
  ownedKeychains: string[];
  activeKeychainId: string | null;
}

export type DeskTrinketId =
  | 'trinket_maneki'
  | 'trinket_plant'
  | 'trinket_polaroid'
  | 'trinket_signal'
  | 'trinket_piggy'
  | 'trinket_fan'
  | 'trinket_snowglobe'
  | 'trinket_diffuser'
  | 'trinket_candy'
  | 'trinket_neon'
  | 'trinket_sunflower';

export interface DeskTrinketDef {
  id: DeskTrinketId;
  name: string;
  subtitle: string;
  price: number;
  description: string;
  interactionHint: string;
  moodBonus?: number;
}

export interface DeskTrinketState {
  diffuserActive?: boolean;
  neonActive?: boolean;
  piggySavings?: number;
  candyCount?: number;
  polaroidPhotoIndex?: number;
}

export interface StaffChatOption {
  label: string;
  reply: string;
  moodDelta: number;
  logNote: string;
}

export interface StaffChatScenario {
  id: string;
  speakerName: string;
  roleLabel: string;
  phase: 'start' | 'end';
  greeting: string;
  options: [StaffChatOption, StaffChatOption];
}

export type VisitorType = 'head_inspector' | 'courier';

export interface ActiveVisitorEvent {
  id: string;
  type: VisitorType;
  name: string;
  roleLabel: string;
  greeting: string;
  inspectionNote?: string;
  inspectionScore?: number;
  bonusPay?: number;
  paperRollsAdded?: number;
}

export interface LostPersonAnnouncement {
  id: string;
  reporterName: string;
  missingDesc: string;
  announcementText: string;
  announced: boolean;
  reunited: boolean;
}

export interface StationQuizQuestion {
  id: string;
  askerName: string;
  question: string;
  options: [string, string, string];
  correctIndex: number;
  feedbackCorrect: string;
  feedbackGentle: string;
}

export interface PassengerReview {
  id: string;
  author: string;
  stars: number; // 1..5
  comment: string;
  weekNumber: number;
}

export interface StaffRelations {
  cleanerAffinity: number; // 0..100
  coworkerAffinity: number; // 0..100
  cleanerGreets: number;
  coworkerChats: number;
}

export interface InspectionRecord {
  id: string;
  dayOfYear: number;
  score: number;
  passed: boolean;
  note: string;
  bonusPay: number;
}

export interface StationInfo {
  code: string;
  name: string;
  baseFare: number;
  distanceKm: number;
  trainName: string;
}

export interface StationVariantInfo {
  id: StationId;
  name: string;
  code: string;
  subtitle: string;
  minRank: CareerRank;
  description: string;
  trafficMultiplier: number;
  elevationLabel: string;
}

export interface YearlyEventModifiers {
  year: number;
  lebaranDayOfYear: number;
  ramadhanStartDayOfYear: number;
  arusBalikDays: number; // 5..7
  lebaranMarkupPercent: number; // 1..10
  hutRiDiscountPercent: number; // 1..10
  natalMarkupPercent: number; // 1..10
  tahunBaruDiscountPercent: number; // 1..10
}

export interface AnnualEvent {
  id: string;
  name: string;
  startDayOfYear: number;
  endDayOfYear: number;
  trafficMultiplier: number;
  priceModifierPercent: number; // negative = discount, positive = markup
  badgeLabel: string; // e.g. "DISKON -5%" or "TARIF MUSIMAN +7%"
  isHutRi?: boolean;
  note: string;
}

export interface CalendarInfo {
  year: number;
  dayOfYear: number; // 1..365
  month: number; // 1..12
  monthName: string;
  dayOfMonth: number; // 1..31
  daysInMonth: number;
  dayName: string;
  weekNumber: number; // 1..53
  shift: ShiftType;
  shiftStartMinutes: number; // 360 (06:00) or 810 (13:30)
  shiftEndMinutes: number; // 810 (13:30) or 1260 (21:00)
  activeEvent: AnnualEvent | null;
}

export interface IdCardData {
  fullName: string;
  category: Exclude<PassengerCategory, 'umum'>;
  cardTypeLabel: string;
  idNumber: string;
  validUntil: string;
}

export interface PassengerAppearance {
  skinColor: number;
  shirtColor: number;
  pantsColor: number;
  hairColor: number;
  bagColor: number;
  hatColor: number | null;
  hasBag: boolean;
  heightScale: number;
  isHijab: boolean;
  hijabColor: number;
  seed: number;
  hasBasket?: boolean;
  hasGlasses?: boolean;
  hasUmbrella?: boolean;
  umbrellaColor?: number;
  regularId?: RegularId;
  // Phase 4 visual attributes
  groupCount?: number; // >= 3 renders group badge/companions
  baggageType?: BaggageType;
  priorityType?: PriorityType;
  // Phase 8 visual attributes
  eventOutfit?: 'supporter' | 'concert' | 'tourist';
  scarfColor?: number;
  // Phase 12 scout/study-tour visual flag
  isScoutOrTour?: boolean;
  // Enhanced NPC visual variety
  headwearType?: 'none' | 'cap' | 'peci' | 'beanie';
  hairStyle?: 'short' | 'medium' | 'long' | 'bun';
  bagStyle?: 'none' | 'backpack' | 'tote' | 'suitcase';
  ageProfile?: 'pelajar' | 'pekerja' | 'ibu_rt' | 'lansia' | 'railfan';
}

export interface RegularRelation {
  id: RegularId;
  visits: number;
  affinity: number; // 0..100+
  level: number; // 1..5
  lastGiftDay: number;
}

export interface RegularProfile {
  id: RegularId;
  name: string;
  roleLabel: string;
  preferredShift: ShiftType | 'any';
  preferredStationCode: string;
  preferredClass: TrainClass;
  preferredCategory: PassengerCategory;
  giftLabel: string;
  greetings: string[];
  gossipLines: string[];
  appearance: PassengerAppearance;
}

export interface LostItemRecord {
  id: string;
  type: LostItemType;
  label: string;
  ownerName: string;
  ownerId?: RegularId;
  foundDay: number;
  foundYear?: number;
  returned: boolean;
  archived?: boolean;
  archivedDay?: number;
}

export interface ShiftLogEntry {
  id: string;
  title: string;
  body: string;
  kind: 'ops' | 'delay' | 'event' | 'handover';
  timeLabel: string;
}

export interface HtDispatchMessage {
  id: string;
  sender: string;
  channel: string;
  text: string;
  timeLabel: string;
}

export interface JournalStats {
  routeCounts: Record<string, number>;
  weatherCounts: Record<WeatherType, number>;
  perfectShifts: number;
  mudikShifts: number;
  lostFoundReturned: number;
  regularsServed: number;
  flawlessChangeMonths: number;
  monthHadChangeError: boolean;
  lastTrackedMonth: number;
  giftsReceived: number;
  // Phase 4 journal stats (optional for backward compatibility)
  groupTicketsServed?: number;
  roundTripTicketsServed?: number;
  connectingTicketsServed?: number;
  classUpgradesServed?: number;
  baggageCouponsIssued?: number;
  priorityPassengersServed?: number;
  priorityPoints?: number;
  tornBillsCaught?: number;
  tornBillsMissed?: number;
  // Phase 5 operational stats (optional for backward compatibility)
  counterfeitCaught?: number;
  counterfeitMissed?: number;
  wrongCounterHelped?: number;
  incidentsHandled?: number;
  glassWipesDone?: number;
  // Phase 6 ecosystem stats (optional for backward compatibility)
  cleanerGreetings?: number;
  coworkerChats?: number;
  inspectionsPassed?: number;
  catFedCount?: number;
  lostPersonsReunited?: number;
  quizCorrect?: number;
  quizAnswered?: number;
  // Phase 7 personal life stats (optional for backward compatibility)
  snacksEnjoyed?: number;
  photosTaken?: number;
  // Phase 8 special events & tourist stats (optional for backward compatibility)
  touristsServed?: number;
  specialEventsExperienced?: number;
  // Phase 12 stats
  goShowServed?: number;
  studyToursServed?: number;
  platformSafetyReports?: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
}

export interface PassengerOrder {
  id: string;
  serviceType: ServiceType;
  passengerName: string;
  greeting: string;
  closingThanks: string;
  destinationCode: string;
  destinationName: string;
  trainClass: TrainClass;
  departureTime: string;
  existingDepartureTime?: string; // for reschedule / refund
  quantity: number;
  category: PassengerCategory;
  idCard: IdCardData | null;
  paymentMethod: PaymentMethod;
  totalPrice: number; // price paid by passenger (0 for refund)
  ticketBaseFareBeforeEvent: number;
  eventModifierPercent: number;
  refundAdminFee: number; // for refund
  refundAmount: number; // net payout given back to passenger via cash drawer
  topUpAmount: number; // for topup
  cashGiven: number; // 0 if qris or refund
  expectedChange: number; // amount player should give out of cash drawer (change or refundAmount)
  appearance: PassengerAppearance;
  regularId?: RegularId;
  isRegular?: boolean;
  regularLevel?: number;
  specialNote?: string;
  willLeaveLostItem?: LostItemType;
  willDropGift?: string;
  isReturningForLostItem?: string; // LostItemRecord.id
  // Phase 4 order extensions
  tripMode?: TripMode;
  returnDateOffsetDays?: number;
  returnDepartureTime?: string;
  transitStationCode?: string;
  transitStationName?: string;
  connectingTrainTime?: string;
  existingTrainClass?: TrainClass;
  upgradePriceDiff?: number;
  seatRequirements?: SeatRequirement[];
  seatDirection?: SeatDirection;
  baggageType?: BaggageType;
  requiresBaggageCoupon?: boolean;
  baggageFee?: number;
  priorityType?: PriorityType;
  cashBillsReceived?: number[];
  tornBill?: TornBillInfo | null;
  // Phase 5 order extensions
  isDelayAffected?: boolean;
  isFreeReschedule?: boolean;
  isCoachDiverted?: boolean;
  wrongCounterTopic?: string;
  wrongCounterDestination?: string;
  uvBill?: UvCheckInfo | null;
  // Phase 8 tourist & special event extensions
  isTourist?: boolean;
  englishText?: string;
  translatedText?: string;
  specialEventTag?: SpecialEventType;
  // Phase 12 passenger & ticketing extensions
  isStudyTourGroup?: boolean;
  rosterNames?: string[];
  isWrongDateTicket?: boolean;
  wrongDateLabel?: string;
  isGoShow?: boolean;
  // Enhanced natural dialogue fields
  dialogLine?: string;
  contextualNoteLine?: string;
}

export interface TicketDraft {
  destinationCode: string;
  trainClass: TrainClass;
  departureTime: string;
  quantity: number;
  seatLabel: string;
  category: PassengerCategory;
  idVerified: boolean;
  topUpAmount: number;
  refundConfirmed: boolean;
  // Phase 4 draft fields
  tripMode: TripMode;
  returnDateOffsetDays: number;
  returnDepartureTime: string;
  transitStationCode: string;
  connectingTrainTime: string;
  selectedSeats: string[];
  seatDirection: SeatDirection;
  baggageCouponAdded: boolean;
  targetUpgradeClass: TrainClass;
}

export interface TransactionRecord {
  orderId: string;
  serviceType: ServiceType;
  passengerName: string;
  destinationName: string;
  trainClass: TrainClass;
  quantity: number;
  paymentMethod: PaymentMethod;
  totalPrice: number;
  accuracyPercent: number;
  checks: {
    primaryOk: boolean;
    classOrDetailOk: boolean;
    quantityOk: boolean;
    departureOk: boolean;
    changeOk: boolean;
    stampedOk: boolean;
    idOk: boolean;
    seatOk?: boolean;
    baggageOk?: boolean;
    transitOk?: boolean;
  };
  friendlyNote: string;
  priorityBonus?: number;
  tornBillMissed?: boolean;
  counterfeitMissed?: boolean;
}

export interface ShiftStats {
  passengersServed: number;
  ticketsSold: number;
  revenue: number;
  cashRevenue: number;
  qrisRevenue: number;
  accuracySum: number;
  perfectCount: number;
  eventActive: boolean;
  lostItemsReturnedThisShift: number;
  regularsServedThisShift: number;
  changeErrorThisShift: boolean;
  transactions: TransactionRecord[];
  // Phase 4 shift counters
  priorityServedThisShift?: number;
  priorityPointsThisShift?: number;
  tornBillsCaughtThisShift?: number;
  tornBillsMissedThisShift?: number;
  // Phase 5 shift counters
  counterfeitCaughtThisShift?: number;
  counterfeitMissedThisShift?: number;
  wrongCounterHelpedThisShift?: number;
  incidentsHandledThisShift?: number;
  // Phase 6 shift counters
  catFedThisShift?: number;
  lostPersonsReunitedThisShift?: number;
  quizCorrectThisShift?: number;
  inspectionsPassedThisShift?: number;
  // Closing reconciliation counter
  refundTotalThisShift?: number;
}

export interface MonthlyProgress {
  month: number;
  year: number;
  shiftsCompleted: number;
  accuracySum: number;
  overtimeEventShifts: number;
  ticketsSold: number;
}

export interface PayslipData {
  monthName: string;
  year: number;
  previousRank: CareerRank;
  newRank: CareerRank;
  promoted: boolean;
  shiftsCompleted: number;
  avgAccuracy: number;
  baseSalary: number;
  mealTransportAllowance?: number;
  stationAllowance?: number;
  stationName?: string;
  accuracyBonus: number;
  eventOvertimeBonus: number;
  thrBonus?: number;
  ergonomicBonus: number;
  savingsInterestEarned?: number;
  totalPay: number;
}

export interface ShopItem {
  id: string;
  name: string;
  category: 'upgrade' | 'decor';
  price: number;
  effectLabel: string;
  description: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  description: string;
}

export type OrderAssistMode = 'suggest' | 'auto' | 'manual';

export type TextSizeMode = 'normal' | 'large';

export type GraphicsQualityMode = 'normal' | 'low';

export type VisualMoodMode = 'cozy' | 'crisp';

export interface ClosingBalanceRecord {
  dayOfYear: number;
  expected: number;
  counted: number;
  accurate: boolean;
}

export interface GameSettings {
  shiftDurationMinutes: ShiftDurationMinutes;
  volume: number; // 0..1
  radioOn: boolean;
  radioVolume: number; // 0..1
  radioChannel?: RadioChannelId;
  deskLampColor?: DeskLampColorId;
  orderAssistMode?: OrderAssistMode;
  textSize?: TextSizeMode;
  graphicsQuality?: GraphicsQualityMode;
  visualMood?: VisualMoodMode;
  hapticsEnabled?: boolean;
}

export interface SaveData {
  version: number; // 1..8
  year: number;
  dayOfYear: number;
  balance: number; // Kas loket stasiun
  personalBalance: number; // Saldo pribadi dari gaji bulanan
  totalPassengersServed: number;
  totalTicketsSold: number;
  totalShiftsCompleted: number;
  totalAccuracySum: number;
  careerRank: CareerRank;
  monthlyProgress: MonthlyProgress;
  yearlyModifiers: Record<number, YearlyEventModifiers>;
  ownedItems: string[];
  savingsGoalId: string;
  // Phase 3 additions
  activeStationId: StationId;
  mood: number; // 0..100 cozy energy/mood meter
  regularRelations: Record<RegularId, RegularRelation>;
  lostFoundHistory: LostItemRecord[];
  journalStats: JournalStats;
  unlockedAchievements: string[];
  lastShiftSummary: {
    year: number;
    dayOfYear: number;
    shift: ShiftType;
    passengersServed: number;
    revenue: number;
    avgAccuracy: number;
  } | null;
  settings: GameSettings;
  // Phase 6 additions (optional for backward compatibility with v1..v5)
  staffRelations?: StaffRelations;
  paperRollReserve?: number;
  inspectionHistory?: InspectionRecord[];
  catFeedCount?: number;
  quizScore?: number;
  weeklyReviews?: PassengerReview[];
  staffLogNotes?: string[];
  // Phase 7 additions (optional for backward compatibility with v1..v6)
  customization?: CustomizationState;
  snackStock?: Record<SnackTypeId, number>;
  activeDeskSnack?: SnackTypeId | null;
  unlockedMiniatures?: string[];
  photoAlbum?: PhotoSnapshot[];
  savingsAccount?: SavingsAccountState;
  // Phase 8 additions (optional for backward compatibility with v1..v7)
  rushHourBest?: RushHourRecord;
  yearlyWrappedHistory?: YearlyWrappedData[];
  legacyHistory?: LegacyEntry[];
  legacyCount?: number;
  endlessMode?: boolean;
  yearlyAccumulator?: YearlyTotalsAccumulator;
  // Phase 9+ mobile apps, crossword, photo filter & tone stats (backward compatible)
  staffGroupReplies?: GroupChatReplyRecord;
  mbankingTxns?: MBankingTxn[];
  monthlyBills?: MonthlyBillsState;
  crosswordState?: CrosswordState;
  preferredPhotoFilter?: PhotoFilterId;
  toneStats?: ToneStats;
  // Phase 10 desk micro-interactions, closing balance & accessibility (backward compatible)
  stickyNoteText?: string;
  wallLightOn?: boolean;
  closingBalanceHistory?: ClosingBalanceRecord[];
  // Phase 11 tactile desk, outdoor court & QoL additions (backward compatible)
  stampInkLevel?: number;
  lockerItems?: string[];
  quickInquiryCount?: number;
  sleepingWokenCount?: number;
  // Phase 12 greeting cards, window blind & safety logs (backward compatible)
  collectedGreetingCards?: string[];
  windowBlindClosed?: boolean;
  platformSafetyReports?: number;
  // First-time onboarding tutorial state (false on new save, true safely for existing saves)
  hasCompletedTutorial?: boolean;
  // Optional player/staff name chosen in NewGameModal
  staffName?: string;
  // Fase 1 desk trinkets & outdoor eating (backward compatible)
  ownedTrinkets?: DeskTrinketId[];
  activeTrinketId?: DeskTrinketId | null;
  trinketState?: DeskTrinketState;
  outdoorSittingFood?: FoodItemId | null;
  // Fase 5 cozy locker collectibles & outdoor editable notice board (backward compatible)
  ownedLockerCollectibles?: string[];
  equippedHelmetColor?: string | null;
  outdoorNoticeText?: string;
  // Redeem code & voucher fields (kept optional for backward compatibility with claimed saves)
  redeemedCodes?: string[];
  breakFoodVouchers?: number;
  deliveryVouchers?: number;
  // Staff rename rule (1x free, then Rp100.000) & personal records in Journal
  hasUsedFreeRename?: boolean;
  personalRecords?: PersonalRecords;
  // Slot-based Mode Tata Meja layout & presets (backward compatible)
  deskSlots?: Record<string, { itemId: string; rotStep: number } | null>;
  deskPresets?: Array<Record<string, { itemId: string; rotStep: number } | null> | null>;
  // Officer personal well-being needs (0-100, backward compatible)
  hunger?: number;
  thirst?: number;
}

export type DeskSlotId =
  | 'left-1'
  | 'left-2'
  | 'right-1'
  | 'right-2'
  | 'shelf-1'
  | 'shelf-2';

export type DeskSlotZone = 'desk-left' | 'desk-right' | 'wall-shelf';

export interface DeskSlotPlacement {
  itemId: DeskTrinketId;
  rotStep: number; // 0..7 (each step = +45°)
}

export type DeskSlotsMap = Record<DeskSlotId, DeskSlotPlacement | null>;

export interface PersonalRecords {
  maxPassengersInShift: number;
  maxPassengersDate: string;
  highestPersonalBalance: number;
  highestBalanceDate: string;
  totalBaksoMieBowls: number;
  bestAccuracyStreak: number;
  currentAccuracyStreak: number;
  longestServiceDays: number;
}

export interface FeedbackMessage {
  id: number;
  title: string;
  detail: string;
  tone: 'positive' | 'gentle';
}
