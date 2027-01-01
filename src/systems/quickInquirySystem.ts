import {
  QUICK_INQUIRY_TEMPLATES,
  pickIndonesianName,
  pickQuickInquiryTemplate,
} from '../data/npcDialogues';

export interface QuickInquiryDef {
  id: string;
  askerName: string;
  question: string;
  options: [string, string];
  correctIndex: number;
  staffReply?: string;
  thankReply: string;
}

export const QUICK_INQUIRIES: QuickInquiryDef[] = QUICK_INQUIRY_TEMPLATES.map((t, idx) => ({
  id: t.id,
  askerName: idx % 2 === 0 ? 'Penumpang' : 'Pengunjung',
  question: t.question,
  options: t.options,
  correctIndex: t.correctIndex,
  staffReply: t.staffReply,
  thankReply: t.thankReply,
}));

export function pickQuickInquiry(excludeId?: string): QuickInquiryDef {
  const tpl = pickQuickInquiryTemplate(excludeId);
  return {
    id: tpl.id,
    askerName: pickIndonesianName('umum'),
    question: tpl.question,
    options: tpl.options,
    correctIndex: tpl.correctIndex,
    staffReply: tpl.staffReply,
    thankReply: tpl.thankReply,
  };
}

/** Gambar tekstur koin logam Rupiah (Rp500 / Rp1.000) tajam untuk CashDrawerOverlay */
export function drawCoinCanvas(canvas: HTMLCanvasElement, nominal: 500 | 1000): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const r = Math.min(w, h) / 2 - 4;
  ctx.clearRect(0, 0, w, h);

  // Outer metallic rim
  const grad = ctx.createRadialGradient(w * 0.36, h * 0.32, r * 0.1, w * 0.5, h * 0.5, r);
  if (nominal === 500) {
    grad.addColorStop(0, '#f3d98b');
    grad.addColorStop(0.7, '#c79c3a');
    grad.addColorStop(1, '#8c6a1e');
  } else {
    grad.addColorStop(0, '#f4f7f8');
    grad.addColorStop(0.7, '#b5c1c6');
    grad.addColorStop(1, '#717d82');
  }

  ctx.beginPath();
  ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = nominal === 500 ? '#745616' : '#586368';
  ctx.stroke();

  // Inner embossed ring
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, r - 6, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = nominal === 500 ? 'rgba(255,248,220,0.65)' : 'rgba(255,255,255,0.65)';
  ctx.stroke();

  ctx.fillStyle = nominal === 500 ? '#3d2c08' : '#232c30';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(nominal), w / 2, h / 2 - 3);
  ctx.font = 'bold 9px sans-serif';
  ctx.fillText('RUPIAH', w / 2, h / 2 + 13);
}

export interface LockerItemDef {
  id: string;
  label: string;
  desc: string;
}

export const LOCKER_ITEMS: LockerItemDef[] = [
  { id: 'dompet', label: 'Dompet Kulit', desc: 'Kartu identitas & uang jaga-jaga pribadi.' },
  { id: 'tas_kecil', label: 'Tas Selempang', desc: 'Kunci motor, tisu & charger HP.' },
  { id: 'jas_hujan', label: 'Jas Hujan Lipat', desc: 'Siaga kalau shift sore turun hujan.' },
];

export interface LockerCollectibleDef {
  id: string;
  label: string;
  kind: 'helm' | 'jas_hujan' | 'gantungan' | 'stiker';
  price: number;
  swatchHex: string;
  desc: string;
}

export const LOCKER_COLLECTIBLES: LockerCollectibleDef[] = [
  {
    id: 'helm_krem',
    label: 'Helm Retro Krem',
    kind: 'helm',
    price: 45000,
    swatchHex: '#e6d7b9',
    desc: 'Helm kecil klasik hangat buat pulang-pergi shift.',
  },
  {
    id: 'helm_hijau',
    label: 'Helm Sage Stasiun',
    kind: 'helm',
    price: 55000,
    swatchHex: '#4f7a64',
    desc: 'Warna hijau lembut serasi dengan seragam loket.',
  },
  {
    id: 'helm_terakota',
    label: 'Helm Terakota',
    kind: 'helm',
    price: 60000,
    swatchHex: '#b85c3e',
    desc: 'Aksen merah bata cerah mudah dikenali di parkiran.',
  },
  {
    id: 'jas_hujan_pastel',
    label: 'Jas Hujan Ponco Lipat',
    kind: 'jas_hujan',
    price: 38000,
    swatchHex: '#4a8396',
    desc: 'Lipatan rapi tahan gerimis sore di jalan raya.',
  },
  {
    id: 'gantungan_loket',
    label: 'Gantungan Kunci Loko',
    kind: 'gantungan',
    price: 20000,
    swatchHex: '#c58a2c',
    desc: 'Gantungan kuningan mini bergambar lokomotif klasik.',
  },
  {
    id: 'stiker_motor',
    label: 'Stiker Motor "Lokal Asri"',
    kind: 'stiker',
    price: 15000,
    swatchHex: '#d47c48',
    desc: 'Stiker vinyl tahan air buat ditempel di bodi motor.',
  },
];

