import type { ResponseToneId } from '../types/game';

export type ToneContext = 'wrong_counter' | 'torn_bill' | 'counterfeit' | 'hurry';

export interface ToneOptionDef {
  id: ResponseToneId;
  label: string;
  buttonClass: string;
}

export const RESPONSE_TONES: ToneOptionDef[] = [
  {
    id: 'ramah',
    label: 'Ramah',
    buttonClass: 'bg-[#2b7352] text-[#f4efe4] hover:bg-[#338761]',
  },
  {
    id: 'santai',
    label: 'Santai',
    buttonClass: 'bg-[#c58a2c] text-[#15241e] hover:bg-[#d89c3b]',
  },
  {
    id: 'tegas',
    label: 'Tegas',
    buttonClass: 'bg-[#364e5f] text-[#f4efe4] hover:bg-[#436175]',
  },
];

export interface ToneReaction {
  title: string;
  passengerReply: string;
  moodDelta: number;
  reviewSnippet: string;
  reviewStars: number;
}

const REACTIONS: Record<ToneContext, Record<ResponseToneId, ToneReaction>> = {
  wrong_counter: {
    ramah: {
      title: 'Diarahkan dengan Ramah',
      passengerReply: '“Wah terima kasih banyak ya Mas/Mbak, penjelasannya jelas dan sopan sekali!”',
      moodDelta: 5,
      reviewSnippet: 'Petugasnya super ramah waktu saya salah loket, sangat membantu.',
      reviewStars: 5,
    },
    santai: {
      title: 'Diarahkan dengan Santai',
      passengerReply: '“Oh haha salah antre ternyata, makasih ya udah dikasih tahu!”',
      moodDelta: 3,
      reviewSnippet: 'Pelayanan santai dan komunikatif, bikin suasana stasiun nyaman.',
      reviewStars: 5,
    },
    tegas: {
      title: 'Diarahkan dengan Tegas',
      passengerReply: '“Baik, terima kasih arahannya. Saya langsung geser ke loket sebelah.”',
      moodDelta: 1,
      reviewSnippet: 'Petugas cukup tegas tapi jelas mengarahkan antrean.',
      reviewStars: 4,
    },
  },
  torn_bill: {
    ramah: {
      title: 'Uang Sobek Ditukar Ramah',
      passengerReply: '“Aduh maaf ya, terima kasih sudah mengingatkan baik-baik. Ini gantinya.”',
      moodDelta: 4,
      reviewSnippet: 'Menolak uang lecek dengan sangat sopan, tidak bikin malu.',
      reviewStars: 5,
    },
    santai: {
      title: 'Uang Sobek Ditukar Santai',
      passengerReply: '“Oke siap, ini tak ganti lembar yang mulus biar aman di laci.”',
      moodDelta: 3,
      reviewSnippet: 'Asik banget ngobrol di loket waktu nukar uang sobek.',
      reviewStars: 5,
    },
    tegas: {
      title: 'Uang Sobek Ditolak Tegas',
      passengerReply: '“Baik, mohon maaf. Ini saya ganti lembaran yang layak edar.”',
      moodDelta: 1,
      reviewSnippet: 'Standar uang rapi dijaga ketat di loket ini.',
      reviewStars: 4,
    },
  },
  counterfeit: {
    ramah: {
      title: 'Uang Palsu Ditolak Halus',
      passengerReply: '“Waduh saya nggak sadar! Terima kasih sudah dicek UV dengan sopan, ini gantinya.”',
      moodDelta: 5,
      reviewSnippet: 'Teliti cek UV dan tetap sopan waktu ada uang bermasalah.',
      reviewStars: 5,
    },
    santai: {
      title: 'Uang Palsu Ditangani Tenang',
      passengerReply: '“Untung ketahuan di sini ya, ini saya bayar pakai lembar satunya.”',
      moodDelta: 3,
      reviewSnippet: 'Tenang banget nangani uang palsu tanpa bikin antrean panik.',
      reviewStars: 5,
    },
    tegas: {
      title: 'Uang Palsu Ditolak Tegas',
      passengerReply: '“Siap, mohon maaf. Ini langsung saya tukar uang asli.”',
      moodDelta: 2,
      reviewSnippet: 'Petugas tegas dan profesional memeriksa keaslian uang.',
      reviewStars: 5,
    },
  },
  hurry: {
    ramah: {
      title: 'Menenangkan Penumpang',
      passengerReply: '“Terima kasih banyak ya, saya jadi agak tenang nunggu keretanya.”',
      moodDelta: 4,
      reviewSnippet: 'Meski saya buru-buru, petugas tetap melayani dengan senyum.',
      reviewStars: 5,
    },
    santai: {
      title: 'Mencairkan Suasana',
      passengerReply: '“Hehe iya nih deg-degan, makasih udah dibantu cepat!”',
      moodDelta: 3,
      reviewSnippet: 'Cepat dan santai, tidak bikin panik menjelang berangkat.',
      reviewStars: 5,
    },
    tegas: {
      title: 'Mengatur Ritme Cepat',
      passengerReply: '“Siap, saya ikuti arahannya biar tiket segera beres.”',
      moodDelta: 2,
      reviewSnippet: 'Tegas dan cekatan saat antrean jam sibuk.',
      reviewStars: 4,
    },
  },
};

export function getToneReaction(context: ToneContext, tone: ResponseToneId): ToneReaction {
  return REACTIONS[context][tone];
}
