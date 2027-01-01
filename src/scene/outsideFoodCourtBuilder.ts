import * as THREE from 'three';
import type { InteractiveTarget, WeatherType } from '../types/game';
import type { WalkBounds } from './cameraController';
import {
  createContactShadowTexture,
  createPbrStandardMaterial,
  drawStationSignCanvas,
  unregisterPbrMaterial,
} from './textures';

import {
  buildOutsideRoad,
  type RoadVehicleKind,
} from './outsideRoadBuilder';

export type OutdoorLightingMood = 'day' | 'dusk_overcast' | 'night';

export interface FoodCourtRefs {
  root: THREE.Group;
  clickables: THREE.Object3D[];
  spawnPos: THREE.Vector3;
  spawnYaw: number;
  walkBounds: WalkBounds;
  setNightMode: (isNight: boolean) => void;
  setLightingMood: (mood: OutdoorLightingMood) => void;
  setWeather: (weather: WeatherType) => void;
  setHourOfDay: (minutesFromMidnight: number) => void;
  setLowQuality: (isLow: boolean) => void;
  updateStationName: (name: string, code: string) => void;
  benchSeatPos: THREE.Vector3;
  benchSeatYaw: number;
  roadsideBenchSeatPos: THREE.Vector3;
  roadsideBenchSeatYaw: number;
  setOutdoorTableFood: (foodId: string | null) => void;
  updateNoticeBoard: (text: string) => void;
  triggerOutdoorCatHappy: () => void;
  update: (
    dt: number,
    elapsed: number,
    onTrainPass?: () => void,
    onBaksoTing?: () => void,
    onRoadVehiclePass?: (kind: RoadVehicleKind) => void,
  ) => void;
  dispose: () => void;
}

function createBannerTexture(title: string, subtitle: string, bg: string, accent: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 140);
  ctx.fillStyle = '#fff9f0';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 62);
  ctx.fillStyle = accent;
  ctx.font = 'bold 25px sans-serif';
  ctx.fillText(subtitle, 256, 114);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  return tex;
}

function createPriceBoardTexture(
  header: string,
  items: string[],
  bg: string,
  accent: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 304);
  ctx.fillStyle = accent;
  ctx.fillRect(14, 14, 228, 54);
  ctx.fillStyle = '#14201b';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(header, 128, 42);
  ctx.fillStyle = '#fff8ee';
  ctx.textAlign = 'left';
  ctx.font = 'bold 21px sans-serif';
  items.forEach((line, idx) => {
    ctx.fillText(line, 24, 108 + idx * 48);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  return tex;
}

/**
 * Membangun area luar depan stasiun & selasar makan/jajan 3D low-poly:
 * - Gerobak Jajan (Cilok & Es Teh)
 * - Warung Makan (Ketoprak, Nasgor, Ayam Geprek)
 * - Pintu masuk kembali ke loket, bangku tunggu, pohon rindang, lampu jalan, papan nama stasiun.
 */
export function buildOutsideFoodCourt(
  scene: THREE.Scene,
  maxAnisotropy: number,
  initialStationName: string,
  initialStationCode: string,
): FoodCourtRefs {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const clickables: THREE.Object3D[] = [];
  const tag = (obj: THREE.Object3D, target: InteractiveTarget) => {
    obj.userData.interactiveTarget = target;
    clickables.push(obj);
  };

  // Offset far away from interior booth so inside & outside never bleed visually
  const ORIGIN_Z = 42;
  const root = new THREE.Group();
  root.position.set(0, 0, ORIGIN_Z);
  root.visible = false;
  scene.add(root);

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
    receive = true,
  ) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  };

  const pbrMats: THREE.MeshStandardMaterial[] = [];
  const trackPbr = (mat: THREE.MeshStandardMaterial) => {
    pbrMats.push(mat);
    return track(mat);
  };

  const pavingMat = trackPbr(
    createPbrStandardMaterial('paving_block', maxAnisotropy, {
      repeatX: 7,
      repeatY: 5,
      metalness: 0.01,
      bumpScale: 0.022,
      lowRoughness: 0.88,
    }),
  );
  const grassMat = track(new THREE.MeshStandardMaterial({ color: 0x55754b, roughness: 0.96 }));
  const wallCreamMat = trackPbr(
    createPbrStandardMaterial('warm_plaster', maxAnisotropy, {
      color: 0xf6efe3,
      repeatX: 4,
      repeatY: 2,
      metalness: 0.0,
      bumpScale: 0.006,
      lowRoughness: 0.88,
    }),
  );
  const wallGreenMat = trackPbr(
    createPbrStandardMaterial('warm_plaster', maxAnisotropy, {
      color: 0x2f5445,
      repeatX: 4,
      repeatY: 1,
      metalness: 0.02,
      bumpScale: 0.005,
      lowRoughness: 0.84,
    }),
  );
  const woodMat = trackPbr(
    createPbrStandardMaterial('light_oak', maxAnisotropy, {
      color: 0xdfb889,
      repeatX: 2,
      repeatY: 1,
      metalness: 0.02,
      bumpScale: 0.008,
      lowRoughness: 0.58,
    }),
  );
  const darkWoodMat = trackPbr(
    createPbrStandardMaterial('dark_oak', maxAnisotropy, {
      color: 0xa6815c,
      repeatX: 2,
      repeatY: 1,
      metalness: 0.03,
      bumpScale: 0.008,
      lowRoughness: 0.5,
    }),
  );
  const steelMat = trackPbr(
    createPbrStandardMaterial('brushed_metal', maxAnisotropy, {
      color: 0x3b4745,
      metalness: 0.65,
      bumpScale: 0.005,
      lowRoughness: 0.42,
    }),
  );
  const brassMat = trackPbr(
    createPbrStandardMaterial('brushed_metal', maxAnisotropy, {
      color: 0xdeb45f,
      metalness: 0.82,
      bumpScale: 0.004,
      lowRoughness: 0.28,
    }),
  );
  const canopyRedMat = trackPbr(
    createPbrStandardMaterial('woven_fabric', maxAnisotropy, {
      color: 0xc94e3c,
      repeatX: 2,
      repeatY: 3,
      metalness: 0.0,
      bumpScale: 0.01,
      lowRoughness: 0.82,
    }),
  );
  const canopyAmberMat = trackPbr(
    createPbrStandardMaterial('woven_fabric', maxAnisotropy, {
      color: 0xe3a84a,
      repeatX: 2,
      repeatY: 3,
      metalness: 0.0,
      bumpScale: 0.01,
      lowRoughness: 0.82,
    }),
  );
  const roofTinMat = trackPbr(
    createPbrStandardMaterial('brushed_metal', maxAnisotropy, {
      color: 0x566661,
      repeatX: 6,
      repeatY: 2,
      metalness: 0.45,
      bumpScale: 0.008,
      lowRoughness: 0.52,
    }),
  );

  const lampBulbs: THREE.MeshStandardMaterial[] = [];
  const stallLights: THREE.PointLight[] = [];
  const stringBulbMats: THREE.MeshStandardMaterial[] = [];
  const swayingCrowns: Array<{ obj: THREE.Object3D; phase: number; baseZ: number }> = [];
  const vendorBobs: Array<{ obj: THREE.Object3D; baseY: number; phase: number }> = [];
  const idleWaiters: Array<{ obj: THREE.Object3D; baseY: number; baseRotY: number; phase: number }> = [];
  const steamPuffs: THREE.Mesh[] = [];
  const baksoSteamPuffs: THREE.Mesh[] = [];
  const tableFoodSteamPuffs: THREE.Mesh[] = [];
  let tableFoodBowlGroup: THREE.Group | null = null;
  let baksoTingTimer = 14 + Math.random() * 8;
  const driftingClouds: Array<{ obj: THREE.Group; speed: number; minX: number; maxX: number }> = [];
  const pedestrians: Array<{
    root: THREE.Group;
    leftLeg: THREE.Object3D;
    rightLeg: THREE.Object3D;
    leftArm: THREE.Object3D;
    rightArm: THREE.Object3D;
    minX: number;
    maxX: number;
    z: number;
    speed: number;
    dir: number;
    phase: number;
  }> = [];

  // Shared lightweight radial contact shadow (grounded even in Low graphics mode)
  const contactShadowTex = track(createContactShadowTexture());
  const contactShadowGeo = track(new THREE.PlaneGeometry(1, 1));
  const contactShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    }),
  );
  const addContactShadow = (
    parent: THREE.Object3D,
    x: number,
    z: number,
    sx: number,
    sz: number,
    y = 0.012,
  ) => {
    const sh = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(x, y, z);
    sh.scale.set(sx, sz, 1);
    sh.renderOrder = 1;
    parent.add(sh);
    return sh;
  };

  const createNpc = (opts: {
    shirt: number;
    pants: number;
    skin?: number;
    hair?: number;
    hat?: number;
    apron?: number;
    collar?: number;
    bag?: number;
    seated?: boolean;
  }) => {
    const g = new THREE.Group();
    const skinMat = track(new THREE.MeshStandardMaterial({ color: opts.skin ?? 0xd7a880, roughness: 0.8 }));
    const shirtMat = track(new THREE.MeshStandardMaterial({ color: opts.shirt, roughness: 0.85 }));
    const pantsMat = track(new THREE.MeshStandardMaterial({ color: opts.pants, roughness: 0.9 }));
    const hairMat = track(new THREE.MeshStandardMaterial({ color: opts.hair ?? 0x231d19, roughness: 0.92 }));

    addContactShadow(g, 0, 0, 0.52, 0.52);

    const torsoY = opts.seated ? 0.86 : 1.06;
    const legH = opts.seated ? 0.36 : 0.62;
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.1, opts.seated ? 0.56 : 0.62, 0);
    addBox(leftLeg, 0.14, legH, 0.15, pantsMat, 0, opts.seated ? -0.18 : -0.31, opts.seated ? 0.14 : 0, true);
    if (opts.seated) leftLeg.rotation.x = -Math.PI / 2.2;
    g.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.1, opts.seated ? 0.56 : 0.62, 0);
    addBox(rightLeg, 0.14, legH, 0.15, pantsMat, 0, opts.seated ? -0.18 : -0.31, opts.seated ? 0.14 : 0, true);
    if (opts.seated) rightLeg.rotation.x = -Math.PI / 2.2;
    g.add(rightLeg);

    addBox(g, 0.38, 0.52, 0.22, shirtMat, 0, torsoY, 0, true);
    if (opts.collar !== undefined) {
      const collarMat = track(new THREE.MeshStandardMaterial({ color: opts.collar, roughness: 0.8 }));
      addBox(g, 0.24, 0.08, 0.24, collarMat, 0, torsoY + 0.24, 0.01);
    }
    if (opts.apron !== undefined) {
      const apronMat = track(new THREE.MeshStandardMaterial({ color: opts.apron, roughness: 0.88 }));
      addBox(g, 0.32, 0.42, 0.04, apronMat, 0, torsoY - 0.06, 0.125);
    }
    if (opts.bag !== undefined) {
      const bagMat = track(new THREE.MeshStandardMaterial({ color: opts.bag, roughness: 0.82 }));
      addBox(g, 0.28, 0.34, 0.12, bagMat, 0, torsoY + 0.02, -0.17, true);
    }

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.25, torsoY + 0.16, 0);
    addBox(leftArm, 0.11, 0.42, 0.11, shirtMat, 0, -0.16, 0);
    g.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.25, torsoY + 0.16, 0);
    addBox(rightArm, 0.11, 0.42, 0.11, shirtMat, 0, -0.16, 0);
    g.add(rightArm);

    const head = addBox(g, 0.26, 0.27, 0.26, skinMat, 0, torsoY + 0.44, 0, true);
    addBox(g, 0.27, 0.1, 0.27, hairMat, 0, torsoY + 0.55, -0.01);

    if (opts.hat !== undefined) {
      const hatMat = track(new THREE.MeshStandardMaterial({ color: opts.hat, roughness: 0.7 }));
      addBox(g, 0.29, 0.12, 0.3, hatMat, 0, torsoY + 0.58, 0.01);
      addBox(g, 0.3, 0.03, 0.34, hatMat, 0, torsoY + 0.54, 0.04);
    }
    return { root: g, leftLeg, rightLeg, leftArm, rightArm, head };
  };

  // ==================== GROUND & NATURAL HORIZON ====================
  addBox(root, 140, 0.3, 140, grassMat, 0, -0.22, 4, false, true);
  // Courtyard paving slab (front plaza + side sightline walkways)
  addBox(root, 20.6, 0.14, 18.2, pavingMat, 0, -0.07, 0.6, false, true);
  // Decorative perimeter stone curb
  addBox(root, 21.0, 0.12, 0.35, wallCreamMat, 0, 0.06, -8.5);
  addBox(root, 0.35, 0.12, 18.2, wallCreamMat, -10.3, 0.06, 0.6);
  addBox(root, 0.35, 0.12, 18.2, wallCreamMat, 10.3, 0.06, 0.6);

  // Rolling distant green hills (front & rear horizons so 360° never feels empty)
  const hillMat = track(new THREE.MeshStandardMaterial({ color: 0x45694d, roughness: 0.96 }));
  [
    [-22, 2.8, -34, 18, 6.8, 12],
    [8, 4.0, -38, 22, 8.4, 14],
    [32, 2.8, -35, 17, 6.4, 11],
    [-52, 3.0, -36, 20, 6.8, 12],
    [54, 3.0, -37, 20, 6.8, 12],
    [-26, 3.2, 40, 22, 7.6, 13],
    [4, 4.4, 44, 24, 9.0, 14],
    [28, 3.0, 38, 19, 6.6, 12],
  ].forEach(([hx, hy, hz, sx, sy, sz]) => {
    const hill = new THREE.Mesh(track(new THREE.SphereGeometry(1, 14, 10)), hillMat);
    hill.position.set(hx, hy - 1.5, hz);
    hill.scale.set(sx, sy, sz);
    root.add(hill);
  });

  // Low residential neighborhood houses & distant silhouettes (behind rear tracks & front treeline)
  const houseWallMat = track(new THREE.MeshStandardMaterial({ color: 0xebe3d3, roughness: 0.9 }));
  const houseRoofA = track(new THREE.MeshStandardMaterial({ color: 0x9b4d37, roughness: 0.85 }));
  const houseRoofB = track(new THREE.MeshStandardMaterial({ color: 0x6e5642, roughness: 0.85 }));
  [
    [-19, 25, 4.2, 2.4, 3.4, 0],
    [-11, 27, 5.0, 2.8, 3.6, 1],
    [-2, 26, 4.6, 2.5, 3.5, 0],
    [9, 27, 5.4, 3.0, 3.8, 1],
    [18, 24, 4.4, 2.5, 3.2, 0],
    [-16, -29.5, 4.8, 2.6, 3.5, 1],
    [15, -30.5, 5.2, 2.8, 3.6, 0],
  ].forEach(([hx, hz, hw, hh, hd, rType]) => {
    addBox(root, hw, hh, hd, houseWallMat, hx, hh / 2 - 0.08, hz);
    const roof = new THREE.Mesh(
      track(new THREE.ConeGeometry(Math.max(hw, hd) * 0.74, 1.35, 4)),
      rType === 0 ? houseRoofA : houseRoofB,
    );
    roof.position.set(hx, hh + 0.56, hz);
    roof.rotation.y = Math.PI / 4;
    root.add(roof);
  });

  // Low classic fence along courtyard front edge (-8.5), with open gap for motor parking driveway (x = 6.5..9.1)
  for (let fx = -9; fx <= 5.5; fx += 2) {
    addBox(root, 0.12, 0.85, 0.12, wallGreenMat, fx, 0.48, -8.5);
  }
  addBox(root, 0.12, 0.85, 0.12, wallGreenMat, 6.45, 0.48, -8.5);
  addBox(root, 0.12, 0.85, 0.12, wallGreenMat, 9.15, 0.48, -8.5);
  addBox(root, 15.5, 0.08, 0.08, wallGreenMat, -1.3, 0.82, -8.5);
  addBox(root, 15.5, 0.06, 0.06, wallGreenMat, -1.3, 0.44, -8.5);
  addBox(root, 1.15, 0.08, 0.08, wallGreenMat, 9.72, 0.82, -8.5);
  addBox(root, 1.15, 0.06, 0.06, wallGreenMat, 9.72, 0.44, -8.5);

  // ==================== STATION BUILDING, SIDE SIGHTLINE GAPS & REAR TRACKS ====================
  const facade = new THREE.Group();
  facade.position.set(0, 0, 6.2);
  root.add(facade);

  // Narrowed main hall (12.4m wide) so left & right side gaps frame the rear railway tracks & passing trains!
  addBox(facade, 12.4, 1.0, 3.2, wallGreenMat, 0, 0.5, 1.6, true, true);
  addBox(facade, 12.4, 2.8, 3.2, wallCreamMat, 0, 2.4, 1.6, true, true);
  // Main station pitched tin roof
  addBox(facade, 13.0, 0.24, 4.0, roofTinMat, 0, 3.92, 1.6, true, true);
  // Side architectural windows on station gable walls (x = ±6.22)
  const sideWinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb7d4d8, roughness: 0.2, metalness: 0.25 }),
  );
  [-6.22, 6.22].forEach((sx) => {
    addBox(facade, 0.06, 1.1, 1.4, darkWoodMat, sx, 2.1, 1.6);
    addBox(facade, 0.08, 0.92, 1.2, sideWinMat, sx, 2.1, 1.6);
  });

  // Front veranda awning over exit door
  addBox(facade, 12.8, 0.18, 2.4, roofTinMat, 0, 3.18, -1.2, true, true);
  [-5.3, -1.8, 1.8, 5.3].forEach((px) => {
    const pil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 3.1, 10)), wallGreenMat);
    pil.position.set(px, 1.55, -2.15);
    pil.castShadow = true;
    facade.add(pil);
    addContactShadow(facade, px, -2.15, 0.56, 0.56);
  });

  // Rear platform & canopy behind the station building (visible through side gaps)
  const rearPlatMat = trackPbr(
    createPbrStandardMaterial('platform_tile', maxAnisotropy, {
      repeatX: 10,
      repeatY: 2,
      metalness: 0.02,
      bumpScale: 0.012,
      lowRoughness: 0.84,
    }),
  );
  const yellowSafetyMat = track(new THREE.MeshStandardMaterial({ color: 0xe8b931, roughness: 0.72 }));
  addBox(facade, 24.0, 0.34, 2.6, rearPlatMat, 0, 0.08, 4.4, false, true);
  addBox(facade, 24.0, 0.025, 0.18, yellowSafetyMat, 0, 0.26, 5.62);
  addBox(facade, 12.8, 0.16, 2.5, roofTinMat, 0, 3.16, 4.45, true, true);
  [-5.3, 0, 5.3].forEach((px) => {
    const pil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 3.0, 10)), wallGreenMat);
    pil.position.set(px, 1.65, 5.25);
    facade.add(pil);
  });

  // Open side sightlines (left & right of building): short iron safety fence + yellow warning line
  [
    { startX: -10.1, endX: -6.35 },
    { startX: 6.35, endX: 10.1 },
  ].forEach(({ startX, endX }) => {
    const midX = (startX + endX) / 2;
    const width = Math.abs(endX - startX);
    addBox(root, width, 0.02, 0.14, yellowSafetyMat, midX, 0.015, 9.2);
    addBox(root, width, 0.06, 0.06, steelMat, midX, 0.78, 9.45);
    addBox(root, width, 0.05, 0.05, steelMat, midX, 0.44, 9.45);
    const posts = 4;
    for (let p = 0; p < posts; p += 1) {
      const px = THREE.MathUtils.lerp(startX + 0.18, endX - 0.18, p / (posts - 1));
      addBox(root, 0.07, 0.86, 0.07, steelMat, px, 0.43, 9.45);
      addContactShadow(root, px, 9.45, 0.34, 0.34);
    }
  });

  // Ballast & dual railway tracks behind the station building (z = 13.2 & z = 16.4)
  const ballastMat = trackPbr(
    createPbrStandardMaterial('track_ballast', maxAnisotropy, {
      repeatX: 24,
      repeatY: 3,
      metalness: 0.0,
      bumpScale: 0.028,
      lowRoughness: 0.94,
    }),
  );
  addBox(root, 72, 0.22, 7.6, ballastMat, 0, -0.05, 14.8, false, true);

  const sleeperGeo = track(new THREE.BoxGeometry(0.24, 0.09, 1.85));
  const sleeperMat = track(new THREE.MeshStandardMaterial({ color: 0x4b3b2e, roughness: 0.92 }));
  const trackZs = [13.2, 16.4];
  const sleeperCountPerTrack = 76;
  const sleepersMesh = new THREE.InstancedMesh(
    sleeperGeo,
    sleeperMat,
    trackZs.length * sleeperCountPerTrack,
  );
  const sleeperDummy = new THREE.Object3D();
  let sleeperIdx = 0;
  trackZs.forEach((tz) => {
    for (let i = 0; i < sleeperCountPerTrack; i += 1) {
      const sx = -35.5 + i * 0.94;
      sleeperDummy.position.set(sx, 0.06, tz);
      sleeperDummy.updateMatrix();
      sleepersMesh.setMatrixAt(sleeperIdx, sleeperDummy.matrix);
      sleeperIdx += 1;
    }
    // Steel rails
    addBox(root, 72, 0.09, 0.07, steelMat, 0, 0.13, tz - 0.56);
    addBox(root, 72, 0.09, 0.07, steelMat, 0, 0.13, tz + 0.56);
  });
  sleepersMesh.instanceMatrix.needsUpdate = true;
  root.add(sleepersMesh);

  // Overhead catenary / LAA masts & wires along the rear tracks
  [-24, -12, 0, 12, 24].forEach((mx) => {
    addBox(root, 0.18, 5.2, 0.18, steelMat, mx, 2.55, 14.8);
    addBox(root, 0.12, 0.12, 4.2, steelMat, mx, 4.75, 14.8);
    addBox(root, 0.08, 0.08, 2.2, steelMat, mx, 4.35, 13.8);
    addBox(root, 0.08, 0.08, 2.2, steelMat, mx, 4.35, 15.8);
  });
  trackZs.forEach((tz) => {
    addBox(root, 72, 0.02, 0.02, steelMat, 0, 4.58, tz);
    addBox(root, 72, 0.015, 0.015, steelMat, 0, 5.05, tz);
  });

  // Track signal post clearly visible past the right side sightline
  const signalGroup = new THREE.Group();
  signalGroup.position.set(8.6, 0, 11.75);
  root.add(signalGroup);
  addBox(signalGroup, 0.14, 3.8, 0.14, steelMat, 0, 1.9, 0);
  addBox(signalGroup, 0.16, 0.45, 0.16, wallCreamMat, 0, 1.1, 0);
  addBox(signalGroup, 0.16, 0.45, 0.16, wallCreamMat, 0, 2.0, 0);
  addBox(signalGroup, 0.34, 0.92, 0.28, steelMat, 0, 3.65, 0);
  const sigGreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3be07c,
      emissive: 0x22c55e,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    }),
  );
  const sigAspect = new THREE.Mesh(track(new THREE.CircleGeometry(0.085, 10)), sigGreenMat);
  sigAspect.position.set(0, 3.88, -0.145);
  sigAspect.rotation.y = Math.PI;
  signalGroup.add(sigAspect);

  // Passing 3D low-poly Indonesian train behind station building (visible via side gaps & trees)
  const outdoorTrainGroup = new THREE.Group();
  outdoorTrainGroup.position.set(-44, 0.15, 13.2);
  root.add(outdoorTrainGroup);
  const outTrainCreamMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf1e8d6, roughness: 0.5, metalness: 0.1 }),
  );
  const outTrainOrangeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.48, metalness: 0.14 }),
  );
  const outTrainGreenMat = track(
    new THREE.MeshStandardMaterial({ color: 0x25493b, roughness: 0.54, metalness: 0.18 }),
  );
  const outTrainWindowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x293f44,
      emissive: 0xffc670,
      emissiveIntensity: 0.1,
      roughness: 0.2,
      metalness: 0.35,
    }),
  );
  const outTrainHeadlightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff8dc,
      emissive: 0xffe49e,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    }),
  );
  [0, -7.8, -15.6, -23.4].forEach((cx, idx) => {
    const car = new THREE.Group();
    car.position.x = cx;
    outdoorTrainGroup.add(car);
    const isLoco = idx === 0;
    addBox(car, 7.2, 2.25, 2.32, isLoco ? outTrainOrangeMat : outTrainCreamMat, 0, 1.68, 0, true);
    addBox(car, 7.24, 0.42, 2.36, outTrainGreenMat, 0, 0.72, 0);
    addBox(car, 7.24, 0.2, 2.36, outTrainOrangeMat, 0, 1.28, 0);
    addBox(car, 7.05, 0.22, 2.2, steelMat, 0, 2.88, 0);
    const winCount = isLoco ? 2 : 6;
    for (let w = 0; w < winCount; w += 1) {
      const wx = isLoco ? 1.4 + w * 1.45 : -2.6 + w * 1.04;
      addBox(car, 0.7, 0.64, 0.06, outTrainWindowMat, wx, 1.92, -1.17);
      addBox(car, 0.7, 0.64, 0.06, outTrainWindowMat, wx, 1.92, 1.17);
    }
    if (isLoco) {
      addBox(car, 0.14, 0.26, 0.42, outTrainHeadlightMat, 3.62, 1.22, 0);
    }
    [-2.2, 2.2].forEach((bx) => {
      const wGeo = track(new THREE.CylinderGeometry(0.35, 0.35, 0.14, 10));
      const wheel = new THREE.Mesh(wGeo, steelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(bx, 0.35, -1.05);
      car.add(wheel);
    });
  });

  let outdoorTrainActive = true;
  let outdoorTrainX = -32;
  let outdoorTrainTimer = 2.5;
  let outdoorTrainSoundFired = false;

  // Dynamic Station Signboard above veranda
  const stationSignCanvas = document.createElement('canvas');
  stationSignCanvas.width = 1024;
  stationSignCanvas.height = 256;
  const stationSignCtx = stationSignCanvas.getContext('2d')!;
  drawStationSignCanvas(
    stationSignCtx,
    initialStationName.toUpperCase(),
    `KODE ${initialStationCode} · SELASAR DEPAN`,
  );
  const stationSignTex = track(new THREE.CanvasTexture(stationSignCanvas));
  stationSignTex.colorSpace = THREE.SRGBColorSpace;
  stationSignTex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  const stationSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.4, 0.92, 0.12)),
    track(new THREE.MeshStandardMaterial({ map: stationSignTex, roughness: 0.45 })),
  );
  stationSign.position.set(0, 3.92, -0.35);
  stationSign.rotation.y = Math.PI;
  facade.add(stationSign);

  // Return door ("MASUK KEMBALI KE LOKET")
  const doorTex = track(createBannerTexture('LOKET 1', 'Klik Pintu untuk Masuk', '#1c362c', '#e8c373', maxAnisotropy));
  addBox(facade, 1.24, 2.28, 0.14, darkWoodMat, 0, 1.14, -0.22);
  const doorLeaf = addBox(facade, 1.08, 2.16, 0.08, woodMat, 0, 1.08, -0.28, true, true);
  // Frosted door pane & brass handle
  addBox(
    facade,
    0.58,
    0.66,
    0.04,
    track(new THREE.MeshStandardMaterial({ color: 0xcbe0de, roughness: 0.25, metalness: 0.1 })),
    0,
    1.52,
    -0.32,
  );
  const knob = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 10, 8)), brassMat);
  knob.position.set(-0.36, 1.04, -0.36);
  facade.add(knob);
  const doorSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.12, 0.34)),
    track(new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.45 })),
  );
  doorSign.position.set(0, 2.52, -0.32);
  doorSign.rotation.y = Math.PI;
  facade.add(doorSign);

  const returnProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.6, 2.5, 0.9)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  returnProxy.position.set(0, 1.25, -0.5);
  facade.add(returnProxy);
  tag(doorLeaf, 'return_door');
  tag(returnProxy, 'return_door');

  // Editable Outdoor Notice Board ("PAPAN PENGUMUMAN") beside exit door
  const noticeCanvas = document.createElement('canvas');
  noticeCanvas.width = 512;
  noticeCanvas.height = 320;
  const noticeCtx = noticeCanvas.getContext('2d')!;
  const drawNoticeBoard = (rawText: string) => {
    const clean = (rawText || 'Kerja Santai Tetap Teliti').trim().slice(0, 60);
    noticeCtx.fillStyle = '#f2e6cf';
    noticeCtx.fillRect(0, 0, 512, 320);
    noticeCtx.strokeStyle = '#6c492c';
    noticeCtx.lineWidth = 14;
    noticeCtx.strokeRect(7, 7, 498, 306);
    noticeCtx.fillStyle = '#1e332b';
    noticeCtx.fillRect(14, 14, 484, 58);
    noticeCtx.fillStyle = '#e8c373';
    noticeCtx.font = 'bold 26px sans-serif';
    noticeCtx.textAlign = 'center';
    noticeCtx.textBaseline = 'middle';
    noticeCtx.fillText('PAPAN PENGUMUMAN STASIUN', 256, 44);
    // Decorative push pins
    noticeCtx.fillStyle = '#b85c3e';
    noticeCtx.beginPath();
    noticeCtx.arc(46, 98, 9, 0, Math.PI * 2);
    noticeCtx.arc(466, 98, 9, 0, Math.PI * 2);
    noticeCtx.fill();
    // Wrap text cleanly up to 3 lines
    noticeCtx.fillStyle = '#203029';
    noticeCtx.font = 'bold 34px sans-serif';
    const words = clean.split(/\s+/);
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (next.length > 18 && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = next;
      }
    }
    if (cur) lines.push(cur);
    const shown = lines.slice(0, 3);
    const startY = 176 - (shown.length - 1) * 24;
    shown.forEach((ln, idx) => {
      noticeCtx.fillText(ln, 256, startY + idx * 48);
    });
    noticeCtx.fillStyle = '#6e7366';
    noticeCtx.font = 'bold 18px sans-serif';
    noticeCtx.fillText('Ketuk papan untuk ubah pesan', 256, 276);
  };
  drawNoticeBoard('Kerja Santai Tetap Teliti');
  const noticeTex = track(new THREE.CanvasTexture(noticeCanvas));
  noticeTex.colorSpace = THREE.SRGBColorSpace;
  noticeTex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));

  const noticeGroup = new THREE.Group();
  noticeGroup.position.set(1.68, 1.56, -0.32);
  noticeGroup.rotation.y = Math.PI;
  facade.add(noticeGroup);
  addBox(noticeGroup, 1.24, 0.80, 0.06, darkWoodMat, 0, 0, 0, true, true);
  const noticeFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.12, 0.70)),
    track(new THREE.MeshStandardMaterial({ map: noticeTex, roughness: 0.65 })),
  );
  noticeFace.position.z = 0.036;
  noticeGroup.add(noticeFace);
  const noticeProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.38, 0.96, 0.28)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  noticeProxy.position.z = 0.08;
  noticeGroup.add(noticeProxy);
  tag(noticeFace, 'outdoor_notice_board');
  tag(noticeProxy, 'outdoor_notice_board');

  // ==================== GEROBAK JAJAN (CILOK & ES TEH) ====================
  const jajanGroup = new THREE.Group();
  jajanGroup.position.set(-4.2, 0, -2.6);
  jajanGroup.rotation.y = 0.36;
  root.add(jajanGroup);

  // Wooden pushcart base & wheels
  addBox(jajanGroup, 2.1, 0.92, 0.95, woodMat, 0, 0.68, 0, true, true);
  addBox(jajanGroup, 2.18, 0.08, 1.04, darkWoodMat, 0, 1.16, 0, true, true);
  // Decorative side stripe
  addBox(jajanGroup, 2.12, 0.18, 0.98, canopyAmberMat, 0, 0.88, 0);
  // Two cart wheels
  [-0.86, 0.86].forEach((wx) => {
    const wheel = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 14)),
      steelMat,
    );
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.28, 0.48);
    wheel.castShadow = true;
    jajanGroup.add(wheel);
    addContactShadow(jajanGroup, wx, 0.48, 0.62, 0.34);
    const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 10)), brassMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(wx, 0.28, 0.48);
    jajanGroup.add(hub);
  });
  // Support legs back side + contact shadows
  addBox(jajanGroup, 0.08, 0.24, 0.08, steelMat, -0.82, 0.12, -0.38);
  addContactShadow(jajanGroup, -0.82, -0.38, 0.34, 0.34);
  addBox(jajanGroup, 0.08, 0.24, 0.08, steelMat, 0.82, 0.12, -0.38);
  addContactShadow(jajanGroup, 0.82, -0.38, 0.34, 0.34);
  addContactShadow(jajanGroup, 0, 0, 2.25, 1.25, 0.008);
  // Glass display case on cart top
  const glassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdff2ef,
      roughness: 0.1,
      transparent: true,
      opacity: 0.45,
    }),
  );
  addBox(jajanGroup, 1.02, 0.56, 0.68, glassMat, -0.36, 1.48, 0);
  // Cilok steamer pot & es teh jug
  const pot = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0xbac4c7, roughness: 0.28, metalness: 0.78 })),
  );
  pot.position.set(-0.48, 1.38, 0);
  jajanGroup.add(pot);
  const jug = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.16, 0.14, 0.38, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0xa65319, roughness: 0.24, transparent: true, opacity: 0.86 })),
  );
  jug.position.set(0.54, 1.40, 0);
  jajanGroup.add(jug);

  // Rising cilok steam puffs (animated in update)
  const steamMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
  );
  for (let s = 0; s < 4; s += 1) {
    const puff = new THREE.Mesh(track(new THREE.SphereGeometry(0.08, 8, 6)), steamMat);
    puff.position.set(-0.48, 1.62 + s * 0.14, 0);
    jajanGroup.add(puff);
    steamPuffs.push(puff);
  }
  // Canopy poles & striped roof
  [
    [-0.98, -0.44],
    [0.98, -0.44],
    [-0.98, 0.44],
    [0.98, 0.44],
  ].forEach(([px, pz]) => {
    addBox(jajanGroup, 0.06, 1.25, 0.06, steelMat, px, 1.78, pz);
  });
  for (let i = 0; i < 6; i += 1) {
    addBox(
      jajanGroup,
      0.42,
      0.12,
      1.36,
      i % 2 === 0 ? canopyRedMat : canopyAmberMat,
      -1.05 + i * 0.42,
      2.42,
      0,
      true,
    );
  }
  const jajanBannerTex = track(
    createBannerTexture('CILOK & ES TEH', 'Cilok 8rb · Es Teh 5rb · Spesial', '#b0412e', '#f5cb73', maxAnisotropy),
  );
  const jajanBanner = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.9, 0.56)),
    track(new THREE.MeshStandardMaterial({ map: jajanBannerTex, roughness: 0.5 })),
  );
  jajanBanner.position.set(0, 2.08, 0.49);
  jajanGroup.add(jajanBanner);

  // Standing price board beside Gerobak Jajan
  const jajanMenuBoard = new THREE.Group();
  jajanMenuBoard.position.set(1.38, 0, 0.35);
  jajanMenuBoard.rotation.y = -0.2;
  jajanGroup.add(jajanMenuBoard);
  addBox(jajanMenuBoard, 0.58, 0.86, 0.06, darkWoodMat, 0, 0.52, 0, true);
  addContactShadow(jajanMenuBoard, 0, 0, 0.68, 0.38);
  const jajanMenuTex = track(
    createPriceBoardTexture(
      'CILOK & ES TEH',
      ['Cilok ...... Rp8rb', 'Es Teh ..... Rp5rb', 'Khas ....... Rp6,5rb', 'Spesial .... Rp7–12rb'],
      '#243a31',
      '#f5cb73',
      maxAnisotropy,
    ),
  );
  const jajanMenuFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.5, 0.72)),
    track(new THREE.MeshStandardMaterial({ map: jajanMenuTex, roughness: 0.48 })),
  );
  jajanMenuFace.position.set(0, 0.54, 0.036);
  jajanMenuBoard.add(jajanMenuFace);

  const jajanBulbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf7eed8,
      emissive: 0xffcb66,
      emissiveIntensity: 0.04,
      roughness: 0.25,
    }),
  );
  lampBulbs.push(jajanBulbMat);
  const jajanBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.08, 10, 8)), jajanBulbMat);
  jajanBulb.position.set(0, 2.26, 0.15);
  jajanGroup.add(jajanBulb);
  const jajanLight = new THREE.PointLight(0xffcb78, 0.05, 7, 1.5);
  jajanLight.position.set(0, 2.0, 0.5);
  jajanGroup.add(jajanLight);
  stallLights.push(jajanLight);

  const jajanProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.6, 2.6, 1.7)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  jajanProxy.position.y = 1.3;
  jajanGroup.add(jajanProxy);
  tag(jajanProxy, 'stall_jajan');

  // ==================== WARUNG MAKAN (KETOPRAK, NASGOR, AYAM GEPREK) ====================
  const warungGroup = new THREE.Group();
  warungGroup.position.set(4.1, 0, -2.5);
  warungGroup.rotation.y = -0.34;
  root.add(warungGroup);

  // Main booth walls & serving counter
  addBox(warungGroup, 3.6, 2.5, 2.0, wallCreamMat, 0, 1.25, -0.45, true, true);
  addBox(warungGroup, 3.66, 0.85, 2.06, wallGreenMat, 0, 0.425, -0.45);
  // Open front wooden serving counter
  addBox(warungGroup, 3.4, 0.1, 0.72, woodMat, 0, 1.05, 0.65, true, true);
  addBox(warungGroup, 3.3, 0.98, 0.14, darkWoodMat, 0, 0.49, 0.85, true, true);
  // Sloped corrugated roof awning
  const warungRoof = addBox(warungGroup, 4.1, 0.14, 3.1, roofTinMat, 0, 2.68, 0.15, true, true);
  warungRoof.rotation.x = 0.14;
  // Support front poles + contact shadows
  [-1.72, 1.72].forEach((px) => {
    addBox(warungGroup, 0.08, 2.5, 0.08, steelMat, px, 1.25, 1.12);
    addContactShadow(warungGroup, px, 1.12, 0.42, 0.42);
  });
  addContactShadow(warungGroup, 0, -0.35, 3.85, 2.4, 0.008);
  // Cooking wok & condiment jars on counter
  const wok = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)),
    steelMat,
  );
  wok.position.set(-0.95, 1.24, 0.56);
  warungGroup.add(wok);
  [0.2, 0.45, 0.7, 0.95].forEach((jx, idx) => {
    const jar = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 10)),
      track(new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0xc24938 : 0xdca144, roughness: 0.35 })),
    );
    jar.position.set(jx, 1.18, 0.62);
    warungGroup.add(jar);
  });
  // Plastic stools in front of counter
  const stoolMat = track(new THREE.MeshStandardMaterial({ color: 0x3b6fa0, roughness: 0.55 }));
  [-0.95, 0, 0.95].forEach((sx) => {
    addBox(warungGroup, 0.32, 0.06, 0.32, stoolMat, sx, 0.46, 1.38, true);
    addBox(warungGroup, 0.05, 0.44, 0.05, stoolMat, sx - 0.11, 0.22, 1.28);
    addBox(warungGroup, 0.05, 0.44, 0.05, stoolMat, sx + 0.11, 0.22, 1.28);
    addBox(warungGroup, 0.05, 0.44, 0.05, stoolMat, sx - 0.11, 0.22, 1.48);
    addBox(warungGroup, 0.05, 0.44, 0.05, stoolMat, sx + 0.11, 0.22, 1.48);
    addContactShadow(warungGroup, sx, 1.38, 0.52, 0.52);
  });

  const warungBannerTex = track(
    createBannerTexture('WARUNG MAKAN', 'Ketoprak 15rb · Nasgor 20rb · Geprek 25rb', '#1d3a30', '#e8c373', maxAnisotropy),
  );
  const warungBanner = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.2, 0.72)),
    track(new THREE.MeshStandardMaterial({ map: warungBannerTex, roughness: 0.48 })),
  );
  warungBanner.position.set(0, 2.24, 1.05);
  warungGroup.add(warungBanner);

  // Standing price board near Warung Makan left side
  const warungMenuBoard = new THREE.Group();
  warungMenuBoard.position.set(-2.05, 0, 0.85);
  warungMenuBoard.rotation.y = 0.24;
  warungGroup.add(warungMenuBoard);
  addBox(warungMenuBoard, 0.58, 0.88, 0.06, darkWoodMat, 0, 0.52, 0, true);
  addContactShadow(warungMenuBoard, 0, 0, 0.68, 0.38);
  const warungMenuTex = track(
    createPriceBoardTexture(
      'WARUNG SELASAR',
      ['Ketoprak ... Rp15rb', 'Nasi Goreng  Rp20rb', 'Ayam Geprek  Rp25rb', 'Es Teh ..... Rp5rb'],
      '#1e332b',
      '#e8c373',
      maxAnisotropy,
    ),
  );
  const warungMenuFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.5, 0.72)),
    track(new THREE.MeshStandardMaterial({ map: warungMenuTex, roughness: 0.48 })),
  );
  warungMenuFace.position.set(0, 0.54, 0.036);
  warungMenuBoard.add(warungMenuFace);

  const warungBulbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf7eed8,
      emissive: 0xffc86b,
      emissiveIntensity: 0.04,
      roughness: 0.25,
    }),
  );
  lampBulbs.push(warungBulbMat);
  const warungBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 10, 8)), warungBulbMat);
  warungBulb.position.set(0, 2.38, 0.5);
  warungGroup.add(warungBulb);
  const warungLight = new THREE.PointLight(0xffcb78, 0.05, 9, 1.4);
  warungLight.position.set(0, 2.2, 0.9);
  warungGroup.add(warungLight);
  stallLights.push(warungLight);

  const warungProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.1, 2.9, 2.6)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  warungProxy.position.set(0, 1.45, 0.25);
  warungGroup.add(warungProxy);
  tag(warungProxy, 'stall_makan');

  // ==================== GEROBAK MIE AYAM & BAKSO (PAK MIN) ====================
  const baksoGroup = new THREE.Group();
  baksoGroup.position.set(-5.6, 0, 0.1);
  baksoGroup.rotation.y = 0.28;
  root.add(baksoGroup);

  const cartWoodMat = track(new THREE.MeshStandardMaterial({ color: 0x5a3821, roughness: 0.72 }));
  const cartBlueMat = track(new THREE.MeshStandardMaterial({ color: 0x1d4d6e, roughness: 0.6 }));
  const cartTopMat = track(new THREE.MeshStandardMaterial({ color: 0xd9b372, roughness: 0.55 }));
  const noodleMat = track(new THREE.MeshStandardMaterial({ color: 0xf5d061, roughness: 0.6 }));
  const sawiMat = track(new THREE.MeshStandardMaterial({ color: 0x3d8c40, roughness: 0.75 }));
  const meatballMat = track(new THREE.MeshStandardMaterial({ color: 0x7c6152, roughness: 0.8 }));
  const kerupukCanMat = track(new THREE.MeshStandardMaterial({ color: 0x247494, roughness: 0.45, metalness: 0.35 }));
  const roosterBowlMat = track(new THREE.MeshStandardMaterial({ color: 0xfbfbf8, roughness: 0.35 }));
  const roosterRedMat = track(new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.6 }));

  // Main wooden cart counter body
  addBox(baksoGroup, 2.15, 0.94, 0.95, cartWoodMat, 0, 0.68, 0, true, true);
  // Bottom blue decorative skirting with recessed panels
  addBox(baksoGroup, 2.2, 0.32, 0.99, cartBlueMat, 0, 0.36, 0, true);
  // Warm varnished counter top
  addBox(baksoGroup, 2.24, 0.08, 1.04, cartTopMat, 0, 1.18, 0, true, true);

  // Big spoke cart wheels
  [-0.56, 0.56].forEach((wx) => {
    const wheel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.38, 0.38, 0.075, 14)), darkWoodMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.48, 0.54);
    wheel.castShadow = true;
    baksoGroup.add(wheel);
    addContactShadow(baksoGroup, wx, 0.54, 0.62, 0.34);
    const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.09, 0.09, 8)), steelMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(wx, 0.48, 0.54);
    baksoGroup.add(hub);
  });
  // Front stabilizing stand legs
  addBox(baksoGroup, 0.08, 0.24, 0.08, steelMat, -0.84, 0.12, -0.38);
  addContactShadow(baksoGroup, -0.84, -0.38, 0.34, 0.34);
  addBox(baksoGroup, 0.08, 0.24, 0.08, steelMat, 0.84, 0.12, -0.38);
  addContactShadow(baksoGroup, 0.84, -0.38, 0.34, 0.34);
  addContactShadow(baksoGroup, 0, 0, 2.35, 1.35, 0.008);

  // Glass showcase cabinet (left counter)
  addBox(baksoGroup, 1.12, 0.56, 0.68, glassMat, -0.38, 1.5, 0);
  addBox(baksoGroup, 1.14, 0.02, 0.70, cartWoodMat, -0.38, 1.78, 0);
  // Inside showcase: stack of rooster bowls
  for (let b = 0; b < 3; b += 1) {
    const bowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.045, 0.04, 10)), roosterBowlMat);
    bowl.position.set(-0.65, 1.25 + b * 0.038, 0.12);
    baksoGroup.add(bowl);
    const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.066, 0.004, 6, 12)), roosterRedMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(-0.65, 1.27 + b * 0.038, 0.12);
    baksoGroup.add(rim);
  }
  // Noodles bundle & sawi inside showcase
  const noodleBlock = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.06, 0.18)), noodleMat);
  noodleBlock.position.set(-0.35, 1.26, 0.14);
  baksoGroup.add(noodleBlock);
  const sawiBlock = new THREE.Mesh(track(new THREE.BoxGeometry(0.20, 0.05, 0.16)), sawiMat);
  sawiBlock.position.set(-0.35, 1.32, 0.14);
  baksoGroup.add(sawiBlock);
  // Meatballs tray
  [-0.04, 0.04].forEach((mx) => {
    [-0.04, 0.04].forEach((mz) => {
      const mb = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 6, 6)), meatballMat);
      mb.position.set(-0.08 + mx, 1.25, 0.14 + mz);
      baksoGroup.add(mb);
    });
  });

  // Stainless steel broth boiler pot / dandang bakso with divider (right counter)
  const dandang = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.22, 0.36, 16)), steelMat);
  dandang.position.set(0.42, 1.34, 0.06);
  dandang.castShadow = true;
  baksoGroup.add(dandang);
  // Tilted dandang lid
  const dandangLid = new THREE.Mesh(track(new THREE.CylinderGeometry(0.245, 0.245, 0.02, 16)), steelMat);
  dandangLid.position.set(0.45, 1.52, 0.06);
  dandangLid.rotation.z = -0.18;
  baksoGroup.add(dandangLid);

  // Steaming broth vapor puffs
  const baksoSteamMat = track(
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38 }),
  );
  for (let i = 0; i < 4; i += 1) {
    const puff = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.045, 0)), baksoSteamMat);
    puff.position.set(0.42, 1.58 + i * 0.15, 0.06);
    baksoGroup.add(puff);
    baksoSteamPuffs.push(puff);
  }

  // Large vintage blue kerupuk tin canister (kaleng blek) on counter
  addBox(baksoGroup, 0.28, 0.36, 0.28, kerupukCanMat, 0.82, 1.38, -0.22, true);
  // Circular glass window on kaleng
  const kerupukWindow = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.09, 0.09, 0.01, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0xf5edd5, roughness: 0.2, metalness: 0.1 })),
  );
  kerupukWindow.rotation.x = Math.PI / 2;
  kerupukWindow.position.set(0.82, 1.38, -0.075);
  baksoGroup.add(kerupukWindow);
  // Gold lid
  addBox(baksoGroup, 0.29, 0.03, 0.29, brassMat, 0.82, 1.57, -0.22);

  // 4 steel canopy corner poles
  [[-1.02, -0.42], [1.02, -0.42], [-1.02, 0.42], [1.02, 0.42]].forEach(([px, pz]) => {
    addBox(baksoGroup, 0.06, 1.25, 0.06, steelMat, px, 1.78, pz);
  });
  // Canopy roof
  const baksoRoof = addBox(
    baksoGroup,
    2.42,
    0.08,
    1.24,
    track(new THREE.MeshStandardMaterial({ color: 0x1f4664, roughness: 0.6 })),
    0,
    2.44,
    0,
    true,
    true,
  );
  baksoRoof.rotation.x = 0.04;

  // Spanduk Banner "MIE AYAM & BAKSO"
  const baksoBannerTex = track(
    createBannerTexture('MIE AYAM & BAKSO', 'Pak Min · Kuah Kaldu Asli', '#143852', '#f6cb68', maxAnisotropy),
  );
  const baksoBanner = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.88, 0.52)),
    track(new THREE.MeshStandardMaterial({ map: baksoBannerTex, roughness: 0.5 })),
  );
  baksoBanner.position.set(0, 2.14, 0.48);
  baksoGroup.add(baksoBanner);

  // Price board on side
  const baksoMenuTex = track(
    createPriceBoardTexture(
      'MENU PAK MIN',
      ['Mie Ayam: 15rb', 'Bakso Kuah: 16rb', 'Komplit: 22rb'],
      '#102c40',
      '#f6cb68',
      maxAnisotropy,
    ),
  );
  const baksoMenuBoard = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.55, 0.68)),
    track(new THREE.MeshStandardMaterial({ map: baksoMenuTex, roughness: 0.5 })),
  );
  baksoMenuBoard.position.set(1.06, 1.62, 0);
  baksoMenuBoard.rotation.y = Math.PI / 2;
  baksoGroup.add(baksoMenuBoard);

  // Warm hanging lantern bulb
  const baksoBulb = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.05, 8, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0xffe0a3 })),
  );
  baksoBulb.position.set(0, 2.32, 0.1);
  baksoGroup.add(baksoBulb);
  const baksoLight = new THREE.PointLight(0xffcd78, 0.05, 8, 1.4);
  baksoLight.position.set(0, 2.18, 0.2);
  baksoGroup.add(baksoLight);
  stallLights.push(baksoLight);

  // NPC Vendor Pak Min behind cart
  const baksoVendor = createNpc({
    shirt: 0x2f648a,
    pants: 0x24282c,
    skin: 0xd7a57c,
    hair: 0x1c1713,
    hat: 0x181e22,
    apron: 0xf6f4ec,
    collar: 0x1b4463,
  });
  baksoVendor.root.position.set(-0.08, 0, -0.68);
  baksoVendor.root.rotation.y = 0.05;
  baksoGroup.add(baksoVendor.root);
  vendorBobs.push({ obj: baksoVendor.root, baseY: 0, phase: 1.8 });

  // Clickable hitbox proxy
  const baksoProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.5, 2.6, 2.0)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  baksoProxy.position.set(0, 1.3, 0);
  baksoGroup.add(baksoProxy);
  tag(baksoProxy, 'stall_bakso');

  // ==================== BENCHES, TREES & STREETLAMPS ====================
  const benchPositions: Array<[number, number, number]> = [
    [-6.6, 2.4, 0.45],
    [6.6, 2.4, -0.45],
  ];
  benchPositions.forEach(([bx, bz, rot]) => {
    const bench = new THREE.Group();
    bench.position.set(bx, 0, bz);
    bench.rotation.y = rot;
    addBox(bench, 1.65, 0.08, 0.46, darkWoodMat, 0, 0.44, 0, true);
    addBox(bench, 1.65, 0.42, 0.07, darkWoodMat, 0, 0.72, 0.2, true);
    addBox(bench, 0.08, 0.44, 0.42, wallGreenMat, -0.66, 0.22, 0);
    addBox(bench, 0.08, 0.44, 0.42, wallGreenMat, 0.66, 0.22, 0);
    addContactShadow(bench, 0, 0, 1.85, 0.78);
    const benchProxy = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.9, 1.15, 0.9)),
      track(new THREE.MeshBasicMaterial({ visible: false })),
    );
    benchProxy.position.y = 0.55;
    bench.add(benchProxy);
    tag(benchProxy, 'rest_bench');
    root.add(bench);
  });

  // ==================== MESIN CHECK-IN MANDIRI (BOARDING PASS) ====================
  const kioskGroup = new THREE.Group();
  kioskGroup.position.set(-2.3, 0, 4.9);
  root.add(kioskGroup);
  addContactShadow(kioskGroup, 0, 0, 0.95, 0.78);
  addBox(kioskGroup, 0.62, 1.56, 0.48, wallGreenMat, 0, 0.78, 0, true);
  addBox(kioskGroup, 0.66, 0.08, 0.52, brassMat, 0, 1.58, 0);
  const kioskCanvas = document.createElement('canvas');
  kioskCanvas.width = 160;
  kioskCanvas.height = 180;
  const kc = kioskCanvas.getContext('2d')!;
  kc.fillStyle = '#18382c';
  kc.fillRect(0, 0, 160, 180);
  kc.fillStyle = '#e8c468';
  kc.fillRect(10, 12, 140, 32);
  kc.fillStyle = '#15241e';
  kc.font = 'bold 16px sans-serif';
  kc.textAlign = 'center';
  kc.fillText('CHECK-IN', 80, 33);
  kc.fillStyle = '#f4efe4';
  kc.font = 'bold 13px sans-serif';
  kc.fillText('CETAK MANDIRI', 80, 74);
  kc.fillStyle = '#8ad6a7';
  kc.fillRect(28, 96, 104, 52);
  kc.fillStyle = '#15241e';
  kc.font = 'bold 14px monospace';
  kc.fillText('SCAN KODE', 80, 126);
  const kioskTex = track(new THREE.CanvasTexture(kioskCanvas));
  kioskTex.colorSpace = THREE.SRGBColorSpace;
  const kioskScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.46, 0.52)),
    track(new THREE.MeshStandardMaterial({ map: kioskTex, emissiveMap: kioskTex, emissive: 0xffffff, emissiveIntensity: 0.35 })),
  );
  kioskScreen.position.set(0, 1.12, -0.245);
  kioskScreen.rotation.y = Math.PI;
  kioskGroup.add(kioskScreen);
  const kioskProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.95, 1.75, 0.9)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  kioskProxy.position.y = 0.85;
  kioskGroup.add(kioskProxy);
  tag(kioskProxy, 'checkin_kiosk');

  // ==================== PAPAN PETA JALUR KERETA DAERAH ====================
  const mapGroup = new THREE.Group();
  mapGroup.position.set(2.4, 0, 4.9);
  root.add(mapGroup);
  addBox(mapGroup, 0.1, 2.0, 0.1, steelMat, -0.82, 1.0, 0);
  addBox(mapGroup, 0.1, 2.0, 0.1, steelMat, 0.82, 1.0, 0);
  addContactShadow(mapGroup, -0.82, 0, 0.36, 0.36);
  addContactShadow(mapGroup, 0.82, 0, 0.36, 0.36);
  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = 320;
  mapCanvas.height = 200;
  const mc = mapCanvas.getContext('2d')!;
  mc.fillStyle = '#f4efe4';
  mc.fillRect(0, 0, 320, 200);
  mc.strokeStyle = '#1e332b';
  mc.lineWidth = 10;
  mc.strokeRect(5, 5, 310, 190);
  mc.fillStyle = '#1e332b';
  mc.font = 'bold 18px sans-serif';
  mc.textAlign = 'center';
  mc.fillText('PETA JALUR DAERAH', 160, 34);
  mc.strokeStyle = '#c58a2c';
  mc.lineWidth = 6;
  mc.beginPath();
  mc.moveTo(32, 118);
  mc.lineTo(100, 96);
  mc.lineTo(170, 128);
  mc.lineTo(235, 92);
  mc.lineTo(290, 110);
  mc.stroke();
  const stPts: Array<[number, number, string]> = [
    [32, 118, 'PWT'],
    [100, 96, 'KBM'],
    [170, 128, 'WTS'],
    [235, 92, 'YKT'],
    [290, 110, 'SLO'],
  ];
  stPts.forEach(([px, py, lbl]) => {
    mc.fillStyle = '#1e332b';
    mc.beginPath();
    mc.arc(px, py, 8, 0, Math.PI * 2);
    mc.fill();
    mc.fillStyle = '#243a31';
    mc.font = 'bold 12px monospace';
    mc.fillText(lbl, px, py + 24);
  });
  const mapTex = track(new THREE.CanvasTexture(mapCanvas));
  mapTex.colorSpace = THREE.SRGBColorSpace;
  addBox(mapGroup, 1.72, 1.08, 0.08, darkWoodMat, 0, 1.38, 0, true);
  const mapFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.62, 0.98)),
    track(new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.45 })),
  );
  mapFace.position.set(0, 1.38, -0.045);
  mapFace.rotation.y = Math.PI;
  mapGroup.add(mapFace);
  const mapProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.9, 1.8, 0.7)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  mapProxy.position.y = 1.25;
  mapGroup.add(mapProxy);
  tag(mapProxy, 'route_map_board');

  // Shade trees (foreground + distant front & rear horizon rows so trains appear between trees)
  const trunkMat = track(new THREE.MeshStandardMaterial({ color: 0x5d432f, roughness: 0.92 }));
  const leafMats = [
    track(new THREE.MeshStandardMaterial({ color: 0x3b6e44, roughness: 0.85 })),
    track(new THREE.MeshStandardMaterial({ color: 0x4c824f, roughness: 0.84 })),
  ];
  const treeCoords: Array<[number, number, number, boolean]> = [
    // Foreground shade trees planted cleanly on perimeter grass outside paving curbs (|x| > 10.3)
    [-11.6, -5.6, 1.15, true],
    [11.6, -5.6, 1.22, true],
    [-11.9, -2.0, 1.08, false],
    [-11.7, 1.6, 1.05, true],
    [11.8, 1.8, 1.12, true],
    // Rear horizon treeline behind railway tracks (front roadside trees live in outsideRoadBuilder)
    [-22, 20.5, 1.6, false],
    [-13.5, 19.6, 1.35, false],
    [-4.5, 21.2, 1.7, false],
    [5.5, 20.4, 1.55, false],
    [14.5, 19.8, 1.4, false],
    [23, 21.0, 1.65, false],
  ];
  treeCoords.forEach(([tx, tz, sc, withShadow], idx) => {
    const tree = new THREE.Group();
    tree.position.set(tx, 0, tz);
    tree.scale.setScalar(sc);
    if (withShadow) {
      addContactShadow(tree, 0, 0, 2.2, 2.2);
    }
    const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 8)), trunkMat);
    trunk.position.y = 1.1;
    trunk.castShadow = withShadow;
    tree.add(trunk);
    const crownA = new THREE.Mesh(track(new THREE.DodecahedronGeometry(1.18, 0)), leafMats[idx % 2]);
    crownA.position.set(0, 2.95, 0);
    crownA.scale.set(1.15, 0.9, 1.15);
    crownA.castShadow = withShadow;
    tree.add(crownA);
    if (withShadow) {
      swayingCrowns.push({ obj: crownA, phase: idx * 1.4, baseZ: 0 });
    }
    const crownB = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.82, 0)), leafMats[(idx + 1) % 2]);
    crownB.position.set(0.6, 2.65, 0.4);
    tree.add(crownB);
    const crownC = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.75, 0)), leafMats[(idx + 1) % 2]);
    crownC.position.set(-0.55, 2.75, -0.35);
    tree.add(crownC);
    root.add(tree);
  });

  // ==================== AREA PARKIRAN MOTOR (LOW-POLY) ====================
  const parkingGroup = new THREE.Group();
  parkingGroup.position.set(7.85, 0, -1.8);
  root.add(parkingGroup);

  // Parking pad markings (thin white stripes)
  const stripeMat = track(new THREE.MeshBasicMaterial({ color: 0xf4f0e6 }));
  addBox(parkingGroup, 2.1, 0.012, 5.2, track(new THREE.MeshStandardMaterial({ color: 0x6f7375, roughness: 0.92 })), 0, 0.008, 0, false, true);
  for (let i = 0; i <= 5; i += 1) {
    addBox(parkingGroup, 1.9, 0.018, 0.06, stripeMat, 0, 0.014, -2.4 + i * 0.96, false, false);
  }
  // Light slim parking canopy
  const canopyTinMat = track(new THREE.MeshStandardMaterial({ color: 0x3b5861, roughness: 0.5, metalness: 0.4 }));
  const parkRoof = addBox(parkingGroup, 2.4, 0.08, 5.4, canopyTinMat, 0, 2.18, 0, true, true);
  parkRoof.rotation.z = 0.08;
  [-0.95, 0.95].forEach((px) => {
    [-2.4, 2.4].forEach((pz) => {
      addBox(parkingGroup, 0.06, 2.15, 0.06, steelMat, px, 1.075, pz);
      addContactShadow(parkingGroup, px, pz, 0.34, 0.34, 0.016);
    });
  });

  const buildMotorcycle = (bodyHex: number, zOff: number, yawJitter: number) => {
    const m = new THREE.Group();
    m.position.set(0.05, 0, zOff);
    m.rotation.y = -Math.PI / 2 + yawJitter;
    const bodyMat = track(new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.36, metalness: 0.35 }));
    const tireMat = track(new THREE.MeshStandardMaterial({ color: 0x222628, roughness: 0.88 }));
    const seatMat = track(new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.8 }));

    addContactShadow(m, 0, 0, 0.65, 1.5, 0.018);
    // Front & rear wheels
    [-0.56, 0.56].forEach((wz) => {
      const wheel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 10)), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(0, 0.24, wz);
      wheel.castShadow = true;
      m.add(wheel);
      const rim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 0.115, 8)), steelMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(0, 0.24, wz);
      m.add(rim);
    });
    // Scooter body & deck
    addBox(m, 0.32, 0.26, 0.72, bodyMat, 0, 0.44, -0.18, true);
    addBox(m, 0.28, 0.1, 0.42, tireMat, 0, 0.34, 0.22);
    // Front shield & headlamp
    addBox(m, 0.3, 0.54, 0.18, bodyMat, 0, 0.62, 0.42, true);
    addBox(m, 0.14, 0.08, 0.04, track(new THREE.MeshBasicMaterial({ color: 0xfff5cc })), 0, 0.76, 0.52);
    // Seat & rear rack
    addBox(m, 0.27, 0.1, 0.58, seatMat, 0, 0.6, -0.2);
    // Handlebars & mirrors
    addBox(m, 0.58, 0.05, 0.05, steelMat, 0, 0.94, 0.36);
    addBox(m, 0.08, 0.14, 0.03, steelMat, -0.24, 1.02, 0.36);
    addBox(m, 0.08, 0.14, 0.03, steelMat, 0.24, 1.02, 0.36);
    parkingGroup.add(m);
    return m;
  };
  const bikeColors = [0x1c1f22, 0x7a2126, 0x223b5e, 0xeae6dc, 0x304a3d];
  const parkedBikes: THREE.Group[] = bikeColors.map((c, idx) =>
    buildMotorcycle(c, -1.92 + idx * 0.96, ((idx % 3) - 1) * 0.04),
  );

  // Small parking sign
  const parkSignTex = track(createBannerTexture('PARKIR', 'KHUSUS MOTOR', '#1d3a30', '#f0cf78', maxAnisotropy));
  const parkSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.15, 0.34)),
    track(new THREE.MeshStandardMaterial({ map: parkSignTex, roughness: 0.48 })),
  );
  parkSign.position.set(-1.12, 2.02, 0);
  parkSign.rotation.y = -Math.PI / 2;
  parkingGroup.add(parkSign);

  // ==================== NPC PENJUAL, PEMBELI & PEJALAN KAKI ====================
  // Vendor 1: Penjual Cilok behind Gerobak Jajan
  const cilokVendor = createNpc({ shirt: 0xdca144, pants: 0x323b42, apron: 0x6b3f22, hat: 0x8c2d23, collar: 0xf4efe4 });
  cilokVendor.root.position.set(0, 0, -0.82);
  jajanGroup.add(cilokVendor.root);
  vendorBobs.push({ obj: cilokVendor.root, baseY: 0, phase: 0.4 });

  // Vendor 2: Penjual Warung Makan inside counter
  const warungVendor = createNpc({ shirt: 0xf0eadf, pants: 0x2c3b36, apron: 0x245542, collar: 0x1e332b, hair: 0x1d1916 });
  warungVendor.root.position.set(-0.25, 0, -0.05);
  warungGroup.add(warungVendor.root);
  vendorBobs.push({ obj: warungVendor.root, baseY: 0, phase: 2.1 });

  // 2 Seated buyers on Warung stools (leaving 1 stool free)
  const diner1 = createNpc({ shirt: 0x4f7fa3, pants: 0x2b3036, collar: 0xe8edf2, seated: true });
  diner1.root.position.set(-0.95, 0, 1.38);
  diner1.root.rotation.y = Math.PI;
  warungGroup.add(diner1.root);

  const diner2 = createNpc({ shirt: 0xbf5a47, pants: 0x2e2926, collar: 0xf5dcb0, seated: true });
  diner2.root.position.set(0.95, 0, 1.38);
  diner2.root.rotation.y = Math.PI;
  warungGroup.add(diner2.root);

  // 2 Buyers waiting at Gerobak Jajan (with hat, backpack, collar & idle sway)
  const buyer1 = createNpc({
    shirt: 0x4d8263,
    pants: 0x30363b,
    hat: 0x284152,
    collar: 0xe7efe9,
    bag: 0x6b4b32,
  });
  buyer1.root.position.set(-0.55, 0, 1.05);
  buyer1.root.rotation.y = Math.PI;
  jajanGroup.add(buyer1.root);
  idleWaiters.push({ obj: buyer1.root, baseY: 0, baseRotY: Math.PI, phase: 0.7 });

  const buyer2 = createNpc({
    shirt: 0xd9a7b0,
    pants: 0x3f4752,
    collar: 0xffffff,
    bag: 0x3b4d63,
  });
  buyer2.root.position.set(0.68, 0, 1.18);
  buyer2.root.rotation.y = Math.PI - 0.35;
  jajanGroup.add(buyer2.root);
  idleWaiters.push({ obj: buyer2.root, baseY: 0, baseRotY: Math.PI - 0.35, phase: 2.4 });
  // Iced tea cup in buyer2's hand
  const teaCup = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.055, 0.042, 0.14, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xbd6724, roughness: 0.3 })),
  );
  teaCup.position.set(0.26, 1.0, 0.14);
  buyer2.root.add(teaCup);

  // Extra waiting passenger near Warung eating area
  const warungWaiter = createNpc({
    shirt: 0x6c88a3,
    pants: 0x2d3338,
    hat: 0x4a392d,
    collar: 0xf4efe4,
    bag: 0x2c4237,
  });
  warungWaiter.root.position.set(2.4, 0, -0.4);
  warungWaiter.root.rotation.y = 0.4;
  root.add(warungWaiter.root);
  idleWaiters.push({ obj: warungWaiter.root, baseY: 0, baseRotY: 0.4, phase: 1.5 });

  // 2 Strolling pedestrians
  const pedConfigs = [
    { shirt: 0x3c6991, pants: 0x282d33, collar: 0xeaf0f5, bag: 0x3d3632, minX: -5.4, maxX: 5.4, z: -5.0, speed: 0.85, dir: 1, phase: 0 },
    { shirt: 0x9c6d41, pants: 0x363638, hat: 0x2b4a3e, minX: -3.2, maxX: 2.2, z: 1.65, speed: 0.72, dir: -1, phase: 1.8 },
  ];
  pedConfigs.forEach((cfg) => {
    const npc = createNpc({ shirt: cfg.shirt, pants: cfg.pants, hat: cfg.hat, collar: cfg.collar, bag: cfg.bag });
    npc.root.position.set(cfg.dir > 0 ? cfg.minX + 1.2 : cfg.maxX - 1.2, 0, cfg.z);
    npc.root.rotation.y = cfg.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    root.add(npc.root);
    pedestrians.push({ ...npc, ...cfg });
  });

  // ==================== DETAIL PROPERTI LOKAL & MEJA KURSI PAVING DEPAN ====================
  // Folding table beside Warung with chili & soy sauce bottles
  const foldTable = new THREE.Group();
  foldTable.position.set(1.25, 0, -2.55);
  foldTable.rotation.y = -0.18;
  root.add(foldTable);
  addContactShadow(foldTable, 0, 0, 1.05, 0.78);
  addBox(foldTable, 0.85, 0.05, 0.58, woodMat, 0, 0.72, 0, true);
  [[-0.36, -0.22], [0.36, -0.22], [-0.36, 0.22], [0.36, 0.22]].forEach(([lx, lz]) => {
    addBox(foldTable, 0.04, 0.7, 0.04, steelMat, lx, 0.35, lz);
  });
  const sauceRed = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.036, 0.04, 0.16, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xc23526, roughness: 0.3 })),
  );
  sauceRed.position.set(-0.14, 0.825, 0);
  foldTable.add(sauceRed);
  const soyDark = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.036, 0.04, 0.17, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0x261a14, roughness: 0.3 })),
  );
  soyDark.position.set(-0.02, 0.83, -0.05);
  foldTable.add(soyDark);
  addBox(foldTable, 0.18, 0.09, 0.12, wallCreamMat, 0.2, 0.79, 0.06);

  // Two open-air folding dining tables + blue/red plastic chairs breaking up front paving courtyard
  const plasticBlueMat = track(new THREE.MeshStandardMaterial({ color: 0x2f6ba8, roughness: 0.48 }));
  const plasticRedMat = track(new THREE.MeshStandardMaterial({ color: 0xc94a3b, roughness: 0.48 }));
  const buildPlasticChair = (
    parent: THREE.Object3D,
    x: number,
    z: number,
    rotY: number,
    mat: THREE.Material,
  ) => {
    const ch = new THREE.Group();
    ch.position.set(x, 0, z);
    ch.rotation.y = rotY;
    addContactShadow(ch, 0, 0, 0.54, 0.54);
    addBox(ch, 0.36, 0.05, 0.36, mat, 0, 0.44, 0, true);
    addBox(ch, 0.36, 0.4, 0.05, mat, 0, 0.65, -0.16, true);
    [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]].forEach(([lx, lz]) => {
      addBox(ch, 0.045, 0.44, 0.045, mat, lx, 0.22, lz);
    });
    parent.add(ch);
  };

  [
    { x: -1.75, z: -0.45, rot: 0.14, chairA: plasticBlueMat, chairB: plasticRedMat },
    { x: 1.85, z: 0.25, rot: -0.22, chairA: plasticRedMat, chairB: plasticBlueMat },
  ].forEach((set, idx) => {
    const grp = new THREE.Group();
    grp.position.set(set.x, 0, set.z);
    grp.rotation.y = set.rot;
    root.add(grp);
    addContactShadow(grp, 0, 0, 1.05, 0.85);
    addBox(grp, 0.86, 0.045, 0.62, woodMat, 0, 0.7, 0, true);
    [[-0.36, -0.24], [0.36, -0.24], [-0.36, 0.24], [0.36, 0.24]].forEach(([lx, lz]) => {
      addBox(grp, 0.035, 0.68, 0.035, steelMat, lx, 0.34, lz);
    });
    // Table condiment / tissue / drink accents
    addBox(grp, 0.16, 0.08, 0.11, wallCreamMat, -0.15, 0.76, 0.05);
    const cup = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.045, 0.036, 0.12, 8)),
      track(new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xc26e28 : 0x3b7a42, roughness: 0.35 })),
    );
    cup.position.set(0.16, 0.78, -0.04);
    grp.add(cup);

    if (idx === 0) {
      // Hot steaming rooster bowl on table when eating
      const bowlGroup = new THREE.Group();
      bowlGroup.position.set(0, 0.74, 0);
      bowlGroup.visible = false;
      grp.add(bowlGroup);
      tableFoodBowlGroup = bowlGroup;

      const rBowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.095, 0.065, 0.065, 14)), roosterBowlMat);
      rBowl.castShadow = true;
      bowlGroup.add(rBowl);
      const rRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.096, 0.005, 6, 14)), roosterRedMat);
      rRim.rotation.x = Math.PI / 2;
      rRim.position.y = 0.032;
      bowlGroup.add(rRim);

      const broth = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.09, 0.01, 12)), noodleMat);
      broth.position.y = 0.024;
      bowlGroup.add(broth);

      [-0.025, 0.025].forEach((bx) => {
        const bBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.018, 6, 6)), meatballMat);
        bBall.position.set(bx, 0.038, 0);
        bowlGroup.add(bBall);
      });

      const chopA = new THREE.Mesh(track(new THREE.CylinderGeometry(0.002, 0.002, 0.16, 6)), darkWoodMat);
      chopA.rotation.x = Math.PI / 2 + 0.12;
      chopA.rotation.z = -0.18;
      chopA.position.set(0.05, 0.042, 0);
      bowlGroup.add(chopA);
      const chopB = new THREE.Mesh(track(new THREE.CylinderGeometry(0.002, 0.002, 0.16, 6)), darkWoodMat);
      chopB.rotation.x = Math.PI / 2 + 0.12;
      chopB.rotation.z = -0.12;
      chopB.position.set(0.06, 0.042, 0);
      bowlGroup.add(chopB);

      const foodSteamMat = track(
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }),
      );
      for (let s = 0; s < 3; s += 1) {
        const puff = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.022, 0)), foodSteamMat);
        puff.position.set(0, 0.06 + s * 0.04, 0);
        bowlGroup.add(puff);
        tableFoodSteamPuffs.push(puff);
      }
    }

    buildPlasticChair(grp, -0.62, 0.04, Math.PI / 2 - 0.15, set.chairA);
    buildPlasticChair(grp, 0.62, -0.04, -Math.PI / 2 + 0.15, set.chairB);
  });

  // Potted plants & flowers along courtyard curb & entrance
  const potMat = track(new THREE.MeshStandardMaterial({ color: 0xa86042, roughness: 0.85 }));
  const bushMat = track(new THREE.MeshStandardMaterial({ color: 0x3b7a42, roughness: 0.86 }));
  const flowerColors = [0xe85a5a, 0xf2ca4b, 0xf28bb0];
  [
    [-1.4, 3.8],
    [1.4, 3.8],
    [-6.6, -5.8],
    [6.1, 1.3],
    [-8.2, 2.8],
  ].forEach(([px, pz], idx) => {
    const potGroup = new THREE.Group();
    potGroup.position.set(px, 0, pz);
    addContactShadow(potGroup, 0, 0, 0.64, 0.64);
    const potMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 8)), potMat);
    potMesh.position.y = 0.18;
    potMesh.castShadow = true;
    potGroup.add(potMesh);
    const bush = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.28, 0)), bushMat);
    bush.position.y = 0.5;
    potGroup.add(bush);
    const flMat = track(new THREE.MeshStandardMaterial({ color: flowerColors[idx % 3], roughness: 0.7 }));
    const fl = new THREE.Mesh(track(new THREE.SphereGeometry(0.08, 6, 5)), flMat);
    fl.position.set(0.12, 0.68, 0.08);
    potGroup.add(fl);
    const fl2 = new THREE.Mesh(track(new THREE.SphereGeometry(0.07, 6, 5)), flMat);
    fl2.position.set(-0.1, 0.64, -0.06);
    potGroup.add(fl2);
    root.add(potGroup);
  });

  // Sorted trash bins (hijau organik / kuning anorganik)
  const binGroup = new THREE.Group();
  binGroup.position.set(-5.2, 0, 2.55);
  binGroup.rotation.y = 0.45;
  root.add(binGroup);
  addContactShadow(binGroup, -0.22, 0, 0.48, 0.46);
  addContactShadow(binGroup, 0.22, 0, 0.48, 0.46);
  addBox(binGroup, 0.34, 0.62, 0.32, track(new THREE.MeshStandardMaterial({ color: 0x3b8c52, roughness: 0.55 })), -0.22, 0.31, 0, true);
  addBox(binGroup, 0.38, 0.08, 0.36, track(new THREE.MeshStandardMaterial({ color: 0x266337, roughness: 0.5 })), -0.22, 0.65, 0);
  addBox(binGroup, 0.34, 0.62, 0.32, track(new THREE.MeshStandardMaterial({ color: 0xdba538, roughness: 0.55 })), 0.22, 0.31, 0, true);
  addBox(binGroup, 0.38, 0.08, 0.36, track(new THREE.MeshStandardMaterial({ color: 0xa6791e, roughness: 0.5 })), 0.22, 0.65, 0);

  // ==================== LAMPU UNTAI (STRING LIGHTS) DINAMIS ====================
  const wireMat = track(new THREE.MeshBasicMaterial({ color: 0x24282b }));
  const stringStart = new THREE.Vector3(-3.3, 2.35, -2.0);
  const stringEnd = new THREE.Vector3(2.3, 2.55, -1.6);
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    const bx = THREE.MathUtils.lerp(stringStart.x, stringEnd.x, t);
    const bz = THREE.MathUtils.lerp(stringStart.z, stringEnd.z, t);
    const sag = Math.sin(t * Math.PI) * 0.42;
    const by = THREE.MathUtils.lerp(stringStart.y, stringEnd.y, t) - sag;
    if (i > 0 && i < 8) {
      const bm = track(
        new THREE.MeshStandardMaterial({
          color: 0xf4eee0,
          emissive: 0xffc662,
          emissiveIntensity: 0.04,
          roughness: 0.22,
        }),
      );
      stringBulbMats.push(bm);
      const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 8, 6)), bm);
      bulb.position.set(bx, by, bz);
      root.add(bulb);
    }
    if (i < 8) {
      const t2 = (i + 1) / 8;
      const nx = THREE.MathUtils.lerp(stringStart.x, stringEnd.x, t2);
      const nz = THREE.MathUtils.lerp(stringStart.z, stringEnd.z, t2);
      const ny = THREE.MathUtils.lerp(stringStart.y, stringEnd.y, t2) - Math.sin(t2 * Math.PI) * 0.42;
      const a = new THREE.Vector3(bx, by, bz);
      const b = new THREE.Vector3(nx, ny, nz);
      const dist = a.distanceTo(b);
      const seg = new THREE.Mesh(track(new THREE.BoxGeometry(0.014, 0.014, dist)), wireMat);
      seg.position.copy(a).add(b).multiplyScalar(0.5);
      seg.lookAt(root.position.x + nx, root.position.y + ny, root.position.z + nz);
      root.add(seg);
    }
  }
  // Eave string bulbs along Warung roof front & station veranda eave
  for (let i = 0; i < 6; i += 1) {
    const bm = track(
      new THREE.MeshStandardMaterial({
        color: 0xf4eee0,
        emissive: 0xffbf58,
        emissiveIntensity: 0.04,
        roughness: 0.22,
      }),
    );
    stringBulbMats.push(bm);
    const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.05, 8, 6)), bm);
    bulb.position.set(-1.55 + i * 0.62, 2.48, 1.38);
    warungGroup.add(bulb);
  }
  for (let i = 0; i < 7; i += 1) {
    const bm = track(
      new THREE.MeshStandardMaterial({
        color: 0xf4eee0,
        emissive: 0xffbf58,
        emissiveIntensity: 0.04,
        roughness: 0.22,
      }),
    );
    stringBulbMats.push(bm);
    const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 8, 6)), bm);
    bulb.position.set(-4.5 + i * 1.5, 3.04, -2.32);
    facade.add(bulb);
  }

  // ==================== DRIFTING LOW-POLY CLOUDS ====================
  const cloudMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xf6f2ea,
      emissiveIntensity: 0.28,
      roughness: 0.95,
      metalness: 0.0,
    }),
  );
  [
    [-16, 15.5, -34, 1.3, 0.55],
    [4, 17.8, -39, 1.6, 0.42],
    [20, 14.8, -31, 1.15, 0.65],
    [-4, 16.5, -45, 1.4, 0.35],
    [-18, 16.0, 34, 1.45, 0.48],
    [10, 18.2, 38, 1.55, 0.38],
  ].forEach(([cx, cy, cz, sc, speed]) => {
    const cloud = new THREE.Group();
    cloud.position.set(cx, cy, cz);
    cloud.scale.setScalar(sc);
    const p1 = new THREE.Mesh(track(new THREE.DodecahedronGeometry(1.4, 0)), cloudMat);
    p1.scale.set(1.6, 0.68, 0.9);
    const p2 = new THREE.Mesh(track(new THREE.DodecahedronGeometry(1.05, 0)), cloudMat);
    p2.position.set(-1.35, -0.15, 0.1);
    p2.scale.set(1.2, 0.65, 0.85);
    const p3 = new THREE.Mesh(track(new THREE.DodecahedronGeometry(1.1, 0)), cloudMat);
    p3.position.set(1.4, -0.12, -0.05);
    p3.scale.set(1.25, 0.62, 0.82);
    cloud.add(p1, p2, p3);
    root.add(cloud);
    driftingClouds.push({ obj: cloud, speed, minX: -38, maxX: 38 });
  });

  // Classic warm streetlamps + courtyard posts
  [
    [-2.4, -5.8],
    [2.4, -5.8],
    [-7.3, -1.0],
    [5.6, 3.3],
  ].forEach(([lx, lz]) => {
    addContactShadow(root, lx, lz, 0.56, 0.56);
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 8)), steelMat);
    pole.position.set(lx, 1.8, lz);
    pole.castShadow = true;
    root.add(pole);
    const globeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf7efe0,
        emissive: 0xffc668,
        emissiveIntensity: 0.04,
        roughness: 0.25,
      }),
    );
    lampBulbs.push(globeMat);
    const globe = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 10, 8)), globeMat);
    globe.position.set(lx, 3.72, lz);
    root.add(globe);
    const pl = new THREE.PointLight(0xffcb78, 0.04, 9, 1.4);
    pl.position.set(lx, 3.65, lz);
    root.add(pl);
    stallLights.push(pl);
  });

  // ==================== FASE 4: BANGKU PINGGIR JALAN, KUCING KAMPUNG & GEROBAK ES KELAPA ====================
  // 1. Roadside wooden/iron park bench facing the road (-Z) + 3-bin sorted trash station
  const roadsideBenchGroup = new THREE.Group();
  roadsideBenchGroup.position.set(-4.6, 0, -7.45);
  roadsideBenchGroup.rotation.y = Math.PI; // Backrest toward plaza, open view toward street traffic
  root.add(roadsideBenchGroup);
  addContactShadow(roadsideBenchGroup, 0, 0, 2.0, 0.85);
  // Slatted warm wood seat & backrest on dark cast-iron legs
  addBox(roadsideBenchGroup, 1.75, 0.06, 0.44, darkWoodMat, 0, 0.45, 0, true);
  addBox(roadsideBenchGroup, 1.75, 0.16, 0.05, woodMat, 0, 0.68, -0.2, true);
  addBox(roadsideBenchGroup, 1.75, 0.16, 0.05, darkWoodMat, 0, 0.86, -0.22, true);
  [-0.72, 0.72].forEach((lx) => {
    addBox(roadsideBenchGroup, 0.06, 0.46, 0.42, steelMat, lx, 0.23, 0);
    addBox(roadsideBenchGroup, 0.06, 0.48, 0.06, steelMat, lx, 0.68, -0.2);
    addBox(roadsideBenchGroup, 0.06, 0.06, 0.34, steelMat, lx, 0.62, -0.02);
  });
  const roadsideBenchProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.0, 1.15, 0.95)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  roadsideBenchProxy.position.y = 0.55;
  roadsideBenchGroup.add(roadsideBenchProxy);
  tag(roadsideBenchProxy, 'roadside_bench');

  // 3-bin sorted recycling station beside the roadside park bench
  const roadBins = new THREE.Group();
  roadBins.position.set(-6.15, 0, -7.5);
  root.add(roadBins);
  [
    { x: -0.34, body: 0x3b8c52, lid: 0x266337 }, // Organik (Hijau)
    { x: 0, body: 0xdba538, lid: 0xa6791e }, // Anorganik (Kuning)
    { x: 0.34, body: 0x2f6ba8, lid: 0x1e4a75 }, // Kertas/Residu (Biru)
  ].forEach((b) => {
    addContactShadow(roadBins, b.x, 0, 0.38, 0.38);
    addBox(roadBins, 0.28, 0.58, 0.28, track(new THREE.MeshStandardMaterial({ color: b.body, roughness: 0.55 })), b.x, 0.29, 0, true);
    addBox(roadBins, 0.32, 0.07, 0.32, track(new THREE.MeshStandardMaterial({ color: b.lid, roughness: 0.5 })), b.x, 0.62, 0);
  });

  // 2. Cute low-poly village cat (Kucing Kampung) sitting beside Gerobak Bakso & Mie Ayam
  const outdoorCatGroup = new THREE.Group();
  outdoorCatGroup.position.set(-3.85, 0, 1.05);
  outdoorCatGroup.rotation.y = 0.85;
  root.add(outdoorCatGroup);
  addContactShadow(outdoorCatGroup, 0, 0, 0.58, 0.58);
  const catFurOrange = track(new THREE.MeshStandardMaterial({ color: 0xd9873b, roughness: 0.85 }));
  const catFurCream = track(new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.86 }));
  const catNoseMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2a24, roughness: 0.6 }));
  // Body & chest patch
  addBox(outdoorCatGroup, 0.22, 0.24, 0.34, catFurOrange, 0, 0.17, -0.02, true);
  addBox(outdoorCatGroup, 0.16, 0.16, 0.06, catFurCream, 0, 0.16, 0.14);
  // 4 paws
  [[-0.07, 0.1], [0.07, 0.1], [-0.08, -0.13], [0.08, -0.13]].forEach(([px, pz]) => {
    addBox(outdoorCatGroup, 0.065, 0.08, 0.075, catFurCream, px, 0.04, pz);
  });
  // Head group (slight twitch)
  const catHeadGroup = new THREE.Group();
  catHeadGroup.position.set(0, 0.34, 0.12);
  outdoorCatGroup.add(catHeadGroup);
  addBox(catHeadGroup, 0.19, 0.17, 0.17, catFurOrange, 0, 0, 0, true);
  addBox(catHeadGroup, 0.11, 0.07, 0.04, catFurCream, 0, -0.03, 0.09);
  addBox(catHeadGroup, 0.035, 0.025, 0.025, catNoseMat, 0, -0.015, 0.11);
  // Eyes
  addBox(catHeadGroup, 0.026, 0.032, 0.015, catNoseMat, -0.045, 0.025, 0.088);
  addBox(catHeadGroup, 0.026, 0.032, 0.015, catNoseMat, 0.045, 0.025, 0.088);
  // Ears
  const earGeo = track(new THREE.ConeGeometry(0.042, 0.085, 4));
  const earL = new THREE.Mesh(earGeo, catFurOrange);
  earL.position.set(-0.06, 0.11, -0.01);
  earL.rotation.z = 0.18;
  catHeadGroup.add(earL);
  const earR = new THREE.Mesh(earGeo, catFurCream);
  earR.position.set(0.06, 0.11, -0.01);
  earR.rotation.z = -0.18;
  catHeadGroup.add(earR);
  // Animated tail pivot
  const catTailPivot = new THREE.Group();
  catTailPivot.position.set(0, 0.16, -0.19);
  outdoorCatGroup.add(catTailPivot);
  addBox(catTailPivot, 0.045, 0.045, 0.28, catFurOrange, 0, 0.06, -0.12);
  addBox(catTailPivot, 0.045, 0.12, 0.045, catFurCream, 0, 0.13, -0.24);
  const catProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.75, 0.72, 0.75)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  catProxy.position.y = 0.3;
  outdoorCatGroup.add(catProxy);
  tag(catProxy, 'outdoor_cat');
  let outdoorCatHappyTimer = 0;

  // 3. Seasonal sunny-midday drink pushcart: Es Kelapa Muda & Es Cincau
  const kelapaGroup = new THREE.Group();
  kelapaGroup.position.set(-3.7, 0, 3.25);
  kelapaGroup.rotation.y = 0.55;
  kelapaGroup.visible = false; // toggled dynamically by setWeather + setHourOfDay
  root.add(kelapaGroup);
  const kelapaGreenMat = track(new THREE.MeshStandardMaterial({ color: 0x3b7d48, roughness: 0.62 }));
  const kelapaCreamMat = track(new THREE.MeshStandardMaterial({ color: 0xf2e9d6, roughness: 0.78 }));
  const coconutMat = track(new THREE.MeshStandardMaterial({ color: 0x5c9c4a, roughness: 0.66 }));
  const cincauMat = track(new THREE.MeshStandardMaterial({ color: 0x262925, roughness: 0.22, transparent: true, opacity: 0.85 }));
  addContactShadow(kelapaGroup, 0, 0, 2.0, 1.15, 0.008);
  addBox(kelapaGroup, 1.75, 0.88, 0.86, kelapaGreenMat, 0, 0.62, 0, true, true);
  addBox(kelapaGroup, 1.82, 0.07, 0.94, kelapaCreamMat, 0, 1.09, 0, true, true);
  addBox(kelapaGroup, 1.77, 0.14, 0.88, kelapaCreamMat, 0, 0.78, 0);
  // Wheels & support legs
  [-0.72, 0.72].forEach((wx) => {
    const wh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 0.075, 12)), steelMat);
    wh.rotation.x = Math.PI / 2;
    wh.position.set(wx, 0.24, 0.42);
    kelapaGroup.add(wh);
    addBox(kelapaGroup, 0.07, 0.2, 0.07, steelMat, wx * 0.95, 0.1, -0.34);
  });
  // Stack of fresh green young coconuts on counter
  [
    [-0.45, 1.24, 0.06],
    [-0.22, 1.24, 0.08],
    [-0.33, 1.24, -0.14],
    [-0.34, 1.41, 0.0],
  ].forEach(([cx, cy, cz]) => {
    const nut = new THREE.Mesh(track(new THREE.SphereGeometry(0.115, 10, 8)), coconutMat);
    nut.position.set(cx, cy, cz);
    nut.castShadow = true;
    kelapaGroup.add(nut);
  });
  // Clear glass jug of Es Cincau & cup stack
  const cincauJug = new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.14, 0.34, 12)), cincauMat);
  cincauJug.position.set(0.35, 1.3, 0.04);
  kelapaGroup.add(cincauJug);
  const iceTop = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.155, 0.155, 0.03, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0xe6f2ee, roughness: 0.25 })),
  );
  iceTop.position.set(0.35, 1.48, 0.04);
  kelapaGroup.add(iceTop);
  // Umbrella canopy poles & striped roof
  [[-0.82, -0.38], [0.82, -0.38], [-0.82, 0.38], [0.82, 0.38]].forEach(([px, pz]) => {
    addBox(kelapaGroup, 0.05, 1.18, 0.05, steelMat, px, 1.66, pz);
  });
  for (let i = 0; i < 5; i += 1) {
    addBox(
      kelapaGroup,
      0.4,
      0.1,
      1.2,
      i % 2 === 0 ? kelapaGreenMat : kelapaCreamMat,
      -0.8 + i * 0.4,
      2.28,
      0,
      true,
    );
  }
  const kelapaBannerTex = track(
    createBannerTexture('ES KELAPA MUDA', 'Es Cincau · Segar Siang Terik', '#266134', '#f4d97c', maxAnisotropy),
  );
  const kelapaBanner = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.62, 0.48)),
    track(new THREE.MeshStandardMaterial({ map: kelapaBannerTex, roughness: 0.5 })),
  );
  kelapaBanner.position.set(0, 1.98, 0.42);
  kelapaGroup.add(kelapaBanner);
  const kelapaProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.15, 2.5, 1.45)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  kelapaProxy.position.y = 1.2;
  kelapaGroup.add(kelapaProxy);
  tag(kelapaProxy, 'stall_kelapa');

  let currentOutdoorWeather: WeatherType = 'cerah';
  let currentOutdoorHour = 10;
  const syncSeasonalKelapaVisibility = () => {
    const isSunnyMidday =
      currentOutdoorWeather === 'cerah' && currentOutdoorHour >= 10 && currentOutdoorHour < 16;
    kelapaGroup.visible = isSunnyMidday;
  };
  const syncDynamicParking = (hour: number) => {
    // Busy morning (7–10) & evening (16–19): 5 bikes; shoulder: 3–4; quiet midday/night: 2
    const count =
      (hour >= 7 && hour < 10) || (hour >= 16 && hour < 19)
        ? 5
        : hour === 6 || (hour >= 10 && hour < 11) || (hour >= 15 && hour < 16) || (hour >= 19 && hour < 21)
          ? 3
          : 2;
    const order = [0, 2, 4, 1, 3]; // evenly spaced across parking bays first
    order.forEach((bikeIdx, rank) => {
      if (parkedBikes[bikeIdx]) {
        parkedBikes[bikeIdx].visible = rank < count;
      }
    });
  };
  syncDynamicParking(currentOutdoorHour);

  // ==================== JALAN RAYA PINGGIR STASIUN & LALU LINTAS ====================
  const roadside = buildOutsideRoad(root, maxAnisotropy, contactShadowGeo, contactShadowMat, tag);

  // Walk bounds in WORLD coordinates (offset by ORIGIN_Z)
  // minZ keeps player safely inside the courtyard curb so they never step into the road
  const walkBounds: WalkBounds = {
    minX: -8.3,
    maxX: 8.3,
    minZ: ORIGIN_Z - 7.1,
    maxZ: ORIGIN_Z + 5.1,
    eyeY: 1.62,
    obstacles: [
      // Gerobak Jajan + standing menu board footprint
      { minX: -5.4, maxX: -2.4, minZ: ORIGIN_Z - 3.6, maxZ: ORIGIN_Z - 1.5 },
      // Warung Makan + side menu board footprint
      { minX: 1.8, maxX: 6.1, minZ: ORIGIN_Z - 3.9, maxZ: ORIGIN_Z - 1.2 },
      // Gerobak Mie Ayam & Bakso Pak Min footprint
      { minX: -6.9, maxX: -4.3, minZ: ORIGIN_Z - 0.9, maxZ: ORIGIN_Z + 1.1 },
      // Motor Parking Area footprint
      { minX: 6.75, maxX: 9.0, minZ: ORIGIN_Z - 4.3, maxZ: ORIGIN_Z + 0.7 },
      // Condiment folding table beside Warung
      { minX: 0.75, maxX: 1.75, minZ: ORIGIN_Z - 3.0, maxZ: ORIGIN_Z - 2.1 },
      // Front-left folding dining table + chairs
      { minX: -2.45, maxX: -1.05, minZ: ORIGIN_Z - 0.95, maxZ: ORIGIN_Z + 0.05 },
      // Front-right folding dining table + chairs
      { minX: 1.15, maxX: 2.55, minZ: ORIGIN_Z - 0.25, maxZ: ORIGIN_Z + 0.75 },
    ],
  };

  const applyLightingMood = (mood: OutdoorLightingMood) => {
    const isNight = mood === 'night';
    const isDusk = mood === 'dusk_overcast';
    lampBulbs.forEach((m) => {
      m.emissiveIntensity = isNight ? 1.85 : isDusk ? 0.95 : 0.04;
    });
    stringBulbMats.forEach((m) => {
      m.emissiveIntensity = isNight ? 2.2 : isDusk ? 1.15 : 0.03;
    });
    stallLights.forEach((l) => {
      l.intensity = isNight ? 2.6 : isDusk ? 1.15 : 0.03;
    });
    outTrainWindowMat.emissiveIntensity = isNight ? 1.35 : isDusk ? 0.68 : 0.08;
    cloudMat.color.setHex(isNight ? 0x4b5c72 : isDusk ? 0xf0cfb3 : 0xffffff);
    cloudMat.emissiveIntensity = isNight ? 0.06 : isDusk ? 0.18 : 0.28;
    roadside.setLightingMood(mood);
  };

  return {
    root,
    clickables,
    spawnPos: new THREE.Vector3(0, 1.62, ORIGIN_Z + 3.8),
    spawnYaw: 0, // Face -Z toward plaza & stalls
    benchSeatPos: new THREE.Vector3(-6.35, 1.02, ORIGIN_Z + 2.2),
    benchSeatYaw: -0.45,
    roadsideBenchSeatPos: new THREE.Vector3(-4.6, 1.06, ORIGIN_Z - 7.15),
    roadsideBenchSeatYaw: 0, // Face -Z straight across road traffic & zebra cross
    walkBounds,
    setNightMode(isNight: boolean) {
      applyLightingMood(isNight ? 'night' : 'day');
    },
    setLightingMood: applyLightingMood,
    setWeather(weather: WeatherType) {
      currentOutdoorWeather = weather;
      roadside.setWeather(weather);
      syncSeasonalKelapaVisibility();
    },
    setHourOfDay(minutesFromMidnight: number) {
      const hr = Math.floor(minutesFromMidnight / 60);
      currentOutdoorHour = hr;
      syncDynamicParking(hr);
      syncSeasonalKelapaVisibility();
    },
    setLowQuality(isLow: boolean) {
      roadside.setLowQuality(isLow);
    },
    setOutdoorTableFood(foodId: string | null) {
      if (tableFoodBowlGroup) {
        tableFoodBowlGroup.visible = Boolean(foodId);
      }
    },
    updateNoticeBoard(text: string) {
      drawNoticeBoard(text);
      noticeTex.needsUpdate = true;
    },
    triggerOutdoorCatHappy() {
      outdoorCatHappyTimer = 1.65;
    },
    update(
      dt: number,
      elapsed: number,
      onTrainPass?: () => void,
      onBaksoTing?: () => void,
      onRoadVehiclePass?: (kind: RoadVehicleKind) => void,
    ) {
      // Cilok steamer rising steam
      for (let i = 0; i < steamPuffs.length; i += 1) {
        const puff = steamPuffs[i];
        const cycle = (elapsed * 0.42 + i * 0.25) % 1;
        puff.position.y = 1.56 + cycle * 0.68;
        puff.position.x = -0.48 + Math.sin(elapsed * 1.6 + i) * 0.05;
        puff.scale.setScalar(0.65 + cycle * 0.95);
      }

      // Gerobak bakso rising steam puffs
      for (let i = 0; i < baksoSteamPuffs.length; i += 1) {
        const puff = baksoSteamPuffs[i];
        const cycle = (elapsed * 0.48 + i * 0.25) % 1;
        puff.position.y = 1.54 + cycle * 0.52;
        puff.position.x = 0.42 + Math.sin(elapsed * 1.8 + i) * 0.04;
        puff.scale.setScalar(0.7 + cycle * 0.9);
      }

      // Outdoor table steaming bowl puffs
      if (tableFoodBowlGroup?.visible) {
        for (let i = 0; i < tableFoodSteamPuffs.length; i += 1) {
          const puff = tableFoodSteamPuffs[i];
          const cycle = (elapsed * 0.65 + i * 0.33) % 1;
          puff.position.y = 0.05 + cycle * 0.12;
          puff.position.x = Math.sin(elapsed * 2.2 + i) * 0.015;
          puff.scale.setScalar(0.6 + cycle * 0.8);
        }
      }

      // Periodic bakso bowl ting-ting-ting audio trigger
      baksoTingTimer -= dt;
      if (baksoTingTimer <= 0) {
        baksoTingTimer = 18 + Math.random() * 16;
        onBaksoTing?.();
      }

      // Gentle tree canopy sway
      for (let i = 0; i < swayingCrowns.length; i += 1) {
        const c = swayingCrowns[i];
        c.obj.rotation.z = c.baseZ + Math.sin(elapsed * 0.9 + c.phase) * 0.035;
      }

      // Subtle vendor idle breathing bob
      for (let i = 0; i < vendorBobs.length; i += 1) {
        const v = vendorBobs[i];
        v.obj.position.y = v.baseY + Math.sin(elapsed * 2.1 + v.phase) * 0.014;
      }

      // Village cat (Kucing Kampung) idle tail wag, head twitch & happy bounce when fed
      if (outdoorCatHappyTimer > 0) {
        outdoorCatHappyTimer = Math.max(0, outdoorCatHappyTimer - dt);
        outdoorCatGroup.position.y = Math.abs(Math.sin(elapsed * 12)) * 0.085;
        catTailPivot.rotation.y = Math.sin(elapsed * 14) * 0.45;
        catHeadGroup.rotation.x = Math.sin(elapsed * 10) * 0.14;
      } else {
        outdoorCatGroup.position.y = Math.sin(elapsed * 2.4) * 0.008;
        catTailPivot.rotation.y = Math.sin(elapsed * 3.1) * 0.24;
        catHeadGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.12;
        catHeadGroup.rotation.x = Math.sin(elapsed * 1.9) * 0.03;
      }

      // Subtle queuing NPC idle motion (gentle breathing & micro weight shift)
      for (let i = 0; i < idleWaiters.length; i += 1) {
        const w = idleWaiters[i];
        w.obj.position.y = w.baseY + Math.sin(elapsed * 1.85 + w.phase) * 0.01;
        w.obj.rotation.y = w.baseRotY + Math.sin(elapsed * 0.95 + w.phase) * 0.045;
      }

      // Drifting low-poly clouds
      for (let i = 0; i < driftingClouds.length; i += 1) {
        const cl = driftingClouds[i];
        cl.obj.position.x += cl.speed * dt;
        if (cl.obj.position.x > cl.maxX) cl.obj.position.x = cl.minX;
      }

      // Periodic passing train behind the station building
      if (!outdoorTrainActive) {
        outdoorTrainTimer -= dt;
        if (outdoorTrainTimer <= 0) {
          outdoorTrainActive = true;
          outdoorTrainX = -42;
          outdoorTrainSoundFired = false;
        }
      } else {
        outdoorTrainX += dt * 9.2;
        outdoorTrainGroup.position.x = outdoorTrainX;
        if (!outdoorTrainSoundFired && outdoorTrainX >= -24) {
          outdoorTrainSoundFired = true;
          onTrainPass?.();
        }
        if (outdoorTrainX > 56) {
          outdoorTrainActive = false;
          outdoorTrainTimer = 11 + Math.random() * 9;
        }
      }

      // Strolling pedestrians patrol
      for (let i = 0; i < pedestrians.length; i += 1) {
        const p = pedestrians[i];
        p.root.position.x += p.dir * p.speed * dt;
        if (p.root.position.x >= p.maxX) {
          p.root.position.x = p.maxX;
          p.dir = -1;
          p.root.rotation.y = -Math.PI / 2;
        } else if (p.root.position.x <= p.minX) {
          p.root.position.x = p.minX;
          p.dir = 1;
          p.root.rotation.y = Math.PI / 2;
        }
        const stride = Math.sin(elapsed * 5.2 + p.phase) * 0.42;
        p.leftLeg.rotation.x = stride;
        p.rightLeg.rotation.x = -stride;
        p.leftArm.rotation.x = -stride * 0.65;
        p.rightArm.rotation.x = stride * 0.65;
      }

      // Roadside 2-way traffic & canopy sway
      roadside.update(dt, elapsed, onRoadVehiclePass);
    },
    updateStationName(name: string, code: string) {
      drawStationSignCanvas(
        stationSignCtx,
        name.toUpperCase(),
        `KODE ${code} · SELASAR DEPAN`,
      );
      stationSignTex.needsUpdate = true;
    },
    dispose() {
      roadside.dispose();
      pbrMats.forEach((m) => unregisterPbrMaterial(m));
      disposables.forEach((d) => d.dispose());
    },
  };
}
