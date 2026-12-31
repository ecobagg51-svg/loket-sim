export interface QuickInquiryDef {
  id: string;
  askerName: string;
  question: string;
  options: [string, string];
  correctIndex: number;
  thankReply: string;
}

export const QUICK_INQUIRIES: QuickInquiryDef[] = [
  {
    id: 'inq_toilet',
    askerName: 'Ibu Sari',
    question: 'Permisi Mas, toilet stasiun di sebelah mana ya?',
    options: ['Lurus kiri, dekat mushola', 'Di luar gerbang parkir'],
    correctIndex: 0,
    thankReply: 'Oh iya, terima kasih banyak ya Mas!',
  },
  {
    id: 'inq_mushola',
    askerName: 'Pak Hendra',
    question: 'Numpang tanya, mushola dekat peron berapa ya?',
    options: ['Dekat Peron 1 arah timur', 'Di ruang tunggu atas'],
    correctIndex: 0,
    thankReply: 'Alhamdulillah jelas, makasih ya Mas!',
  },
  {
    id: 'inq_atm',
    askerName: 'Mbak Dina',
    question: 'Maaf ganggu sebentar, mesin ATM terdekat ada di mana?',
    options: ['Samping pintu keluar selatan', 'Di dalam gerbong kereta'],
    correctIndex: 0,
    thankReply: 'Siap, langsung ke sana. Makasih banyak!',
  },
  {
    id: 'inq_charging',
    askerName: 'Raka',
    question: 'Mas, area colokan HP gratis ada di mana ya?',
    options: ['Pojok ruang tunggu ber-AC', 'Tidak tersedia di stasiun'],
    correctIndex: 0,
    thankReply: 'Mantap, makasih infonya Mas!',
  },
];

export function pickQuickInquiry(excludeId?: string): QuickInquiryDef {
  const pool = excludeId ? QUICK_INQUIRIES.filter((q) => q.id !== excludeId) : QUICK_INQUIRIES;
  const src = pool.length > 0 ? pool : QUICK_INQUIRIES;
  return src[Math.floor(Math.random() * src.length)];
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
