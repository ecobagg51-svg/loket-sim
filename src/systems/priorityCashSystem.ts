import type { PriorityType, TornBillInfo } from '../types/game';

export const PRIORITY_LABELS: Record<PriorityType, string> = {
  none: 'Umum',
  lansia: 'Lansia',
  ibu_hamil: 'Ibu Hamil',
  disabilitas: 'Disabilitas',
};

export const PRIORITY_COLORS: Record<PriorityType, { bg: string; text: string; badgeHex: string }> = {
  none: { bg: 'bg-[#e5dfd2]', text: 'text-[#3f4f48]', badgeHex: '#6b7a72' },
  lansia: { bg: 'bg-[#dceee6]', text: 'text-[#205841]', badgeHex: '#3b8c6a' },
  ibu_hamil: { bg: 'bg-[#f6e6eb]', text: 'text-[#7c3750]', badgeHex: '#b86a85' },
  disabilitas: { bg: 'bg-[#e2eaf6]', text: 'text-[#294d7d]', badgeHex: '#4f7bb5' },
};

export const PRIORITY_BONUS_POINTS = 15;

export function calculatePriorityBonus(
  priorityType: PriorityType | undefined,
  accuracyPercent: number,
): number {
  if (!priorityType || priorityType === 'none') return 0;
  if (accuracyPercent >= 95) return PRIORITY_BONUS_POINTS;
  if (accuracyPercent >= 80) return 10;
  return 5;
}

const DENOMS_DESC = [100000, 50000, 20000, 10000, 5000, 2000, 1000];

/** Memecah total uang tunai yang diserahkan penumpang menjadi daftar lembar uang Rupiah */
export function breakdownCashGiven(amount: number): number[] {
  if (amount <= 0) return [];
  const result: number[] = [];
  let remaining = Math.round(amount / 1000) * 1000;
  for (const d of DENOMS_DESC) {
    while (remaining >= d && result.length < 6) {
      result.push(d);
      remaining -= d;
    }
  }
  if (remaining >= 1000 && result.length < 7) {
    result.push(1000);
  }
  return result;
}

/** Sesekali salah satu lembar uang kertas yang diberikan tampak sobek/lecek */
export function maybeCreateTornBill(
  bills: number[],
  chance = 0.28,
): TornBillInfo | null {
  if (bills.length === 0) return null;
  if (Math.random() > chance) return null;
  const idx = Math.floor(Math.random() * bills.length);
  return {
    nominal: bills[idx],
    index: idx,
    replaced: false,
    accepted: false,
  };
}

const BILL_PALETTE: Record<number, { bg: string; accent: string; ink: string; label: string }> = {
  100000: { bg: '#c95c5c', accent: '#7e2a2a', ink: '#fff6f0', label: '100.000' },
  50000: { bg: '#4e84b8', accent: '#234a73', ink: '#f2f8ff', label: '50.000' },
  20000: { bg: '#5a9b75', accent: '#28593d', ink: '#f4fff7', label: '20.000' },
  10000: { bg: '#7d629c', accent: '#483461', ink: '#fbf7ff', label: '10.000' },
  5000: { bg: '#bd8a52', accent: '#6d4b24', ink: '#fff8ef', label: '5.000' },
  2000: { bg: '#8a8d91', accent: '#47494c', ink: '#f7f7f7', label: '2.000' },
  1000: { bg: '#b8b279', accent: '#6a6539', ink: '#1d1c12', label: '1.000' },
};

/**
 * Menggambar tekstur lembaran uang Rupiah prosedural ke Canvas 2D.
 * Bila `isTorn = true`, menampilkan efek lecek & robekan tipis realistis.
 */
export function drawBillTextureToCanvas(
  canvas: HTMLCanvasElement,
  nominal: number,
  isTorn: boolean,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const style = BILL_PALETTE[nominal] ?? BILL_PALETTE[10000];

  ctx.clearRect(0, 0, w, h);

  // Subtle base background
  ctx.fillStyle = style.bg;
  ctx.fillRect(0, 0, w, h);

  // Security border & inner paper wash
  ctx.fillStyle = 'rgba(255, 248, 232, 0.16)';
  ctx.fillRect(6, 6, w - 12, h - 12);
  ctx.strokeStyle = style.accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(7, 7, w - 14, h - 14);

  // Decorative guilloche circles
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(w * 0.2, h * 0.5, h * 0.34, 0, Math.PI * 2);
  ctx.stroke();

  // Denomination text
  ctx.fillStyle = style.ink;
  ctx.font = `bold ${Math.round(h * 0.32)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(style.label, w * 0.54, h * 0.45);

  ctx.font = `bold ${Math.round(h * 0.14)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText('RUPIAH', w * 0.54, h * 0.72);

  if (isTorn) {
    // Crease shadow lines (effect lecek)
    ctx.strokeStyle = 'rgba(24, 18, 12, 0.36)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.24, 0);
    ctx.lineTo(w * 0.34, h * 0.55);
    ctx.lineTo(w * 0.18, h);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w * 0.72, 0);
    ctx.lineTo(w * 0.65, h * 0.62);
    ctx.lineTo(w * 0.80, h);
    ctx.stroke();

    // Jagged white/dark thin rip notch at top-right edge
    ctx.fillStyle = '#e7dfd0';
    ctx.beginPath();
    ctx.moveTo(w * 0.62, 0);
    ctx.lineTo(w * 0.57, h * 0.26);
    ctx.lineTo(w * 0.64, h * 0.44);
    ctx.lineTo(w * 0.60, h * 0.60);
    ctx.lineTo(w * 0.66, h * 0.43);
    ctx.lineTo(w * 0.60, h * 0.24);
    ctx.lineTo(w * 0.66, 0);
    ctx.closePath();
    ctx.fill();

    // Darker torn edge highlight
    ctx.strokeStyle = 'rgba(42, 24, 16, 0.65)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Slight tape/soiled stain corner
    ctx.fillStyle = 'rgba(84, 62, 34, 0.22)';
    ctx.fillRect(w * 0.74, h * 0.58, w * 0.26, h * 0.42);
  }
}
