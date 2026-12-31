import type { ShiftType, StaffChatScenario, StaffRelations } from '../types/game';

export function createInitialStaffRelations(): StaffRelations {
  return {
    cleanerAffinity: 15,
    coworkerAffinity: 20,
    cleanerGreets: 0,
    coworkerChats: 0,
  };
}

export const CLEANER_GREETINGS = [
  '“Pagi Mas! Peron sudah saya sapu bersih sampai ujung timur.”',
  '“Semangat jaga loket ya Mas, nanti saya lap bangku peron sekalian.”',
  '“Kalau kaca depan berembun lagi, kabari saja ya Mas.”',
  '“Sore ini angin sejuk banget, lumayan buat istirahat sebentar.”',
];

export function pickCleanerGreeting(): string {
  return CLEANER_GREETINGS[Math.floor(Math.random() * CLEANER_GREETINGS.length)];
}

const START_CHATS: StaffChatScenario[] = [
  {
    id: 'start_soto',
    speakerName: 'Mbak Sari',
    roleLabel: 'Rekan Loket Shift Sebelumnya',
    phase: 'start',
    greeting:
      '“Selamat tugas ya Mas! Tadi pagi antrean ramai jam 7, tapi sekarang sudah landai. Buku Log juga sudah saya isi lengkap.”',
    options: [
      {
        label: 'Terima kasih Mbak Sari, istirahat yang cukup ya!',
        reply: '“Siap Mas, makasih! Jangan lupa sempatkan ngopi hangat.”',
        moodDelta: 6,
        logNote: 'Serah terima ramah bersama Mbak Sari — antrean pagi tertib.',
      },
      {
        label: 'Siap Mbak, saya lanjut jaga. Hati-hati di jalan!',
        reply: '“Nggih Mas, semoga shift ini lancar terus ya!”',
        moodDelta: 4,
        logNote: 'Serah terima singkat dengan Mbak Sari di awal shift.',
      },
    ],
  },
  {
    id: 'start_kopi',
    speakerName: 'Mas Bayu',
    roleLabel: 'Rekan Loket Shift Sebelumnya',
    phase: 'start',
    greeting:
      '“Eh Mas, saya tadi sempat mampir warung pojok, katanya gorengannya baru mateng! Sistem tiket aman semua kok.”',
    options: [
      {
        label: 'Wah boleh nih buat teman jaga nanti, makasih infonya!',
        reply: '“Sip, semangat terus Mas! Saya duluan pulang ya.”',
        moodDelta: 7,
        logNote: 'Ngobrol santai soal kuliner sekitar stasiun bersama Mas Bayu.',
      },
      {
        label: 'Mantap Mas, terima kasih sudah merapikan meja loket.',
        reply: '“Sama-sama Mas, laci uang juga sudah pas nominalnya.”',
        moodDelta: 5,
        logNote: 'Meja & laci uang serah terima rapi dari Mas Bayu.',
      },
    ],
  },
];

const END_CHATS: StaffChatScenario[] = [
  {
    id: 'end_serah',
    speakerName: 'Mbak Sari',
    roleLabel: 'Rekan Loket Pengganti',
    phase: 'end',
    greeting:
      '“Halo Mas, gantian shift ya! Wah meja loketnya kelihatan rapi dan nyaman sekali hari ini.”',
    options: [
      {
        label: 'Alhamdulillah lancar Mbak, silakan lanjut bertugas!',
        reply: '“Terima kasih Mas, selamat pulang dan istirahat di rumah.”',
        moodDelta: 6,
        logNote: 'Serah terima akhir shift berjalan hangat bersama Mbak Sari.',
      },
      {
        label: 'Kertas cadangan aman ya Mbak, tinggal tancap gas!',
        reply: '“Asyik, makasih banyak sudah disiapkan Mas!”',
        moodDelta: 5,
        logNote: 'Menyiapkan perlengkapan loket rapi untuk rekan shift berikutnya.',
      },
    ],
  },
  {
    id: 'end_hujan',
    speakerName: 'Mas Bayu',
    roleLabel: 'Rekan Loket Pengganti',
    phase: 'end',
    greeting:
      '“Sampai juga di loket! Bagaimana shift tadi Mas, penumpang ramai?”',
    options: [
      {
        label: 'Cukup ramai tapi seru Mas, pelanggan tetap pada ramah.',
        reply: '“Alhamdulillah, suasana stasiun kita memang paling adem ya!”',
        moodDelta: 6,
        logNote: 'Berbagi cerita positif soal pelanggan tetap bersama Mas Bayu.',
      },
      {
        label: 'Lumayan nih Mas, yuk langsung serah terima.',
        reply: '“Siap Mas, hati-hati di jalan pulang ya!”',
        moodDelta: 4,
        logNote: 'Serah terima akhir shift singkat bersama Mas Bayu.',
      },
    ],
  },
];

export function pickStaffChat(phase: 'start' | 'end', shift: ShiftType): StaffChatScenario {
  const pool = phase === 'start' ? START_CHATS : END_CHATS;
  const idx = shift === 'pagi' ? 0 : 1;
  return pool[idx % pool.length];
}
