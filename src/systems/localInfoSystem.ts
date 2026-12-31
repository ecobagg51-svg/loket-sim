import type { PassengerReview, StationQuizQuestion } from '../types/game';

export const STATION_QUIZ_BANK: StationQuizQuestion[] = [
  {
    id: 'quiz_angkot',
    askerName: 'Turis Lokal',
    question: '“Permisi Mas, kalau mau naik bus kota atau angkot ke pusat kota keluar lewat mana ya?”',
    options: [
      'Pintu Timur dekat pangkalan shuttle',
      'Jalur rel 2 sebelah selatan',
      'Ruang kontrol sinyal lantai 2',
    ],
    correctIndex: 0,
    feedbackCorrect: 'Tepat sekali! Penumpang berterima kasih dan makin terbantu.',
    feedbackGentle: 'Info ringan: angkutan umum berada di Pintu Timur dekat pangkalan shuttle.',
  },
  {
    id: 'quiz_kuliner',
    askerName: 'Mbak Citra',
    question: '“Mas, rekomendasi makanan hangat enak dekat stasiun apa ya?”',
    options: [
      'Toko onderdil belakang gudang',
      'Warung Soto & Wedang Ronde di pojok barat',
      'Gudang penyimpanan rol kertas',
    ],
    correctIndex: 1,
    feedbackCorrect: 'Mantap! Rekomendasi lokal yang bikin penumpang senang.',
    feedbackGentle: 'Tips santai: Warung Soto & Wedang Ronde pojok barat jadi favorit penumpang!',
  },
  {
    id: 'quiz_kereta_akhir',
    askerName: 'Mas Farhan',
    question: '“Kira-kira kereta sore paling terakhir berangkat jam berapa ya, Mas?”',
    options: ['Jam 12:45 siang', 'Jam 15:35 sore', 'Jam 20:15 malam'],
    correctIndex: 2,
    feedbackCorrect: 'Akurat! Jadwal terakhir memang pukul 20:15.',
    feedbackGentle: 'Catatan ramah: keberangkatan terakhir dari jadwal loket pukul 20:15 malam.',
  },
  {
    id: 'quiz_mushola',
    askerName: 'Bapak Hasan',
    question: '“Ngapunten Mas, lokasi mushola dan ruang laktasi stasiun di sebelah mana?”',
    options: [
      'Sebelah ruang tunggu timur dekat toilet',
      'Di luar gerbang parkir motor',
      'Di atas jembatan penyeberangan rel',
    ],
    correctIndex: 0,
    feedbackCorrect: 'Benar! Petunjuk arah jelas dan sangat membantu.',
    feedbackGentle: 'Info ringan: mushola dan ruang laktasi ada di sisi timur ruang tunggu.',
  },
];

export function pickRandomQuiz(): StationQuizQuestion {
  return STATION_QUIZ_BANK[Math.floor(Math.random() * STATION_QUIZ_BANK.length)];
}

const POSITIVE_COMMENTS = [
  'Petugasnya ramah banget, senyum terus meski antrean agak ramai!',
  'Loket bersih dan pelayanannya cepat, terima kasih Mas!',
  'Sangat membantu waktu saya bingung soal kursi bersebelahan.',
  'Suka banget mampir stasiun ini, suasananya adem dan tertib.',
  'Pengumuman pengeras suara jelas, orang tua saya jadi tenang.',
  'Sampai kucing stasiunnya saja kelihatan bahagia di sini!',
];

const GENTLE_COMMENTS = [
  'Lumayan nyaman, semoga nanti makin lancar saat jam sibuk ya.',
  'Terima kasih sudah melayani, sedikit saran kaca depan dilap lebih sering.',
  'Overall baik dan sopan, terima kasih banyak!',
];

const REVIEW_AUTHORS = [
  'Bu Rini',
  'Pak Bambang',
  'Mbak Salsa',
  'Mas Yoga',
  'Bu Endah',
  'Pak Joko',
  'Kak Nadia',
  'Mas Gilang',
];

export function generateWeeklyReview(
  weekNumber: number,
  avgAccuracy: number,
  catFedCount: number,
  mood: number,
): PassengerReview {
  let stars = 4;
  if (avgAccuracy >= 92 && mood >= 65) stars = 5;
  else if (avgAccuracy < 70) stars = 3;
  else if (catFedCount >= 2 && avgAccuracy >= 82) stars = 5;

  const comment =
    stars >= 4
      ? POSITIVE_COMMENTS[Math.floor(Math.random() * POSITIVE_COMMENTS.length)]
      : GENTLE_COMMENTS[Math.floor(Math.random() * GENTLE_COMMENTS.length)];

  return {
    id: `REV-${weekNumber}-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`,
    author: REVIEW_AUTHORS[Math.floor(Math.random() * REVIEW_AUTHORS.length)],
    stars,
    comment,
    weekNumber,
  };
}

export function createInitialWeeklyReviews(): PassengerReview[] {
  return [
    {
      id: 'REV-INIT-1',
      author: 'Bu Rini',
      stars: 5,
      comment: 'Loket paling rapi dan petugasnya ramah sejak pagi. Matur nuwun!',
      weekNumber: 1,
    },
    {
      id: 'REV-INIT-2',
      author: 'Mas Yoga',
      stars: 4,
      comment: 'Proses cetak tiket cepat, suasana stasiunnya bikin betah menunggu.',
      weekNumber: 1,
    },
  ];
}
