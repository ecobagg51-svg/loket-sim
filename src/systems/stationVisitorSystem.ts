import type {
  ActiveVisitorEvent,
  InspectionRecord,
  LostPersonAnnouncement,
} from '../types/game';

let visitorSeq = 1;
let lostPersonSeq = 1;

export function createHeadInspectorVisit(params: {
  windowSmudge: number;
  mood: number;
  hasLogbookReady?: boolean;
  avgAccuracy: number;
}): ActiveVisitorEvent {
  const glassClean = params.windowSmudge < 0.32;
  const moodGood = params.mood >= 60;
  const accGood = params.avgAccuracy >= 85;
  const logOk = params.hasLogbookReady ?? true;

  let score = 55;
  const notes: string[] = [];
  if (glassClean) {
    score += 20;
    notes.push('kaca jernih');
  } else {
    notes.push('kaca agak berembun');
  }
  if (moodGood) {
    score += 10;
    notes.push('sikap sigap & ramah');
  }
  if (accGood) {
    score += 15;
    notes.push('pelayanan akurat');
  }
  if (logOk) {
    notes.push('Buku Log rapi');
  }

  const passed = score >= 75;
  const bonusPay = passed ? 35000 : 0;

  return {
    id: `VIS-INSP-${visitorSeq++}-${Date.now().toString(36)}`,
    type: 'head_inspector',
    name: 'Pak Suryanto',
    roleLabel: 'Kepala Stasiun',
    greeting: passed
      ? '“Selamat bertugas! Saya cek sekilas — kaca bersih, pelayanan tertib. Pertahankan ya!”'
      : '“Selamat bertugas! Secara umum baik, sempatkan lap kaca loket agar makin nyaman ya.”',
    inspectionNote: notes.join(', '),
    inspectionScore: score,
    bonusPay,
  };
}

export function createCourierVisit(): ActiveVisitorEvent {
  const rolls = 2 + Math.floor(Math.random() * 2); // 2-3 rol cadangan
  return {
    id: `VIS-COUR-${visitorSeq++}-${Date.now().toString(36)}`,
    type: 'courier',
    name: 'Mas Dani',
    roleLabel: 'Kurir Perlengkapan Stasiun',
    greeting: `“Permisi Mas, ini antaran ${rolls} rol kertas tiket thermal cadangan dan ATK loket. Mohon tanda tangan terima ya!”`,
    paperRollsAdded: rolls,
  };
}

export function createInspectionRecord(
  dayOfYear: number,
  visitor: ActiveVisitorEvent,
): InspectionRecord {
  const score = visitor.inspectionScore ?? 80;
  return {
    id: visitor.id,
    dayOfYear,
    score,
    passed: score >= 75,
    note: visitor.inspectionNote ?? 'Inspeksi rutin selesai.',
    bonusPay: visitor.bonusPay ?? 0,
  };
}

const LOST_PERSON_TEMPLATES = [
  {
    reporterName: 'Ibu Ningsih',
    missingDesc: 'anak laki-laki bernama Bima (kaos biru, topi kuning)',
    announcementText:
      'Panggilan kepada adik Bima berkaos biru dan bertopi kuning, dimohon menuju Loket 1 karena ditunggu oleh Ibu Ningsih. Terima kasih.',
  },
  {
    reporterName: 'Pak Wahyu',
    missingDesc: 'anggota rombongan Bapak Supardi (batik cokelat, tas hitam)',
    announcementText:
      'Informasi kepada Bapak Supardi dari rombongan keluarga, Bapak Wahyu menunggu di depan Loket 1. Terima kasih.',
  },
  {
    reporterName: 'Mbak Intan',
    missingDesc: 'nenek bernama Ibu Lastri (kebaya hijau lembut, kerudung krem)',
    announcementText:
      'Pengumuman hangat untuk Ibu Lastri berkebaya hijau, cucu Anda Mbak Intan telah menunggu dengan tenang di Loket 1.',
  },
];

export function createLostPersonAnnouncement(): LostPersonAnnouncement {
  const tpl =
    LOST_PERSON_TEMPLATES[Math.floor(Math.random() * LOST_PERSON_TEMPLATES.length)];
  return {
    id: `LP-${lostPersonSeq++}-${Date.now().toString(36)}`,
    reporterName: tpl.reporterName,
    missingDesc: tpl.missingDesc,
    announcementText: tpl.announcementText,
    announced: false,
    reunited: false,
  };
}
