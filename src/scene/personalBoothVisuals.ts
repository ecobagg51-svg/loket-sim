import * as THREE from 'three';
import type {
  CustomizationState,
  InteractiveTarget,
  SnackTypeId,
} from '../types/game';
import {
  getKeychainDef,
  getLanyardDef,
  getUniformTheme,
  getWatchDef,
  STICKER_CATALOG,
} from '../systems/customizationSystem';
import { MINIATURE_LOCOS } from '../systems/collectionSystem';

export interface PersonalBoothVisuals {
  povHandGroup: THREE.Group;
  snackSteam: THREE.Group;
  applyCustomization: (cust: CustomizationState) => void;
  setActiveDeskSnack: (snack: SnackTypeId | null) => void;
  setUnlockedMiniatures: (ids: string[]) => void;
  dispose: () => void;
}

function createBatikTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#8b522c';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#e2ba70';
  ctx.lineWidth = 3;
  for (let y = 0; y < 128; y += 32) {
    for (let x = 0; x < 128; x += 32) {
      ctx.beginPath();
      ctx.arc(x + 16, y + 16, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#3b2618';
      ctx.beginPath();
      ctx.arc(x + 16, y + 16, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStickerTexture(label: string, accentColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f8f2e4';
  ctx.fillRect(0, 0, 128, 64);
  ctx.fillStyle = accentColor;
  ctx.fillRect(4, 4, 120, 56);
  ctx.fillStyle = '#f8f2e4';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 64, 33);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Modul visual Fase 7:
 * - Lengan/tangan POV dengan seragam, lanyard, dan jam tangan kustom
 * - Stiker tajam di bingkai monitor & laci, plus gantungan kunci meja
 * - Camilan meja 3D (teh manis, gorengan, roti bakar) + uap hangat
 * - Rak pajangan miniatur lokomotif lokal di dinding kanan dalam
 */
export function buildPersonalBoothVisuals(
  booth: THREE.Group,
  deskTopY: number,
  tagClickable: (obj: THREE.Object3D, target: InteractiveTarget) => void,
): PersonalBoothVisuals {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // ==================== 1. POV HAND / SLEEVE & LANYARD ====================
  const povHandGroup = new THREE.Group();
  // Base hidden resting below desk edge; animates up during stamp / drawer / handover
  povHandGroup.position.set(0.14, deskTopY - 0.16, 0.28);
  booth.add(povHandGroup);

  const batikTex = track(createBatikTexture());
  const sleeveMat = track(
    new THREE.MeshStandardMaterial({ color: 0xeaf0f6, roughness: 0.75 }),
  );
  const cuffMat = track(
    new THREE.MeshStandardMaterial({ color: 0x26486b, roughness: 0.65 }),
  );
  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd9a782, roughness: 0.72 }),
  );

  const forearm = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.085, 0.32)), sleeveMat);
  forearm.position.set(0, 0, 0.12);
  povHandGroup.add(forearm);

  const cuff = new THREE.Mesh(track(new THREE.BoxGeometry(0.114, 0.09, 0.045)), cuffMat);
  cuff.position.set(0, 0, -0.02);
  povHandGroup.add(cuff);

  const wrist = new THREE.Mesh(track(new THREE.BoxGeometry(0.088, 0.056, 0.085)), skinMat);
  wrist.position.set(0, -0.004, -0.075);
  povHandGroup.add(wrist);

  const palm = new THREE.Mesh(track(new THREE.BoxGeometry(0.096, 0.042, 0.095)), skinMat);
  palm.position.set(0, -0.008, -0.145);
  povHandGroup.add(palm);

  // Watch / bracelet on wrist
  const watchGroup = new THREE.Group();
  watchGroup.position.set(0, 0.002, -0.068);
  watchGroup.visible = false;
  povHandGroup.add(watchGroup);

  const watchStrapMat = track(new THREE.MeshStandardMaterial({ color: 0x6b4326, roughness: 0.6 }));
  const watchFaceMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf7efdc, roughness: 0.3, metalness: 0.2 }),
  );
  const strap = new THREE.Mesh(track(new THREE.BoxGeometry(0.096, 0.064, 0.024)), watchStrapMat);
  watchGroup.add(strap);
  const watchFace = new THREE.Mesh(track(new THREE.CylinderGeometry(0.019, 0.019, 0.012, 12)), watchFaceMat);
  watchFace.position.set(0, 0.032, 0);
  watchGroup.add(watchFace);

  // Lanyard cord draped cleanly beside the keyboard edge (clickable for uniform/rank status)
  const lanyardGroup = new THREE.Group();
  lanyardGroup.position.set(-0.52, deskTopY + 0.008, 0.02);
  lanyardGroup.rotation.y = 0.20;
  booth.add(lanyardGroup);

  const lanyardMat = track(new THREE.MeshStandardMaterial({ color: 0x2b7352, roughness: 0.65 }));
  const strapL = new THREE.Mesh(track(new THREE.BoxGeometry(0.018, 0.005, 0.20)), lanyardMat);
  strapL.position.set(-0.026, 0, 0);
  strapL.rotation.y = -0.18;
  lanyardGroup.add(strapL);
  const strapR = new THREE.Mesh(track(new THREE.BoxGeometry(0.018, 0.005, 0.20)), lanyardMat);
  strapR.position.set(0.026, 0, 0);
  strapR.rotation.y = 0.18;
  lanyardGroup.add(strapR);

  const badgeCard = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.064, 0.007, 0.095)),
    track(new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.55 })),
  );
  badgeCard.position.set(0, 0.004, -0.11);
  lanyardGroup.add(badgeCard);
  const badgeBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.058, 0.008, 0.018)), lanyardMat);
  badgeBar.position.set(0, 0.005, -0.138);
  lanyardGroup.add(badgeBar);

  const lanyardProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.16, 0.10, 0.28)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  lanyardProxy.position.set(0, 0.04, -0.04);
  lanyardGroup.add(lanyardProxy);
  tagClickable(lanyardProxy, 'lanyard_badge');

  // ==================== 2. STIKER MONITOR/LACI & GANTUNGAN KUNCI ====================
  const stickerMeshes = new Map<string, THREE.Mesh>();
  const stickerPositions: Record<string, { pos: [number, number, number]; rot: [number, number, number] }> = {
    stk_loko_vintage: { pos: [-0.94, deskTopY + 0.36, -0.27], rot: [0, 0.34, 0.05] },
    stk_rute_pantai: { pos: [-0.46, deskTopY + 0.35, -0.44], rot: [0, 0.34, -0.04] },
    stk_kopi_pagi: { pos: [0.56, deskTopY - 0.08, 0.085], rot: [0, 0, 0.03] },
    stk_senyum: { pos: [0.95, deskTopY - 0.08, 0.085], rot: [0, 0, -0.03] },
  };
  for (const stk of STICKER_CATALOG) {
    const tex = track(createStickerTexture(stk.label, stk.accentColor));
    const mat = track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
    const mesh = new THREE.Mesh(track(new THREE.PlaneGeometry(0.095, 0.048)), mat);
    const p = stickerPositions[stk.id];
    if (p) {
      mesh.position.set(...p.pos);
      mesh.rotation.set(...p.rot);
    }
    mesh.visible = false;
    booth.add(mesh);
    stickerMeshes.set(stk.id, mesh);
  }

  // Hanging desk keychain near drawer right edge
  const keychainGroup = new THREE.Group();
  keychainGroup.position.set(1.16, deskTopY + 0.012, 0.06);
  keychainGroup.visible = false;
  booth.add(keychainGroup);

  const kcRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.016, 0.003, 6, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0xcfd6d8, metalness: 0.75, roughness: 0.28 })),
  );
  kcRing.rotation.x = Math.PI / 2;
  keychainGroup.add(kcRing);

  const kcMat = track(new THREE.MeshStandardMaterial({ color: 0xc58a2c, roughness: 0.45 }));
  const kcLoko = new THREE.Mesh(track(new THREE.BoxGeometry(0.042, 0.016, 0.022)), kcMat);
  kcLoko.position.set(0.012, 0, 0.035);
  keychainGroup.add(kcLoko);
  const kcTiket = new THREE.Mesh(track(new THREE.BoxGeometry(0.046, 0.007, 0.024)), kcMat);
  kcTiket.position.set(0.012, 0, 0.035);
  keychainGroup.add(kcTiket);
  const kcBintang = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.019, 0)), kcMat);
  kcBintang.position.set(0.012, 0.005, 0.035);
  keychainGroup.add(kcBintang);

  // ==================== 3. MENU CAMILAN MEJA 3D (DEPAN-KANAN TERBUKA PENUH) ====================
  const snackRoot = new THREE.Group();
  snackRoot.position.set(0.24, deskTopY, 0.02);
  snackRoot.visible = false;
  booth.add(snackRoot);

  // Plate base shared by gorengan & roti
  const plateMat = track(new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.35 }));
  const plate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.095, 0.072, 0.014, 16)), plateMat);
  plate.position.y = 0.007;
  plate.castShadow = true;
  snackRoot.add(plate);

  // Teh Manis Hangat
  const teaGroup = new THREE.Group();
  const glassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdce8e6,
      transparent: true,
      opacity: 0.55,
      roughness: 0.15,
    }),
  );
  const teaGlass = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.03, 0.105, 14)), glassMat);
  teaGlass.position.y = 0.056;
  teaGroup.add(teaGlass);
  const teaLiquid = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.031, 0.027, 0.076, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0x9c4a16, roughness: 0.25 })),
  );
  teaLiquid.position.y = 0.048;
  teaGroup.add(teaLiquid);
  snackRoot.add(teaGroup);

  // Gorengan Hangat
  const gorenganGroup = new THREE.Group();
  const gMat = track(new THREE.MeshStandardMaterial({ color: 0xd18a34, roughness: 0.85 }));
  const gPositions: Array<[number, number, number, number]> = [
    [-0.028, 0.026, -0.01, 0.3],
    [0.025, 0.026, 0.012, -0.4],
    [0.0, 0.044, -0.004, 0.8],
  ];
  for (const [gx, gy, gz, rot] of gPositions) {
    const piece = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.022, 0.036)), gMat);
    piece.position.set(gx, gy, gz);
    piece.rotation.y = rot;
    piece.castShadow = true;
    gorenganGroup.add(piece);
  }
  snackRoot.add(gorenganGroup);

  // Roti Bakar / Manis
  const rotiGroup = new THREE.Group();
  const breadBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.095, 0.034, 0.08)),
    track(new THREE.MeshStandardMaterial({ color: 0xe3b972, roughness: 0.8 })),
  );
  breadBody.position.set(0, 0.032, 0);
  breadBody.rotation.y = 0.22;
  breadBody.castShadow = true;
  rotiGroup.add(breadBody);
  const breadCrust = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.097, 0.01, 0.082)),
    track(new THREE.MeshStandardMaterial({ color: 0x7c4620, roughness: 0.9 })),
  );
  breadCrust.position.set(0, 0.047, 0);
  breadCrust.rotation.y = 0.22;
  rotiGroup.add(breadCrust);
  snackRoot.add(rotiGroup);

  // Gentle snack steam wisps
  const snackSteam = new THREE.Group();
  snackSteam.position.set(0, 0.11, 0);
  const steamMat = track(
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.34 }),
  );
  for (let i = 0; i < 3; i += 1) {
    const puff = new THREE.Mesh(track(new THREE.SphereGeometry(0.014, 8, 8)), steamMat);
    puff.position.set((i - 1) * 0.012, i * 0.04, 0);
    snackSteam.add(puff);
  }
  snackRoot.add(snackSteam);

  const snackHitProxy = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.135, 0.135, 0.18, 12)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  snackHitProxy.position.y = 0.09;
  snackRoot.add(snackHitProxy);
  tagClickable(snackHitProxy, 'desk_snack');

  // ==================== 4. RAK PAJANGAN MINIATUR KERETA ====================
  // Ditempatkan di dinding kanan kosong antara Papan Jadwal (z: -0.57..0.29) & Loker (z: 1.32..1.80)
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(1.7, 1.56, 0.8);
  shelfGroup.rotation.y = -Math.PI / 2;
  booth.add(shelfGroup);

  const woodShelfMat = track(new THREE.MeshStandardMaterial({ color: 0x6b4528, roughness: 0.78 }));
  const plank = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 0.028, 0.16)), woodShelfMat);
  plank.castShadow = true;
  shelfGroup.add(plank);
  const backLip = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 0.055, 0.018)), woodShelfMat);
  backLip.position.set(0, 0.028, -0.072);
  shelfGroup.add(backLip);

  const miniMeshes = new Map<string, THREE.Group>();
  MINIATURE_LOCOS.forEach((loco, idx) => {
    const mg = new THREE.Group();
    const x = -0.31 + idx * 0.21;
    mg.position.set(x, 0.016, 0.005);

    const body = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.145, 0.058, 0.052)),
      track(new THREE.MeshStandardMaterial({ color: loco.bodyHex, roughness: 0.48 })),
    );
    body.position.y = 0.036;
    mg.add(body);

    const stripe = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.149, 0.013, 0.054)),
      track(new THREE.MeshStandardMaterial({ color: loco.stripeHex, roughness: 0.4 })),
    );
    stripe.position.y = 0.032;
    mg.add(stripe);

    const cab = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.05, 0.03, 0.048)),
      track(new THREE.MeshStandardMaterial({ color: loco.bodyHex, roughness: 0.45 })),
    );
    cab.position.set(-0.028, 0.072, 0);
    mg.add(cab);

    const wheelMat = track(new THREE.MeshStandardMaterial({ color: 0x1c1f1e, roughness: 0.8 }));
    [-0.045, 0, 0.045].forEach((wx) => {
      const wheel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.011, 0.011, 0.06, 8)), wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.011, 0);
      mg.add(wheel);
    });

    mg.visible = loco.id === 'mini_c28';
    shelfGroup.add(mg);
    miniMeshes.set(loco.id, mg);
  });

  const shelfHitProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.92, 0.19, 0.22)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  shelfHitProxy.position.set(0, 0.055, 0);
  shelfGroup.add(shelfHitProxy);
  tagClickable(shelfHitProxy, 'mini_shelf');

  return {
    povHandGroup,
    snackSteam,
    applyCustomization(cust) {
      const uni = getUniformTheme(cust.uniformId);
      if (uni.pattern === 'batik') {
        sleeveMat.map = batikTex;
        sleeveMat.color.setHex(0xffffff);
      } else {
        sleeveMat.map = null;
        sleeveMat.color.setHex(uni.sleeveHex);
      }
      sleeveMat.needsUpdate = true;
      cuffMat.color.setHex(uni.cuffHex);

      const lan = getLanyardDef(cust.lanyardId);
      lanyardMat.color.setHex(lan.hex);

      const watch = getWatchDef(cust.watchId);
      watchGroup.visible = watch.id !== 'none';
      watchStrapMat.color.setHex(watch.strapHex);
      watchFaceMat.color.setHex(watch.faceHex);

      for (const [id, mesh] of stickerMeshes.entries()) {
        mesh.visible = cust.activeStickers.includes(id);
      }

      const kc = getKeychainDef(cust.activeKeychainId);
      keychainGroup.visible = kc !== null;
      if (kc) {
        kcMat.color.setHex(kc.colorHex);
        kcLoko.visible = kc.shape === 'loko';
        kcTiket.visible = kc.shape === 'tiket';
        kcBintang.visible = kc.shape === 'bintang';
      }
    },
    setActiveDeskSnack(snack) {
      snackRoot.visible = snack !== null;
      plate.visible = snack === 'gorengan' || snack === 'roti_bakar';
      teaGroup.visible = snack === 'teh_manis';
      gorenganGroup.visible = snack === 'gorengan';
      rotiGroup.visible = snack === 'roti_bakar';
      snackSteam.visible = snack !== null;
    },
    setUnlockedMiniatures(ids) {
      for (const [id, group] of miniMeshes.entries()) {
        group.visible = ids.includes(id);
      }
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
