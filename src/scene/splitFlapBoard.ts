import * as THREE from 'three';

export type DepartureStatus = 'ON TIME' | 'BOARDING' | 'DELAY' | 'BERANGKAT';

export interface SplitFlapRow {
  time: string;
  train: string;
  dest: string;
  status: DepartureStatus;
}

export interface SplitFlapBoardController {
  texture: THREE.CanvasTexture;
  setRows: (rows: SplitFlapRow[], animate?: boolean) => void;
  setHeadlineStatus: (status: DepartureStatus, delayMinutes?: number) => void;
  update: (dt: number, onTick?: () => void) => void;
  dispose: () => void;
}

const DEFAULT_ROWS: SplitFlapRow[] = [
  { time: '06:30', train: 'ARGO WILIS', dest: 'SBY', status: 'ON TIME' },
  { time: '07:15', train: 'PARAHYANGAN', dest: 'BDG', status: 'BOARDING' },
  { time: '08:00', train: 'TAKSAKA', dest: 'YGY', status: 'ON TIME' },
  { time: '08:45', train: 'KOMUTER LOKAL', dest: 'SMG', status: 'ON TIME' },
];

const STATUS_STYLE: Record<DepartureStatus, { bg: string; text: string }> = {
  'ON TIME': { bg: '#1e4d37', text: '#8ee6b7' },
  BOARDING: { bg: '#c58a2c', text: '#15241e' },
  DELAY: { bg: '#9e382b', text: '#ffe6e2' },
  BERANGKAT: { bg: '#2c4c6b', text: '#d8ecff' },
};

/**
 * Papan jadwal keberangkatan mekanik bergaya Split-Flap / LED di CanvasTexture.
 * Menampilkan garis belah mekanik di tiap baris, animasi flip bertahap, & suara klak halus.
 */
export function createSplitFlapBoard(
  maxAnisotropy: number,
  stationName = 'SUKAMAJU',
): SplitFlapBoardController {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));

  let rows: SplitFlapRow[] = DEFAULT_ROWS.map((r) => ({ ...r }));
  let targetRows: SplitFlapRow[] = DEFAULT_ROWS.map((r) => ({ ...r }));
  let flipping = false;
  let flipStep = 0;
  let flipAccum = 0;
  const totalFlipSteps = 5;

  const draw = (phaseRatio: number) => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#0f1613';
    ctx.fillRect(0, 0, w, h);

    // Metallic border bezel
    ctx.strokeStyle = '#3a4a42';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    // Top LED header bar
    ctx.fillStyle = '#1b2b24';
    ctx.fillRect(10, 10, w - 20, 40);
    ctx.fillStyle = '#e8c373';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`JADWAL · ${stationName.toUpperCase()}`, 22, 37);

    ctx.fillStyle = '#8ee6b7';
    ctx.font = 'bold 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('SPLIT-FLAP LIVE', w - 22, 35);

    const startY = 60;
    const rowH = 44;
    const gap = 4;

    rows.forEach((row, idx) => {
      const y = startY + idx * (rowH + gap);
      // Flap compression illusion during mid-flip
      const flapScale = flipping && idx <= flipStep ? 0.55 + Math.abs(phaseRatio - 0.5) * 0.9 : 1;

      ctx.save();
      ctx.translate(0, y + rowH / 2);
      ctx.scale(1, flapScale);

      // Dark tile backing
      ctx.fillStyle = '#1a211e';
      ctx.fillRect(14, -rowH / 2, w - 28, rowH);

      // Time box
      ctx.fillStyle = '#252e2a';
      ctx.fillRect(20, -rowH / 2 + 4, 80, rowH - 8);
      ctx.fillStyle = '#ffd778';
      ctx.font = 'bold 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(row.time, 60, 7);

      // Train & destination
      ctx.fillStyle = '#f4efe4';
      ctx.font = 'bold 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(row.train.slice(0, 13), 112, 7);

      ctx.fillStyle = '#9db5a8';
      ctx.font = 'bold 17px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(row.dest, 336, 7);

      // Status LED/Flap badge
      const st = STATUS_STYLE[row.status];
      ctx.fillStyle = st.bg;
      ctx.fillRect(374, -rowH / 2 + 6, 116, rowH - 12);
      ctx.fillStyle = st.text;
      ctx.font = 'bold 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(row.status, 432, 6);

      // Classic mechanical horizontal split-flap seam line
      ctx.fillStyle = 'rgba(0,0,0,0.58)';
      ctx.fillRect(14, -1, w - 28, 2);

      // Side brass hinge rivets
      ctx.fillStyle = '#c58a2c';
      ctx.fillRect(16, -2, 3, 4);
      ctx.fillRect(w - 19, -2, 3, 4);

      ctx.restore();
    });

    texture.needsUpdate = true;
  };

  draw(1);

  return {
    texture,
    setRows(nextRows, animate = true) {
      targetRows = nextRows.slice(0, 4).map((r) => ({ ...r }));
      if (!animate) {
        rows = targetRows.map((r) => ({ ...r }));
        flipping = false;
        draw(1);
        return;
      }
      flipping = true;
      flipStep = 0;
      flipAccum = 0;
    },
    setHeadlineStatus(status, delayMinutes) {
      const next = targetRows.map((r, i) => {
        if (i === 0) {
          return {
            ...r,
            status,
            train: status === 'DELAY' && delayMinutes ? `DELAY +${delayMinutes}M` : DEFAULT_ROWS[0].train,
          };
        }
        return r;
      });
      this.setRows(next, true);
    },
    update(dt, onTick) {
      if (!flipping) return;
      flipAccum += dt;
      const stepDuration = 0.14;
      if (flipAccum >= stepDuration) {
        flipAccum -= stepDuration;
        if (flipStep < rows.length) {
          rows[flipStep] = { ...targetRows[flipStep] };
        }
        flipStep += 1;
        onTick?.();
        if (flipStep >= totalFlipSteps) {
          rows = targetRows.map((r) => ({ ...r }));
          flipping = false;
          draw(1);
          return;
        }
      }
      draw(flipAccum / stepDuration);
    },
    dispose() {
      texture.dispose();
    },
  };
}
