import * as THREE from 'three';
import type {
  DeskTrinketId,
  DeskTrinketState,
  InteractiveTarget,
  PhotoSnapshot,
} from '../types/game';
import { getSharedContactShadowTexture } from './textures';

export interface DeskTrinketRefs {
  group: THREE.Group;
  slotClickables: THREE.Object3D[];
  setEquippedTrinket: (
    trinketId: DeskTrinketId | null,
    state?: DeskTrinketState,
    albumPhotos?: PhotoSnapshot[],
  ) => void;
  setArrangeHighlight: (visible: boolean, selected: boolean) => void;
  triggerInteraction: (trinketId?: DeskTrinketId | null) => void;
  getEquippedId: () => DeskTrinketId | null;
  updateAnimations: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

function drawPolaroidCanvas(
  photoUrl: string | undefined,
  caption: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 300;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fbf9f4';
  ctx.fillRect(0, 0, 256, 300);
  ctx.strokeStyle = '#e5dfd2';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 296);

  // Photo frame viewport
  ctx.fillStyle = '#213028';
  ctx.fillRect(18, 18, 220, 210);

  if (photoUrl && photoUrl.startsWith('data:image')) {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 18, 18, 220, 210);
      tex.needsUpdate = true;
    };
    img.src = photoUrl;
  } else {
    // Procedural cozy landscape illustration
    const grad = ctx.createLinearGradient(18, 18, 18, 228);
    grad.addColorStop(0, '#f97316');
    grad.addColorStop(0.55, '#facc15');
    grad.addColorStop(1, '#064e3b');
    ctx.fillStyle = grad;
    ctx.fillRect(18, 18, 220, 210);

    // Warm sun
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(80, 85, 24, 0, Math.PI * 2);
    ctx.fill();

    // Mountain silhouettes
    ctx.fillStyle = '#1e3a2f';
    ctx.beginPath();
    ctx.moveTo(18, 205);
    ctx.lineTo(85, 128);
    ctx.lineTo(150, 182);
    ctx.lineTo(238, 115);
    ctx.lineTo(238, 228);
    ctx.lineTo(18, 228);
    ctx.closePath();
    ctx.fill();

    // Train track & silhouette
    ctx.fillStyle = '#0f1715';
    ctx.fillRect(18, 206, 220, 7);
    ctx.fillRect(115, 192, 44, 15);
    ctx.fillRect(146, 184, 8, 8);
  }

  // Handwritten style caption
  ctx.fillStyle = '#374151';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(caption || 'Stasiun Kita', 128, 268);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildDeskTrinkets(
  tagClickable: (obj: THREE.Object3D, target: InteractiveTarget) => void,
  options?: { slotId?: string; onStateChange?: (state: DeskTrinketState) => void },
): DeskTrinketRefs {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const group = new THREE.Group();
  const slotId = options?.slotId;
  let currentTrinketId: DeskTrinketId | null = null;
  let arrangeVisible = false;
  let arrangeSelected = false;
  let currentState: DeskTrinketState = {
    diffuserActive: false,
    neonActive: false,
    piggySavings: 0,
    candyCount: 5,
    polaroidPhotoIndex: 0,
  };
  let currentPhotos: PhotoSnapshot[] = [];
  let interactionTimer = 0;

  // 1. Coaster Base Plate (Woven coaster mat — hidden when slot is empty)
  const coasterMat = track(new THREE.MeshStandardMaterial({ color: 0xd7cbb7, roughness: 0.9 }));
  const coaster = new THREE.Mesh(track(new THREE.CylinderGeometry(0.088, 0.092, 0.006, 20)), coasterMat);
  coaster.position.y = 0.003;
  coaster.receiveShadow = true;
  coaster.visible = !slotId;
  group.add(coaster);

  // Soft contact shadow directly underneath trinket coaster (uses shared cached CanvasTexture)
  const trinketShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: getSharedContactShadowTexture(),
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const trinketShadow = new THREE.Mesh(track(new THREE.PlaneGeometry(0.24, 0.24)), trinketShadowMat);
  trinketShadow.rotation.x = -Math.PI / 2;
  trinketShadow.position.y = 0.002;
  trinketShadow.visible = !slotId;
  trinketShadow.renderOrder = 1;
  group.add(trinketShadow);

  // Arrange-mode slot indicator pad & emissive ring (only visible in Mode Tata Meja)
  const slotPadMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdff5e6,
      emissive: 0x7fdca5,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.38,
      roughness: 0.5,
      depthWrite: false,
    }),
  );
  const slotPad = new THREE.Mesh(track(new THREE.CylinderGeometry(0.098, 0.1, 0.005, 22)), slotPadMat);
  slotPad.position.y = 0.005;
  slotPad.visible = false;
  group.add(slotPad);

  const slotRingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf7efd8,
      emissive: 0x9ce5bf,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.85,
      roughness: 0.4,
      depthWrite: false,
    }),
  );
  const slotRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.102, 0.007, 8, 28)), slotRingMat);
  slotRing.rotation.x = Math.PI / 2;
  slotRing.position.y = 0.008;
  slotRing.visible = false;
  group.add(slotRing);

  // Hitbox Proxy (visible=false works cleanly with raycaster? Set transparent opacity 0 to guarantee hits)
  const hitboxProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 0.26, 0.22)),
    track(
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    ),
  );
  hitboxProxy.position.y = 0.11;
  if (slotId) {
    hitboxProxy.userData.deskSlotId = slotId;
    slotPad.userData.deskSlotId = slotId;
    slotRing.userData.deskSlotId = slotId;
  } else {
    tagClickable(hitboxProxy, 'desk_trinket');
  }
  group.add(hitboxProxy);
  const slotClickables: THREE.Object3D[] = [hitboxProxy, slotPad, slotRing];

  // Subgroups map for all 11 trinkets
  const trinketMeshes = new Map<DeskTrinketId, THREE.Group>();

  // ==================== 1. KUCING HOKI (MANEKI-NEKO) ====================
  const manekiGroup = new THREE.Group();
  manekiGroup.visible = false;
  group.add(manekiGroup);
  trinketMeshes.set('trinket_maneki', manekiGroup);

  const manekiBodyMat = track(new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.4 }));
  const manekiRedMat = track(new THREE.MeshStandardMaterial({ color: 0xd63d33, roughness: 0.6 }));
  const manekiGoldMat = track(new THREE.MeshStandardMaterial({ color: 0xe5b238, roughness: 0.35, metalness: 0.6 }));

  const manekiBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.052, 0.09, 14)), manekiBodyMat);
  manekiBody.position.y = 0.051;
  manekiBody.castShadow = true;
  manekiGroup.add(manekiBody);

  const manekiBib = new THREE.Mesh(track(new THREE.CylinderGeometry(0.044, 0.046, 0.015, 14)), manekiRedMat);
  manekiBib.position.y = 0.082;
  manekiGroup.add(manekiBib);

  const manekiBell = new THREE.Mesh(track(new THREE.SphereGeometry(0.009, 8, 8)), manekiGoldMat);
  manekiBell.position.set(0, 0.076, 0.043);
  manekiGroup.add(manekiBell);

  const manekiCoin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.005, 10)), manekiGoldMat);
  manekiCoin.rotation.x = Math.PI / 2;
  manekiCoin.position.set(0, 0.045, 0.045);
  manekiGroup.add(manekiCoin);

  const manekiHead = new THREE.Group();
  manekiHead.position.set(0, 0.106, 0);
  manekiGroup.add(manekiHead);

  const headMesh = new THREE.Mesh(track(new THREE.SphereGeometry(0.038, 12, 10)), manekiBodyMat);
  headMesh.castShadow = true;
  manekiHead.add(headMesh);

  // Left & right cat ears
  [-0.024, 0.024].forEach((ex) => {
    const ear = new THREE.Mesh(track(new THREE.ConeGeometry(0.012, 0.02, 6)), manekiRedMat);
    ear.position.set(ex, 0.036, 0);
    ear.rotation.z = ex > 0 ? -0.25 : 0.25;
    manekiHead.add(ear);
  });

  // Waving left arm
  const manekiArmPivot = new THREE.Group();
  manekiArmPivot.position.set(0.042, 0.078, 0.01);
  manekiGroup.add(manekiArmPivot);

  const armMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.016, 0.046, 0.016)), manekiBodyMat);
  armMesh.position.set(0.008, 0.018, 0.01);
  armMesh.rotation.z = -0.32;
  manekiArmPivot.add(armMesh);
  const paw = new THREE.Mesh(track(new THREE.SphereGeometry(0.011, 8, 8)), manekiBodyMat);
  paw.position.set(0.016, 0.038, 0.01);
  manekiArmPivot.add(paw);

  // ==================== 2. POT SUKULEN PASTEL MINI ====================
  const plantGroup = new THREE.Group();
  plantGroup.visible = false;
  group.add(plantGroup);
  trinketMeshes.set('trinket_plant', plantGroup);

  const potMat = track(new THREE.MeshStandardMaterial({ color: 0xc87b64, roughness: 0.85 }));
  const soilMat = track(new THREE.MeshStandardMaterial({ color: 0x3d2b1f, roughness: 0.95 }));
  const leafMat = track(new THREE.MeshStandardMaterial({ color: 0x4d9669, roughness: 0.72 }));
  const leafAccentMat = track(new THREE.MeshStandardMaterial({ color: 0x6dbf8d, roughness: 0.68 }));

  const potMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.034, 0.065, 12)), potMat);
  potMesh.position.y = 0.038;
  potMesh.castShadow = true;
  plantGroup.add(potMesh);

  const soilMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.044, 0.044, 0.008, 12)), soilMat);
  soilMesh.position.y = 0.068;
  plantGroup.add(soilMesh);

  const plantLeavesGroup = new THREE.Group();
  plantLeavesGroup.position.set(0, 0.072, 0);
  plantGroup.add(plantLeavesGroup);

  for (let i = 0; i < 6; i += 1) {
    const angle = (i * Math.PI) / 3;
    const leaf = new THREE.Mesh(track(new THREE.ConeGeometry(0.016, 0.052, 6)), i % 2 === 0 ? leafMat : leafAccentMat);
    leaf.rotation.z = 0.55;
    leaf.rotation.y = angle;
    leaf.position.set(Math.cos(angle) * 0.018, 0.016, Math.sin(angle) * 0.018);
    leaf.castShadow = true;
    plantLeavesGroup.add(leaf);
  }
  const centerSprout = new THREE.Mesh(track(new THREE.ConeGeometry(0.012, 0.042, 6)), leafAccentMat);
  centerSprout.position.y = 0.024;
  plantLeavesGroup.add(centerSprout);

  // ==================== 3. BINGKAI FOTO POLAROID ====================
  const polaroidGroup = new THREE.Group();
  polaroidGroup.visible = false;
  group.add(polaroidGroup);
  trinketMeshes.set('trinket_polaroid', polaroidGroup);

  const easelWoodMat = track(new THREE.MeshStandardMaterial({ color: 0x6e472a, roughness: 0.75 }));
  // Mini easel tripod
  const easelLegA = new THREE.Mesh(track(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6)), easelWoodMat);
  easelLegA.position.set(-0.035, 0.075, 0);
  easelLegA.rotation.z = -0.18;
  polaroidGroup.add(easelLegA);
  const easelLegB = new THREE.Mesh(track(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6)), easelWoodMat);
  easelLegB.position.set(0.035, 0.075, 0);
  easelLegB.rotation.z = 0.18;
  polaroidGroup.add(easelLegB);
  const easelBackLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6)), easelWoodMat);
  easelBackLeg.position.set(0, 0.07, -0.042);
  easelBackLeg.rotation.x = 0.32;
  polaroidGroup.add(easelBackLeg);

  let polaroidTex = track(drawPolaroidCanvas(undefined, 'Stasiun Kita'));
  const polaroidMat = track(new THREE.MeshStandardMaterial({ map: polaroidTex, roughness: 0.45 }));
  const polaroidCard = new THREE.Mesh(track(new THREE.BoxGeometry(0.095, 0.115, 0.004)), polaroidMat);
  polaroidCard.position.set(0, 0.082, 0.012);
  polaroidCard.rotation.x = -0.15;
  polaroidCard.castShadow = true;
  polaroidGroup.add(polaroidCard);

  // ==================== 4. MINIATUR SEMBOYAN / PLANG STASIUN ====================
  const signalGroup = new THREE.Group();
  signalGroup.visible = false;
  group.add(signalGroup);
  trinketMeshes.set('trinket_signal', signalGroup);

  const signalBaseMat = track(new THREE.MeshStandardMaterial({ color: 0x1f2422, roughness: 0.8, metalness: 0.5 }));
  const signalPoleMat = track(new THREE.MeshStandardMaterial({ color: 0x4b5550, roughness: 0.4, metalness: 0.7 }));
  const signalArmMat = track(new THREE.MeshStandardMaterial({ color: 0xd63228, roughness: 0.4 }));
  const signalWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf3f4f6, roughness: 0.4 }));
  const signalLensGreen = track(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.2, metalness: 0.1 }));
  const signalLensRed = track(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2, metalness: 0.1 }));

  const signalBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.048, 0.012, 12)), signalBaseMat);
  signalBase.position.y = 0.012;
  signalGroup.add(signalBase);

  const signalMastPivot = new THREE.Group();
  signalGroup.add(signalMastPivot);

  const signalPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.006, 0.007, 0.16, 8)), signalPoleMat);
  signalPole.position.y = 0.086;
  signalPole.castShadow = true;
  signalMastPivot.add(signalPole);

  const semaphoreArmPivot = new THREE.Group();
  semaphoreArmPivot.position.set(0, 0.145, 0.006);
  signalMastPivot.add(semaphoreArmPivot);

  const semaBlade = new THREE.Mesh(track(new THREE.BoxGeometry(0.074, 0.018, 0.004)), signalArmMat);
  semaBlade.position.x = 0.035;
  semaphoreArmPivot.add(semaBlade);
  const semaStripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.018, 0.0185, 0.005)), signalWhiteMat);
  semaStripe.position.x = 0.024;
  semaphoreArmPivot.add(semaStripe);

  const lensG = new THREE.Mesh(track(new THREE.SphereGeometry(0.007, 8, 8)), signalLensGreen);
  lensG.position.set(-0.008, 0.008, 0.004);
  semaphoreArmPivot.add(lensG);
  const lensR = new THREE.Mesh(track(new THREE.SphereGeometry(0.007, 8, 8)), signalLensRed);
  lensR.position.set(-0.008, -0.008, 0.004);
  semaphoreArmPivot.add(lensR);

  // ==================== 5. CELENGAN KOIN AYAM JAGO ====================
  const piggyGroup = new THREE.Group();
  piggyGroup.visible = false;
  group.add(piggyGroup);
  trinketMeshes.set('trinket_piggy', piggyGroup);

  const roosterBodyMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }));
  const roosterCombMat = track(new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.6 }));
  const roosterBeakMat = track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));
  const roosterFeatherMat = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 }));
  const roosterTailMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }));

  const roosterBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.046, 12, 10)), roosterBodyMat);
  roosterBody.scale.set(1.15, 0.95, 0.85);
  roosterBody.position.y = 0.052;
  roosterBody.castShadow = true;
  piggyGroup.add(roosterBody);

  const roosterComb = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 0.024, 0.038)), roosterCombMat);
  roosterComb.position.set(0, 0.098, 0.014);
  roosterComb.rotation.x = -0.22;
  piggyGroup.add(roosterComb);

  const roosterBeak = new THREE.Mesh(track(new THREE.ConeGeometry(0.009, 0.02, 6)), roosterBeakMat);
  roosterBeak.position.set(0, 0.064, 0.052);
  roosterBeak.rotation.x = Math.PI / 2;
  piggyGroup.add(roosterBeak);

  // Decorative side feathers
  [-0.04, 0.04].forEach((wx) => {
    const wing = new THREE.Mesh(track(new THREE.BoxGeometry(0.004, 0.024, 0.042)), roosterFeatherMat);
    wing.position.set(wx, 0.05, -0.005);
    wing.rotation.z = wx > 0 ? 0.2 : -0.2;
    piggyGroup.add(wing);
  });

  const roosterTail = new THREE.Mesh(track(new THREE.BoxGeometry(0.008, 0.042, 0.028)), roosterTailMat);
  roosterTail.position.set(0, 0.072, -0.044);
  roosterTail.rotation.x = 0.45;
  piggyGroup.add(roosterTail);

  // Coin slot on back
  const coinSlot = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.004, 0.002, 0.024)),
    track(new THREE.MeshBasicMaterial({ color: 0x111827 })),
  );
  coinSlot.position.set(0, 0.096, -0.006);
  piggyGroup.add(coinSlot);

  // ==================== 6. KIPAS TANGAN ANYAMAN BAMBU ====================
  const fanGroup = new THREE.Group();
  fanGroup.visible = false;
  group.add(fanGroup);
  trinketMeshes.set('trinket_fan', fanGroup);

  const fanBambooMat = track(new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.85 }));
  const fanHandleMat = track(new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.7 }));

  // Small bamboo fan stand
  const fanStand = new THREE.Mesh(track(new THREE.BoxGeometry(0.064, 0.016, 0.038)), fanHandleMat);
  fanStand.position.y = 0.01;
  fanGroup.add(fanStand);

  const fanPivot = new THREE.Group();
  fanPivot.position.set(0, 0.014, 0);
  fanGroup.add(fanPivot);

  const fanHandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6)), fanHandleMat);
  fanHandle.position.y = 0.065;
  fanPivot.add(fanHandle);

  const fanBlade = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.048, 0.004, 16)), fanBambooMat);
  fanBlade.position.set(0, 0.115, 0.002);
  fanBlade.rotation.x = -0.15;
  fanBlade.castShadow = true;
  fanPivot.add(fanBlade);

  // ==================== 7. SNOW GLOBE STASIUN UAP ====================
  const snowglobeGroup = new THREE.Group();
  snowglobeGroup.visible = false;
  group.add(snowglobeGroup);
  trinketMeshes.set('trinket_snowglobe', snowglobeGroup);

  const globeBaseMat = track(new THREE.MeshStandardMaterial({ color: 0x3d271d, roughness: 0.6 }));
  const globeGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.42,
    }),
  );
  const globeLocoMat = track(new THREE.MeshStandardMaterial({ color: 0x1e3a2f, roughness: 0.45 }));
  const globeGoldMat = track(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35 }));

  const globeBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.052, 0.058, 0.022, 16)), globeBaseMat);
  globeBase.position.y = 0.014;
  globeBase.castShadow = true;
  snowglobeGroup.add(globeBase);

  const globeDome = new THREE.Mesh(track(new THREE.SphereGeometry(0.056, 16, 14)), globeGlassMat);
  globeDome.position.y = 0.072;
  snowglobeGroup.add(globeDome);

  // Mini steam train inside globe
  const miniLocoBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.042, 0.022, 0.024)), globeLocoMat);
  miniLocoBody.position.set(0, 0.038, 0);
  snowglobeGroup.add(miniLocoBody);
  const miniChimney = new THREE.Mesh(track(new THREE.CylinderGeometry(0.004, 0.004, 0.016, 6)), globeGoldMat);
  miniChimney.position.set(0.014, 0.053, 0);
  snowglobeGroup.add(miniChimney);

  // Snow / glitter flakes inside
  const snowParticles: THREE.Mesh[] = [];
  const snowMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
  for (let i = 0; i < 14; i += 1) {
    const flake = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.0035, 0)), snowMat);
    flake.position.set(
      (Math.random() - 0.5) * 0.06,
      0.032 + Math.random() * 0.055,
      (Math.random() - 0.5) * 0.06,
    );
    snowParticles.push(flake);
    snowglobeGroup.add(flake);
  }

  // ==================== 8. DIFFUSER AROMATERAPI MINI ====================
  const diffuserGroup = new THREE.Group();
  diffuserGroup.visible = false;
  group.add(diffuserGroup);
  trinketMeshes.set('trinket_diffuser', diffuserGroup);

  const diffuserBodyMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 }));
  const diffuserGoldMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.7 }));
  const diffuserLedMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.3 }),
  );

  const diffuserCylinder = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.044, 0.088, 14)), diffuserBodyMat);
  diffuserCylinder.position.y = 0.048;
  diffuserCylinder.castShadow = true;
  diffuserGroup.add(diffuserCylinder);

  const diffuserRing = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0445, 0.0445, 0.008, 14)), diffuserGoldMat);
  diffuserRing.position.y = 0.072;
  diffuserGroup.add(diffuserRing);

  const diffuserTopNozzle = new THREE.Mesh(track(new THREE.ConeGeometry(0.018, 0.018, 10)), diffuserLedMat);
  diffuserTopNozzle.position.y = 0.096;
  diffuserGroup.add(diffuserTopNozzle);

  // Steaming vapor puffs
  const diffuserSteamGroup = new THREE.Group();
  diffuserSteamGroup.position.set(0, 0.102, 0);
  diffuserGroup.add(diffuserSteamGroup);

  const vaporMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }));
  const vaporPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const puff = new THREE.Mesh(track(new THREE.SphereGeometry(0.009, 8, 8)), vaporMat);
    puff.position.y = i * 0.025;
    vaporPuffs.push(puff);
    diffuserSteamGroup.add(puff);
  }

  // ==================== 9. TOPLES PERMEN KACA ====================
  const candyGroup = new THREE.Group();
  candyGroup.visible = false;
  group.add(candyGroup);
  trinketMeshes.set('trinket_candy', candyGroup);

  const jarGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.15,
      metalness: 0.05,
      transparent: true,
      opacity: 0.45,
    }),
  );
  const jarLidMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.6 }));

  const jarBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.045, 0.082, 14)), jarGlassMat);
  jarBody.position.y = 0.046;
  jarBody.castShadow = true;
  candyGroup.add(jarBody);

  const jarLid = new THREE.Mesh(track(new THREE.CylinderGeometry(0.049, 0.049, 0.014, 14)), jarLidMat);
  jarLid.position.y = 0.092;
  candyGroup.add(jarLid);

  const lidKnob = new THREE.Mesh(track(new THREE.SphereGeometry(0.008, 8, 8)), jarLidMat);
  lidKnob.position.y = 0.104;
  candyGroup.add(lidKnob);

  // Colorful wrapped sweets inside jar
  const candyColors = [0xef4444, 0xf59e0b, 0x10b981, 0x8b5cf6, 0x3b82f6];
  const candyMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i += 1) {
    const cMat = track(new THREE.MeshStandardMaterial({ color: candyColors[i % candyColors.length], roughness: 0.5 }));
    const cMesh = new THREE.Mesh(track(new THREE.SphereGeometry(0.009, 6, 6)), cMat);
    const angle = (i * Math.PI) / 4;
    cMesh.position.set(Math.cos(angle) * 0.024, 0.022 + (i % 3) * 0.016, Math.sin(angle) * 0.024);
    candyMeshes.push(cMesh);
    candyGroup.add(cMesh);
  }

  // ==================== 10. LAMPU NEON MINI MEJA ====================
  const neonGroup = new THREE.Group();
  neonGroup.visible = false;
  group.add(neonGroup);
  trinketMeshes.set('trinket_neon', neonGroup);

  const neonBaseMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 }));
  const neonBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.078, 0.016, 0.046)), neonBaseMat);
  neonBase.position.y = 0.01;
  neonGroup.add(neonBase);

  // Clear acrylic plate backing
  const acrylicMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.1,
      transparent: true,
      opacity: 0.25,
    }),
  );
  const acrylicPlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.084, 0.096, 0.004)), acrylicMat);
  acrylicPlate.position.set(0, 0.065, 0);
  neonGroup.add(acrylicPlate);

  // Glowing neon tubes (Cloud & crescent moon motif)
  const neonTubeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffedd5,
      emissive: 0xf97316,
      emissiveIntensity: 0.8,
      roughness: 0.2,
    }),
  );
  const neonMoon = new THREE.Mesh(track(new THREE.TorusGeometry(0.028, 0.0045, 8, 20, Math.PI * 1.35)), neonTubeMat);
  neonMoon.position.set(-0.012, 0.072, 0.004);
  neonMoon.rotation.z = 0.45;
  neonGroup.add(neonMoon);

  const neonStar = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.008, 0)), neonTubeMat);
  neonStar.position.set(0.022, 0.082, 0.004);
  neonGroup.add(neonStar);

  // "OPEN" mini neon bar
  const neonBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.048, 0.006, 0.004)), neonTubeMat);
  neonBar.position.set(0, 0.032, 0.004);
  neonGroup.add(neonBar);

  const neonLight = new THREE.PointLight(0xff9944, 0.0, 0.85);
  neonLight.position.set(0, 0.08, 0.04);
  neonGroup.add(neonLight);

  // ==================== 11. SUNFLOWER MINI (BUNGA MATAHARI MINI) ====================
  const sunflowerGroup = new THREE.Group();
  sunflowerGroup.visible = false;
  group.add(sunflowerGroup);
  trinketMeshes.set('trinket_sunflower', sunflowerGroup);

  const sfPotMat = track(new THREE.MeshStandardMaterial({ color: 0xe39b7e, roughness: 0.78 }));
  const sfPotRimMat = track(new THREE.MeshStandardMaterial({ color: 0xebb198, roughness: 0.74 }));
  const sfSoilMat = track(new THREE.MeshStandardMaterial({ color: 0x453022, roughness: 0.96 }));
  const sfStemMat = track(new THREE.MeshStandardMaterial({ color: 0x4b8f55, roughness: 0.75 }));
  const sfLeafMat = track(new THREE.MeshStandardMaterial({ color: 0x62b068, roughness: 0.68 }));
  const sfPetalMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.58 }));
  const sfPetalAltMat = track(new THREE.MeshStandardMaterial({ color: 0xf5b81e, roughness: 0.6 }));
  const sfCenterMat = track(new THREE.MeshStandardMaterial({ color: 0x5c361c, roughness: 0.88 }));

  const sfPotBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.032, 0.06, 12)), sfPotMat);
  sfPotBody.position.y = 0.036;
  sfPotBody.castShadow = true;
  sunflowerGroup.add(sfPotBody);

  const sfPotRim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.048, 0.012, 12)), sfPotRimMat);
  sfPotRim.position.y = 0.065;
  sfPotRim.castShadow = true;
  sunflowerGroup.add(sfPotRim);

  const sfSoil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.042, 0.008, 12)), sfSoilMat);
  sfSoil.position.y = 0.068;
  sunflowerGroup.add(sfSoil);

  const sunflowerStemPivot = new THREE.Group();
  sunflowerStemPivot.position.set(0, 0.068, 0);
  sunflowerGroup.add(sunflowerStemPivot);

  const sfStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0045, 0.0055, 0.09, 8)), sfStemMat);
  sfStem.position.y = 0.045;
  sfStem.castShadow = true;
  sunflowerStemPivot.add(sfStem);

  // Two tiny green leaves along the stem
  [-1, 1].forEach((side) => {
    const leaf = new THREE.Mesh(track(new THREE.SphereGeometry(0.014, 8, 6)), sfLeafMat);
    leaf.scale.set(1.55, 0.42, 0.72);
    leaf.position.set(side * 0.02, 0.036 + (side > 0 ? 0.008 : 0), 0.004);
    leaf.rotation.z = side * 0.48;
    leaf.rotation.y = side * 0.18;
    leaf.castShadow = true;
    sunflowerStemPivot.add(leaf);
  });

  // Flower head tilted slightly toward the cashier for a cozy greeting
  const sunflowerHeadPivot = new THREE.Group();
  sunflowerHeadPivot.position.set(0, 0.094, 0.006);
  sunflowerHeadPivot.rotation.x = 0.28;
  sunflowerStemPivot.add(sunflowerHeadPivot);

  const petalCount = 12;
  for (let i = 0; i < petalCount; i += 1) {
    const angle = (i / petalCount) * Math.PI * 2;
    const petal = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.012, 8, 6)),
      i % 2 === 0 ? sfPetalMat : sfPetalAltMat,
    );
    petal.scale.set(1.75, 0.78, 0.34);
    petal.position.set(Math.cos(angle) * 0.028, Math.sin(angle) * 0.028, -0.001);
    petal.rotation.z = angle;
    petal.castShadow = true;
    sunflowerHeadPivot.add(petal);
  }

  const sfCenter = new THREE.Mesh(track(new THREE.SphereGeometry(0.021, 12, 10)), sfCenterMat);
  sfCenter.scale.set(1, 1, 0.56);
  sfCenter.position.z = 0.005;
  sfCenter.castShadow = true;
  sunflowerHeadPivot.add(sfCenter);

  return {
    group,
    slotClickables,
    setEquippedTrinket(trinketId, state, albumPhotos) {
      currentTrinketId = trinketId;
      if (state) currentState = { ...currentState, ...state };
      if (albumPhotos) currentPhotos = albumPhotos;
      const occupied = slotId ? Boolean(trinketId) : true;
      coaster.visible = occupied;
      trinketShadow.visible = occupied;

      // Update visibility of each trinket
      trinketMeshes.forEach((mesh, id) => {
        mesh.visible = id === trinketId;
      });

      // Special initializations based on trinket state
      if (trinketId === 'trinket_polaroid') {
        const photo = currentPhotos[currentState.polaroidPhotoIndex ?? 0];
        polaroidTex.dispose();
        polaroidTex = drawPolaroidCanvas(photo?.dataUrl, photo?.caption || 'Stasiun Kita');
        polaroidMat.map = polaroidTex;
        polaroidMat.needsUpdate = true;
      }
      if (trinketId === 'trinket_diffuser') {
        const active = Boolean(currentState.diffuserActive);
        diffuserSteamGroup.visible = active;
        diffuserLedMat.opacity = active ? 0.9 : 0.25;
      }
      if (trinketId === 'trinket_neon') {
        const active = Boolean(currentState.neonActive);
        neonLight.intensity = active ? 0.75 : 0.0;
        neonTubeMat.emissiveIntensity = active ? 1.4 : 0.15;
      }
      if (trinketId === 'trinket_candy') {
        const count = currentState.candyCount ?? 5;
        candyMeshes.forEach((mesh, idx) => {
          mesh.visible = idx < count;
        });
      }
    },
    setArrangeHighlight(visible, selected) {
      arrangeVisible = visible;
      arrangeSelected = selected;
      slotPad.visible = visible;
      slotRing.visible = visible;
      if (visible) {
        slotPadMat.color.setHex(selected ? 0xfff3c4 : 0xdff5e6);
        slotPadMat.emissive.setHex(selected ? 0xe8b949 : 0x7fdca5);
        slotPadMat.opacity = selected ? 0.56 : 0.3;
        slotRingMat.color.setHex(selected ? 0xffe49c : 0xeff8ea);
        slotRingMat.emissive.setHex(selected ? 0xffc84d : 0x87e0ab);
      }
    },
    triggerInteraction(trinketId) {
      const activeId = trinketId ?? currentTrinketId;
      interactionTimer = 1.4;

      if (activeId === 'trinket_diffuser') {
        currentState.diffuserActive = !currentState.diffuserActive;
        const active = currentState.diffuserActive;
        diffuserSteamGroup.visible = active;
        diffuserLedMat.opacity = active ? 0.9 : 0.25;
        options?.onStateChange?.({ ...currentState });
      } else if (activeId === 'trinket_neon') {
        currentState.neonActive = !currentState.neonActive;
        const active = currentState.neonActive;
        neonLight.intensity = active ? 0.75 : 0.0;
        neonTubeMat.emissiveIntensity = active ? 1.4 : 0.15;
        options?.onStateChange?.({ ...currentState });
      } else if (activeId === 'trinket_polaroid') {
        if (currentPhotos.length > 0) {
          const nextIdx = ((currentState.polaroidPhotoIndex ?? 0) + 1) % currentPhotos.length;
          currentState.polaroidPhotoIndex = nextIdx;
          const photo = currentPhotos[nextIdx];
          polaroidTex.dispose();
          polaroidTex = drawPolaroidCanvas(photo?.dataUrl, photo?.caption || 'Stasiun Kita');
          polaroidMat.map = polaroidTex;
          polaroidMat.needsUpdate = true;
          options?.onStateChange?.({ ...currentState });
        }
      } else if (activeId === 'trinket_candy') {
        if ((currentState.candyCount ?? 5) > 0) {
          currentState.candyCount = Math.max(0, (currentState.candyCount ?? 5) - 1);
          candyMeshes.forEach((mesh, idx) => {
            mesh.visible = idx < (currentState.candyCount ?? 0);
          });
          options?.onStateChange?.({ ...currentState });
        }
      }
    },
    getEquippedId() {
      return currentTrinketId;
    },
    updateAnimations(dt, elapsed) {
      if (interactionTimer > 0) {
        interactionTimer = Math.max(0, interactionTimer - dt);
      }

      if (arrangeVisible) {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * (arrangeSelected ? 6.5 : 2.6));
        slotPadMat.emissiveIntensity = arrangeSelected ? 0.9 + pulse * 0.55 : 0.38 + pulse * 0.22;
        slotRingMat.emissiveIntensity = arrangeSelected ? 1.25 + pulse * 0.65 : 0.6 + pulse * 0.25;
        slotRing.scale.setScalar(arrangeSelected ? 1.0 + pulse * 0.08 : 1.0);
      }

      if (!currentTrinketId) return;

      // 1. Maneki-neko Waving & Bobbing
      if (currentTrinketId === 'trinket_maneki') {
        const speed = interactionTimer > 0 ? 9.0 : 4.0;
        const wave = Math.sin(elapsed * speed) * (interactionTimer > 0 ? 0.42 : 0.22);
        manekiArmPivot.rotation.x = wave;
        if (interactionTimer > 0) {
          manekiHead.rotation.x = Math.sin(elapsed * 12.0) * 0.12;
        } else {
          manekiHead.rotation.x = 0;
        }
      }

      // 2. Plant Sway
      else if (currentTrinketId === 'trinket_plant') {
        if (interactionTimer > 0) {
          const wobble = Math.sin(interactionTimer * Math.PI * 5) * (interactionTimer / 1.4) * 0.18;
          plantLeavesGroup.rotation.z = wobble;
          plantLeavesGroup.rotation.x = wobble * 0.5;
        } else {
          plantLeavesGroup.rotation.z = Math.sin(elapsed * 1.5) * 0.035;
          plantLeavesGroup.rotation.x = Math.cos(elapsed * 1.2) * 0.025;
        }
      }

      // 3. Polaroid Card spring tilt
      else if (currentTrinketId === 'trinket_polaroid') {
        if (interactionTimer > 0) {
          const hop = Math.sin(interactionTimer * Math.PI * 4) * (interactionTimer / 1.4) * 0.08;
          polaroidCard.rotation.y = hop;
        } else {
          polaroidCard.rotation.y = 0;
        }
      }

      // 4. Semaphore / Station Signal rotation
      else if (currentTrinketId === 'trinket_signal') {
        if (interactionTimer > 0) {
          signalMastPivot.rotation.y += dt * 5.2;
          semaphoreArmPivot.rotation.z = Math.sin(elapsed * 8.0) * 0.45;
        } else {
          signalMastPivot.rotation.y = THREE.MathUtils.lerp(signalMastPivot.rotation.y, 0, dt * 2);
          semaphoreArmPivot.rotation.z = 0;
        }
      }

      // 5. Rooster Piggy Bank Hop
      else if (currentTrinketId === 'trinket_piggy') {
        if (interactionTimer > 0) {
          const hop = Math.abs(Math.sin(interactionTimer * Math.PI * 6)) * 0.015;
          roosterBody.position.y = 0.052 + hop;
          roosterComb.position.y = 0.098 + hop;
          roosterBeak.position.y = 0.064 + hop;
          piggyGroup.rotation.y = Math.sin(interactionTimer * Math.PI * 4) * 0.12;
        } else {
          roosterBody.position.y = 0.052;
          roosterComb.position.y = 0.098;
          roosterBeak.position.y = 0.064;
          piggyGroup.rotation.y = 0;
        }
      }

      // 6. Bamboo Fan Sway
      else if (currentTrinketId === 'trinket_fan') {
        if (interactionTimer > 0) {
          fanPivot.rotation.z = Math.sin(elapsed * 14.0) * 0.28;
        } else {
          fanPivot.rotation.z = Math.sin(elapsed * 2.0) * 0.035;
        }
      }

      // 7. Snow Globe swirl
      else if (currentTrinketId === 'trinket_snowglobe') {
        const swirlSpeed = interactionTimer > 0 ? 5.5 : 1.2;
        snowParticles.forEach((p, idx) => {
          const angle = elapsed * swirlSpeed + (idx * Math.PI * 2) / snowParticles.length;
          const radius = 0.018 + (idx % 3) * 0.012;
          p.position.x = Math.cos(angle) * radius;
          p.position.z = Math.sin(angle) * radius;
          p.position.y = 0.035 + ((Math.sin(elapsed * 2.0 + idx) + 1) / 2) * 0.045;
        });
      }

      // 8. Diffuser rising mist
      else if (currentTrinketId === 'trinket_diffuser') {
        if (currentState.diffuserActive) {
          diffuserSteamGroup.visible = true;
          vaporPuffs.forEach((puff, idx) => {
            const cycle = (elapsed * 0.8 + idx * 0.25) % 1;
            puff.position.y = cycle * 0.09;
            puff.position.x = Math.sin(elapsed * 2.5 + idx) * 0.008;
            puff.scale.setScalar(0.5 + cycle * 0.85);
          });
        } else {
          diffuserSteamGroup.visible = false;
        }
      }

      // 9. Candy Jar Lid Pop
      else if (currentTrinketId === 'trinket_candy') {
        if (interactionTimer > 0) {
          const lift = Math.abs(Math.sin(interactionTimer * Math.PI * 3)) * 0.012;
          jarLid.position.y = 0.092 + lift;
          lidKnob.position.y = 0.104 + lift;
        } else {
          jarLid.position.y = 0.092;
          lidKnob.position.y = 0.104;
        }
      }

      // 10. Neon Sign gentle pulse
      else if (currentTrinketId === 'trinket_neon') {
        if (currentState.neonActive) {
          const flicker = 1.3 + Math.sin(elapsed * 4.0) * 0.12;
          neonTubeMat.emissiveIntensity = flicker;
          neonLight.intensity = 0.7 + Math.sin(elapsed * 4.0) * 0.08;
        }
      }

      // 11. Sunflower Mini cheerful left-right wobble
      else if (currentTrinketId === 'trinket_sunflower') {
        if (interactionTimer > 0) {
          const decay = interactionTimer / 1.4;
          const sway = Math.sin(interactionTimer * Math.PI * 5.5) * decay;
          sunflowerStemPivot.rotation.z = sway * 0.24;
          sunflowerHeadPivot.rotation.z = sway * 0.32;
          sunflowerHeadPivot.rotation.x = 0.28 + Math.sin(interactionTimer * Math.PI * 7) * decay * 0.12;
          sunflowerGroup.position.y = Math.abs(Math.sin(interactionTimer * Math.PI * 4)) * decay * 0.008;
        } else {
          sunflowerStemPivot.rotation.z = Math.sin(elapsed * 1.45) * 0.045;
          sunflowerHeadPivot.rotation.z = Math.sin(elapsed * 1.45 + 0.4) * 0.05;
          sunflowerHeadPivot.rotation.x = 0.28 + Math.cos(elapsed * 1.1) * 0.025;
          sunflowerGroup.position.y = 0;
        }
      }
    },
    dispose() {
      polaroidTex.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
