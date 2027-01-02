import * as THREE from 'three';
import type { InteractiveTarget, WeatherType } from '../types/game';
import type { OutdoorLightingMood } from './outsideFoodCourtBuilder';

export type RoadVehicleKind = 'motor' | 'mobil' | 'angkot';

export interface OutsideRoadRefs {
  root: THREE.Group;
  setLightingMood: (mood: OutdoorLightingMood) => void;
  setWeather: (weather: WeatherType) => void;
  setLowQuality: (isLow: boolean) => void;
  update: (
    dt: number,
    elapsed: number,
    onVehiclePass?: (kind: RoadVehicleKind) => void,
  ) => void;
  dispose: () => void;
}

interface PooledVehicle {
  kind: RoadVehicleKind;
  root: THREE.Group;
  active: boolean;
  laneDir: 1 | -1; // 1 = East (+X, north lane), -1 = West (-X, south lane)
  x: number;
  baseZ: number;
  speed: number;
  currentSpeed: number;
  wheelMeshes: THREE.Object3D[];
  bodyTilt: THREE.Object3D;
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  beamMesh: THREE.Mesh;
  soundFired: boolean;
  shadowMeshes: THREE.Mesh[];
}

function createAsphaltTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  cctx.fillStyle = '#3a3e42';
  cctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Subtle aggregate grain + light tire-track wear
  for (let i = 0; i < 6500; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const s = Math.random() < 0.8 ? 1 : 2;
    const tone = 48 + Math.floor(Math.random() * 28);
    cctx.fillStyle = `rgb(${tone}, ${tone + 2}, ${tone + 5})`;
    cctx.fillRect(x, y, s, s);

    const bt = 96 + Math.floor(Math.random() * 72);
    bctx.fillStyle = `rgb(${bt}, ${bt}, ${bt})`;
    bctx.fillRect(x, y, s, s);
  }

  // Subtle weathered patches & hairline tar cracks
  cctx.fillStyle = 'rgba(28, 30, 34, 0.16)';
  for (let p = 0; p < 5; p += 1) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    cctx.beginPath();
    cctx.ellipse(px, py, 20 + Math.random() * 24, 10 + Math.random() * 14, Math.random() * Math.PI, 0, Math.PI * 2);
    cctx.fill();
  }

  cctx.strokeStyle = 'rgba(24, 26, 28, 0.32)';
  cctx.lineWidth = 1;
  cctx.beginPath();
  cctx.moveTo(24, 30);
  cctx.lineTo(68, 42);
  cctx.lineTo(98, 36);
  cctx.stroke();

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(16, 2);
  map.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(16, 2);
  bumpMap.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));

  return { map, bumpMap };
}

function createCurbStripeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const stripes = 8;
  const sw = c.width / stripes;
  for (let i = 0; i < stripes; i += 1) {
    // Weathered black & off-white concrete curb
    ctx.fillStyle = i % 2 === 0 ? '#dcd7cc' : '#323538';
    ctx.fillRect(i * sw, 0, sw, c.height);
  }
  // Subtle dirt speckles
  for (let i = 0; i < 400; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(60,55,48,0.18)' : 'rgba(200,195,180,0.14)';
    ctx.fillRect(Math.random() * c.width, Math.random() * c.height, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(12, 1);
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  return tex;
}

function createShopSignTexture(
  title: string,
  subtitle: string,
  bg: string,
  border: string,
  textCol: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
  ctx.fillStyle = textCol;
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, c.width / 2, 54);
  ctx.fillStyle = border;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(subtitle, c.width / 2, 102);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  return tex;
}

function createRoadWarningSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f2c12e';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#1b1d1f';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
  ctx.fillStyle = '#1b1d1f';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HATI-HATI', 128, 52);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('BANYAK PENUMPANG', 128, 96);
  ctx.fillText('MENYEBERANG', 128, 128);
  ctx.fillStyle = '#c83226';
  ctx.fillRect(58, 148, 140, 14);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  return tex;
}

function createBarrelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e06424';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#f4f0e8';
  ctx.fillRect(0, 26, 128, 22);
  ctx.fillRect(0, 80, 128, 22);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

function createRoofTileTexture(baseHex: string, lineHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 3;
  for (let y = 0; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 0; x < 256; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

function createAwningStripeTexture(colorA: string, colorB: string, maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(i * 16, 0, 16, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/**
 * Membangun Jalan Raya Pinggir Stasiun 2 arah, trotoar, kanstin, selokan,
 * zebra cross akses parkiran motor, pos satpam & palang pintu mini,
 * kendaraan low-poly object-pooled, serta deretan ruko, pangkalan ojek,
 * tiang listrik, lampu jalan, pohon peneduh, dan penutup ujung jalan.
 */
export function buildOutsideRoad(
  parent: THREE.Object3D,
  maxAnisotropy: number,
  contactShadowGeo: THREE.BufferGeometry,
  contactShadowMat: THREE.Material,
  tagClickable: (obj: THREE.Object3D, target: InteractiveTarget) => void,
): OutsideRoadRefs {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'outside_road_environment';
  parent.add(root);

  const addBox = (
    p: THREE.Object3D,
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
    p.add(mesh);
    return mesh;
  };

  const addShadow = (
    p: THREE.Object3D,
    x: number,
    z: number,
    sx: number,
    sz: number,
    y = 0.015,
  ) => {
    const sh = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(x, y, z);
    sh.scale.set(sx, sz, 1);
    sh.renderOrder = 1;
    p.add(sh);
    return sh;
  };

  // ==================== SHARED MATERIALS & TEXTURES ====================
  const { map: asphaltMap, bumpMap: asphaltBump } = createAsphaltTextures(maxAnisotropy);
  track(asphaltMap);
  track(asphaltBump);
  const asphaltMat = track(
    new THREE.MeshStandardMaterial({
      map: asphaltMap,
      bumpMap: asphaltBump,
      bumpScale: 0.024,
      roughness: 0.88,
      metalness: 0.04,
    }),
  );

  const curbTex = track(createCurbStripeTexture(maxAnisotropy));
  const curbMat = track(new THREE.MeshStandardMaterial({ map: curbTex, roughness: 0.84 }));
  const sidewalkMat = track(new THREE.MeshStandardMaterial({ color: 0xb9b4a8, roughness: 0.92 }));
  const shoulderMat = track(new THREE.MeshStandardMaterial({ color: 0x7c7467, roughness: 0.96 }));
  const ditchDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: 0.95 }));
  const grateMat = track(new THREE.MeshStandardMaterial({ color: 0x4b5154, roughness: 0.55, metalness: 0.65 }));
  const concreteMat = track(new THREE.MeshStandardMaterial({ color: 0x9fa19d, roughness: 0.88 }));
  const darkSteelMat = track(new THREE.MeshStandardMaterial({ color: 0x2f3638, roughness: 0.48, metalness: 0.68 }));
  const roadLineMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xf0ece0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const wireMat = track(new THREE.MeshBasicMaterial({ color: 0x202427 }));
  const trunkMat = track(new THREE.MeshStandardMaterial({ color: 0x5c422e, roughness: 0.94 }));
  const leafA = track(new THREE.MeshStandardMaterial({ color: 0x3b6e44, roughness: 0.86 }));
  const leafB = track(new THREE.MeshStandardMaterial({ color: 0x4e8650, roughness: 0.84 }));
  const bushMat = track(new THREE.MeshStandardMaterial({ color: 0x38693c, roughness: 0.88 }));
  const woodMat = track(new THREE.MeshStandardMaterial({ color: 0x9c7248, roughness: 0.78 }));

  // Emissive lights updated by setLightingMood
  const streetLampBulbMats: THREE.MeshStandardMaterial[] = [];
  const streetLampGlowMats: THREE.MeshBasicMaterial[] = [];
  const streetLights: THREE.PointLight[] = [];
  const shopWindowMats: THREE.MeshStandardMaterial[] = [];
  const boothWindowGlowMats: THREE.MeshStandardMaterial[] = [];
  const swayingCrowns: Array<{ obj: THREE.Object3D; phase: number }> = [];

  // ==================== 1. JALAN RAYA ASPAL 2 ARAH, TROTOAR & SELOKAN ====================
  // Coordinates relative to courtyard root (z = -8.5 is north courtyard edge & parking exit)
  const ROAD_CENTER_Z = -13.6;
  const ROAD_WIDTH = 6.6; // -10.3 to -16.9
  const ROAD_HALF_WIDTH = ROAD_WIDTH / 2;
  const ROAD_Y = -0.04;
  const STRAIGHT_HALF_LEN = 26;
  const RAMP_YAW = 0.14;
  const RAMP_SLOPE = 0.04;
  const RAMP_LEN = 36;

  // Centerline Z along both the straight section and the gentle outward horizon ramps
  const getRoadCenterZAt = (x: number): number => {
    const absX = Math.abs(x);
    if (absX <= STRAIGHT_HALF_LEN) return ROAD_CENTER_Z;
    return ROAD_CENTER_Z - Math.tan(RAMP_YAW) * (absX - STRAIGHT_HALF_LEN);
  };
  const getFarClearZ = (x: number, margin: number): number =>
    getRoadCenterZAt(x) - ROAD_HALF_WIDTH - margin;
  const getFrontClearZ = (x: number, margin: number): number =>
    getRoadCenterZAt(x) + ROAD_HALF_WIDTH + margin;
  const isOutsideRoadCorridor = (x: number, z: number, buffer: number): boolean =>
    Math.abs(z - getRoadCenterZAt(x)) >= ROAD_HALF_WIDTH + buffer;

  // Main straight road deck
  addBox(root, STRAIGHT_HALF_LEN * 2, 0.08, ROAD_WIDTH, asphaltMat, 0, ROAD_Y - 0.04, ROAD_CENTER_Z, false, true);

  // Subtle curved/ramped road extensions at both ends (-X and +X) so vehicles fade naturally into fog
  const buildRoadEndRamp = (dir: -1 | 1) => {
    const endGrp = new THREE.Group();
    endGrp.position.set(dir * STRAIGHT_HALF_LEN, ROAD_Y - 0.04, ROAD_CENTER_Z);
    endGrp.rotation.y = dir * RAMP_YAW;
    endGrp.rotation.z = dir * RAMP_SLOPE;
    const midX = dir * (RAMP_LEN / 2 - 0.2);
    addBox(endGrp, RAMP_LEN, 0.08, ROAD_WIDTH, asphaltMat, midX, 0, 0, false, true);
    addBox(endGrp, RAMP_LEN, 0.1, 0.9, shoulderMat, midX, 0.01, ROAD_HALF_WIDTH + 0.45);
    addBox(endGrp, RAMP_LEN, 0.1, 0.9, shoulderMat, midX, 0.01, -ROAD_HALF_WIDTH - 0.45);
    // Continue dashed centerline markings cleanly along the ramp toward horizon fog
    for (let d = 1.5; d < RAMP_LEN - 2; d += 3.0) {
      const rampDash = new THREE.Mesh(track(new THREE.PlaneGeometry(1.7, 0.14)), roadLineMat);
      rampDash.rotation.x = -Math.PI / 2;
      rampDash.position.set(dir * d, 0.052, 0);
      endGrp.add(rampDash);
    }
    root.add(endGrp);
  };
  buildRoadEndRamp(-1);
  buildRoadEndRamp(1);

  // Compact gravel/dirt road shoulders
  addBox(root, 52, 0.04, 0.7, shoulderMat, 0, -0.06, -10.05);
  addBox(root, 52, 0.04, 0.85, shoulderMat, 0, -0.06, -17.15);

  // White dashed centerline & solid shoulder edge markings (clear vertical separation prevents Z-fighting)
  const dashGeo = track(new THREE.PlaneGeometry(1.7, 0.14));
  const dashCount = 17;
  const dashMesh = new THREE.InstancedMesh(dashGeo, roadLineMat, dashCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < dashCount; i += 1) {
    dummy.position.set(-24 + i * 3.0, ROAD_Y + 0.012, ROAD_CENTER_Z);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    dashMesh.setMatrixAt(i, dummy.matrix);
  }
  dashMesh.instanceMatrix.needsUpdate = true;
  dashMesh.computeBoundingSphere();
  root.add(dashMesh);

  [-10.62, -16.58].forEach((lz) => {
    const edgeLine = new THREE.Mesh(track(new THREE.PlaneGeometry(51.5, 0.1)), roadLineMat);
    edgeLine.rotation.x = -Math.PI / 2;
    edgeLine.position.set(0, ROAD_Y + 0.012, lz);
    root.add(edgeLine);
  });

  // Station-side sidewalk & black-white weathered curb (kanstin) — split cleanly around parking driveway (x=6.4..9.2)
  const addSidewalkSegment = (xStart: number, xEnd: number, zCenter: number, depth: number, curbZ: number) => {
    const w = xEnd - xStart;
    const cx = (xStart + xEnd) / 2;
    addBox(root, w, 0.16, depth, sidewalkMat, cx, -0.02, zCenter, false, true);
    addBox(root, w, 0.19, 0.18, curbMat, cx, -0.005, curbZ, false, true);
  };
  addSidewalkSegment(-26, 6.45, -9.25, 1.5, -10.02);
  addSidewalkSegment(9.15, 26, -9.25, 1.5, -10.02);
  // Far-side sidewalk & curb
  addSidewalkSegment(-26, 26, -17.85, 1.65, -17.0);

  // Parking driveway asphalt apron connecting parking exit (x=7.8, z=-4.4..-8.5) through curb to road
  addBox(root, 2.75, 0.08, 6.0, asphaltMat, 7.8, -0.025, -7.4, false, true);
  // Low concrete curb cheeks flanking driveway
  addBox(root, 0.16, 0.16, 1.8, curbMat, 6.45, 0.02, -9.15);
  addBox(root, 0.16, 0.16, 1.8, curbMat, 9.15, 0.02, -9.15);

  // Small drainage channel (selokan) & iron grate covers along both road edges
  [-10.22, -16.82].forEach((dz) => {
    addBox(root, 52, 0.05, 0.24, ditchDarkMat, 0, -0.065, dz);
  });
  [-16, -9, -2.5, 4.2, 12.5, 19].forEach((gx) => {
    [-10.22, -16.82].forEach((dz) => {
      const grate = addBox(root, 0.9, 0.03, 0.28, grateMat, gx, -0.035, dz);
      // Simple cross-bars visual relief
      for (let b = -1; b <= 1; b += 1) {
        addBox(root, 0.04, 0.038, 0.26, darkSteelMat, gx + b * 0.22, -0.03, dz);
      }
      void grate;
    });
  });

  // Zebra cross directly in front of parking access (x = 7.8)
  for (let s = 0; s < 6; s += 1) {
    const stripe = new THREE.Mesh(track(new THREE.PlaneGeometry(2.1, 0.44)), roadLineMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(7.8, ROAD_Y + 0.018, -11.05 - s * 1.0);
    root.add(stripe);
  }

  // Orange-white traffic barrels/cones flanking the parking driveway entrance
  const barrelTex = track(createBarrelTexture(maxAnisotropy));
  const barrelMat = track(new THREE.MeshStandardMaterial({ map: barrelTex, roughness: 0.55 }));
  [
    [6.1, -9.85],
    [9.5, -9.85],
    [6.1, -8.5],
  ].forEach(([bx, bz]) => {
    addShadow(root, bx, bz, 0.58, 0.58, 0.068);
    const drum = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.2, 0.62, 10)), barrelMat);
    drum.position.set(bx, 0.37, bz);
    drum.castShadow = true;
    root.add(drum);
    const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.25, 0.05, 10)), ditchDarkMat);
    base.position.set(bx, 0.08, bz);
    root.add(base);
  });

  // Miniature Security Booth (Pos Satpam) & Red-White Parking Barrier Gate
  const posGroup = new THREE.Group();
  posGroup.position.set(5.35, 0.06, -9.1);
  root.add(posGroup);
  addShadow(posGroup, 0, 0, 1.55, 1.55, 0.01);
  const posBodyMat = track(new THREE.MeshStandardMaterial({ color: 0xf0eadb, roughness: 0.85 }));
  const posTrimMat = track(new THREE.MeshStandardMaterial({ color: 0x254b3d, roughness: 0.82 }));
  const posGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x98c2c7,
      emissive: 0xffcf78,
      emissiveIntensity: 0.06,
      roughness: 0.22,
      metalness: 0.25,
    }),
  );
  boothWindowGlowMats.push(posGlassMat);
  addBox(posGroup, 1.18, 0.78, 1.12, posTrimMat, 0, 0.39, 0, true);
  addBox(posGroup, 1.16, 1.24, 1.1, posBodyMat, 0, 1.4, 0, true);
  // Wrap-around window band
  addBox(posGroup, 1.2, 0.54, 0.82, posGlassMat, 0, 1.38, 0);
  addBox(posGroup, 0.82, 0.54, 1.14, posGlassMat, 0, 1.38, 0);
  // Flat overhanging cap roof
  addBox(posGroup, 1.52, 0.14, 1.44, posTrimMat, 0, 2.08, 0, true);
  const posSignTex = track(createShopSignTexture('POS SATPAM', 'PARKIR STASIUN', '#1a382c', '#f0cf78', '#fff8ec', maxAnisotropy));
  const posSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.06, 0.28)),
    track(new THREE.MeshStandardMaterial({ map: posSignTex, roughness: 0.5 })),
  );
  posSign.position.set(0, 1.88, 0.57);
  posGroup.add(posSign);

  // Small barrier gate post & red-white striped arm
  const gateGroup = new THREE.Group();
  gateGroup.position.set(6.48, 0.0, -8.55);
  root.add(gateGroup);
  addBox(gateGroup, 0.18, 0.96, 0.18, track(new THREE.MeshStandardMaterial({ color: 0xe3b134, roughness: 0.5 })), 0, 0.48, 0, true);
  const armPivot = new THREE.Group();
  armPivot.position.set(0.06, 0.84, 0);
  armPivot.rotation.z = 0.04; // nearly closed low barrier
  gateGroup.add(armPivot);
  for (let i = 0; i < 6; i += 1) {
    const segMat = track(new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xd1382e : 0xf4f1ea, roughness: 0.45 }));
    addBox(armPivot, 0.42, 0.065, 0.045, segMat, 0.21 + i * 0.42, 0, 0, true);
  }
  // Rest cradle on opposite side
  addBox(gateGroup, 0.1, 0.8, 0.1, darkSteelMat, 2.58, 0.4, 0);

  // Road warning sign: "Hati-Hati Banyak Penumpang Menyeberang"
  const warnGroup = new THREE.Group();
  warnGroup.position.set(3.4, 0.06, -9.65);
  warnGroup.rotation.y = 0.25;
  root.add(warnGroup);
  addShadow(warnGroup, 0, 0, 0.42, 0.42, 0.01);
  addBox(warnGroup, 0.06, 1.85, 0.06, darkSteelMat, 0, 0.925, 0, true);
  const warnTex = track(createRoadWarningSignTexture(maxAnisotropy));
  const warnMat = track(new THREE.MeshStandardMaterial({ map: warnTex, roughness: 0.48 }));
  const warnBoardFront = new THREE.Mesh(track(new THREE.PlaneGeometry(0.92, 0.68)), warnMat);
  warnBoardFront.position.set(0, 1.68, 0.04);
  warnGroup.add(warnBoardFront);
  const warnBoardBack = new THREE.Mesh(track(new THREE.PlaneGeometry(0.92, 0.68)), warnMat);
  warnBoardBack.position.set(0, 1.68, -0.04);
  warnBoardBack.rotation.y = Math.PI;
  warnGroup.add(warnBoardBack);

  // Flashing amber warning light pole beside parking entrance & zebra cross (safely clear of road)
  const flashPole = new THREE.Group();
  flashPole.position.set(9.55, 0.06, -9.45);
  root.add(flashPole);
  addShadow(flashPole, 0, 0, 0.46, 0.46, 0.01);
  const flashPoleMat = track(new THREE.MeshStandardMaterial({ color: 0xe6b835, roughness: 0.48, metalness: 0.28 }));
  addBox(flashPole, 0.09, 2.75, 0.09, darkSteelMat, 0, 1.375, 0, true);
  addBox(flashPole, 0.11, 0.35, 0.11, flashPoleMat, 0, 0.65, 0);
  addBox(flashPole, 0.11, 0.35, 0.11, flashPoleMat, 0, 1.45, 0);
  addBox(flashPole, 0.34, 0.56, 0.28, darkSteelMat, 0, 2.86, 0, true);
  const warningBulbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffc83b,
      emissive: 0xffaa00,
      emissiveIntensity: 0.6,
      roughness: 0.18,
    }),
  );
  const warningLensFront = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 10, 8)), warningBulbMat);
  warningLensFront.position.set(0, 2.86, 0.11);
  flashPole.add(warningLensFront);
  const warningLensBack = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 10, 8)), warningBulbMat);
  warningLensBack.position.set(0, 2.86, -0.11);
  flashPole.add(warningLensBack);
  const warningHaloMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xffbe38,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    }),
  );
  const warningHalo = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 10, 8)), warningHaloMat);
  warningHalo.position.set(0, 2.86, 0);
  flashPole.add(warningHalo);
  const warningPointLight = new THREE.PointLight(0xffb62e, 0.0, 9, 1.5);
  warningPointLight.position.set(0, 2.86, 0);
  flashPole.add(warningPointLight);

  // Thin rain puddles on asphalt (shown only when weather === 'hujan')
  const puddleMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b4852,
      roughness: 0.06,
      metalness: 0.62,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  const rainPuddles: THREE.Mesh[] = [];
  [
    [-11.5, -14.8, 2.2, 1.15, 0.12],
    [-4.2, -11.4, 2.8, 1.25, -0.08],
    [2.4, -15.6, 2.5, 1.1, 0.18],
    [13.6, -12.1, 2.3, 1.0, -0.14],
    [18.8, -14.9, 1.9, 0.95, 0.08],
  ].forEach(([px, pz, sx, sz, ry]) => {
    const p = new THREE.Mesh(track(new THREE.CircleGeometry(0.85, 14)), puddleMat);
    p.rotation.x = -Math.PI / 2;
    p.rotation.z = ry;
    p.position.set(px, ROAD_Y + 0.006, pz);
    p.scale.set(sx, sz, 1);
    p.visible = false;
    root.add(p);
    rainPuddles.push(p);
  });

  // Helper to build lightweight roadside low-poly NPCs (crossing pedestrians, Satpam, Abang Ojek)
  const buildRoadNpc = (opts: {
    shirt: number;
    pants: number;
    skin?: number;
    hat?: number;
    vest?: number;
    bag?: number;
  }) => {
    const g = new THREE.Group();
    const skinM = track(new THREE.MeshStandardMaterial({ color: opts.skin ?? 0xd8a880, roughness: 0.8 }));
    const shirtM = track(new THREE.MeshStandardMaterial({ color: opts.shirt, roughness: 0.85 }));
    const pantsM = track(new THREE.MeshStandardMaterial({ color: opts.pants, roughness: 0.9 }));
    const hairM = track(new THREE.MeshStandardMaterial({ color: 0x221c18, roughness: 0.92 }));
    addShadow(g, 0, 0, 0.52, 0.52, 0.016);
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.1, 0.62, 0);
    addBox(leftLeg, 0.14, 0.62, 0.15, pantsM, 0, -0.31, 0, true);
    g.add(leftLeg);
    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.1, 0.62, 0);
    addBox(rightLeg, 0.14, 0.62, 0.15, pantsM, 0, -0.31, 0, true);
    g.add(rightLeg);
    addBox(g, 0.38, 0.52, 0.22, shirtM, 0, 1.06, 0, true);
    if (opts.vest !== undefined) {
      const vestM = track(new THREE.MeshStandardMaterial({ color: opts.vest, roughness: 0.65 }));
      addBox(g, 0.4, 0.38, 0.24, vestM, 0, 1.04, 0);
    }
    if (opts.bag !== undefined) {
      const bagM = track(new THREE.MeshStandardMaterial({ color: opts.bag, roughness: 0.84 }));
      addBox(g, 0.26, 0.32, 0.12, bagM, 0, 1.08, -0.16);
    }
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.24, 1.22, 0);
    addBox(leftArm, 0.11, 0.42, 0.11, shirtM, 0, -0.16, 0);
    g.add(leftArm);
    const rightArm = new THREE.Group();
    rightArm.position.set(0.24, 1.22, 0);
    addBox(rightArm, 0.11, 0.42, 0.11, shirtM, 0, -0.16, 0);
    g.add(rightArm);
    addBox(g, 0.26, 0.26, 0.26, skinM, 0, 1.48, 0, true);
    addBox(g, 0.27, 0.1, 0.27, hairM, 0, 1.59, -0.01);
    if (opts.hat !== undefined) {
      const hatM = track(new THREE.MeshStandardMaterial({ color: opts.hat, roughness: 0.55 }));
      addBox(g, 0.29, 0.12, 0.3, hatM, 0, 1.62, 0.01);
      addBox(g, 0.3, 0.03, 0.34, hatM, 0, 1.58, 0.04);
    }
    return { root: g, leftLeg, rightLeg, leftArm, rightArm };
  };

  // Interactive Satpam / Penjaga Parkir right beside Pos Satpam
  const guardNpc = buildRoadNpc({
    shirt: 0x243b5e,
    pants: 0x1a2638,
    vest: 0xeb8c23,
    hat: 0x1c2f4a,
  });
  guardNpc.root.position.set(5.35, 0.06, -8.25);
  guardNpc.root.rotation.y = 0.22;
  root.add(guardNpc.root);
  const guardProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.15, 2.0, 1.15)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  guardProxy.position.set(0, 1.0, 0);
  guardNpc.root.add(guardProxy);
  tagClickable(guardProxy, 'parking_guard');

  // Interactive Abang Ojek standing at Pangkalan Ojek across the road
  const ojekNpc = buildRoadNpc({
    shirt: 0x287846,
    pants: 0x2d3238,
    vest: 0x1e5c35,
    hat: 0x216b3d,
  });
  ojekNpc.root.position.set(10.55, 0.06, -18.75);
  ojekNpc.root.rotation.y = 0.08;
  root.add(ojekNpc.root);
  const ojekProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.5, 2.15, 1.5)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  ojekProxy.position.set(0, 1.05, 0);
  ojekNpc.root.add(ojekProxy);
  tagClickable(ojekProxy, 'ojek_driver');

  // Active Zebra Cross pedestrians crossing between far sidewalk (-17.8) and station side (-9.6)
  interface CrossingWalker {
    npc: ReturnType<typeof buildRoadNpc>;
    active: boolean;
    dir: 1 | -1; // 1 = far(-Z) to station(+Z), -1 = station(+Z) to far(-Z)
    x: number;
    z: number;
    speed: number;
    phase: number;
    waitTimer: number;
  }
  const crossers: CrossingWalker[] = [
    {
      npc: buildRoadNpc({ shirt: 0xc95f44, pants: 0x333840, bag: 0x5c3e26 }),
      active: false,
      dir: 1,
      x: 7.45,
      z: -17.8,
      speed: 1.42,
      phase: 0.3,
      waitTimer: 3.5,
    },
    {
      npc: buildRoadNpc({ shirt: 0x4b77a3, pants: 0x2a2f36, hat: 0x28473c, bag: 0x394b5e }),
      active: false,
      dir: -1,
      x: 8.15,
      z: -9.6,
      speed: 1.32,
      phase: 2.1,
      waitTimer: 11.5,
    },
  ];
  const getCrosserGroundY = (z: number): number => {
    if (z <= -17.0) return 0.04;
    if (z < -16.7) {
      const t = (z - -17.0) / 0.3;
      return THREE.MathUtils.lerp(0.04, ROAD_Y + 0.002, t);
    }
    if (z > -10.3) {
      const t = Math.min(1, (z - -10.3) / 0.4);
      return THREE.MathUtils.lerp(ROAD_Y + 0.002, 0.015, t);
    }
    return ROAD_Y + 0.002;
  };
  crossers.forEach((cr) => {
    cr.npc.root.position.set(cr.x, getCrosserGroundY(cr.z), cr.z);
    cr.npc.root.visible = false;
    root.add(cr.npc.root);
  });

  // Ultra-lightweight pooled tire water spray particles (visible only when raining & !lowQualityMode)
  const sprayGeo = track(new THREE.BoxGeometry(0.11, 0.11, 0.11));
  const sprayMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xdbe8f0,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  );
  const sprayPool: Array<{
    mesh: THREE.Mesh;
    life: number;
    maxLife: number;
    vx: number;
    vy: number;
    vz: number;
  }> = [];
  for (let s = 0; s < 24; s += 1) {
    const sm = new THREE.Mesh(sprayGeo, sprayMat);
    sm.visible = false;
    root.add(sm);
    sprayPool.push({ mesh: sm, life: 0, maxLife: 0.45, vx: 0, vy: 0, vz: 0 });
  }
  let sprayCursor = 0;
  let sprayEmitAccum = 0;
  const spawnTireSpray = (x: number, y: number, z: number, dir: 1 | -1) => {
    const p = sprayPool[sprayCursor];
    sprayCursor = (sprayCursor + 1) % sprayPool.length;
    p.life = 0.001;
    p.maxLife = 0.32 + Math.random() * 0.18;
    p.vx = -dir * (1.2 + Math.random() * 1.4);
    p.vy = 0.75 + Math.random() * 0.9;
    p.vz = (Math.random() - 0.5) * 0.9;
    p.mesh.position.set(x, y, z);
    p.mesh.scale.setScalar(0.85);
    p.mesh.visible = true;
  };

  // ==================== 2. SEBERANG JALAN: RUKO, PANGKALAN OJEK & PAGAR WARGA ====================
  const terracottaRoofTex = track(createRoofTileTexture('#a84d35', '#76311f', maxAnisotropy));
  const terracottaMat = track(new THREE.MeshStandardMaterial({ map: terracottaRoofTex, roughness: 0.84 }));
  const tinBlueRoofMat = track(new THREE.MeshStandardMaterial({ color: 0x356488, roughness: 0.56, metalness: 0.35 }));
  const tinRedRoofMat = track(new THREE.MeshStandardMaterial({ color: 0x8f4335, roughness: 0.62, metalness: 0.32 }));
  const tinGrayRoofMat = track(new THREE.MeshStandardMaterial({ color: 0x5c686b, roughness: 0.58, metalness: 0.42 }));

  const shopWallCream = track(new THREE.MeshStandardMaterial({ color: 0xebe2d0, roughness: 0.9 }));
  const shopWallSage = track(new THREE.MeshStandardMaterial({ color: 0xc9d4c4, roughness: 0.9 }));
  const shopWallWarm = track(new THREE.MeshStandardMaterial({ color: 0xe3cfb4, roughness: 0.9 }));
  const rollingDoorMat = track(new THREE.MeshStandardMaterial({ color: 0x5e6e75, roughness: 0.52, metalness: 0.48 }));

  // Ruko 1: Warung Kelontong "Berkah"
  const shop1 = new THREE.Group();
  shop1.position.set(-8.6, 0.06, -21.2);
  root.add(shop1);
  addShadow(shop1, 0, 1.6, 6.2, 4.6, 0.01);
  addBox(shop1, 5.4, 3.6, 4.2, shopWallCream, 0, 1.8, 0, true, true);
  // Low plinth base
  addBox(shop1, 5.48, 0.45, 4.28, concreteMat, 0, 0.225, 0);
  // Terracotta pitched roof
  const s1Roof = new THREE.Mesh(track(new THREE.ConeGeometry(4.1, 1.5, 4)), terracottaMat);
  s1Roof.position.set(0, 4.3, 0);
  s1Roof.rotation.y = Math.PI / 4;
  s1Roof.scale.set(1.06, 1, 0.85);
  shop1.add(s1Roof);
  // Front awning
  const aw1Tex = track(createAwningStripeTexture('#2b7548', '#f0cf5b', maxAnisotropy));
  const aw1 = addBox(shop1, 5.2, 0.08, 1.45, track(new THREE.MeshStandardMaterial({ map: aw1Tex, roughness: 0.78 })), 0, 2.38, 2.65, true);
  aw1.rotation.x = 0.24;
  // Storefront glass + rolling door
  const s1WinMat = track(new THREE.MeshStandardMaterial({ color: 0x3b4d52, emissive: 0xffc873, emissiveIntensity: 0.06, roughness: 0.25 }));
  shopWindowMats.push(s1WinMat);
  addBox(shop1, 1.9, 1.6, 0.08, s1WinMat, -1.1, 1.35, 2.11);
  addBox(shop1, 1.8, 2.05, 0.08, rollingDoorMat, 1.25, 1.05, 2.11);
  // Stacked soda crates & green LPG cylinders detail
  addBox(shop1, 0.48, 0.42, 0.42, track(new THREE.MeshStandardMaterial({ color: 0xc2382c, roughness: 0.65 })), -2.15, 0.21, 2.42);
  [-1.6, -1.32].forEach((gx) => {
    const lpg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 8)), track(new THREE.MeshStandardMaterial({ color: 0x5ea84f, roughness: 0.45 })));
    lpg.position.set(gx, 0.17, 2.45);
    shop1.add(lpg);
  });
  const s1SignTex = track(createShopSignTexture('WARUNG BERKAH', 'KELONTONG · PULSA · AIR GALON', '#1f5a38', '#f0cf5b', '#fffaf0', maxAnisotropy));
  const s1Sign = new THREE.Mesh(track(new THREE.PlaneGeometry(4.4, 0.96)), track(new THREE.MeshStandardMaterial({ map: s1SignTex, roughness: 0.5 })));
  s1Sign.position.set(0, 3.05, 2.13);
  shop1.add(s1Sign);

  // Ruko 2: Fotokopi & ATK "Maju Jaya"
  const shop2 = new THREE.Group();
  shop2.position.set(-1.6, 0.06, -21.4);
  root.add(shop2);
  addShadow(shop2, 0, 1.6, 5.6, 4.4, 0.01);
  addBox(shop2, 5.0, 3.8, 4.0, shopWallSage, 0, 1.9, 0, true, true);
  addBox(shop2, 5.08, 0.45, 4.08, concreteMat, 0, 0.225, 0);
  const s2Roof = addBox(shop2, 5.5, 0.18, 4.6, tinGrayRoofMat, 0, 3.9, 0, true);
  s2Roof.rotation.x = 0.08;
  const aw2Tex = track(createAwningStripeTexture('#245a8a', '#f2f0eb', maxAnisotropy));
  const aw2 = addBox(shop2, 4.8, 0.08, 1.35, track(new THREE.MeshStandardMaterial({ map: aw2Tex, roughness: 0.78 })), 0, 2.42, 2.55, true);
  aw2.rotation.x = 0.22;
  const s2WinMat = track(new THREE.MeshStandardMaterial({ color: 0x3b4d52, emissive: 0xffe09c, emissiveIntensity: 0.08, roughness: 0.22 }));
  shopWindowMats.push(s2WinMat);
  addBox(shop2, 2.8, 1.75, 0.08, s2WinMat, -0.4, 1.42, 2.02);
  addBox(shop2, 1.15, 2.1, 0.08, rollingDoorMat, 1.55, 1.08, 2.02);
  const s2SignTex = track(createShopSignTexture('FOTOKOPI & ATK', 'PRINT · LAMINATING · MATERAI', '#1b476e', '#f5cb5c', '#ffffff', maxAnisotropy));
  const s2Sign = new THREE.Mesh(track(new THREE.PlaneGeometry(4.2, 0.92)), track(new THREE.MeshStandardMaterial({ map: s2SignTex, roughness: 0.48 })));
  s2Sign.position.set(0, 3.12, 2.03);
  shop2.add(s2Sign);

  // Ruko 3: Tambal Ban "Pak Joko"
  const shop3 = new THREE.Group();
  shop3.position.set(5.4, 0.06, -21.1);
  root.add(shop3);
  addShadow(shop3, 0, 1.5, 5.2, 4.2, 0.01);
  addBox(shop3, 4.6, 3.1, 3.8, shopWallWarm, 0, 1.55, 0, true, true);
  addBox(shop3, 4.68, 0.4, 3.88, concreteMat, 0, 0.2, 0);
  const s3Roof = addBox(shop3, 5.2, 0.14, 5.2, tinRedRoofMat, 0, 3.18, 0.45, true);
  s3Roof.rotation.x = 0.12;
  // Open workshop front bay dark interior backing
  addBox(shop3, 3.4, 2.1, 0.08, ditchDarkMat, 0, 1.1, 1.92);
  // Blue air compressor & stacked tires
  const compMat = track(new THREE.MeshStandardMaterial({ color: 0x2a6696, roughness: 0.42, metalness: 0.45 }));
  const compressor = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.18, 0.65, 10)), compMat);
  compressor.rotation.z = Math.PI / 2;
  compressor.position.set(-1.35, 0.26, 2.38);
  shop3.add(compressor);
  const tireMat = track(new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: 0.9 }));
  for (let t = 0; t < 3; t += 1) {
    const tire = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.09, 6, 12)), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(1.55, 0.09 + t * 0.16, 2.35);
    shop3.add(tire);
  }
  // Support poles for overhang
  [-2.2, 2.2].forEach((px) => {
    addBox(shop3, 0.08, 2.95, 0.08, darkSteelMat, px, 1.48, 2.68);
  });
  const s3SignTex = track(createShopSignTexture('TAMBAL BAN', 'TUBELESS · ANGIN · GANTI OLI', '#8a2b20', '#f7cf54', '#fff8eb', maxAnisotropy));
  const s3Sign = new THREE.Mesh(track(new THREE.PlaneGeometry(3.8, 0.88)), track(new THREE.MeshStandardMaterial({ map: s3SignTex, roughness: 0.5 })));
  s3Sign.position.set(0, 2.68, 2.75);
  shop3.add(s3Sign);

  // Pos Pangkalan Ojek Kecil (blue corrugated tin roof, wooden bench, 2 parked scooters)
  const ojekGroup = new THREE.Group();
  ojekGroup.position.set(11.6, 0.06, -19.8);
  root.add(ojekGroup);
  addShadow(ojekGroup, 0, 0, 3.8, 2.6, 0.01);
  const ojekRoof = addBox(ojekGroup, 3.4, 0.1, 2.3, tinBlueRoofMat, 0, 2.26, 0, true);
  ojekRoof.rotation.x = 0.1;
  [[-1.52, -0.95], [1.52, -0.95], [-1.52, 0.95], [1.52, 0.95]].forEach(([px, pz]) => {
    addBox(ojekGroup, 0.07, 2.25, 0.07, darkSteelMat, px, 1.12, pz, true);
  });
  // Bench
  addBox(ojekGroup, 2.4, 0.08, 0.45, woodMat, 0, 0.44, -0.45, true);
  addBox(ojekGroup, 0.08, 0.44, 0.4, woodMat, -1.0, 0.22, -0.45);
  addBox(ojekGroup, 0.08, 0.44, 0.4, woodMat, 1.0, 0.22, -0.45);
  const ojekSignTex = track(createShopSignTexture('PANGKALAN OJEK', 'STASIUN · ANTAR JEMPUT', '#1a4c75', '#f5cb54', '#ffffff', maxAnisotropy));
  const ojekSign = new THREE.Mesh(track(new THREE.PlaneGeometry(2.6, 0.62)), track(new THREE.MeshStandardMaterial({ map: ojekSignTex, roughness: 0.48 })));
  ojekSign.position.set(0, 2.02, 1.02);
  ojekGroup.add(ojekSign);

  // Small helper to build parked roadside scooters for the ojek stand
  const buildParkedScooter = (p: THREE.Object3D, x: number, z: number, colorHex: number, yaw: number) => {
    const m = new THREE.Group();
    m.position.set(x, 0, z);
    m.rotation.y = yaw;
    addShadow(m, 0, 0, 0.65, 1.45, 0.015);
    const bodyMat = track(new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.36, metalness: 0.35 }));
    const seatMat = track(new THREE.MeshStandardMaterial({ color: 0x1b1a18, roughness: 0.8 }));
    [-0.52, 0.52].forEach((wz) => {
      const w = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 10)), tireMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(0, 0.22, wz);
      m.add(w);
    });
    addBox(m, 0.3, 0.25, 0.68, bodyMat, 0, 0.42, -0.16, true);
    addBox(m, 0.28, 0.5, 0.16, bodyMat, 0, 0.58, 0.38, true);
    addBox(m, 0.25, 0.09, 0.52, seatMat, 0, 0.56, -0.18);
    addBox(m, 0.54, 0.045, 0.045, darkSteelMat, 0, 0.9, 0.34);
    p.add(m);
  };
  buildParkedScooter(ojekGroup, 2.15, 0.4, 0x26633e, 0.35);
  buildParkedScooter(ojekGroup, 3.05, 0.55, 0x992e29, -0.18);

  // Citizen brick/plaster & wire fence closing gaps across the far horizon
  const fenceWallMat = track(new THREE.MeshStandardMaterial({ color: 0xc2b9a8, roughness: 0.92 }));
  const addFenceSpan = (x1: number, x2: number, z: number) => {
    const len = Math.abs(x2 - x1);
    const cx = (x1 + x2) / 2;
    addBox(root, len, 0.95, 0.18, fenceWallMat, cx, 0.52, z);
    addBox(root, len, 0.06, 0.06, darkSteelMat, cx, 1.38, z);
    addBox(root, len, 0.04, 0.04, darkSteelMat, cx, 1.15, z);
    const posts = Math.max(2, Math.round(len / 2.2) + 1);
    for (let i = 0; i < posts; i += 1) {
      const px = THREE.MathUtils.lerp(x1, x2, i / (posts - 1));
      addBox(root, 0.24, 1.5, 0.24, concreteMat, px, 0.8, z);
    }
  };
  addFenceSpan(-26, -11.4, -20.2);
  addFenceSpan(-5.9, -4.1, -20.2);
  addFenceSpan(0.9, 3.1, -20.2);
  addFenceSpan(7.7, 9.8, -20.2);
  addFenceSpan(13.4, 26, -20.2);

  // ==================== 3. TIANG LISTRIK, KABEL, LAMPU JALAN, TONG SAMPAH & POHON ====================
  const poleXs = [-14.2, -3.2, 8.8, 20.5];
  const poleZ = -17.95;
  poleXs.forEach((px, idx) => {
    addShadow(root, px, poleZ, 0.65, 0.65, 0.068);
    // Concrete utility pole
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.16, 6.6, 8)), concreteMat);
    pole.position.set(px, 3.3, poleZ);
    pole.castShadow = true;
    root.add(pole);
    // Top crossarm
    addBox(root, 0.14, 0.12, 1.45, darkSteelMat, px, 6.05, poleZ);
    // Road-facing streetlamp bracket on first 3 poles
    if (idx < 3) {
      addBox(root, 0.07, 0.07, 1.25, darkSteelMat, px, 5.15, poleZ + 0.62);
      addBox(root, 0.42, 0.1, 0.28, darkSteelMat, px, 5.12, poleZ + 1.22);
      const bulbMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xf6eed6,
          emissive: 0xffc864,
          emissiveIntensity: 0.04,
          roughness: 0.22,
        }),
      );
      streetLampBulbMats.push(bulbMat);
      const bulb = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.06, 0.18)), bulbMat);
      bulb.position.set(px, 5.05, poleZ + 1.22);
      root.add(bulb);

      // Soft lightweight additive ground pool glow (visible dusk/night)
      const glowMat = track(
        new THREE.MeshBasicMaterial({
          color: 0xffcb78,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      );
      streetLampGlowMats.push(glowMat);
      const pool = new THREE.Mesh(track(new THREE.CircleGeometry(3.2, 18)), glowMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(px, ROAD_Y + 0.024, poleZ + 1.9);
      root.add(pool);

      if (idx < 2) {
        const pl = new THREE.PointLight(0xffcb78, 0.02, 12, 1.4);
        pl.position.set(px, 4.75, poleZ + 1.3);
        root.add(pl);
        streetLights.push(pl);
      }
    }

    // Sagging overhead electric wires to next pole
    if (idx < poleXs.length - 1) {
      const nx = poleXs[idx + 1];
      [-0.45, 0.45].forEach((zOff) => {
        const segs = 6;
        for (let s = 0; s < segs; s += 1) {
          const t0 = s / segs;
          const t1 = (s + 1) / segs;
          const ax = THREE.MathUtils.lerp(px, nx, t0);
          const ay = 6.02 - Math.sin(t0 * Math.PI) * 0.42;
          const bx = THREE.MathUtils.lerp(px, nx, t1);
          const by = 6.02 - Math.sin(t1 * Math.PI) * 0.42;
          const dx = bx - ax;
          const dy = by - ay;
          const len = Math.hypot(dx, dy);
          const wMesh = new THREE.Mesh(track(new THREE.BoxGeometry(len, 0.02, 0.02)), wireMat);
          wMesh.position.set((ax + bx) / 2, (ay + by) / 2, poleZ + zOff);
          wMesh.rotation.z = Math.atan2(dy, dx);
          root.add(wMesh);
        }
      });
    }
  });

  // Roadside trash bins on far sidewalk
  [-11.8, 2.5].forEach((bx) => {
    addShadow(root, bx, -17.6, 0.56, 0.56, 0.068);
    addBox(root, 0.4, 0.68, 0.38, track(new THREE.MeshStandardMaterial({ color: 0x2e6f40, roughness: 0.6 })), bx, 0.4, -17.6, true);
    addBox(root, 0.44, 0.09, 0.42, track(new THREE.MeshStandardMaterial({ color: 0x1c4a28, roughness: 0.5 })), bx, 0.78, -17.6);
  });

  // Shade trees & flanking horizon groves strictly OUTSIDE the road corridor (forming green side gates)
  const addRoadTree = (tx: number, tz: number, sc: number, idx: number, withShadow = false) => {
    // Hard safety guard: never place a tree inside the asphalt corridor or its safe buffer
    if (!isOutsideRoadCorridor(tx, tz, 2.0)) return;
    const t = new THREE.Group();
    t.position.set(tx, 0, tz);
    t.scale.setScalar(sc);
    if (withShadow) addShadow(t, 0, 0, 2.2, 2.2, 0.068);
    const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.25, 2.3, 8)), trunkMat);
    trunk.position.y = 1.15;
    trunk.castShadow = withShadow;
    t.add(trunk);
    const c1 = new THREE.Mesh(track(new THREE.DodecahedronGeometry(1.22, 0)), idx % 2 === 0 ? leafA : leafB);
    c1.position.set(0, 3.05, 0);
    c1.scale.set(1.18, 0.9, 1.12);
    t.add(c1);
    const c2 = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.84, 0)), idx % 2 === 0 ? leafB : leafA);
    c2.position.set(0.65, 2.7, 0.35);
    t.add(c2);
    const c3 = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.76, 0)), idx % 2 === 0 ? leafB : leafA);
    c3.position.set(-0.6, 2.8, -0.35);
    t.add(c3);
    if (withShadow) swayingCrowns.push({ obj: c1, phase: idx * 1.3 });
    root.add(t);
  };

  const roadTreeCoords: Array<[number, number, number, boolean]> = [
    // Far shoulder shade trees framing the shops (2.3–2.5m clear of road edge)
    [-12.8, getFarClearZ(-12.8, 2.3), 1.08, true],
    [-5.0, getFarClearZ(-5.0, 2.3), 1.02, false],
    [1.8, getFarClearZ(1.8, 2.4), 1.05, true],
    [16.2, getFarClearZ(16.2, 2.5), 1.18, false],
    // Left flanking horizon grove (keeps road centerline 100% open into fog)
    [-23.5, getFarClearZ(-23.5, 2.8), 1.38, false],
    [-29.0, getFarClearZ(-29.0, 3.3), 1.55, false],
    [-35.0, getFarClearZ(-35.0, 3.6), 1.68, false],
    [-41.5, getFarClearZ(-41.5, 3.9), 1.8, false],
    [-48.0, getFarClearZ(-48.0, 4.2), 1.9, false],
    [-26.5, getFarClearZ(-26.5, 7.2), 1.65, false],
    [-37.5, getFarClearZ(-37.5, 7.8), 1.85, false],
    [-23.5, getFrontClearZ(-23.5, 3.0), 1.35, false],
    [-29.5, getFrontClearZ(-29.5, 3.4), 1.52, false],
    [-35.5, getFrontClearZ(-35.5, 3.8), 1.65, false],
    [-42.0, getFrontClearZ(-42.0, 4.2), 1.78, false],
    [-48.5, getFrontClearZ(-48.5, 4.5), 1.85, false],
    // Right flanking horizon grove (keeps road centerline 100% open into fog)
    [23.5, getFarClearZ(23.5, 2.8), 1.38, false],
    [29.0, getFarClearZ(29.0, 3.3), 1.55, false],
    [35.0, getFarClearZ(35.0, 3.6), 1.68, false],
    [41.5, getFarClearZ(41.5, 3.9), 1.8, false],
    [48.0, getFarClearZ(48.0, 4.2), 1.9, false],
    [26.5, getFarClearZ(26.5, 7.2), 1.65, false],
    [37.5, getFarClearZ(37.5, 7.8), 1.85, false],
    [23.5, getFrontClearZ(23.5, 3.0), 1.35, false],
    [29.5, getFrontClearZ(29.5, 3.4), 1.52, false],
    [35.5, getFrontClearZ(35.5, 3.8), 1.65, false],
    [42.0, getFrontClearZ(42.0, 4.2), 1.78, false],
    [48.5, getFrontClearZ(48.5, 4.5), 1.85, false],
  ];
  roadTreeCoords.forEach(([tx, tz, sc, sh], idx) => addRoadTree(tx, tz, sc, idx, sh));

  // Low-poly roadside bushes positioned strictly on grass strips clear of asphalt & sidewalks
  const roadsideBushes: Array<[number, number]> = [
    [-19.0, getFarClearZ(-19.0, 2.1)],
    [-15.6, getFrontClearZ(-15.6, 2.4)],
    [-11.4, getFarClearZ(-11.4, 2.1)],
    [-12.6, getFrontClearZ(-12.6, 2.4)],
    [2.8, getFarClearZ(2.8, 2.1)],
    [13.8, getFrontClearZ(13.8, 2.4)],
    [18.2, getFarClearZ(18.2, 2.1)],
    [21.5, getFrontClearZ(21.5, 2.4)],
  ];
  roadsideBushes.forEach(([bx, bz], idx) => {
    if (!isOutsideRoadCorridor(bx, bz, 1.8)) return;
    const bush = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.45 + (idx % 2) * 0.14, 0)), bushMat);
    bush.position.set(bx, 0.34, bz);
    bush.scale.set(1.25, 0.78, 0.95);
    root.add(bush);
  });

  // ==================== 4. LALU LINTAS KENDARAAN LOW-POLY (OBJECT POOL) ====================
  const wheelMat = track(new THREE.MeshStandardMaterial({ color: 0x1e2124, roughness: 0.88 }));
  const rimMat = track(new THREE.MeshStandardMaterial({ color: 0xaab0b5, roughness: 0.35, metalness: 0.72 }));
  const windshieldMat = track(new THREE.MeshStandardMaterial({ color: 0x263b47, roughness: 0.18, metalness: 0.35 }));
  const beamGeo = track(new THREE.ConeGeometry(0.85, 3.6, 10, 1, true));
  beamGeo.rotateZ(Math.PI / 2);

  const createVehicleLights = () => {
    const headlightMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfff8dc,
        emissive: 0xffe49e,
        emissiveIntensity: 0.05,
        roughness: 0.2,
      }),
    );
    const taillightMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xb82c24,
        emissive: 0xff3b2f,
        emissiveIntensity: 0.08,
        roughness: 0.28,
      }),
    );
    const beamMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffe8a3,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.visible = false;
    return { headlightMat, taillightMat, beamMesh };
  };

  const buildPooledVehicle = (kind: RoadVehicleKind, colorHex: number, stripeHex: number): PooledVehicle => {
    const vRoot = new THREE.Group();
    vRoot.visible = false;
    root.add(vRoot);

    const bodyTilt = new THREE.Group();
    vRoot.add(bodyTilt);

    const bodyMat = track(new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.36, metalness: 0.28 }));
    const stripeMat = track(new THREE.MeshStandardMaterial({ color: stripeHex, roughness: 0.42, metalness: 0.18 }));
    const { headlightMat, taillightMat, beamMesh } = createVehicleLights();
    const wheelMeshes: THREE.Object3D[] = [];
    const shadowMeshes: THREE.Mesh[] = [];

    // Canonical vehicle forward axis is +X
    if (kind === 'motor') {
      const sh = addShadow(vRoot, 0, 0, 1.85, 0.72, 0.014);
      shadowMeshes.push(sh);
      [-0.56, 0.56].forEach((wx) => {
        const w = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 10)), wheelMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.24, 0);
        vRoot.add(w);
        wheelMeshes.push(w);
      });
      addBox(bodyTilt, 0.74, 0.28, 0.34, bodyMat, -0.16, 0.46, 0, true);
      addBox(bodyTilt, 0.22, 0.54, 0.32, bodyMat, 0.44, 0.62, 0, true);
      addBox(bodyTilt, 0.52, 0.1, 0.26, wheelMat, -0.18, 0.64, 0);
      addBox(bodyTilt, 0.05, 0.05, 0.56, darkSteelMat, 0.38, 0.92, 0);
      // Rider silhouette + helmet
      addBox(bodyTilt, 0.26, 0.46, 0.32, stripeMat, -0.14, 0.9, 0, true);
      const helmet = new THREE.Mesh(track(new THREE.SphereGeometry(0.15, 8, 6)), track(new THREE.MeshStandardMaterial({ color: 0xebe8e0, roughness: 0.32 })));
      helmet.position.set(-0.08, 1.28, 0);
      bodyTilt.add(helmet);
      // Lights
      addBox(bodyTilt, 0.06, 0.1, 0.14, headlightMat, 0.56, 0.74, 0);
      addBox(bodyTilt, 0.05, 0.08, 0.14, taillightMat, -0.56, 0.54, 0);
      beamMesh.position.set(2.25, 0.64, 0);
      beamMesh.scale.set(0.75, 0.5, 0.5);
      vRoot.add(beamMesh);
    } else if (kind === 'mobil') {
      const sh = addShadow(vRoot, 0, 0, 3.85, 1.85, 0.014);
      shadowMeshes.push(sh);
      const wPositions: Array<[number, number]> = [[-1.08, -0.78], [1.08, -0.78], [-1.08, 0.78], [1.08, 0.78]];
      wPositions.forEach(([wx, wz]) => {
        const wg = new THREE.Group();
        wg.position.set(wx, 0.3, wz);
        const tire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 12)), wheelMat);
        tire.rotation.x = Math.PI / 2;
        wg.add(tire);
        const rim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.16, 0.23, 8)), rimMat);
        rim.rotation.x = Math.PI / 2;
        wg.add(rim);
        vRoot.add(wg);
        wheelMeshes.push(wg);
      });
      // Compact hatchback chassis + cabin + bumpers
      addBox(bodyTilt, 3.45, 0.62, 1.56, bodyMat, 0, 0.64, 0, true);
      addBox(bodyTilt, 2.05, 0.56, 1.42, bodyMat, -0.22, 1.2, 0, true);
      addBox(bodyTilt, 1.88, 0.42, 1.45, windshieldMat, -0.2, 1.2, 0);
      addBox(bodyTilt, 0.12, 0.18, 1.6, darkSteelMat, 1.72, 0.4, 0);
      addBox(bodyTilt, 0.12, 0.18, 1.6, darkSteelMat, -1.72, 0.4, 0);
      // Headlights & taillights
      [-0.52, 0.52].forEach((lz) => {
        addBox(bodyTilt, 0.08, 0.14, 0.28, headlightMat, 1.74, 0.68, lz);
        addBox(bodyTilt, 0.08, 0.14, 0.26, taillightMat, -1.74, 0.68, lz);
      });
      beamMesh.position.set(3.45, 0.6, 0);
      beamMesh.scale.set(1, 0.72, 0.95);
      vRoot.add(beamMesh);
    } else {
      // Angkot lokal (boxy minivan with accent stripe & side windows)
      const sh = addShadow(vRoot, 0, 0, 4.1, 1.9, 0.014);
      shadowMeshes.push(sh);
      const wPositions: Array<[number, number]> = [[-1.16, -0.8], [1.16, -0.8], [-1.16, 0.8], [1.16, 0.8]];
      wPositions.forEach(([wx, wz]) => {
        const wg = new THREE.Group();
        wg.position.set(wx, 0.3, wz);
        const tire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 12)), wheelMat);
        tire.rotation.x = Math.PI / 2;
        wg.add(tire);
        const rim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.15, 0.23, 8)), rimMat);
        rim.rotation.x = Math.PI / 2;
        wg.add(rim);
        vRoot.add(wg);
        wheelMeshes.push(wg);
      });
      addBox(bodyTilt, 3.65, 1.48, 1.62, bodyMat, 0, 1.06, 0, true);
      addBox(bodyTilt, 3.69, 0.24, 1.65, stripeMat, 0, 0.84, 0);
      addBox(bodyTilt, 3.1, 0.48, 1.66, windshieldMat, -0.1, 1.4, 0);
      addBox(bodyTilt, 0.12, 0.48, 1.42, windshieldMat, 1.8, 1.4, 0);
      // Small roof route placard
      addBox(bodyTilt, 0.65, 0.18, 0.62, stripeMat, 0.9, 1.88, 0);
      [-0.55, 0.55].forEach((lz) => {
        addBox(bodyTilt, 0.08, 0.14, 0.26, headlightMat, 1.84, 0.64, lz);
        addBox(bodyTilt, 0.08, 0.16, 0.22, taillightMat, -1.84, 0.64, lz);
      });
      beamMesh.position.set(3.55, 0.58, 0);
      beamMesh.scale.set(1.05, 0.72, 1.0);
      vRoot.add(beamMesh);
    }

    return {
      kind,
      root: vRoot,
      active: false,
      laneDir: 1,
      x: -44,
      baseZ: -15.25,
      speed: 7,
      currentSpeed: 7,
      wheelMeshes,
      bodyTilt,
      headlightMat,
      taillightMat,
      beamMesh,
      soundFired: false,
      shadowMeshes,
    };
  };

  // Object pool: 2 motors, 2 compact cars, 2 local angkots
  const pool: PooledVehicle[] = [
    buildPooledVehicle('motor', 0x243b5e, 0x3b6e52),
    buildPooledVehicle('motor', 0x8c2d23, 0x454f58),
    buildPooledVehicle('mobil', 0xdcdad2, 0x333333),
    buildPooledVehicle('mobil', 0x9c362c, 0x222222),
    buildPooledVehicle('angkot', 0x2978a8, 0xf2c12e), // Classic blue-yellow angkot
    buildPooledVehicle('angkot', 0x35824f, 0xf08c2e), // Classic green-orange angkot
  ];

  let lowQualityMode = false;
  let lightsMode: OutdoorLightingMood = 'day';
  let currentWeather: WeatherType = 'cerah';
  let spawnTimer = 1.6;
  let soundCooldown = 0;

  const LANE_EAST_Z = -15.25; // Left lane for traffic traveling +X
  const LANE_WEST_Z = -11.95; // Left lane for traffic traveling -X
  const ZEBRA_X = 7.8;
  const SPAWN_X = 50;

  const applyLightsToVehicles = (mood: OutdoorLightingMood) => {
    lightsMode = mood;
    const isNight = mood === 'night';
    const isDusk = mood === 'dusk_overcast';
    const headI = isNight ? 2.4 : isDusk ? 1.35 : 0.05;
    const tailI = isNight ? 2.2 : isDusk ? 1.15 : 0.08;
    const beamOp = isNight ? 0.16 : isDusk ? 0.075 : 0;

    for (let i = 0; i < pool.length; i += 1) {
      const v = pool[i];
      v.headlightMat.emissiveIntensity = headI;
      v.taillightMat.emissiveIntensity = tailI;
      v.beamMesh.visible = beamOp > 0 && !lowQualityMode;
      const bm = v.beamMesh.material as THREE.MeshBasicMaterial;
      bm.opacity = beamOp;
    }
  };

  const applyLightingMood = (mood: OutdoorLightingMood) => {
    const isNight = mood === 'night';
    const isDusk = mood === 'dusk_overcast';

    streetLampBulbMats.forEach((m) => {
      m.emissiveIntensity = isNight ? 2.2 : isDusk ? 1.15 : 0.04;
    });
    streetLampGlowMats.forEach((m) => {
      m.opacity = isNight ? 0.18 : isDusk ? 0.07 : 0;
    });
    streetLights.forEach((l) => {
      l.intensity = isNight ? 2.8 : isDusk ? 1.25 : 0.02;
    });
    shopWindowMats.forEach((m) => {
      m.emissiveIntensity = isNight ? 1.15 : isDusk ? 0.55 : 0.06;
    });
    boothWindowGlowMats.forEach((m) => {
      m.emissiveIntensity = isNight ? 1.0 : isDusk ? 0.45 : 0.06;
    });

    applyLightsToVehicles(mood);
  };

  const applyWeather = (weather: WeatherType) => {
    currentWeather = weather;
    const isRain = weather === 'hujan';
    asphaltMat.color.setHex(isRain ? 0xb4bcc4 : 0xffffff);
    asphaltMat.roughness = isRain ? 0.28 : 0.88;
    asphaltMat.metalness = isRain ? 0.24 : 0.04;
    asphaltMat.needsUpdate = true;
    for (let i = 0; i < rainPuddles.length; i += 1) {
      rainPuddles[i].visible = isRain;
    }
    if (!isRain) {
      for (let i = 0; i < sprayPool.length; i += 1) {
        sprayPool[i].life = 0;
        sprayPool[i].mesh.visible = false;
      }
    }
  };

  const trySpawnVehicle = () => {
    const maxActive = lowQualityMode ? 2 : 4;
    const activeCount = pool.reduce((acc, v) => acc + (v.active ? 1 : 0), 0);
    if (activeCount >= maxActive) return;

    const inactive = pool.filter((v) => !v.active);
    if (inactive.length === 0) return;

    const candidate = inactive[Math.floor(Math.random() * inactive.length)];
    const laneDir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    const spawnX = laneDir === 1 ? -SPAWN_X : SPAWN_X;
    const baseZ = laneDir === 1 ? LANE_EAST_Z : LANE_WEST_Z;

    // Ensure safe headway from any existing vehicle in the same lane near spawn
    const blocked = pool.some(
      (v) => v.active && v.laneDir === laneDir && Math.abs(v.x - spawnX) < 16,
    );
    if (blocked) return;

    candidate.active = true;
    candidate.laneDir = laneDir;
    candidate.x = spawnX;
    candidate.baseZ = baseZ;
    candidate.soundFired = false;
    candidate.speed =
      candidate.kind === 'motor'
        ? 9.4 + Math.random() * 2.4
        : candidate.kind === 'mobil'
          ? 7.8 + Math.random() * 2.0
          : 6.4 + Math.random() * 1.4;
    candidate.currentSpeed = candidate.speed;
    candidate.root.position.set(spawnX, ROAD_Y + 0.01, baseZ);
    candidate.root.rotation.y = laneDir === 1 ? 0 : Math.PI;
    candidate.root.visible = true;
  };

  // Pre-seed 1 vehicle mid-road so scene feels immediately alive when stepping outside
  const seed = pool[4];
  seed.active = true;
  seed.laneDir = 1;
  seed.x = -14;
  seed.baseZ = LANE_EAST_Z;
  seed.speed = 6.8;
  seed.currentSpeed = 6.8;
  seed.root.position.set(-14, ROAD_Y + 0.01, LANE_EAST_Z);
  seed.root.rotation.y = 0;
  seed.root.visible = true;

  return {
    root,
    setLightingMood: applyLightingMood,
    setWeather: applyWeather,
    setLowQuality(isLow: boolean) {
      lowQualityMode = isLow;
      for (let i = 0; i < pool.length; i += 1) {
        const v = pool[i];
        v.root.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj !== v.beamMesh) {
            obj.castShadow = !isLow;
          }
        });
      }
      if (isLow) {
        warningPointLight.intensity = 0;
        for (let i = 0; i < sprayPool.length; i += 1) {
          sprayPool[i].life = 0;
          sprayPool[i].mesh.visible = false;
        }
      }
      applyLightsToVehicles(lightsMode);
    },
    update(dt: number, elapsed: number, onVehiclePass?: (kind: RoadVehicleKind) => void) {
      // Gentle roadside canopy sway
      for (let i = 0; i < swayingCrowns.length; i += 1) {
        const c = swayingCrowns[i];
        c.obj.rotation.z = Math.sin(elapsed * 0.85 + c.phase) * 0.032;
      }

      // Gentle idle breathing for Satpam & Abang Ojek
      guardNpc.root.position.y = 0.06 + Math.sin(elapsed * 1.9) * 0.012;
      ojekNpc.root.position.y = 0.06 + Math.sin(elapsed * 1.7 + 1.4) * 0.012;

      // Flashing yellow warning light near zebra cross (brighter & faster dusk/night/rain)
      const isAlertMood =
        lightsMode === 'night' || lightsMode === 'dusk_overcast' || currentWeather === 'hujan' || currentWeather === 'mendung';
      const blinkRate = isAlertMood ? 2.1 : 1.15;
      const blinkOn = Math.sin(elapsed * Math.PI * 2 * blinkRate) > 0;
      warningBulbMat.emissiveIntensity = blinkOn ? (isAlertMood ? 2.8 : 1.1) : 0.12;
      warningHaloMat.opacity = blinkOn ? (isAlertMood ? 0.24 : 0.06) : 0.0;
      warningHalo.visible = blinkOn;
      warningPointLight.intensity =
        !lowQualityMode && blinkOn && isAlertMood ? 1.85 : 0;

      // Update zebra cross pedestrians & check if anyone is on or stepping onto the crossing
      let pedestrianOnCross = false;
      for (let c = 0; c < crossers.length; c += 1) {
        const cr = crossers[c];
        if (!cr.active) {
          cr.waitTimer -= dt;
          if (cr.waitTimer <= 0) {
            // Alternate crossing direction cleanly
            cr.dir = cr.dir === 1 ? -1 : 1;
            cr.z = cr.dir === 1 ? -17.75 : -9.65;
            cr.npc.root.position.set(cr.x, getCrosserGroundY(cr.z), cr.z);
            cr.npc.root.rotation.y = cr.dir === 1 ? 0 : Math.PI;
            cr.npc.root.visible = true;
            cr.active = true;
          }
          continue;
        }
        cr.z += cr.dir * cr.speed * dt;
        cr.npc.root.position.set(cr.x, getCrosserGroundY(cr.z), cr.z);
        const stride = Math.sin(elapsed * 6.5 + cr.phase) * 0.44;
        cr.npc.leftLeg.rotation.x = stride;
        cr.npc.rightLeg.rotation.x = -stride;
        cr.npc.leftArm.rotation.x = -stride * 0.65;
        cr.npc.rightArm.rotation.x = stride * 0.65;
        if (cr.z >= -17.15 && cr.z <= -10.15) {
          pedestrianOnCross = true;
        }
        if ((cr.dir === 1 && cr.z > -9.4) || (cr.dir === -1 && cr.z < -18.0)) {
          cr.active = false;
          cr.npc.root.visible = false;
          cr.waitTimer = 10 + Math.random() * 14;
        }
      }

      if (soundCooldown > 0) soundCooldown = Math.max(0, soundCooldown - dt);

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        trySpawnVehicle();
        spawnTimer = lowQualityMode ? 4.8 + Math.random() * 3.8 : 2.6 + Math.random() * 2.8;
      }

      const isNight = lightsMode === 'night';
      const isDusk = lightsMode === 'dusk_overcast';
      const baseTailI = isNight ? 2.2 : isDusk ? 1.15 : 0.08;
      sprayEmitAccum += dt;
      const allowSpray = currentWeather === 'hujan' && !lowQualityMode;

      for (let i = 0; i < pool.length; i += 1) {
        const v = pool[i];
        if (!v.active) continue;

        let targetSpeed = v.speed;
        // 1. Yield to active pedestrian on zebra cross (x = 7.8)
        if (pedestrianOnCross) {
          const distToCross = v.laneDir === 1 ? ZEBRA_X - v.x : v.x - ZEBRA_X;
          if (distToCross > 2.2 && distToCross < 7.6) {
            targetSpeed = 0;
          } else if (distToCross >= 7.6 && distToCross < 11.5) {
            targetSpeed = Math.min(targetSpeed, v.speed * 0.42);
          }
        }
        // 2. Maintain safe headway behind any vehicle ahead in the same lane
        for (let j = 0; j < pool.length; j += 1) {
          if (i === j) continue;
          const other = pool[j];
          if (!other.active || other.laneDir !== v.laneDir) continue;
          const aheadDist = v.laneDir === 1 ? other.x - v.x : v.x - other.x;
          if (aheadDist > 0 && aheadDist < 6.4) {
            targetSpeed = Math.min(targetSpeed, aheadDist < 4.9 ? 0 : other.currentSpeed * 0.85);
          }
        }

        const rate = targetSpeed < v.currentSpeed ? 6.5 : 3.2;
        v.currentSpeed = THREE.MathUtils.damp(v.currentSpeed, targetSpeed, rate, dt);
        const isBraking = targetSpeed < v.speed * 0.65;
        v.taillightMat.emissiveIntensity = isBraking ? Math.max(baseTailI, 2.4) : baseTailI;

        v.x += v.laneDir * v.currentSpeed * dt;
        // Gently follow the outer curve & slight hill rise beyond |x| > 26
        let extraZ = 0;
        let extraY = 0;
        let extraRotY = 0;
        const absX = Math.abs(v.x);
        if (absX > STRAIGHT_HALF_LEN) {
          const dist = absX - STRAIGHT_HALF_LEN;
          const rampSign = v.x >= 0 ? 1 : -1;
          extraZ = -Math.tan(RAMP_YAW) * dist;
          extraY = (dist / Math.cos(RAMP_YAW)) * Math.sin(RAMP_SLOPE);
          extraRotY = rampSign * RAMP_YAW;
        }
        v.root.position.set(v.x, ROAD_Y + 0.01 + extraY, v.baseZ + extraZ);
        v.root.rotation.y = (v.laneDir === 1 ? 0 : Math.PI) + extraRotY;
        v.bodyTilt.position.y = Math.sin(elapsed * 16 + i) * (v.currentSpeed > 1 ? 0.008 : 0.002);

        for (let w = 0; w < v.wheelMeshes.length; w += 1) {
          v.wheelMeshes[w].rotation.z -= v.currentSpeed * dt * 2.8;
        }

        if (allowSpray && sprayEmitAccum > 0.055 && v.currentSpeed > 2.2 && absX < 28) {
          const wheelZOff = v.kind === 'motor' ? 0 : 0.72;
          spawnTireSpray(v.x - v.laneDir * 1.15, ROAD_Y + 0.12, v.baseZ + (Math.random() < 0.5 ? -wheelZOff : wheelZOff), v.laneDir);
        }

        if (!v.soundFired && soundCooldown <= 0 && Math.abs(v.x) < 1.8 && v.currentSpeed > 1.5) {
          v.soundFired = true;
          soundCooldown = 2.6;
          onVehiclePass?.(v.kind);
        }

        if (absX > SPAWN_X + 3) {
          v.active = false;
          v.root.visible = false;
        }
      }
      if (sprayEmitAccum > 0.055) sprayEmitAccum = 0;

      // Animate pooled rain tire spray droplets
      if (allowSpray) {
        for (let s = 0; s < sprayPool.length; s += 1) {
          const p = sprayPool[s];
          if (p.life <= 0) continue;
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.life = 0;
            p.mesh.visible = false;
            continue;
          }
          p.vy -= 4.2 * dt;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y = Math.max(ROAD_Y + 0.04, p.mesh.position.y + p.vy * dt);
          p.mesh.position.z += p.vz * dt;
          const sc = (1 - p.life / p.maxLife) * 1.1;
          p.mesh.scale.setScalar(Math.max(0.05, sc));
        }
      }
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
