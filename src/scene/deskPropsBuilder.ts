import * as THREE from 'three';
import type {
  DeskSlotId,
  DeskSlotsMap,
  DeskTrinketId,
  DeskTrinketState,
  InteractiveTarget,
  PhotoSnapshot,
} from '../types/game';
import { DESK_SLOTS, getPlacementRotationY } from '../systems/deskLayoutSystem';
import { buildDeskTrinkets, type DeskTrinketRefs } from './deskTrinketBuilder';
import {
  createPbrStandardMaterial,
  createRestSignTexture,
  getSharedContactShadowTexture,
  unregisterPbrMaterial,
} from './textures';

export interface DeskPropsRefs {
  group: THREE.Group;
  paperRollGroup: THREE.Group;
  thermosSteam: THREE.Group;
  setPaperLowHighlight: (low: boolean) => void;
  setBreakUsedVisual: (used: boolean) => void;
  setFailedTicketVisible: (visible: boolean) => void;
  setInkLowHighlight: (low: boolean) => void;
  triggerInkRefillAnim: () => void;
  triggerThermosSteam: () => void;
  triggerPaperToss: () => void;
  triggerPenClick: () => void;
  setCrumbsVisible: (visible: boolean) => void;
  setEquippedTrinket: (
    trinketId: DeskTrinketId | null,
    state?: DeskTrinketState,
    albumPhotos?: PhotoSnapshot[],
  ) => void;
  setDeskSlots: (
    slots: DeskSlotsMap,
    state?: DeskTrinketState,
    albumPhotos?: PhotoSnapshot[],
  ) => void;
  setArrangeMode: (active: boolean, selectedSlotId: DeskSlotId | null) => void;
  triggerSlotInteraction: (slotId: DeskSlotId) => void;
  getSlotItemId: (slotId: DeskSlotId) => DeskTrinketId | null;
  slotClickables: THREE.Object3D[];
  triggerTrinketInteraction: (trinketId?: DeskTrinketId | null) => void;
  getEquippedTrinketId: () => DeskTrinketId | null;
  updateAnimations: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

function createNewspaperTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e7dfd0';
  ctx.fillRect(0, 0, 256, 192);

  // Header masthead
  ctx.fillStyle = '#1e2c26';
  ctx.fillRect(10, 10, 236, 28);
  ctx.fillStyle = '#f2eadb';
  ctx.font = 'bold 17px serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARIAN STASIUN', 128, 30);

  // Left article columns
  ctx.fillStyle = '#333b38';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Jadwal Baru Pagi', 14, 54);
  ctx.fillStyle = '#606663';
  for (let i = 0; i < 8; i += 1) {
    ctx.fillRect(14, 62 + i * 10, 92 - (i % 3) * 14, 4);
  }
  ctx.fillStyle = '#b4b0a4';
  ctx.fillRect(14, 148, 92, 30);

  // Right mini crossword (TTS) grid
  ctx.fillStyle = '#1f2d27';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('TTS PAGI', 132, 54);
  const cell = 15;
  const ox = 132;
  const oy = 64;
  const blacks = new Set(['0,3', '1,1', '2,5', '3,2', '4,0', '4,4', '5,3']);
  for (let r = 0; r < 6; r += 1) {
    for (let c = 0; c < 6; c += 1) {
      const key = `${r},${c}`;
      ctx.fillStyle = blacks.has(key) ? '#262b29' : '#fbf7ef';
      ctx.fillRect(ox + c * cell, oy + r * cell, cell - 1, cell - 1);
      ctx.strokeStyle = '#737974';
      ctx.lineWidth = 1;
      ctx.strokeRect(ox + c * cell, oy + r * cell, cell - 1, cell - 1);
    }
  }
  ctx.fillStyle = '#4f5652';
  ctx.font = '8px sans-serif';
  ctx.fillText('1. Kota Kembang', 132, 168);
  ctx.fillText('2. Jalur Kereta', 132, 180);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}

function createCalculatorFaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 220;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2d3735';
  ctx.fillRect(0, 0, 160, 220);

  // LCD screen
  ctx.fillStyle = '#8fa98b';
  ctx.fillRect(14, 14, 132, 42);
  ctx.strokeStyle = '#18211f';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 132, 42);
  ctx.fillStyle = '#1b2b1d';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('15.000', 138, 44);

  // Keypad grid
  const cols = 4;
  const rows = 4;
  const labels = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', 'C', '0', '=', '+'];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const idx = r * cols + c;
      const x = 14 + c * 34;
      const y = 70 + r * 35;
      const isOp = c === 3;
      const isEq = labels[idx] === '=';
      const isClear = labels[idx] === 'C';
      ctx.fillStyle = isEq ? '#c58a2c' : isClear ? '#a8523a' : isOp ? '#3e544b' : '#535e5a';
      ctx.fillRect(x, y, 28, 28);
      ctx.fillStyle = '#f4efe4';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labels[idx], x + 14, y + 15);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Membangun properti meja loket tambahan agar seluruh meja terasa hidup & 100% interaktif:
 * - Botol air minum
 * - Koran pagi & TTS
 * - Kotak tisu
 * - Kalkulator meja mini
 * - Tempat pensil & klip kertas
 * - Rol kertas printer cadangan
 * - Papan kecil "ISTIRAHAT" permanen di tepi kanan meja
 */
export function buildDeskProps(
  booth: THREE.Group,
  deskTopY: number,
  maxAnisotropy: number,
  tagClickable: (obj: THREE.Object3D, target: InteractiveTarget) => void,
  onTrinketStateChange?: (state: DeskTrinketState) => void,
): DeskPropsRefs {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const group = new THREE.Group();
  booth.add(group);

  const addBox = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    cast = false,
  ) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const addProxy = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    y: number,
    target: InteractiveTarget,
  ) => {
    const proxy = new THREE.Mesh(
      track(new THREE.BoxGeometry(w, h, d)),
      track(new THREE.MeshBasicMaterial({ visible: false })),
    );
    proxy.position.y = y;
    parent.add(proxy);
    tagClickable(proxy, target);
    return proxy;
  };

  const pbrMats: THREE.MeshStandardMaterial[] = [];
  const trackPbr = (mat: THREE.MeshStandardMaterial) => {
    pbrMats.push(mat);
    return track(mat);
  };

  const woodMat = trackPbr(
    createPbrStandardMaterial('light_oak', maxAnisotropy, {
      color: 0xf4e6cf,
      repeatX: 1,
      repeatY: 1,
      metalness: 0.02,
      bumpScale: 0.0055,
      lowRoughness: 0.56,
    }),
  );
  const darkWoodMat = trackPbr(
    createPbrStandardMaterial('dark_oak', maxAnisotropy, {
      color: 0xf2e8da,
      repeatX: 1,
      repeatY: 1,
      metalness: 0.03,
      bumpScale: 0.0055,
      lowRoughness: 0.52,
    }),
  );
  const brassMat = trackPbr(
    createPbrStandardMaterial('brushed_metal', maxAnisotropy, {
      color: 0xdcb365,
      metalness: 0.72,
      bumpScale: 0.0035,
      lowRoughness: 0.30,
    }),
  );
  const rubberMat = trackPbr(
    createPbrStandardMaterial('matte_rubber', maxAnisotropy, {
      color: 0xf4eee6,
      metalness: 0.0,
      bumpScale: 0.005,
      lowRoughness: 0.90,
    }),
  );
  const paperWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf2eadb, roughness: 0.92 }));

  // Cached contact shadows for grounding desk props (zero real-time shadow cost)
  const propShadowGeo = track(new THREE.PlaneGeometry(1, 1));
  const propShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: getSharedContactShadowTexture(),
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const addPropShadow = (parent: THREE.Object3D, w: number, d: number, x = 0, z = 0) => {
    const sh = new THREE.Mesh(propShadowGeo, propShadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(x, 0.0024, z);
    sh.scale.set(w, d, 1);
    sh.renderOrder = 1;
    parent.add(sh);
  };

  // ==================== 1. BOTOL AIR MINUM ====================
  const bottleGroup = new THREE.Group();
  bottleGroup.position.set(-1.44, deskTopY, -0.24);
  group.add(bottleGroup);
  addPropShadow(bottleGroup, 0.14, 0.14);

  const bottleBodyMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x5ca4b8,
      roughness: 0.22,
      metalness: 0.08,
      transparent: true,
      opacity: 0.84,
    }),
  );
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xaadfee,
      roughness: 0.14,
      transparent: true,
      opacity: 0.72,
    }),
  );
  const bottleCapMat = track(
    new THREE.MeshStandardMaterial({ color: 0x264857, roughness: 0.45, metalness: 0.15 }),
  );
  const body = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.036, 0.038, 0.17, 14)),
    bottleBodyMat,
  );
  body.position.y = 0.085;
  body.castShadow = true;
  bottleGroup.add(body);
  const innerWater = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.031, 0.033, 0.115, 12)),
    waterMat,
  );
  innerWater.position.y = 0.062;
  bottleGroup.add(innerWater);
  const neck = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.022, 0.034, 0.028, 12)),
    bottleBodyMat,
  );
  neck.position.y = 0.184;
  bottleGroup.add(neck);
  const cap = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.024, 0.024, 0.024, 12)),
    bottleCapMat,
  );
  cap.position.y = 0.208;
  cap.castShadow = true;
  bottleGroup.add(cap);
  const loop = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.016, 0.004, 6, 12, Math.PI)),
    bottleCapMat,
  );
  loop.position.set(0, 0.22, 0);
  bottleGroup.add(loop);
  addProxy(bottleGroup, 0.14, 0.28, 0.14, 0.12, 'water_bottle');

  // ==================== 2. KORAN PAGI & TTS ====================
  const newsTex = createNewspaperTexture(maxAnisotropy);
  track(newsTex);
  const newsGroup = new THREE.Group();
  newsGroup.position.set(-0.82, deskTopY, 0.02);
  newsGroup.rotation.y = 0.12;
  group.add(newsGroup);

  const newsMat = track(new THREE.MeshStandardMaterial({ map: newsTex, roughness: 0.92 }));
  addBox(newsGroup, 0.26, 0.011, 0.19, track(new THREE.MeshStandardMaterial({ color: 0xd8d0c0, roughness: 0.94 })), 0, 0.0055, 0, true);
  const newsTop = new THREE.Mesh(track(new THREE.PlaneGeometry(0.255, 0.185)), newsMat);
  newsTop.rotation.x = -Math.PI / 2;
  newsTop.position.y = 0.012;
  newsGroup.add(newsTop);
  // Small resting pen across newspaper corner
  const miniPen = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0045, 0.0045, 0.13, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xc24938, roughness: 0.42 })),
  );
  miniPen.rotation.z = Math.PI / 2;
  miniPen.rotation.y = 0.6;
  miniPen.position.set(0.09, 0.018, 0.05);
  newsGroup.add(miniPen);
  addProxy(newsGroup, 0.30, 0.10, 0.24, 0.04, 'newspaper');

  // ==================== 3. KOTAK TISU (TEPI SAMPING DEKAT BINGKAI JENDELA) ====================
  const tissueGroup = new THREE.Group();
  tissueGroup.position.set(1.22, deskTopY, -0.64);
  tissueGroup.rotation.y = -0.35;
  group.add(tissueGroup);

  addBox(tissueGroup, 0.16, 0.072, 0.10, woodMat, 0, 0.036, 0, true);
  addBox(tissueGroup, 0.164, 0.01, 0.104, darkWoodMat, 0, 0.071, 0);
  // Tissue slot & soft white pulled sheets
  addBox(
    tissueGroup,
    0.09,
    0.004,
    0.022,
    track(new THREE.MeshStandardMaterial({ color: 0x26211c, roughness: 0.9 })),
    0,
    0.077,
    0,
  );
  const sheetA = new THREE.Mesh(track(new THREE.ConeGeometry(0.038, 0.068, 4)), paperWhiteMat);
  sheetA.position.set(-0.008, 0.102, 0);
  sheetA.rotation.set(0.15, 0.4, 0.18);
  sheetA.scale.set(1.2, 1, 0.45);
  tissueGroup.add(sheetA);
  const sheetB = new THREE.Mesh(track(new THREE.ConeGeometry(0.03, 0.052, 4)), paperWhiteMat);
  sheetB.position.set(0.012, 0.096, 0.005);
  sheetB.rotation.set(-0.12, -0.5, -0.2);
  sheetB.scale.set(1.1, 1, 0.4);
  tissueGroup.add(sheetB);
  addProxy(tissueGroup, 0.22, 0.18, 0.16, 0.07, 'tissue_box');

  // ==================== 4. KALKULATOR MEJA MINI ====================
  const calcTex = createCalculatorFaceTexture(maxAnisotropy);
  track(calcTex);
  const calcGroup = new THREE.Group();
  calcGroup.position.set(-0.14, deskTopY, 0.02);
  calcGroup.rotation.y = -0.08;
  group.add(calcGroup);

  const calcHousing = addBox(
    calcGroup,
    0.13,
    0.02,
    0.175,
    rubberMat,
    0,
    0.012,
    0,
    true,
  );
  calcHousing.rotation.x = 0.08;
  const calcFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.12, 0.165)),
    track(new THREE.MeshStandardMaterial({ map: calcTex, roughness: 0.35 })),
  );
  calcFace.rotation.x = -Math.PI / 2 + 0.08;
  calcFace.position.set(0, 0.023, 0);
  calcGroup.add(calcFace);
  addProxy(calcGroup, 0.19, 0.10, 0.23, 0.04, 'calculator');

  // ==================== 5. TEMPAT PENSIL & KLIP KERTAS ====================
  const pencilGroup = new THREE.Group();
  pencilGroup.position.set(-1.44, deskTopY, -0.52);
  group.add(pencilGroup);

  const cupMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2b6b54, roughness: 0.32, metalness: 0.08 }),
  );
  const penCup = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.042, 0.038, 0.098, 12)),
    cupMat,
  );
  penCup.position.y = 0.049;
  penCup.castShadow = true;
  pencilGroup.add(penCup);
  const cupRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.041, 0.004, 6, 14)), brassMat);
  cupRim.rotation.x = Math.PI / 2;
  cupRim.position.y = 0.098;
  pencilGroup.add(cupRim);

  // Pens & wooden ruler sticking out
  const penColors = [0xd4a438, 0xc24938, 0x3b6fa0];
  penColors.forEach((hex, idx) => {
    const p = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.005, 0.005, 0.145, 6)),
      track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.45 })),
    );
    p.position.set((idx - 1) * 0.015, 0.105, (idx % 2 === 0 ? -0.01 : 0.012));
    p.rotation.z = (idx - 1) * 0.16;
    p.rotation.x = idx === 1 ? 0.14 : -0.1;
    pencilGroup.add(p);
  });
  const ruler = addBox(
    pencilGroup,
    0.018,
    0.16,
    0.005,
    track(new THREE.MeshStandardMaterial({ color: 0xd9b372, roughness: 0.65 })),
    0.018,
    0.11,
    -0.016,
  );
  ruler.rotation.z = -0.22;

  // Small brass paper clip tray beside cup
  addBox(pencilGroup, 0.08, 0.012, 0.06, brassMat, 0.075, 0.006, 0.045, true);
  [0x3c6ea8, 0xb8513c, 0xd4a438].forEach((cHex, i) => {
    const clip = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.009, 0.002, 6, 10)),
      track(new THREE.MeshStandardMaterial({ color: cHex, metalness: 0.7, roughness: 0.3 })),
    );
    clip.rotation.x = Math.PI / 2;
    clip.position.set(0.06 + i * 0.014, 0.015, 0.045 + (i % 2) * 0.008);
    pencilGroup.add(clip);
  });
  addProxy(pencilGroup, 0.22, 0.24, 0.18, 0.09, 'pencil_holder');

  // ==================== 6. ROL KERTAS PRINTER CADANGAN ====================
  const paperRollGroup = new THREE.Group();
  paperRollGroup.position.set(-0.36, deskTopY, -0.34);
  group.add(paperRollGroup);

  const rollMat = track(new THREE.MeshStandardMaterial({ color: 0xf6f2e9, roughness: 0.88 }));
  const coreMat = track(new THREE.MeshStandardMaterial({ color: 0x7d5d3f, roughness: 0.9 }));
  const roll = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.036, 0.036, 0.078, 16)),
    rollMat,
  );
  roll.position.y = 0.039;
  roll.castShadow = true;
  paperRollGroup.add(roll);
  const core = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.014, 0.014, 0.082, 12)),
    coreMat,
  );
  core.position.y = 0.039;
  paperRollGroup.add(core);
  // Subtle highlight ring when printer paper is out
  const paperAlertMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf0b24a, transparent: true, opacity: 0.0 }),
  );
  const paperAlertRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.048, 0.005, 8, 20)),
    paperAlertMat,
  );
  paperAlertRing.rotation.x = Math.PI / 2;
  paperAlertRing.position.y = 0.006;
  paperRollGroup.add(paperAlertRing);
  addProxy(paperRollGroup, 0.14, 0.14, 0.14, 0.05, 'paper_roll');

  // ==================== 7. PAPAN KECIL "ISTIRAHAT" PERMANEN (TEPI KANAN MEJA) ====================
  const restTex = track(createRestSignTexture(maxAnisotropy));
  const restEdgeGroup = new THREE.Group();
  restEdgeGroup.position.set(1.42, deskTopY, -0.06);
  restEdgeGroup.rotation.y = -0.48;
  group.add(restEdgeGroup);

  addBox(restEdgeGroup, 0.28, 0.016, 0.09, darkWoodMat, 0, 0.008, 0, true);
  const signMat = track(
    new THREE.MeshStandardMaterial({
      map: restTex,
      roughness: 0.48,
      color: 0xffffff,
    }),
  );
  const restBoard = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.14, 0.014)), signMat);
  restBoard.position.set(0, 0.086, -0.004);
  restBoard.rotation.x = -0.14;
  restBoard.castShadow = true;
  restEdgeGroup.add(restBoard);
  addProxy(restEdgeGroup, 0.32, 0.20, 0.18, 0.09, 'rest_sign');

  // ==================== 8. TERMOS KECIL & SENDOK (SEDUH MANUAL) ====================
  const thermosGroup = new THREE.Group();
  thermosGroup.position.set(-1.22, deskTopY, -0.34);
  group.add(thermosGroup);
  addPropShadow(thermosGroup, 0.16, 0.16);
  addPropShadow(pencilGroup, 0.15, 0.15);
  addPropShadow(tissueGroup, 0.24, 0.16);
  addPropShadow(calcGroup, 0.18, 0.22);
  addPropShadow(paperRollGroup, 0.16, 0.16);
  addPropShadow(restEdgeGroup, 0.22, 0.13);
  addPropShadow(newsGroup, 0.34, 0.26);

  const thermosBodyMat = trackPbr(
    createPbrStandardMaterial('brushed_metal', maxAnisotropy, {
      color: 0x52886d,
      metalness: 0.34,
      bumpScale: 0.004,
      lowRoughness: 0.38,
    }),
  );
  const steelMat = trackPbr(
    createPbrStandardMaterial('brushed_metal', maxAnisotropy, {
      color: 0xd9e0e2,
      metalness: 0.82,
      bumpScale: 0.004,
      lowRoughness: 0.28,
    }),
  );
  const thermosBase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.044, 0.046, 0.175, 14)),
    thermosBodyMat,
  );
  thermosBase.position.y = 0.088;
  thermosBase.castShadow = true;
  thermosGroup.add(thermosBase);
  const thermosBand = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.045, 0.045, 0.022, 14)),
    brassMat,
  );
  thermosBand.position.y = 0.115;
  thermosGroup.add(thermosBand);
  const thermosCap = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.042, 0.044, 0.042, 14)),
    steelMat,
  );
  thermosCap.position.y = 0.196;
  thermosCap.castShadow = true;
  thermosGroup.add(thermosCap);

  // Small ceramic brew cup + stainless spoon beside thermos
  const brewCup = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.028, 0.023, 0.052, 12)),
    paperWhiteMat,
  );
  brewCup.position.set(0.075, 0.026, 0.032);
  brewCup.castShadow = true;
  thermosGroup.add(brewCup);
  const spoon = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0028, 0.0028, 0.082, 6)),
    steelMat,
  );
  spoon.position.set(0.086, 0.056, 0.032);
  spoon.rotation.z = -0.35;
  thermosGroup.add(spoon);

  const thermosSteam = new THREE.Group();
  thermosSteam.position.set(0.075, 0.06, 0.032);
  thermosSteam.visible = false;
  thermosGroup.add(thermosSteam);
  const steamMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf7f4ec, transparent: true, opacity: 0.45, depthWrite: false }),
  );
  for (let i = 0; i < 3; i += 1) {
    const puff = new THREE.Mesh(track(new THREE.SphereGeometry(0.016, 6, 6)), steamMat);
    puff.position.y = i * 0.035;
    thermosSteam.add(puff);
  }
  addProxy(thermosGroup, 0.22, 0.28, 0.18, 0.11, 'thermos');

  // ==================== 9. BUKU CHEAT SHEET KODE & TARIF ====================
  const cheatCanvas = document.createElement('canvas');
  cheatCanvas.width = 160;
  cheatCanvas.height = 200;
  const cc = cheatCanvas.getContext('2d')!;
  cc.fillStyle = '#1f4938';
  cc.fillRect(0, 0, 160, 200);
  cc.fillStyle = '#c58a2c';
  cc.fillRect(0, 0, 18, 200);
  cc.strokeStyle = '#efe6d4';
  cc.lineWidth = 3;
  cc.strokeRect(26, 16, 120, 168);
  cc.fillStyle = '#f4efe4';
  cc.font = 'bold 18px sans-serif';
  cc.textAlign = 'center';
  cc.fillText('KODE', 86, 68);
  cc.fillText('& TARIF', 86, 92);
  cc.fillStyle = '#e8c468';
  cc.font = 'bold 12px monospace';
  cc.fillText('YKT · SLO · WTS', 86, 126);
  cc.fillText('KBM · KRY · PWT', 86, 146);
  cc.fillStyle = '#d3dfd9';
  cc.font = '10px sans-serif';
  cc.fillText('PANDUAN LOKET', 86, 170);
  const cheatTex = track(new THREE.CanvasTexture(cheatCanvas));
  cheatTex.colorSpace = THREE.SRGBColorSpace;
  cheatTex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));

  const cheatGroup = new THREE.Group();
  cheatGroup.position.set(0.46, deskTopY, -0.12);
  cheatGroup.rotation.y = 0.18;
  group.add(cheatGroup);
  addBox(
    cheatGroup,
    0.135,
    0.018,
    0.175,
    track(new THREE.MeshStandardMaterial({ color: 0xede6d6, roughness: 0.9 })),
    0,
    0.009,
    0,
    true,
  );
  const cheatCover = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.135, 0.175)),
    track(new THREE.MeshStandardMaterial({ map: cheatTex, roughness: 0.6 })),
  );
  cheatCover.rotation.x = -Math.PI / 2;
  cheatCover.position.y = 0.019;
  cheatGroup.add(cheatCover);
  addProxy(cheatGroup, 0.18, 0.09, 0.21, 0.04, 'cheat_sheet');

  // ==================== 10. KERTAS GAGAL CETAK & TEMPAT SAMPAH ====================
  const failedTicketGroup = new THREE.Group();
  failedTicketGroup.position.set(0.48, deskTopY, 0.04);
  failedTicketGroup.visible = false;
  group.add(failedTicketGroup);
  const crumpledGeo = track(new THREE.DodecahedronGeometry(0.036, 0));
  const failedPaperMesh = new THREE.Mesh(crumpledGeo, paperWhiteMat);
  failedPaperMesh.scale.set(1.25, 0.72, 1.05);
  failedPaperMesh.position.y = 0.028;
  failedPaperMesh.castShadow = true;
  failedTicketGroup.add(failedPaperMesh);
  const inkLine = addBox(
    failedTicketGroup,
    0.035,
    0.008,
    0.02,
    track(new THREE.MeshStandardMaterial({ color: 0xc24938, roughness: 0.85 })),
    0.008,
    0.048,
    0.004,
  );
  inkLine.rotation.y = 0.4;
  addProxy(failedTicketGroup, 0.16, 0.12, 0.16, 0.04, 'failed_ticket');

  const binGroup = new THREE.Group();
  binGroup.position.set(0.95, 0.0, 0.12);
  group.add(binGroup);
  const binMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b4844, roughness: 0.72, metalness: 0.25 }),
  );
  const binBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.145, 0.115, 0.32, 12, 1, false)),
    binMat,
  );
  binBody.position.y = 0.16;
  binBody.castShadow = true;
  binGroup.add(binBody);
  const binRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.145, 0.012, 6, 16)),
    darkWoodMat,
  );
  binRim.rotation.x = Math.PI / 2;
  binRim.position.y = 0.32;
  binGroup.add(binRim);
  // Tossed crumpled paper ball already inside bin
  const tossedBall = new THREE.Mesh(crumpledGeo, paperWhiteMat);
  tossedBall.scale.setScalar(0.85);
  tossedBall.position.set(0.02, 0.27, -0.01);
  binGroup.add(tossedBall);
  addProxy(binGroup, 0.36, 0.40, 0.36, 0.20, 'waste_bin');

  // ==================== 11. BOTOL TINTA ISI ULANG STEMPEL ====================
  const inkBottleGroup = new THREE.Group();
  inkBottleGroup.position.set(0.48, deskTopY, -0.40);
  group.add(inkBottleGroup);
  addPropShadow(inkBottleGroup, 0.11, 0.11);
  const inkGlassMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b2a78, roughness: 0.22, metalness: 0.12 }),
  );
  const bottleCylinder = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.022, 0.024, 0.068, 12)),
    inkGlassMat,
  );
  bottleCylinder.position.y = 0.034;
  bottleCylinder.castShadow = true;
  inkBottleGroup.add(bottleCylinder);
  const inkLabel = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0245, 0.0245, 0.028, 12)),
    paperWhiteMat,
  );
  inkLabel.position.y = 0.032;
  inkBottleGroup.add(inkLabel);
  const inkCap = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.014, 0.016, 0.026, 10)),
    darkWoodMat,
  );
  inkCap.position.y = 0.078;
  inkBottleGroup.add(inkCap);
  const inkAlertMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf0b24a, transparent: true, opacity: 0.0 }),
  );
  const inkAlertRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.038, 0.0045, 8, 18)),
    inkAlertMat,
  );
  inkAlertRing.rotation.x = Math.PI / 2;
  inkAlertRing.position.y = 0.005;
  inkBottleGroup.add(inkAlertRing);
  addProxy(inkBottleGroup, 0.13, 0.16, 0.13, 0.06, 'ink_bottle');

  // ==================== 12. PULPEN KLIK DI SAMPING BUKU LOG ====================
  const clickPenGroup = new THREE.Group();
  clickPenGroup.position.set(-1.045, deskTopY, 0.06);
  clickPenGroup.rotation.y = 0.26;
  group.add(clickPenGroup);

  const penBodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x204b75, roughness: 0.36, metalness: 0.14 }),
  );
  const penBarrel = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0055, 0.0055, 0.125, 10)),
    penBodyMat,
  );
  penBarrel.rotation.x = Math.PI / 2;
  penBarrel.position.set(0, 0.007, 0);
  penBarrel.castShadow = true;
  clickPenGroup.add(penBarrel);

  const penTip = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.0055, 0.018, 10)),
    steelMat,
  );
  penTip.rotation.x = -Math.PI / 2;
  penTip.position.set(0, 0.007, -0.071);
  clickPenGroup.add(penTip);

  const penClip = addBox(clickPenGroup, 0.003, 0.004, 0.042, steelMat, 0, 0.013, 0.032);
  void penClip;

  const penPlunger = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0036, 0.0036, 0.016, 8)),
    steelMat,
  );
  penPlunger.rotation.x = Math.PI / 2;
  penPlunger.position.set(0, 0.007, 0.068);
  clickPenGroup.add(penPlunger);
  addProxy(clickPenGroup, 0.09, 0.07, 0.17, 0.03, 'click_pen');

  // ==================== 13. REMAH CAMILAN & NODA KOPI TIPIS ====================
  const crumbsGroup = new THREE.Group();
  crumbsGroup.position.set(-0.91, deskTopY + 0.0025, -0.15);
  crumbsGroup.visible = false;
  group.add(crumbsGroup);

  const stainMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x5c361a,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  );
  const coffeeRing = new THREE.Mesh(track(new THREE.RingGeometry(0.032, 0.04, 20)), stainMat);
  coffeeRing.rotation.x = -Math.PI / 2;
  crumbsGroup.add(coffeeRing);

  const crumbMat = track(new THREE.MeshStandardMaterial({ color: 0xb97c38, roughness: 0.88 }));
  const crumbGeo = track(new THREE.DodecahedronGeometry(0.0065, 0));
  [
    [0.024, 0.005, 0.018],
    [-0.028, 0.005, 0.025],
    [0.014, 0.005, -0.028],
    [-0.018, 0.005, -0.016],
  ].forEach(([cx, cy, cz], idx) => {
    const flake = new THREE.Mesh(crumbGeo, crumbMat);
    flake.position.set(cx, cy, cz);
    flake.scale.set(1.2, 0.65, 0.9 + (idx % 2) * 0.25);
    crumbsGroup.add(flake);
  });
  addProxy(crumbsGroup, 0.14, 0.05, 0.14, 0.02, 'desk_crumbs');

  // ==================== 13. SLOT PRINTILAN PAJANGAN MEJA & RAK (MODE TATA MEJA) ====================
  // Rak kayu kecil tambahan di atas rak miniatur kereta untuk slot dinding (shelf-1, shelf-2)
  const upperShelfGroup = new THREE.Group();
  upperShelfGroup.position.set(1.7, 1.98, 0.8);
  upperShelfGroup.rotation.y = -Math.PI / 2;
  group.add(upperShelfGroup);
  const upperPlank = new THREE.Mesh(track(new THREE.BoxGeometry(0.64, 0.028, 0.17)), woodMat);
  upperPlank.castShadow = true;
  upperPlank.receiveShadow = true;
  upperShelfGroup.add(upperPlank);
  const upperBackLip = new THREE.Mesh(track(new THREE.BoxGeometry(0.64, 0.045, 0.016)), darkWoodMat);
  upperBackLip.position.set(0, 0.024, -0.077);
  upperShelfGroup.add(upperBackLip);
  [-0.22, 0.22].forEach((bx) => {
    const bracket = new THREE.Mesh(track(new THREE.BoxGeometry(0.024, 0.06, 0.1)), darkWoodMat);
    bracket.position.set(bx, -0.038, -0.03);
    upperShelfGroup.add(bracket);
  });

  const slotRigs = new Map<DeskSlotId, DeskTrinketRefs>();
  const slotClickables: THREE.Object3D[] = [];
  for (const slotDef of DESK_SLOTS) {
    const rig = buildDeskTrinkets(tagClickable, {
      slotId: slotDef.slotId,
      onStateChange: onTrinketStateChange,
    });
    rig.group.position.set(slotDef.position[0], slotDef.position[1], slotDef.position[2]);
    rig.group.rotation.y = slotDef.baseRotationY;
    group.add(rig.group);
    slotRigs.set(slotDef.slotId, rig);
    slotClickables.push(...rig.slotClickables);
  }

  let steamBoostTimer = 0;
  let tossAnimTimer = 0;
  let inkRefillTimer = 0;
  let penClickTimer = 0;

  return {
    group,
    paperRollGroup,
    thermosSteam,
    setPaperLowHighlight(low: boolean) {
      paperAlertMat.opacity = low ? 0.9 : 0.0;
    },
    setBreakUsedVisual(used: boolean) {
      signMat.color.setHex(used ? 0x9fa39d : 0xffffff);
    },
    setFailedTicketVisible(visible: boolean) {
      failedTicketGroup.visible = visible;
    },
    setInkLowHighlight(low: boolean) {
      inkAlertMat.opacity = low ? 0.9 : 0.0;
    },
    triggerInkRefillAnim() {
      inkRefillTimer = 0.65;
    },
    triggerThermosSteam() {
      steamBoostTimer = 4.5;
      thermosSteam.visible = true;
    },
    triggerPaperToss() {
      tossAnimTimer = 0.55;
      failedTicketGroup.visible = true;
    },
    triggerPenClick() {
      penClickTimer = 0.24;
    },
    setCrumbsVisible(visible: boolean) {
      crumbsGroup.visible = visible;
    },
    slotClickables,
    setEquippedTrinket(trinketId, state, albumPhotos) {
      slotRigs.get('right-1')?.setEquippedTrinket(trinketId, state, albumPhotos);
    },
    setDeskSlots(slots, state, albumPhotos) {
      for (const slotDef of DESK_SLOTS) {
        const rig = slotRigs.get(slotDef.slotId);
        if (!rig) continue;
        const placement = slots[slotDef.slotId];
        rig.group.rotation.y = getPlacementRotationY(slotDef, placement);
        rig.setEquippedTrinket(placement?.itemId ?? null, state, albumPhotos);
      }
    },
    setArrangeMode(active, selectedSlotId) {
      for (const slotDef of DESK_SLOTS) {
        slotRigs.get(slotDef.slotId)?.setArrangeHighlight(active, slotDef.slotId === selectedSlotId);
      }
    },
    triggerSlotInteraction(slotId) {
      slotRigs.get(slotId)?.triggerInteraction();
    },
    getSlotItemId(slotId) {
      return slotRigs.get(slotId)?.getEquippedId() ?? null;
    },
    triggerTrinketInteraction(trinketId) {
      if (trinketId) {
        for (const rig of slotRigs.values()) {
          if (rig.getEquippedId() === trinketId) {
            rig.triggerInteraction(trinketId);
            return;
          }
        }
      }
      slotRigs.get('right-1')?.triggerInteraction(trinketId);
    },
    getEquippedTrinketId() {
      return slotRigs.get('right-1')?.getEquippedId() ?? null;
    },
    updateAnimations(dt: number, elapsed: number) {
      if (inkRefillTimer > 0) {
        inkRefillTimer = Math.max(0, inkRefillTimer - dt);
        const p = 1 - inkRefillTimer / 0.65;
        const hop = Math.abs(Math.sin(p * Math.PI * 3)) * 0.055;
        inkBottleGroup.position.set(
          THREE.MathUtils.lerp(0.48, 0.28, Math.sin(p * Math.PI)),
          deskTopY + hop + Math.sin(p * Math.PI) * 0.04,
          THREE.MathUtils.lerp(-0.40, -0.38, Math.sin(p * Math.PI)),
        );
        inkBottleGroup.rotation.z = Math.sin(p * Math.PI) * 0.65;
        if (inkRefillTimer <= 0) {
          inkBottleGroup.position.set(0.48, deskTopY, -0.40);
          inkBottleGroup.rotation.set(0, 0, 0);
        }
      }
      if (penClickTimer > 0) {
        penClickTimer = Math.max(0, penClickTimer - dt);
        const p = 1 - penClickTimer / 0.24;
        const press = Math.sin(p * Math.PI);
        penPlunger.position.z = 0.068 - press * 0.01;
        clickPenGroup.position.y = deskTopY + press * 0.012;
        if (penClickTimer <= 0) {
          penPlunger.position.z = 0.068;
          clickPenGroup.position.y = deskTopY;
        }
      }
      if (steamBoostTimer > 0) {
        steamBoostTimer = Math.max(0, steamBoostTimer - dt);
        thermosSteam.visible = steamBoostTimer > 0;
        thermosSteam.children.forEach((puff, idx) => {
          const cycle = (elapsed * 0.85 + idx * 0.33) % 1;
          puff.position.y = cycle * 0.14;
          puff.position.x = Math.sin(elapsed * 2.1 + idx) * 0.014;
          puff.scale.setScalar(0.6 + cycle * 0.9);
        });
      }
      if (tossAnimTimer > 0) {
        tossAnimTimer = Math.max(0, tossAnimTimer - dt);
        const p = 1 - tossAnimTimer / 0.55;
        failedTicketGroup.position.set(
          THREE.MathUtils.lerp(0.48, 0.95, p),
          THREE.MathUtils.lerp(deskTopY, 0.28, p) + Math.sin(p * Math.PI) * 0.22,
          THREE.MathUtils.lerp(0.04, 0.12, p),
        );
        failedTicketGroup.rotation.x = p * 5.2;
        failedTicketGroup.rotation.z = p * 4.0;
        if (tossAnimTimer <= 0) {
          failedTicketGroup.visible = false;
          failedTicketGroup.position.set(0.48, deskTopY, 0.04);
          failedTicketGroup.rotation.set(0, 0, 0);
        }
      }
      slotRigs.forEach((rig) => rig.updateAnimations(dt, elapsed));
    },
    dispose() {
      slotRigs.forEach((rig) => rig.dispose());
      pbrMats.forEach((m) => unregisterPbrMaterial(m));
      disposables.forEach((d) => d.dispose());
    },
  };
}
