import type { UvCheckInfo } from '../types/game';

/**
 * Pada pecahan besar Rp100.000, sesekali muncul uang mencurigakan untuk diperiksa dengan sinar UV.
 */
export function maybeCreateUvBill(
  bills: number[],
  excludeIndex?: number,
  chance = 0.42,
): UvCheckInfo | null {
  const bigIndices = bills
    .map((nom, idx) => ({ nom, idx }))
    .filter((b) => b.nom === 100000 && b.idx !== excludeIndex);
  if (bigIndices.length === 0) return null;
  if (Math.random() > chance) return null;
  const pick = bigIndices[Math.floor(Math.random() * bigIndices.length)];
  const isCounterfeit = Math.random() < 0.45; // sebagian asli (verifikasi UV lolos), sebagian palsu
  return {
    nominal: pick.nom,
    index: pick.idx,
    isCounterfeit,
    checked: false,
    replaced: false,
    accepted: false,
  };
}

/**
 * Menggambar uang Rp100.000 dengan dukungan mode Sinar UV:
 * - Asli + UV aktif: pendar watermark & benang pengaman ungu-biru yang jelas.
 * - Palsu + UV aktif: tidak ada pendar pengaman & tampak sedikit pudar.
 */
export function drawUvBillCanvas(
  canvas: HTMLCanvasElement,
  nominal: number,
  options: {
    uvActive: boolean;
    isCounterfeit: boolean;
    isTorn?: boolean;
  },
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const { uvActive, isCounterfeit, isTorn } = options;

  ctx.clearRect(0, 0, w, h);

  // Base paper color (slightly muted if counterfeit)
  ctx.fillStyle = uvActive
    ? '#2b2040'
    : isCounterfeit
      ? '#b36b6b'
      : '#c95c5c';
  ctx.fillRect(0, 0, w, h);

  if (!uvActive) {
    ctx.fillStyle = 'rgba(255, 248, 232, 0.16)';
    ctx.fillRect(6, 6, w - 12, h - 12);
    ctx.strokeStyle = isCounterfeit ? '#6d3e3e' : '#7e2a2a';
    ctx.lineWidth = 3;
    ctx.strokeRect(7, 7, w - 14, h - 14);

    ctx.fillStyle = isCounterfeit ? '#ead8d2' : '#fff6f0';
    ctx.font = `bold ${Math.round(h * 0.31)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(nominal.toLocaleString('id-ID'), w * 0.54, h * 0.45);

    ctx.font = `bold ${Math.round(h * 0.14)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('RUPIAH', w * 0.54, h * 0.72);
  } else {
    // UV ambient violet wash
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.65);
    grad.addColorStop(0, 'rgba(130, 92, 246, 0.42)');
    grad.addColorStop(1, 'rgba(32, 18, 56, 0.85)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = isCounterfeit ? 'rgba(120, 100, 150, 0.25)' : '#74c0ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(7, 7, w - 14, h - 14);

    if (!isCounterfeit) {
      // Glowing security thread (vertical dashed line)
      ctx.strokeStyle = '#7bf5ff';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(w * 0.28, 8);
      ctx.lineTo(w * 0.28, h - 8);
      ctx.stroke();
      ctx.setLineDash([]);

      // Glowing UV watermark crest & micro-denomination
      ctx.strokeStyle = '#b49bff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(w * 0.66, h * 0.5, h * 0.26, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#9ef7ff';
      ctx.font = `bold ${Math.round(h * 0.26)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BI 100', w * 0.66, h * 0.5);

      ctx.fillStyle = '#c8b5ff';
      ctx.font = `bold ${Math.round(h * 0.13)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText('ASLI · PENDAR UV', w * 0.5, h * 0.84);
    } else {
      // Counterfeit: flat dark UV response without glowing watermark or security thread
      ctx.fillStyle = 'rgba(200, 180, 210, 0.28)';
      ctx.font = `bold ${Math.round(h * 0.24)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('100.000', w * 0.52, h * 0.45);

      ctx.fillStyle = '#ffb4a2';
      ctx.font = `bold ${Math.round(h * 0.13)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText('TANPA PENDAR UV', w * 0.5, h * 0.80);
    }
  }

  if (isTorn) {
    ctx.strokeStyle = 'rgba(24, 18, 12, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.24, 0);
    ctx.lineTo(w * 0.34, h * 0.55);
    ctx.lineTo(w * 0.18, h);
    ctx.stroke();

    ctx.fillStyle = '#e7dfd0';
    ctx.beginPath();
    ctx.moveTo(w * 0.62, 0);
    ctx.lineTo(w * 0.57, h * 0.28);
    ctx.lineTo(w * 0.65, h * 0.45);
    ctx.lineTo(w * 0.66, 0);
    ctx.closePath();
    ctx.fill();
  }
}
