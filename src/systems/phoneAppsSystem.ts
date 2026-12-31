import type {
  CalendarInfo,
  MBankingTxn,
  MonthlyBillsState,
  SnackTypeId,
  WeatherType,
} from '../types/game';

export interface GroupChatOption {
  label: string;
  reply: string;
  moodDelta: number;
}

export interface GroupChatMessage {
  id: string;
  sender: string;
  role: string;
  avatarColor: string;
  timeLabel: string;
  text: string;
  options?: [GroupChatOption, GroupChatOption];
}

export interface MonthlyBillDef {
  id: string;
  title: string;
  category: 'tagihan' | 'keluarga';
  amount: number;
  description: string;
}

export interface DeliveryItemDef {
  id: SnackTypeId | 'kopi_tubruk';
  snackTarget: SnackTypeId; // maps onto 3D desk snack slot
  name: string;
  price: number;
  moodBoost: number;
  etaSeconds: number;
  description: string;
}

export const MONTHLY_BILLS: MonthlyBillDef[] = [
  {
    id: 'sewa_kos',
    title: 'Sewa Kos Stasiun',
    category: 'tagihan',
    amount: 350000,
    description: 'Kos nyaman dekat jalan kaki 5 menit ke peron.',
  },
  {
    id: 'pulsa_kuota',
    title: 'Pulsa & Kuota Bulanan',
    category: 'tagihan',
    amount: 85000,
    description: 'Paket data buat grup rekan stasiun & telepon rumah.',
  },
  {
    id: 'listrik_air',
    title: 'Token Listrik & Air',
    category: 'tagihan',
    amount: 120000,
    description: 'Tagihan utilitas bulanan kamar kos.',
  },
  {
    id: 'transfer_keluarga',
    title: 'Transfer Keluarga di Kampung',
    category: 'keluarga',
    amount: 250000,
    description: 'Kiriman rutin bulanan untuk orang tua di kampung halaman.',
  },
];

export const DELIVERY_MENU: DeliveryItemDef[] = [
  {
    id: 'kopi_tubruk',
    snackTarget: 'teh_manis',
    name: 'Kopi Tubruk Hangat',
    price: 10000,
    moodBoost: 14,
    etaSeconds: 7,
    description: 'Kopi hitam khas warung depan, harum & bikin melek.',
  },
  {
    id: 'teh_manis',
    snackTarget: 'teh_manis',
    name: 'Teh Manis Melati',
    price: 8000,
    moodBoost: 12,
    etaSeconds: 6,
    description: 'Segelas teh melati hangat pas buat cuaca mendung.',
  },
  {
    id: 'gorengan',
    snackTarget: 'gorengan',
    name: 'Gorengan Mix Hangat',
    price: 12000,
    moodBoost: 16,
    etaSeconds: 8,
    description: 'Tahu isi, tempe mendoan & pisang goreng renyah.',
  },
  {
    id: 'roti_bakar',
    snackTarget: 'roti_bakar',
    name: 'Roti Bakar Cokelat Keju',
    price: 15000,
    moodBoost: 20,
    etaSeconds: 9,
    description: 'Roti hangat pengganjal lapar di tengah shift padat.',
  },
];

export function buildMonthKey(year: number, month: number): string {
  return `${year}-${month}`;
}

export function normalizeMonthlyBills(
  state: MonthlyBillsState | undefined,
  year: number,
  month: number,
): MonthlyBillsState {
  const key = buildMonthKey(year, month);
  if (!state || state.monthKey !== key) {
    return { monthKey: key, paidIds: [] };
  }
  return state;
}

export function appendMBankingTxn(
  list: MBankingTxn[],
  entry: Omit<MBankingTxn, 'id'>,
): MBankingTxn[] {
  const next: MBankingTxn = {
    ...entry,
    id: `TXN-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
  };
  return [...list, next].slice(-25);
}

/** Generate pesan grup kerja lokal yang berkembang mengikuti hari, shift, cuaca, dan event */
export function buildStaffGroupMessages(
  calendar: CalendarInfo,
  weather: WeatherType,
): GroupChatMessage[] {
  const key = `Y${calendar.year}-D${calendar.dayOfYear}-${calendar.shift}`;
  const isPayday = calendar.dayOfMonth >= 28 || calendar.dayOfMonth === 1;
  const shiftLabel = calendar.shift === 'pagi' ? '06:05' : '13:35';
  const midLabel = calendar.shift === 'pagi' ? '08:15' : '15:40';
  const weatherNote =
    weather === 'hujan'
      ? 'Di luar mulai rintik hujan nih, hati-hati jalur peron agak licin ya rek.'
      : weather === 'mendung'
        ? 'Langit agak mendung sejuk, enak banget sambil seduh kopi tubruk.'
        : 'Cuaca cerah banget hari ini, penumpang dari pagi kelihatan ceria semua!';

  const msgs: GroupChatMessage[] = [
    {
      id: `${key}-open`,
      sender: 'Rina (Loket 2)',
      role: 'Rekan Loket',
      avatarColor: '#2f6e5c',
      timeLabel: shiftLabel,
      text:
        calendar.shift === 'pagi'
          ? 'Semangat shift pagi semuanya! Jangan lupa cek rol kertas printer & stok kembalian kecil ya.'
          : 'Operan shift sore beres. Meja udah rapi, tinggal siap-siap penumpang jam pulang kerja!',
    },
    {
      id: `${key}-weather`,
      sender: 'Pak Wahyu (Kondektur)',
      role: 'Peron',
      avatarColor: '#c58a2c',
      timeLabel: midLabel,
      text: `${weatherNote} Kemungkinan ada penyesuaian jadwal 5 menit kalau lintasan ramai.`,
      options: [
        {
          label: 'Siap Pak, makasih infonya!',
          reply: 'Sip! Semangat melayani, nanti habis shift kita ngopi bareng di warung depan.',
          moodDelta: 4,
        },
        {
          label: 'Aman, di loket sudah siap.',
          reply: 'Mantap! Kalau ada delay lagi nanti aku kabari lewat HT.',
          moodDelta: 3,
        },
      ],
    },
  ];

  if (calendar.activeEvent) {
    msgs.push({
      id: `${key}-event`,
      sender: 'Bu Sari (Kepala Regu)',
      role: 'Supervisor',
      avatarColor: '#8c4b39',
      timeLabel: calendar.shift === 'pagi' ? '09:00' : '16:10',
      text: `Info penting: hari ini periode ${calendar.activeEvent.name} (${calendar.activeEvent.badgeLabel}). Tetap senyum & sabar ya!`,
      options: [
        {
          label: 'Siap Bu, tetap ramah!',
          reply: 'Bagus sekali! Terima kasih sudah menjaga nama baik stasiun kita.',
          moodDelta: 5,
        },
        {
          label: 'Boleh tuker istirahat nanti?',
          reply: 'Boleh banget, atur giliran lewat papan ISTIRAHAT pas antrean kosong ya.',
          moodDelta: 3,
        },
      ],
    });
  } else {
    const jokes = [
      'Tadi ada penumpang tanya kereta jurusan bulan. Ku jawab adanya jurusan Bandung doang 😆',
      'Yang mau titip gorengan hangat di gerobak depan bilang ya, masih crispy nih!',
      'Shift hari ini lumayan adem, cocok banget sambil isi TTS koran pagi.',
    ];
    msgs.push({
      id: `${key}-banter`,
      sender: 'Bima (CS Peron)',
      role: 'CS',
      avatarColor: '#355c7d',
      timeLabel: calendar.shift === 'pagi' ? '09:12' : '16:22',
      text: jokes[calendar.dayOfYear % jokes.length],
      options: [
        {
          label: 'Haha, semangat terus!',
          reply: 'Wkwk iya biar nggak ngantuk di loket!',
          moodDelta: 4,
        },
        {
          label: 'Boleh tuh, nitip es teh!',
          reply: 'Siap nanti pas jam istirahat kita mampir ke gerobak depan bareng.',
          moodDelta: 4,
        },
      ],
    });
  }

  if (isPayday) {
    msgs.push({
      id: `${key}-payday`,
      sender: 'Bu Sari (Kepala Regu)',
      role: 'Supervisor',
      avatarColor: '#8c4b39',
      timeLabel: calendar.shift === 'pagi' ? '10:00' : '17:00',
      text: 'Alhamdulillah mendekati/sudah tanggal gajian! Jangan lupa cek M-Banking buat bayar kos & transfer keluarga ya.',
    });
  }

  return msgs;
}
