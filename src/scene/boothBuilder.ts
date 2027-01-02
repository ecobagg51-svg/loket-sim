import * as THREE from 'three';
import {
  createClockFaceTexture,
  createIdCardTrayTexture,
  createLogbookCoverTexture,
  createMiniRadioFaceTexture,
  createPbrStandardMaterial,
  createPhotoFrameTexture,
  createPrintedTicketTexture,
  createRestSignTexture,
  createRupiahBillTexture,
  createWallAoTexture,
  drawDeskCalendarCanvas,
  drawMonitorCanvas,
  drawMonitorScreensaverCanvas,
  drawQrisCanvas,
  drawQueueDisplayCanvas,
  drawScheduleBoardCanvas,
  drawStationSignCanvas,
  getSharedContactShadowTexture,
  unregisterPbrMaterial,
} from './textures';
import type {
  AnnualEvent,
  CalendarInfo,
  CustomizationState,
  DeskTrinketState,
  InteractiveTarget,
  LostItemType,
  QrisStatus,
  SnackTypeId,
  StationId,
} from '../types/game';
import { getStationVariant } from '../systems/stationSystem';
import { buildBoothOpsVisuals } from './boothOpsVisuals';
import { buildCleanerModel, type CleanerRig } from './staffBuilder';
import { buildStationCatModel, type StationCatRig } from './catBuilder';
import { buildPersonalBoothVisuals, type PersonalBoothVisuals } from './personalBoothVisuals';
import { buildDeskProps, type DeskPropsRefs } from './deskPropsBuilder';
import { createSplitFlapBoard, type SplitFlapBoardController } from './splitFlapBoard';

export interface BoothRefs {
  clickables: THREE.Object3D[];
  fanBlades: THREE.Group;
  fanHead: THREE.Group;
  stampAssembly: THREE.Group;
  cashTray: THREE.Group;
  printedTicket: THREE.Mesh;
  printedTicketSecond: THREE.Mesh;
  trainGroup: THREE.Group;
  coffeeSteam: THREE.Group;
  clockHourHand: THREE.Object3D;
  clockMinuteHand: THREE.Object3D;
  boothLampMaterial: THREE.MeshStandardMaterial;
  platformLampMaterials: THREE.MeshStandardMaterial[];
  trainWindowMaterial: THREE.MeshStandardMaterial;
  deskLampLight: THREE.PointLight;
  deskLampShadeMat: THREE.MeshStandardMaterial;
  updateMonitor: (info: {
    destinationName: string;
    trainClass: string;
    departureTime: string;
    quantity: number;
    statusText: string;
    eventBadge?: string | null;
  }) => void;
  updateQris: (status: QrisStatus, amountLabel: string) => void;
  updateCalendar: (info: CalendarInfo) => void;
  updateScheduleBoard: (activeEvent: AnnualEvent | null) => void;
  setDecorations: (ownedItems: string[]) => void;
  setHutRiDecor: (visible: boolean) => void;
  setIdCardOnTray: (visible: boolean) => void;
  setLostItemOnTray: (type: LostItemType | null) => void;
  setGiftSnackOnTray: (visible: boolean) => void;
  setRestSignVisible: (visible: boolean) => void;
  setHtAlertActive: (active: boolean) => void;
  setDeskRadioPower: (on: boolean) => void;
  setStationVariant: (stationId: StationId) => void;
  setWindowSmudge: (level: number) => void;
  setEmergencyActive: (active: boolean) => void;
  cleanerRig: CleanerRig;
  stationCatRig: StationCatRig;
  personalVisuals: PersonalBoothVisuals;
  updateRatingBoard: (avgStars: number, reviewCount: number) => void;
  applyCustomization: (cust: CustomizationState) => void;
  setActiveDeskSnack: (snack: SnackTypeId | null) => void;
  setUnlockedMiniatures: (ids: string[]) => void;
  deskProps: DeskPropsRefs;
  backDoorPivot: THREE.Group;
  splitFlapBoard: SplitFlapBoardController;
  updateStickyNote: (text: string) => void;
  setWallSwitchOn: (on: boolean) => void;
  setWetFloorSignVisible: (visible: boolean) => void;
  setStampInkLow: (low: boolean) => void;
  setSleepingPassengerVisible: (visible: boolean) => void;
  setWindowBlindClosed: (closed: boolean) => void;
  showScreensaver: (clockLabel: string, stationName: string, phase: number) => void;
  updateQueueDisplay: (queueCode: string, waiting: boolean) => void;
  triggerQueueBellAnim: () => void;
  setBoothStatusLed: (open: boolean) => void;
  setPrinterLidOpen: (open: boolean) => void;
  setPrinterRollHighlight: (active: boolean) => void;
  setPrinterRollInstalled: (installed: boolean) => void;
  setTrayCashVisible: (visible: boolean, nominal?: number) => void;
  triggerTicketSlide: (doubleTicket?: boolean) => void;
  triggerClockWobble: () => void;
  triggerCalendarWobble: () => void;
  setHtMutedVisual: (muted: boolean) => void;
  setCoffeeCupFilled: (filled: boolean) => void;
  animateBoothExtras: (dt: number, elapsed: number, fanSpeed: number, coffeeWarmth: number) => void;
  setBoothVisible: (visible: boolean) => void;
  dispose: () => void;
}

export const DESK_TOP_Y = 0.88;

export function buildStationBooth(
  scene: THREE.Scene,
  maxAnisotropy: number,
  initialCalendar: CalendarInfo,
  onTrinketStateChange?: (state: DeskTrinketState) => void,
): BoothRefs {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const clickables: THREE.Object3D[] = [];
  const tagClickable = (obj: THREE.Object3D, target: InteractiveTarget) => {
    obj.userData.interactiveTarget = target;
    clickables.push(obj);
  };

  const pbrMats: THREE.MeshStandardMaterial[] = [];
  const trackPbr = (mat: THREE.MeshStandardMaterial) => {
    pbrMats.push(mat);
    return track(mat);
  };

  // Shared Seamless PBR Materials (cached & auto-synced with graphicsQuality Low/Normal)
  const scheduleCanvas = document.createElement('canvas');
  scheduleCanvas.width = 512;
  scheduleCanvas.height = 640;
  const scheduleCtx = scheduleCanvas.getContext('2d')!;
  drawScheduleBoardCanvas(scheduleCtx, initialCalendar.activeEvent);
  const scheduleTex = track(new THREE.CanvasTexture(scheduleCanvas));
  scheduleTex.colorSpace = THREE.SRGBColorSpace;
  scheduleTex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  const boothSignCanvas = document.createElement('canvas');
  boothSignCanvas.width = 1024;
  boothSignCanvas.height = 256;
  const boothSignCtx = boothSignCanvas.getContext('2d')!;
  drawStationSignCanvas(boothSignCtx, 'LOKET 1 · SUKAMAJU', 'Kereta Api Lokal & Regional');
  const boothSignTex = track(new THREE.CanvasTexture(boothSignCanvas));
  boothSignTex.colorSpace = THREE.SRGBColorSpace;
  boothSignTex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));

  const platSignCanvas = document.createElement('canvas');
  platSignCanvas.width = 1024;
  platSignCanvas.height = 256;
  const platSignCtx = platSignCanvas.getContext('2d')!;
  drawStationSignCanvas(platSignCtx, 'SUKAMAJU', '+ 28 m dpl  ·  SKM');
  const platformSignTex = track(new THREE.CanvasTexture(platSignCanvas));
  platformSignTex.colorSpace = THREE.SRGBColorSpace;
  platformSignTex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  const clockTex = track(createClockFaceTexture(maxAnisotropy));
  const ticketTex = track(createPrintedTicketTexture(maxAnisotropy));

  const floorMat = trackPbr(
    createPbrStandardMaterial('booth_tile', maxAnisotropy, {
      repeatX: 4,
      repeatY: 3,
      metalness: 0.04,
      bumpScale: 0.011,
      lowRoughness: 0.56,
    }),
  );
  const wallGreenMat = trackPbr(
    createPbrStandardMaterial('light_oak', maxAnisotropy, {
      color: 0xeee1cb,
      repeatX: 2,
      repeatY: 1,
      metalness: 0.0,
      bumpScale: 0.0055,
      lowRoughness: 0.62,
    }),
  );
  const wallCreamMat = trackPbr(
    createPbrStandardMaterial('warm_plaster', maxAnisotropy, {
      color: 0xf5ede0,
      repeatX: 2,
      repeatY: 2,
      metalness: 0.0,
      bumpScale: 0.0035,
      lowRoughness: 0.92,
    }),
  );
  const ceilingMat = trackPbr(
    createPbrStandardMaterial('warm_plaster', maxAnisotropy, {
      color: 0xede3d3,
      repeatX: 2,
      repeatY: 2,
      metalness: 0.0,
      bumpScale: 0.003,
      lowRoughness: 0.94,
    }),
  );
  const woodMat = trackPbr(
    createPbrStandardMaterial('light_oak', maxAnisotropy, {
      color: 0xf8eedf,
      repeatX: 2,
      repeatY: 1,
      metalness: 0.02,
      bumpScale: 0.006,
      lowRoughness: 0.56,
    }),
  );
  const darkWoodMat = trackPbr(
    createPbrStandardMaterial('dark_oak', maxAnisotropy, {
      color: 0xf2e8da,
      repeatX: 2,
      repeatY: 1,
      metalness: 0.03,
      bumpScale: 0.006,
      lowRoughness: 0.52,
    }),
  );
  const brassMat = trackPbr(
    createPbrStandardMaterial('brushed_metal', maxAnisotropy, {
      color: 0xdcb365,
      repeatX: 1,
      repeatY: 1,
      metalness: 0.72,
      bumpScale: 0.0035,
      lowRoughness: 0.30,
    }),
  );
  const steelDarkMat = trackPbr(
    createPbrStandardMaterial('brushed_metal', maxAnisotropy, {
      color: 0x3b4442,
      repeatX: 1,
      repeatY: 1,
      metalness: 0.62,
      bumpScale: 0.0045,
      lowRoughness: 0.38,
    }),
  );
  const pillarGreenMat = trackPbr(
    createPbrStandardMaterial('brushed_metal', maxAnisotropy, {
      color: 0x335548,
      repeatX: 1,
      repeatY: 2,
      metalness: 0.25,
      bumpScale: 0.0045,
      lowRoughness: 0.46,
    }),
  );
  const rubberMat = trackPbr(
    createPbrStandardMaterial('matte_rubber', maxAnisotropy, {
      color: 0xf4eee6,
      repeatX: 2,
      repeatY: 1,
      metalness: 0.0,
      bumpScale: 0.006,
      lowRoughness: 0.92,
    }),
  );
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe5f4f1,
      roughness: 0.05,
      metalness: 0.06,
      transparent: true,
      opacity: 0.19,
      depthWrite: false,
    }),
  );

  // Helper to create positioned box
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
    const geo = track(new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  };

  // Shared lightweight radial contact shadow (desktop & booth grounding, zero shadow-map cost)
  const deskShadowTex = getSharedContactShadowTexture();
  const deskShadowGeo = track(new THREE.PlaneGeometry(1, 1));
  const deskShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: deskShadowTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const addContactShadow = (
    parent: THREE.Object3D,
    w: number,
    d: number,
    x = 0,
    z = 0,
    y = 0.0028,
  ) => {
    const sh = new THREE.Mesh(deskShadowGeo, deskShadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(x, y, z);
    sh.scale.set(w, d, 1);
    sh.renderOrder = 1;
    parent.add(sh);
    return sh;
  };

  // ==================== BOOTH INTERIOR ====================
  const booth = new THREE.Group();
  scene.add(booth);

  // Floor
  addBox(booth, 3.8, 0.12, 2.9, floorMat, 0, -0.06, 0.55, false, true);
  // Ceiling
  addBox(booth, 3.9, 0.12, 3.0, ceilingMat, 0, 2.81, 0.55, false, false);

  // Side Walls (flush with front & back walls without corner overlap)
  addBox(booth, 0.14, 0.96, 2.59, wallGreenMat, -1.85, 0.48, 0.555, false, true);
  addBox(booth, 0.14, 1.82, 2.59, wallCreamMat, -1.85, 1.87, 0.555, false, true);
  addBox(booth, 0.18, 0.06, 2.59, darkWoodMat, -1.83, 0.96, 0.555);

  addBox(booth, 0.14, 0.96, 2.59, wallGreenMat, 1.85, 0.48, 0.555, false, true);
  addBox(booth, 0.14, 1.82, 2.59, wallCreamMat, 1.85, 1.87, 0.555, false, true);
  addBox(booth, 0.18, 0.06, 2.59, darkWoodMat, 1.83, 0.96, 0.555);

  // Back wall (z = 1.85..1.99) + wainscot trim terpisah di kiri/kanan bukaan pintu (-0.85..0.21)
  addBox(booth, 3.84, 0.96, 0.14, wallGreenMat, 0, 0.48, 1.92);
  addBox(booth, 3.84, 1.82, 0.14, wallCreamMat, 0, 1.87, 1.92);
  addBox(booth, 0.92, 0.06, 0.16, darkWoodMat, -1.32, 0.96, 1.88);
  addBox(booth, 1.56, 0.06, 0.16, darkWoodMat, 1.00, 0.96, 1.88);

  // Subtle floor baseboard trims (trimmed flush at corners & split around back door opening)
  addBox(booth, 0.04, 0.08, 2.51, darkWoodMat, -1.76, 0.04, 0.555, false, true);
  addBox(booth, 0.04, 0.08, 2.51, darkWoodMat, 1.76, 0.04, 0.555, false, true);
  addBox(booth, 0.92, 0.08, 0.04, darkWoodMat, -1.32, 0.04, 1.83, false, true);
  addBox(booth, 1.56, 0.08, 0.04, darkWoodMat, 1.00, 0.04, 1.83, false, true);
  addBox(booth, 3.56, 0.08, 0.04, darkWoodMat, 0, 0.04, -0.72, false, true);

  // Subtle ceiling cornice trims for cozy architectural framing
  addBox(booth, 0.06, 0.055, 2.66, darkWoodMat, -1.75, 2.725, 0.555, false, false);
  addBox(booth, 0.06, 0.055, 2.66, darkWoodMat, 1.75, 2.725, 0.555, false, false);
  addBox(booth, 3.62, 0.055, 0.06, darkWoodMat, 0, 2.725, 1.83, false, false);
  addBox(booth, 3.62, 0.055, 0.06, darkWoodMat, 0, 2.725, -0.72, false, false);

  // Lightweight vertical wall AO darkening gradients (subtle depth at floor & ceiling seams)
  const wallAoMat = track(
    new THREE.MeshBasicMaterial({
      map: createWallAoTexture(),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const addWallAo = (w: number, h: number, x: number, y: number, z: number, rotY: number) => {
    const p = new THREE.Mesh(track(new THREE.PlaneGeometry(w, h)), wallAoMat);
    p.position.set(x, y, z);
    p.rotation.y = rotY;
    booth.add(p);
  };
  addWallAo(2.58, 1.8, -1.77, 1.86, 0.555, Math.PI / 2);
  addWallAo(2.58, 1.8, 1.77, 1.86, 0.555, -Math.PI / 2);
  addWallAo(3.56, 1.8, 0, 1.86, 1.84, Math.PI);

  // Front Wall around window opening (opening: x=-1.05..1.05, y=0.96..2.02)
  addBox(booth, 3.8, 0.96, 0.16, wallGreenMat, 0, 0.48, -0.82, true, true);
  addBox(booth, 0.85, 1.82, 0.16, wallCreamMat, -1.47, 1.87, -0.82, true, true);
  addBox(booth, 0.85, 1.82, 0.16, wallCreamMat, 1.47, 1.87, -0.82, true, true);
  addBox(booth, 2.1, 0.76, 0.16, wallCreamMat, 0, 2.40, -0.82, true, true);

  // Window outer teak frame
  addBox(booth, 2.22, 0.06, 0.22, darkWoodMat, 0, 0.96, -0.82, true, true);
  addBox(booth, 2.22, 0.07, 0.22, darkWoodMat, 0, 2.04, -0.82, true, true);
  addBox(booth, 0.07, 1.12, 0.22, darkWoodMat, -1.07, 1.50, -0.82, true, true);
  addBox(booth, 0.07, 1.12, 0.22, darkWoodMat, 1.07, 1.50, -0.82, true, true);

  // Decorative Javanese brass horizontal mullions inside frame
  addBox(booth, 2.08, 0.024, 0.028, brassMat, 0, 1.94, -0.82);

  // Window glass split around bottom transaction slot (x=-0.28..0.28, y=0.96..1.18)
  const addGlass = (w: number, h: number, x: number, y: number) => {
    const geo = track(new THREE.PlaneGeometry(w, h));
    const mesh = new THREE.Mesh(geo, glassMat);
    mesh.position.set(x, y, -0.82);
    mesh.renderOrder = 3;
    booth.add(mesh);
  };
  addGlass(0.76, 1.05, -0.66, 1.50); // Left
  addGlass(0.76, 1.05, 0.66, 1.50); // Right
  addGlass(0.56, 0.83, 0, 1.61); // Top center above slot

  // Brass slot arch frame
  addBox(booth, 0.60, 0.025, 0.06, brassMat, 0, 1.19, -0.82);
  addBox(booth, 0.025, 0.24, 0.06, brassMat, -0.29, 1.07, -0.82);
  addBox(booth, 0.025, 0.24, 0.06, brassMat, 0.29, 1.07, -0.82);

  // Brass intercom grille on glass
  const grilleGeo = track(new THREE.CylinderGeometry(0.065, 0.065, 0.018, 16));
  const grille = new THREE.Mesh(grilleGeo, brassMat);
  grille.rotation.x = Math.PI / 2;
  grille.position.set(0, 1.48, -0.81);
  booth.add(grille);

  // Interactive Wooden Venetian Window Blinds on left & right side panes (keeps center passenger view clear)
  const blindSlats: THREE.Mesh[] = [];
  const blindValanceMat = track(
    new THREE.MeshStandardMaterial({ color: 0x7b5638, roughness: 0.58, metalness: 0.08 }),
  );
  const blindSlatMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd9c29f, roughness: 0.62, metalness: 0.05 }),
  );
  const blindPanels = [-0.66, 0.66];
  blindPanels.forEach((px) => {
    const panelGroup = new THREE.Group();
    panelGroup.position.set(px, 1.98, -0.745);
    booth.add(panelGroup);
    const valance = addBox(panelGroup, 0.72, 0.045, 0.045, blindValanceMat, 0, 0, 0, false, true);
    tagClickable(valance, 'window_blind');
    for (let s = 0; s < 7; s += 1) {
      const slat = addBox(
        panelGroup,
        0.70,
        0.008,
        0.036,
        blindSlatMat,
        0,
        -0.04 - s * 0.022,
        0,
        false,
        true,
      );
      slat.userData.blindIndex = s;
      tagClickable(slat, 'window_blind');
      blindSlats.push(slat);
    }
    const cord = addBox(panelGroup, 0.008, 0.52, 0.008, brassMat, -0.30, -0.26, 0.015);
    const tassel = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.016, 0.012, 0.042, 8)),
      blindValanceMat,
    );
    tassel.position.set(-0.30, -0.52, 0.015);
    panelGroup.add(tassel);
    tagClickable(cord, 'window_blind');
    tagClickable(tassel, 'window_blind');

    const blindProxy = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.74, 0.62, 0.10)),
      track(new THREE.MeshBasicMaterial({ visible: false })),
    );
    blindProxy.position.set(0, -0.28, 0.02);
    panelGroup.add(blindProxy);
    tagClickable(blindProxy, 'window_blind');
  });
  let blindClosed = false;
  let blindProgress = 0; // 0 = open/raised, 1 = lowered/closed

  // Booth Exterior Signboard (visible through top/above outside)
  const signGeo = track(new THREE.BoxGeometry(2.3, 0.48, 0.06));
  const signMat = track(
    new THREE.MeshStandardMaterial({ map: boothSignTex, roughness: 0.45, metalness: 0.15 }),
  );
  const boothSign = new THREE.Mesh(signGeo, signMat);
  boothSign.position.set(0, 2.38, -0.94);
  boothSign.rotation.y = Math.PI;
  booth.add(boothSign);

  // Interior Neon Ceiling Lamp
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0, 2.71, -0.05);
  booth.add(lampGroup);
  addBox(lampGroup, 1.15, 0.05, 0.16, steelDarkMat, 0, 0.02, 0);
  const boothLampMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff1dc,
      emissive: 0xffd9a0,
      emissiveIntensity: 0.65,
      roughness: 0.28,
    }),
  );
  const tubeGeo = track(new THREE.CylinderGeometry(0.026, 0.026, 1.05, 10));
  const tube = new THREE.Mesh(tubeGeo, boothLampMaterial);
  tube.rotation.z = Math.PI / 2;
  tube.position.y = -0.025;
  lampGroup.add(tube);

  // ==================== TEAK DESK ====================
  const desk = new THREE.Group();
  booth.add(desk);
  addBox(desk, 3.3, 0.065, 0.92, woodMat, 0, DESK_TOP_Y - 0.0325, -0.32, true, true);
  // Front skirt & brass edge trim
  addBox(desk, 3.24, 0.78, 0.06, darkWoodMat, 0, 0.42, -0.74, false, true);
  addBox(desk, 3.3, 0.02, 0.025, brassMat, 0, DESK_TOP_Y - 0.015, 0.14);
  // Side legs
  addBox(desk, 0.08, 0.82, 0.82, darkWoodMat, -1.52, 0.41, -0.32, false, true);
  addBox(desk, 0.08, 0.82, 0.82, darkWoodMat, 1.52, 0.41, -0.32, false, true);
  // Center wooden transaction tray recessed on desk
  addBox(desk, 0.46, 0.018, 0.30, darkWoodMat, 0, DESK_TOP_Y + 0.009, -0.60, false, true);
  addBox(desk, 0.48, 0.014, 0.018, brassMat, 0, DESK_TOP_Y + 0.015, -0.45);

  // ==================== 1. MONITOR KOMPUTER (CLICKABLE) ====================
  const monitorCanvas = document.createElement('canvas');
  monitorCanvas.width = 512;
  monitorCanvas.height = 340;
  const monitorCtx = monitorCanvas.getContext('2d')!;
  drawMonitorCanvas(monitorCtx, {
    destinationName: 'Siap Melayani',
    trainClass: 'Ekonomi',
    departureTime: '--:--',
    quantity: 1,
    statusText: 'Menunggu penumpang...',
  });
  const monitorTex = track(new THREE.CanvasTexture(monitorCanvas));
  monitorTex.colorSpace = THREE.SRGBColorSpace;
  monitorTex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));

  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(-0.74, DESK_TOP_Y, -0.38);
  monitorGroup.rotation.y = 0.36;
  booth.add(monitorGroup);

  const pcPlasticMat = track(
    new THREE.MeshStandardMaterial({ color: 0xcbc2b0, roughness: 0.55, metalness: 0.08 }),
  );
  const screenMat = track(
    new THREE.MeshStandardMaterial({
      map: monitorTex,
      emissiveMap: monitorTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.38,
      roughness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  // Base stand & neck
  addBox(monitorGroup, 0.24, 0.025, 0.18, steelDarkMat, 0, 0.0125, 0, true, true);
  addBox(monitorGroup, 0.06, 0.12, 0.04, steelDarkMat, 0, 0.08, -0.02, true, true);
  // Display body
  const monBody = addBox(monitorGroup, 0.52, 0.35, 0.05, pcPlasticMat, 0, 0.29, 0.0, true, true);
  addBox(monitorGroup, 0.48, 0.31, 0.018, steelDarkMat, 0, 0.29, 0.022);
  // Screen plane (offset >= 0.014 di depan bezel untuk cegah Z-fighting)
  const monScreenGeo = track(new THREE.PlaneGeometry(0.45, 0.285));
  const monScreen = new THREE.Mesh(monScreenGeo, screenMat);
  monScreen.position.set(0, 0.29, 0.039);
  monitorGroup.add(monScreen);
  // Matte rubber desk mat under keyboard & mouse
  addBox(monitorGroup, 0.56, 0.004, 0.22, rubberMat, 0.06, 0.002, 0.22, false, true);
  // Keyboard & mouse
  addBox(monitorGroup, 0.36, 0.022, 0.13, pcPlasticMat, 0, 0.011, 0.22, true, true);
  addBox(monitorGroup, 0.32, 0.01, 0.09, steelDarkMat, 0, 0.022, 0.22);
  addBox(monitorGroup, 0.055, 0.024, 0.085, pcPlasticMat, 0.24, 0.012, 0.22, true, true);

  tagClickable(monBody, 'monitor');
  tagClickable(monScreen, 'monitor');

  // Invisible snug tap proxy for mobile (does not swallow sticky note / nearby props)
  const monProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.54, 0.40, 0.24)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  monProxy.position.set(0, 0.25, 0.04);
  monitorGroup.add(monProxy);
  tagClickable(monProxy, 'monitor');

  // Thin yellow Sticky Note on monitor bottom-right bezel
  const stickyCanvas = document.createElement('canvas');
  stickyCanvas.width = 160;
  stickyCanvas.height = 160;
  const stickyCtx = stickyCanvas.getContext('2d')!;
  const drawStickyNote = (rawText: string) => {
    stickyCtx.fillStyle = '#f5de7a';
    stickyCtx.fillRect(0, 0, 160, 160);
    stickyCtx.fillStyle = '#e2c557';
    stickyCtx.fillRect(0, 0, 160, 22);
    stickyCtx.fillStyle = '#332b14';
    stickyCtx.font = 'bold 14px sans-serif';
    stickyCtx.textAlign = 'left';
    stickyCtx.fillText('CATATAN', 10, 16);
    const lines = (rawText.trim() || 'Cek stok kertas\n& jaga senyum').split('\n');
    stickyCtx.font = 'bold 16px sans-serif';
    let y = 52;
    lines.slice(0, 4).forEach((ln) => {
      stickyCtx.fillText(ln.slice(0, 14), 10, y);
      y += 24;
    });
  };
  drawStickyNote('');
  const stickyTex = track(new THREE.CanvasTexture(stickyCanvas));
  stickyTex.colorSpace = THREE.SRGBColorSpace;
  stickyTex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  const stickyMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.115, 0.115)),
    track(
      new THREE.MeshStandardMaterial({
        map: stickyTex,
        roughness: 0.85,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  stickyMesh.position.set(0.17, 0.425, 0.042);
  stickyMesh.rotation.z = -0.05;
  monitorGroup.add(stickyMesh);
  tagClickable(stickyMesh, 'sticky_note');

  // Physical wall light switch on booth left wall
  const switchGroup = new THREE.Group();
  switchGroup.position.set(-1.74, 1.32, 0.28);
  booth.add(switchGroup);
  addBox(
    switchGroup,
    0.03,
    0.14,
    0.10,
    track(new THREE.MeshStandardMaterial({ color: 0xefe9db, roughness: 0.55 })),
    0,
    0,
    0,
  );
  const switchRocker = addBox(
    switchGroup,
    0.036,
    0.068,
    0.044,
    track(new THREE.MeshStandardMaterial({ color: 0xc58a2c, roughness: 0.42 })),
    0.012,
    0,
    0,
  );
  switchRocker.rotation.z = 0.22;
  const switchProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.12, 0.24, 0.22)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  switchGroup.add(switchProxy);
  tagClickable(switchProxy, 'wall_switch');
  tagClickable(switchRocker, 'wall_switch');

  // ==================== 2. PRINTER TIKET (+ TUTUP HINGED & ROL INTERNAL) ====================
  const printerGroup = new THREE.Group();
  printerGroup.position.set(-0.34, DESK_TOP_Y, -0.56);
  printerGroup.rotation.y = 0.18;
  booth.add(printerGroup);

  addBox(printerGroup, 0.22, 0.11, 0.24, steelDarkMat, 0, 0.055, 0, true, true);
  addBox(printerGroup, 0.18, 0.036, 0.08, pcPlasticMat, 0, 0.125, -0.04, true, true);
  addBox(printerGroup, 0.16, 0.018, 0.025, brassMat, 0, 0.08, 0.12);

  // Internal paper roll inside printer chamber
  const printerInternalRoll = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.032, 0.032, 0.12, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0xf6f2e9, roughness: 0.88 })),
  );
  printerInternalRoll.rotation.z = Math.PI / 2;
  printerInternalRoll.position.set(0, 0.105, 0.025);
  printerGroup.add(printerInternalRoll);

  // Hinged top printer lid
  const printerLidPivot = new THREE.Group();
  printerLidPivot.position.set(0, 0.112, -0.01);
  printerGroup.add(printerLidPivot);

  const printerLidMesh = addBox(
    printerLidPivot,
    0.21,
    0.022,
    0.135,
    steelDarkMat,
    0,
    0.011,
    0.06,
    true,
    true,
  );
  const printerLidAlertMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf0b24a, transparent: true, opacity: 0 }),
  );
  const printerLidHighlightBar = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.19, 0.008, 0.115)),
    printerLidAlertMat,
  );
  printerLidHighlightBar.position.set(0, 0.024, 0.06);
  printerLidPivot.add(printerLidHighlightBar);

  const printerLidProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.24, 0.11, 0.17)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  printerLidProxy.position.set(0, 0.03, 0.06);
  printerLidPivot.add(printerLidProxy);
  tagClickable(printerLidMesh, 'printer_lid');
  tagClickable(printerLidProxy, 'printer_lid');

  let printerLidOpenTarget = false;
  let printerLidAngle = 0;
  let printerRollHighlight = false;

  // Animated printed ticket emerging from printer
  const ticketGeo = track(new THREE.PlaneGeometry(0.13, 0.085));
  const ticketMat = track(
    new THREE.MeshStandardMaterial({
      map: ticketTex,
      roughness: 0.85,
      side: THREE.DoubleSide,
    }),
  );
  const printedTicket = new THREE.Mesh(ticketGeo, ticketMat);
  printedTicket.rotation.x = -Math.PI / 2 + 0.14;
  printedTicket.position.set(0, 0.082, 0.14);
  printedTicket.visible = false;
  printerGroup.add(printedTicket);

  const printedTicketSecond = new THREE.Mesh(ticketGeo, ticketMat);
  printedTicketSecond.rotation.x = -Math.PI / 2 + 0.12;
  printedTicketSecond.rotation.z = -0.18;
  printedTicketSecond.position.set(0.065, 0.086, 0.155);
  printedTicketSecond.visible = false;
  printerGroup.add(printedTicketSecond);

  // ==================== BEL PANGGIL, LED ANTREAN & LAMPU STATUS LOKET ====================
  const queueBellGroup = new THREE.Group();
  queueBellGroup.position.set(0.36, DESK_TOP_Y, -0.66);
  booth.add(queueBellGroup);
  addBox(queueBellGroup, 0.095, 0.016, 0.095, darkWoodMat, 0, 0.008, 0, true, true);
  const bellDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.038, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    brassMat,
  );
  bellDome.position.y = 0.016;
  bellDome.castShadow = true;
  queueBellGroup.add(bellDome);
  const bellStriker = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.009, 0.009, 0.014, 10)),
    steelDarkMat,
  );
  bellStriker.position.y = 0.056;
  queueBellGroup.add(bellStriker);
  const bellProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.14, 0.13, 0.14)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  bellProxy.position.y = 0.05;
  queueBellGroup.add(bellProxy);
  tagClickable(bellDome, 'queue_bell');
  tagClickable(bellProxy, 'queue_bell');
  let bellBounceTimer = 0;

  // Mini LED Queue Display at right edge of window slot
  const queueCanvas = document.createElement('canvas');
  queueCanvas.width = 256;
  queueCanvas.height = 128;
  const queueCtx = queueCanvas.getContext('2d')!;
  drawQueueDisplayCanvas(queueCtx, 'A-001', false);
  const queueTex = track(new THREE.CanvasTexture(queueCanvas));
  queueTex.colorSpace = THREE.SRGBColorSpace;
  queueTex.anisotropy = Math.min(4, maxAnisotropy);

  const queueDisplayGroup = new THREE.Group();
  queueDisplayGroup.position.set(0.45, 1.08, -0.78);
  queueDisplayGroup.rotation.y = -0.18;
  booth.add(queueDisplayGroup);
  addBox(queueDisplayGroup, 0.20, 0.11, 0.028, steelDarkMat, 0, 0, 0, true, true);
  const queueScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.18, 0.092)),
    track(
      new THREE.MeshStandardMaterial({
        map: queueTex,
        emissiveMap: queueTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  queueScreen.position.z = 0.025;
  queueDisplayGroup.add(queueScreen);

  // Booth Status Indicator LED above window top frame
  const statusLedGroup = new THREE.Group();
  statusLedGroup.position.set(0, 2.095, -0.745);
  booth.add(statusLedGroup);
  addBox(statusLedGroup, 0.09, 0.032, 0.028, steelDarkMat, 0, 0, 0);
  const statusLedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x34d399,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    }),
  );
  const statusLedBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.013, 10, 8)), statusLedMat);
  statusLedBulb.position.set(0, 0, 0.015);
  statusLedGroup.add(statusLedBulb);

  // ==================== 3. STEMPEL MEJA (CLICKABLE) ====================
  const stampGroup = new THREE.Group();
  stampGroup.position.set(0.26, DESK_TOP_Y, -0.38);
  booth.add(stampGroup);

  // Ink pad base
  const padBase = addBox(stampGroup, 0.15, 0.028, 0.11, steelDarkMat, 0, 0.014, 0, true, true);
  const inkMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2a78, roughness: 0.6 }));
  addBox(stampGroup, 0.12, 0.012, 0.08, inkMat, 0, 0.03, 0);

  // Animated wooden stamp handle assembly
  const stampAssembly = new THREE.Group();
  stampAssembly.position.set(0, 0.036, 0);
  stampGroup.add(stampAssembly);
  addBox(stampAssembly, 0.085, 0.032, 0.055, darkWoodMat, 0, 0.016, 0, true, true);
  const stemGeo = track(new THREE.CylinderGeometry(0.016, 0.02, 0.09, 10));
  const stem = new THREE.Mesh(stemGeo, brassMat);
  stem.position.y = 0.072;
  stem.castShadow = true;
  stampAssembly.add(stem);
  const knobGeo = track(new THREE.SphereGeometry(0.03, 12, 10));
  const knob = new THREE.Mesh(knobGeo, darkWoodMat);
  knob.position.y = 0.128;
  knob.castShadow = true;
  stampAssembly.add(knob);

  const stampProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 0.20, 0.17)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  stampProxy.position.set(0, 0.09, 0);
  stampGroup.add(stampProxy);
  tagClickable(padBase, 'stamp');
  tagClickable(stampProxy, 'stamp');

  // ==================== 4. LACI UANG (CLICKABLE) ====================
  const cashGroup = new THREE.Group();
  cashGroup.position.set(0.92, DESK_TOP_Y, -0.24);
  cashGroup.rotation.y = -0.26;
  booth.add(cashGroup);

  const cashBox = addBox(cashGroup, 0.44, 0.115, 0.34, steelDarkMat, 0, 0.0575, 0, true, true);
  // Top brass accent & register badge
  addBox(cashGroup, 0.42, 0.015, 0.32, darkWoodMat, 0, 0.118, 0);

  // Sliding tray containing Rupiah bills
  const cashTray = new THREE.Group();
  cashTray.position.set(0, 0.05, 0.02);
  cashGroup.add(cashTray);
  addBox(cashTray, 0.40, 0.068, 0.30, steelDarkMat, 0, 0, 0.02);
  addBox(cashTray, 0.08, 0.016, 0.02, brassMat, 0, 0.008, 0.18); // Handle

  const bills = [100000, 50000, 20000, 10000, 5000];
  bills.forEach((nom, i) => {
    const tex = track(createRupiahBillTexture(nom, maxAnisotropy));
    const bMat = track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 }));
    const bMesh = addBox(
      cashTray,
      0.066,
      0.018,
      0.13,
      bMat,
      -0.145 + i * 0.072,
      0.042,
      0.04,
    );
    tagClickable(bMesh, 'cash_drawer');
  });

  const cashProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.46, 0.18, 0.36)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  cashProxy.position.set(0, 0.09, 0.03);
  cashGroup.add(cashProxy);
  tagClickable(cashBox, 'cash_drawer');
  tagClickable(cashProxy, 'cash_drawer');

  // ==================== 5. MONITOR QRIS SAMPING (CLICKABLE) ====================
  const qrisCanvas = document.createElement('canvas');
  qrisCanvas.width = 256;
  qrisCanvas.height = 356;
  const qrisCtx = qrisCanvas.getContext('2d')!;
  drawQrisCanvas(qrisCtx, 'idle', 'Rp0');
  const qrisTex = track(new THREE.CanvasTexture(qrisCanvas));
  qrisTex.colorSpace = THREE.SRGBColorSpace;
  qrisTex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));

  const qrisGroup = new THREE.Group();
  qrisGroup.position.set(0.64, DESK_TOP_Y, -0.62);
  qrisGroup.rotation.y = -0.38;
  booth.add(qrisGroup);

  addBox(qrisGroup, 0.16, 0.018, 0.12, steelDarkMat, 0, 0.009, 0, true, true);
  const qrisStand = addBox(qrisGroup, 0.21, 0.28, 0.025, pillarGreenMat, 0, 0.155, -0.01, true, true);
  qrisStand.rotation.x = -0.18;

  const qrisScreenMat = track(
    new THREE.MeshStandardMaterial({
      map: qrisTex,
      emissiveMap: qrisTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.25,
      roughness: 0.28,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const qrisScreenGeo = track(new THREE.PlaneGeometry(0.185, 0.25));
  const qrisScreen = new THREE.Mesh(qrisScreenGeo, qrisScreenMat);
  qrisScreen.position.set(0, 0.158, 0.014);
  qrisScreen.rotation.x = -0.18;
  qrisGroup.add(qrisScreen);

  const qrisProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.28, 0.34, 0.20)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  qrisProxy.position.set(0, 0.17, 0);
  qrisGroup.add(qrisProxy);
  tagClickable(qrisStand, 'qris');
  tagClickable(qrisScreen, 'qris');
  tagClickable(qrisProxy, 'qris');

  // ==================== 6. GELAS KOPI TUBRUK ====================
  const coffeeGroup = new THREE.Group();
  coffeeGroup.position.set(-1.08, DESK_TOP_Y, -0.14);
  booth.add(coffeeGroup);
  const ceramicMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf0e8d8, roughness: 0.28, metalness: 0.04 }),
  );
  const saucerGeo = track(new THREE.CylinderGeometry(0.075, 0.055, 0.014, 16));
  const saucer = new THREE.Mesh(saucerGeo, ceramicMat);
  saucer.position.y = 0.007;
  saucer.receiveShadow = true;
  coffeeGroup.add(saucer);

  const cupGeo = track(new THREE.CylinderGeometry(0.046, 0.039, 0.088, 16));
  const cup = new THREE.Mesh(cupGeo, ceramicMat);
  cup.position.y = 0.056;
  cup.castShadow = true;
  coffeeGroup.add(cup);

  const coffeeLiquidGeo = track(new THREE.CircleGeometry(0.041, 14));
  const coffeeMat = track(new THREE.MeshStandardMaterial({ color: 0x26160e, roughness: 0.18 }));
  const liquid = new THREE.Mesh(coffeeLiquidGeo, coffeeMat);
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = 0.094;
  coffeeGroup.add(liquid);

  const handleGeo = track(new THREE.TorusGeometry(0.022, 0.006, 8, 12, Math.PI));
  const handle = new THREE.Mesh(handleGeo, ceramicMat);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.046, 0.056, 0);
  coffeeGroup.add(handle);

  const coffeeSteam = new THREE.Group();
  coffeeSteam.position.set(0, 0.11, 0);
  const steamMat = track(
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 }),
  );
  for (let i = 0; i < 3; i += 1) {
    const puffGeo = track(new THREE.SphereGeometry(0.018 + i * 0.006, 8, 6));
    const puff = new THREE.Mesh(puffGeo, steamMat);
    puff.position.set((i - 1) * 0.012, i * 0.045, 0);
    coffeeSteam.add(puff);
  }
  coffeeGroup.add(coffeeSteam);

  // Tap proxy on coffee cup for cozy break/rest action
  const coffeeProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 0.22, 0.22)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  coffeeProxy.position.set(0, 0.08, 0);
  coffeeGroup.add(coffeeProxy);
  tagClickable(coffeeProxy, 'coffee');

  // ==================== 7. KALENDER MEJA ====================
  const calCanvas = document.createElement('canvas');
  calCanvas.width = 256;
  calCanvas.height = 320;
  const calCtx = calCanvas.getContext('2d')!;
  drawDeskCalendarCanvas(calCtx, initialCalendar);
  const calTex = track(new THREE.CanvasTexture(calCanvas));
  calTex.colorSpace = THREE.SRGBColorSpace;
  calTex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));

  const calGroup = new THREE.Group();
  calGroup.position.set(1.34, DESK_TOP_Y, -0.36);
  calGroup.rotation.y = -0.46;
  booth.add(calGroup);

  addBox(calGroup, 0.20, 0.015, 0.14, darkWoodMat, 0, 0.0075, 0, true, true);
  const calBack = addBox(calGroup, 0.18, 0.21, 0.012, darkWoodMat, 0, 0.105, -0.04);
  calBack.rotation.x = 0.28;
  const calFaceMat = track(new THREE.MeshStandardMaterial({ map: calTex, roughness: 0.85 }));
  const calFaceGeo = track(new THREE.PlaneGeometry(0.175, 0.215));
  const calFace = new THREE.Mesh(calFaceGeo, calFaceMat);
  calFace.position.set(0, 0.11, 0.018);
  calFace.rotation.x = -0.22;
  calGroup.add(calFace);

  const calProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.28, 0.28, 0.22)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  calProxy.position.set(0, 0.12, 0.02);
  calGroup.add(calProxy);
  tagClickable(calFace, 'calendar');
  tagClickable(calProxy, 'calendar');
  let lastCalMonth = initialCalendar.month;
  let calFlipAnim = 0;

  // ==================== ID CARD, UANG TUNAI & SLIDE TIKET DI NAMPAN TRANSAKSI ====================
  const idCardTex = track(createIdCardTrayTexture(maxAnisotropy));
  const idCardMat = track(
    new THREE.MeshStandardMaterial({ map: idCardTex, roughness: 0.42, metalness: 0.05 }),
  );
  const idCardTrayMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.008, 0.072)), idCardMat);
  idCardTrayMesh.position.set(0.08, DESK_TOP_Y + 0.022, -0.58);
  idCardTrayMesh.rotation.y = 0.22;
  idCardTrayMesh.visible = false;
  booth.add(idCardTrayMesh);

  // Cash bill & coins landing on left side of center transaction tray
  const trayCashGroup = new THREE.Group();
  trayCashGroup.position.set(-0.08, DESK_TOP_Y + 0.022, -0.58);
  trayCashGroup.rotation.y = -0.14;
  trayCashGroup.visible = false;
  booth.add(trayCashGroup);

  const trayCashBillMaterials: Record<number, THREE.MeshStandardMaterial> = {};
  [100000, 50000, 20000, 10000, 5000, 2000, 1000].forEach((nom) => {
    const tex = track(createRupiahBillTexture(nom, maxAnisotropy));
    trayCashBillMaterials[nom] = track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 }));
  });
  const trayCashBillMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.125, 0.006, 0.062)),
    trayCashBillMaterials[50000],
  );
  trayCashBillMesh.position.y = 0.003;
  trayCashBillMesh.castShadow = true;
  trayCashGroup.add(trayCashBillMesh);
  const trayCoinA = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.015, 0.015, 0.004, 12)),
    brassMat,
  );
  trayCoinA.position.set(0.04, 0.008, 0.018);
  trayCashGroup.add(trayCoinA);
  const trayCoinB = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.013, 0.013, 0.004, 12)),
    brassMat,
  );
  trayCoinB.position.set(0.02, 0.008, 0.025);
  trayCashGroup.add(trayCoinB);
  let trayCashDropAnim = 0;

  // Sliding ticket pushed through glass window slot on handover
  const slotSlideGroup = new THREE.Group();
  slotSlideGroup.position.set(0, DESK_TOP_Y + 0.026, -0.56);
  slotSlideGroup.visible = false;
  booth.add(slotSlideGroup);
  const slideTicketOne = new THREE.Mesh(ticketGeo, ticketMat);
  slideTicketOne.rotation.x = -Math.PI / 2;
  slotSlideGroup.add(slideTicketOne);
  const slideTicketTwo = new THREE.Mesh(ticketGeo, ticketMat);
  slideTicketTwo.rotation.x = -Math.PI / 2;
  slideTicketTwo.rotation.z = -0.15;
  slideTicketTwo.position.set(0.045, 0.004, 0.015);
  slotSlideGroup.add(slideTicketTwo);
  let ticketSlideAnim = 0;

  // ==================== PHASE 3: BUKU LOG, HT RADIO, RADIO MINI, LOST & FOUND, GIFT, ISTIRAHAT ====================
  // A. Buku Log Serah Terima Shift (clickable)
  const logTex = track(createLogbookCoverTexture(maxAnisotropy));
  const logGroup = new THREE.Group();
  logGroup.position.set(-1.26, DESK_TOP_Y, 0.02);
  logGroup.rotation.y = 0.22;
  booth.add(logGroup);

  const paperEdgeMat = track(new THREE.MeshStandardMaterial({ color: 0xeee5d2, roughness: 0.9 }));
  addBox(logGroup, 0.22, 0.028, 0.28, paperEdgeMat, 0, 0.014, 0, true, true);
  const logCover = addBox(
    logGroup,
    0.226,
    0.008,
    0.286,
    track(new THREE.MeshStandardMaterial({ map: logTex, roughness: 0.65 })),
    0,
    0.031,
    0,
    true,
    true,
  );
  const logProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.28, 0.14, 0.34)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  logProxy.position.y = 0.05;
  logGroup.add(logProxy);
  tagClickable(logCover, 'logbook');
  tagClickable(logProxy, 'logbook');

  // B. Radio HT (Handy Talky) 3D di meja kanan depan (clickable)
  const htGroup = new THREE.Group();
  htGroup.position.set(0.68, DESK_TOP_Y, 0.03);
  htGroup.rotation.y = -0.35;
  booth.add(htGroup);

  addBox(htGroup, 0.078, 0.165, 0.046, steelDarkMat, 0, 0.0825, 0, true, true);
  const htAnt = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.006, 0.008, 0.14, 8)),
    steelDarkMat,
  );
  htAnt.position.set(-0.02, 0.22, 0);
  htGroup.add(htAnt);
  const htLedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b4d45,
      emissive: 0x2b7352,
      emissiveIntensity: 0.2,
      roughness: 0.2,
    }),
  );
  const htLed = new THREE.Mesh(track(new THREE.SphereGeometry(0.009, 8, 8)), htLedMat);
  htLed.position.set(0.02, 0.155, 0.024);
  htGroup.add(htLed);
  addBox(htGroup, 0.056, 0.042, 0.008, pcPlasticMat, 0, 0.105, 0.023);
  const htProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.11, 0.28, 0.12)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  htProxy.position.y = 0.12;
  htGroup.add(htProxy);
  tagClickable(htProxy, 'ht_radio');

  // Physical miniature mute dock switch beside HT (non-overlapping hitbox)
  const htMuteGroup = new THREE.Group();
  htMuteGroup.position.set(0.095, 0.014, 0.032);
  htGroup.add(htMuteGroup);
  addBox(htMuteGroup, 0.042, 0.016, 0.042, steelDarkMat, 0, 0, 0, true, true);
  const htMuteCapMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x2b7352,
      emissiveIntensity: 0.5,
      roughness: 0.35,
    }),
  );
  const htMuteBtn = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.012, 0.013, 0.014, 10)),
    htMuteCapMat,
  );
  htMuteBtn.position.y = 0.013;
  htMuteGroup.add(htMuteBtn);
  const htMuteProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.075, 0.075, 0.075)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  htMuteProxy.position.y = 0.016;
  htMuteGroup.add(htMuteProxy);
  tagClickable(htMuteBtn, 'ht_mute');
  tagClickable(htMuteProxy, 'ht_mute');

  // C. Radio Meja Mini Retro (clickable toggle on/off)
  const miniRadioTex = track(createMiniRadioFaceTexture(maxAnisotropy));
  const deskRadioGroup = new THREE.Group();
  deskRadioGroup.position.set(0.92, DESK_TOP_Y, -0.62);
  deskRadioGroup.rotation.y = -0.28;
  booth.add(deskRadioGroup);

  addBox(deskRadioGroup, 0.24, 0.14, 0.11, woodMat, 0, 0.07, 0, true, true);
  const radioFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.215, 0.105)),
    track(
      new THREE.MeshStandardMaterial({
        map: miniRadioTex,
        roughness: 0.45,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  radioFace.position.set(0, 0.072, 0.066);
  deskRadioGroup.add(radioFace);
  const radioLedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe8c373,
      emissive: 0xffc65a,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    }),
  );
  const radioLed = new THREE.Mesh(track(new THREE.SphereGeometry(0.008, 8, 8)), radioLedMat);
  radioLed.position.set(0.095, 0.115, 0.057);
  deskRadioGroup.add(radioLed);
  const radioProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.30, 0.22, 0.18)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  radioProxy.position.y = 0.08;
  deskRadioGroup.add(radioProxy);
  tagClickable(radioProxy, 'desk_radio');

  // D. Lost & Found Item on wooden slot tray (payung / kacamata / dompet)
  const lostItemGroup = new THREE.Group();
  lostItemGroup.position.set(-0.12, DESK_TOP_Y + 0.025, -0.56);
  lostItemGroup.visible = false;
  booth.add(lostItemGroup);

  const lfPayung = new THREE.Group();
  const lfUmbrell = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.022, 0.22, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0x355c7d, roughness: 0.55 })),
  );
  lfUmbrell.rotation.z = Math.PI / 2;
  lfUmbrell.position.y = 0.02;
  lfPayung.add(lfUmbrell);
  const lfHandle = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.016, 0.005, 6, 10, Math.PI)),
    darkWoodMat,
  );
  lfHandle.position.set(0.11, 0.02, 0);
  lfPayung.add(lfHandle);
  lostItemGroup.add(lfPayung);

  const lfKacamata = new THREE.Group();
  const lensGeoLF = track(new THREE.BoxGeometry(0.042, 0.025, 0.008));
  const lfL = new THREE.Mesh(lensGeoLF, steelDarkMat);
  lfL.position.set(-0.028, 0.018, 0);
  const lfR = new THREE.Mesh(lensGeoLF, steelDarkMat);
  lfR.position.set(0.028, 0.018, 0);
  const lfBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.006, 0.008)), brassMat);
  lfBar.position.set(0, 0.02, 0);
  lfKacamata.add(lfL, lfR, lfBar);
  lostItemGroup.add(lfKacamata);

  const lfDompet = new THREE.Group();
  addBox(
    lfDompet,
    0.10,
    0.022,
    0.075,
    track(new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.65 })),
    0,
    0.011,
    0,
    true,
    true,
  );
  addBox(lfDompet, 0.018, 0.008, 0.018, brassMat, 0, 0.023, 0.028);
  lostItemGroup.add(lfDompet);

  const lfProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.24, 0.14, 0.18)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  lfProxy.position.y = 0.04;
  lostItemGroup.add(lfProxy);
  tagClickable(lfProxy, 'lost_item');

  // E. Oleh-oleh kecil (gorengan/kue) dari pelanggan tetap
  const giftGroup = new THREE.Group();
  giftGroup.position.set(0.14, DESK_TOP_Y + 0.022, -0.52);
  giftGroup.visible = false;
  booth.add(giftGroup);
  addBox(
    giftGroup,
    0.11,
    0.016,
    0.09,
    track(new THREE.MeshStandardMaterial({ color: 0xd9a86c, roughness: 0.85 })),
    0,
    0.008,
    0,
    true,
    true,
  );
  [
    [-0.025, 0.024, 0],
    [0.022, 0.024, 0.01],
    [0, 0.036, -0.012],
  ].forEach(([gx, gy, gz]) => {
    const snack = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.02, 8, 6)),
      track(new THREE.MeshStandardMaterial({ color: 0xb97430, roughness: 0.82 })),
    );
    snack.scale.set(1.2, 0.65, 1.0);
    snack.position.set(gx, gy, gz);
    giftGroup.add(snack);
  });
  const giftProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 0.12, 0.16)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  giftProxy.position.y = 0.04;
  giftGroup.add(giftProxy);
  tagClickable(giftProxy, 'gift_snack');

  // F. Papan kecil "ISTIRAHAT" di dekat kaca depan saat jeda ngopi
  const restTex = track(createRestSignTexture(maxAnisotropy));
  const restSignGroup = new THREE.Group();
  restSignGroup.position.set(0, DESK_TOP_Y + 0.01, -0.68);
  restSignGroup.visible = false;
  booth.add(restSignGroup);
  const restBoard = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.38, 0.19, 0.018)),
    track(new THREE.MeshStandardMaterial({ map: restTex, roughness: 0.5 })),
  );
  restBoard.position.y = 0.105;
  restBoard.rotation.x = -0.14;
  restSignGroup.add(restBoard);
  const restProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.42, 0.24, 0.12)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  restProxy.position.y = 0.11;
  restSignGroup.add(restProxy);
  tagClickable(restProxy, 'rest_sign');

  // ==================== DEKORASI PERSONAL 3D (TOKO) ====================
  // 1. Lampu Meja Hangat (always visible & clickable to toggle Warm / Netral / Cozy)
  const deskLampGroup = new THREE.Group();
  deskLampGroup.position.set(-1.16, DESK_TOP_Y, -0.60);
  deskLampGroup.visible = true;
  booth.add(deskLampGroup);

  const lampBase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.085, 0.095, 0.03, 16)),
    brassMat,
  );
  lampBase.position.y = 0.015;
  lampBase.castShadow = true;
  deskLampGroup.add(lampBase);

  const lampNeck = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.014, 0.018, 0.28, 10)),
    brassMat,
  );
  lampNeck.position.set(0, 0.16, -0.02);
  lampNeck.rotation.x = 0.18;
  deskLampGroup.add(lampNeck);

  const deskLampShadeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2a6149,
      emissive: 0xffd27a,
      emissiveIntensity: 0.35,
      roughness: 0.32,
      metalness: 0.25,
      side: THREE.DoubleSide,
    }),
  );
  const lampShade = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.12, 0.11, 14, 1, true)),
    deskLampShadeMat,
  );
  lampShade.position.set(0, 0.31, 0.03);
  lampShade.rotation.x = 0.25;
  deskLampGroup.add(lampShade);

  const deskLampLight = new THREE.PointLight(0xffbe70, 0, 2.9, 2.0);
  deskLampLight.position.set(0, 0.24, 0.08);
  deskLampGroup.add(deskLampLight);
  addContactShadow(deskLampGroup, 0.26, 0.26, 0, 0, 0.0028);

  const lampHitProxy = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.14, 0.14, 0.38, 10)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  lampHitProxy.position.set(0, 0.19, 0);
  deskLampGroup.add(lampHitProxy);
  tagClickable(lampHitProxy, 'desk_lamp');

  // Lightweight contact shadows under hero desk equipment (grounded even in Low graphics mode)
  addContactShadow(booth, 0.56, 0.30, -0.74, -0.38, DESK_TOP_Y + 0.0028); // Monitor
  addContactShadow(booth, 0.34, 0.26, -0.34, -0.56, DESK_TOP_Y + 0.0028); // Printer
  addContactShadow(booth, 0.16, 0.16, 0.36, -0.66, DESK_TOP_Y + 0.0028); // Queue bell
  addContactShadow(booth, 0.24, 0.18, 0.26, -0.38, DESK_TOP_Y + 0.0028); // Stamp & ink pad
  addContactShadow(booth, 0.44, 0.32, 0.92, -0.24, DESK_TOP_Y + 0.0028); // Cash drawer
  addContactShadow(booth, 0.20, 0.18, 0.64, -0.62, DESK_TOP_Y + 0.0028); // QRIS stand
  addContactShadow(booth, 0.18, 0.18, -1.08, -0.14, DESK_TOP_Y + 0.0028); // Coffee mug
  addContactShadow(booth, 0.22, 0.18, 1.34, -0.36, DESK_TOP_Y + 0.0028); // Desk calendar
  addContactShadow(booth, 0.26, 0.30, -1.26, 0.02, DESK_TOP_Y + 0.0028); // Shift logbook
  addContactShadow(booth, 0.14, 0.14, 0.68, 0.03, DESK_TOP_Y + 0.0028); // HT radio
  addContactShadow(booth, 0.26, 0.18, 0.92, -0.62, DESK_TOP_Y + 0.0028); // Desk radio
  addContactShadow(booth, 0.18, 0.16, -1.00, -0.66, DESK_TOP_Y + 0.0028); // Photo frame
  addContactShadow(booth, 0.16, 0.16, -0.24, -0.66, DESK_TOP_Y + 0.0028); // Desk mic

  // 2. Pot Kaktus Mini (decor_cactus)
  const cactusGroup = new THREE.Group();
  cactusGroup.position.set(1.24, DESK_TOP_Y, -0.10);
  cactusGroup.visible = false;
  booth.add(cactusGroup);
  addContactShadow(cactusGroup, 0.19, 0.19, 0, 0, 0.0028);

  const miniPotMat = track(new THREE.MeshStandardMaterial({ color: 0xb15f42, roughness: 0.85 }));
  const miniPot = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.062, 0.045, 0.085, 12)),
    miniPotMat,
  );
  miniPot.position.y = 0.0425;
  miniPot.castShadow = true;
  cactusGroup.add(miniPot);

  const cactusBodyMat = track(new THREE.MeshStandardMaterial({ color: 0x3b7a4a, roughness: 0.82 }));
  const cactusStem = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.034, 0.03, 0.11, 8)),
    cactusBodyMat,
  );
  cactusStem.position.y = 0.125;
  cactusStem.castShadow = true;
  cactusGroup.add(cactusStem);

  const cactusArm = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.016, 0.055, 8)),
    cactusBodyMat,
  );
  cactusArm.position.set(0.038, 0.135, 0);
  cactusArm.rotation.z = -0.6;
  cactusGroup.add(cactusArm);

  const flowerMat = track(new THREE.MeshStandardMaterial({ color: 0xe68d6f, roughness: 0.6 }));
  const cactusFlower = new THREE.Mesh(track(new THREE.SphereGeometry(0.014, 8, 6)), flowerMat);
  cactusFlower.position.set(0, 0.185, 0);
  cactusGroup.add(cactusFlower);

  // 3. Mug Kopi Custom (decor_mug)
  const customMugGroup = new THREE.Group();
  customMugGroup.position.set(-1.08, DESK_TOP_Y, -0.14);
  customMugGroup.visible = false;
  booth.add(customMugGroup);

  const customMugMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e4a3a, roughness: 0.22, metalness: 0.1 }),
  );
  const customCup = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.05, 0.046, 0.105, 16)),
    customMugMat,
  );
  customCup.position.y = 0.0525;
  customCup.castShadow = true;
  customMugGroup.add(customCup);

  const customRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.049, 0.005, 8, 18)),
    brassMat,
  );
  customRim.rotation.x = Math.PI / 2;
  customRim.position.y = 0.104;
  customMugGroup.add(customRim);

  const customHandle = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.024, 0.0065, 8, 12, Math.PI)),
    brassMat,
  );
  customHandle.rotation.z = -Math.PI / 2;
  customHandle.position.set(0.05, 0.055, 0);
  customMugGroup.add(customHandle);

  // 4. Bingkai Foto Kecil (decor_frame)
  const frameGroup = new THREE.Group();
  frameGroup.position.set(-1.00, DESK_TOP_Y, -0.66);
  frameGroup.rotation.y = 0.42;
  frameGroup.visible = false;
  booth.add(frameGroup);

  const frameTex = track(createPhotoFrameTexture(maxAnisotropy));
  addBox(frameGroup, 0.18, 0.145, 0.018, darkWoodMat, 0, 0.078, 0, true, true);
  const framePhoto = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.148, 0.114)),
    track(
      new THREE.MeshStandardMaterial({
        map: frameTex,
        roughness: 0.55,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  framePhoto.position.set(0, 0.078, 0.020);
  frameGroup.add(framePhoto);

  // ==================== DEKORASI 17 AGUSTUS (MERAH-PUTIH) ====================
  const hutRiGroup = new THREE.Group();
  hutRiGroup.visible = Boolean(initialCalendar.activeEvent?.isHutRi);
  scene.add(hutRiGroup);

  const redClothMat = track(new THREE.MeshStandardMaterial({ color: 0xc92c2c, roughness: 0.8 }));
  const whiteClothMat = track(new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.8 }));

  // Merah-putih triangular bunting across window top inside frame
  for (let i = 0; i < 11; i += 1) {
    const fx = -0.95 + i * 0.19;
    const fy = 1.98 - Math.sin((i / 10) * Math.PI) * 0.09;
    const flagGeo = track(new THREE.ConeGeometry(0.07, 0.13, 3));
    const flag = new THREE.Mesh(flagGeo, i % 2 === 0 ? redClothMat : whiteClothMat);
    flag.position.set(fx, fy, -0.78);
    flag.rotation.x = Math.PI;
    hutRiGroup.add(flag);
  }
  // Small red-white banner ribbons along platform pillars
  [-2.5, 2.5].forEach((px) => {
    const ribTop = addBox(hutRiGroup, 0.24, 0.26, 0.05, redClothMat, px, 2.38, -3.45);
    const ribBot = addBox(hutRiGroup, 0.24, 0.26, 0.05, whiteClothMat, px, 2.12, -3.45);
    void ribTop;
    void ribBot;
  });

  // ==================== 8. MIKROFON LOKET ====================
  const micGroup = new THREE.Group();
  micGroup.position.set(-0.24, DESK_TOP_Y, -0.66);
  booth.add(micGroup);
  addBox(micGroup, 0.08, 0.025, 0.09, steelDarkMat, 0, 0.0125, 0, true, true);
  const micCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.025, 0),
    new THREE.Vector3(0, 0.14, -0.02),
    new THREE.Vector3(0.02, 0.22, 0.06),
  ]);
  const micStemGeo = track(new THREE.TubeGeometry(micCurve, 12, 0.007, 8, false));
  const micStem = new THREE.Mesh(micStemGeo, steelDarkMat);
  micGroup.add(micStem);
  const micHeadGeo = track(new THREE.SphereGeometry(0.018, 10, 8));
  const micHead = new THREE.Mesh(micHeadGeo, brassMat);
  micHead.position.set(0.02, 0.22, 0.065);
  micGroup.add(micHead);

  // Push-to-talk PA button on microphone base (clickable)
  const micBtn = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.014, 0.015, 0.012, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0xb94232, roughness: 0.4 })),
  );
  micBtn.position.set(0, 0.028, 0.024);
  micGroup.add(micBtn);
  const micProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.16, 0.26, 0.18)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  micProxy.position.set(0, 0.10, 0.02);
  micGroup.add(micProxy);
  tagClickable(micProxy, 'mic_button');

  // ==================== KIPAS ANGIN DINDING ====================
  const fanMount = new THREE.Group();
  fanMount.position.set(-1.74, 2.08, -0.18);
  fanMount.rotation.y = Math.PI / 2 - 0.35;
  booth.add(fanMount);

  addBox(fanMount, 0.14, 0.20, 0.05, pcPlasticMat, 0, -0.06, 0.025);
  const fanHead = new THREE.Group();
  fanHead.position.set(0, 0.06, 0.18);
  fanMount.add(fanHead);

  const motorGeo = track(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 12));
  const motor = new THREE.Mesh(motorGeo, pillarGreenMat);
  motor.rotation.x = Math.PI / 2;
  fanHead.add(motor);

  const cageGeo = track(new THREE.TorusGeometry(0.24, 0.012, 8, 24));
  const cage = new THREE.Mesh(cageGeo, steelDarkMat);
  cage.position.z = 0.09;
  fanHead.add(cage);

  const fanBlades = new THREE.Group();
  fanBlades.position.z = 0.085;
  fanHead.add(fanBlades);
  const bladeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd9cbb0, roughness: 0.4, metalness: 0.2 }),
  );
  for (let i = 0; i < 3; i += 1) {
    const bladeHolder = new THREE.Group();
    bladeHolder.rotation.z = (i * Math.PI * 2) / 3;
    const bGeo = track(new THREE.BoxGeometry(0.075, 0.19, 0.012));
    const b = new THREE.Mesh(bGeo, bladeMat);
    b.position.y = 0.105;
    b.rotation.y = 0.25;
    bladeHolder.add(b);
    fanBlades.add(bladeHolder);
  }
  const hubGeo = track(new THREE.SphereGeometry(0.032, 10, 8));
  const hub = new THREE.Mesh(hubGeo, brassMat);
  fanBlades.add(hub);

  // Invisible generous touch proxy for clicking the wall fan
  const fanProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.56, 0.56, 0.34)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  fanProxy.position.set(0, 0, 0.08);
  fanHead.add(fanProxy);
  tagClickable(fanProxy, 'fan');

  // ==================== JAM DINDING & PAPAN JADWAL ====================
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0, 2.38, -0.73);
  booth.add(clockGroup);

  const clockRimGeo = track(new THREE.CylinderGeometry(0.20, 0.20, 0.04, 24));
  const clockRim = new THREE.Mesh(clockRimGeo, darkWoodMat);
  clockRim.rotation.x = Math.PI / 2;
  clockGroup.add(clockRim);

  const clockFaceGeo = track(new THREE.CircleGeometry(0.18, 24));
  const clockFaceMat = track(new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.6 }));
  const clockFace = new THREE.Mesh(clockFaceGeo, clockFaceMat);
  clockFace.position.z = 0.022;
  clockGroup.add(clockFace);

  const clockHourHand = new THREE.Group();
  clockHourHand.position.z = 0.028;
  addBox(clockHourHand, 0.014, 0.095, 0.008, steelDarkMat, 0, 0.038, 0);
  clockGroup.add(clockHourHand);

  const clockMinuteHand = new THREE.Group();
  clockMinuteHand.position.z = 0.032;
  addBox(clockMinuteHand, 0.01, 0.135, 0.008, brassMat, 0, 0.055, 0);
  clockGroup.add(clockMinuteHand);

  const clockProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.44, 0.44, 0.12)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  clockProxy.position.z = 0.02;
  clockGroup.add(clockProxy);
  tagClickable(clockRim, 'wall_clock');
  tagClickable(clockFace, 'wall_clock');
  tagClickable(clockProxy, 'wall_clock');
  let clockWobbleTimer = 0;

  // Schedule board on right wall (offset 0.015 dari bingkai & polygonOffset)
  const boardFrame = addBox(booth, 0.04, 1.08, 0.86, darkWoodMat, 1.76, 1.56, -0.14);
  const boardFaceGeo = track(new THREE.PlaneGeometry(0.78, 0.98));
  const boardFaceMat = track(
    new THREE.MeshStandardMaterial({
      map: scheduleTex,
      roughness: 0.72,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const boardFace = new THREE.Mesh(boardFaceGeo, boardFaceMat);
  boardFace.rotation.y = -Math.PI / 2;
  boardFace.position.set(1.724, 1.56, -0.14);
  booth.add(boardFace);
  void boardFrame;

  // Mechanical Split-Flap / LED Departure Board (indoor mini + outdoor platform)
  const splitFlapBoard = createSplitFlapBoard(maxAnisotropy, 'SUKAMAJU');
  const flapFaceMat = track(
    new THREE.MeshStandardMaterial({
      map: splitFlapBoard.texture,
      roughness: 0.36,
      metalness: 0.15,
      emissive: 0x16241d,
      emissiveMap: splitFlapBoard.texture,
      emissiveIntensity: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  addBox(booth, 0.045, 0.42, 0.84, steelDarkMat, 1.76, 2.34, -0.14);
  const indoorFlapGeo = track(new THREE.PlaneGeometry(0.78, 0.37));
  const indoorFlap = new THREE.Mesh(indoorFlapGeo, flapFaceMat);
  indoorFlap.rotation.y = -Math.PI / 2;
  indoorFlap.position.set(1.722, 2.34, -0.14);
  booth.add(indoorFlap);

  // Weekly Satisfaction Rating Board on left booth wall (clickable)
  const ratingCanvas = document.createElement('canvas');
  ratingCanvas.width = 256;
  ratingCanvas.height = 192;
  const ratingCtx = ratingCanvas.getContext('2d')!;
  const drawRatingBoard = (avgStars: number, count: number) => {
    ratingCtx.fillStyle = '#f4efe4';
    ratingCtx.fillRect(0, 0, 256, 192);
    ratingCtx.strokeStyle = '#1e332b';
    ratingCtx.lineWidth = 8;
    ratingCtx.strokeRect(4, 4, 248, 184);
    ratingCtx.fillStyle = '#1e332b';
    ratingCtx.fillRect(8, 8, 240, 42);
    ratingCtx.fillStyle = '#e8c373';
    ratingCtx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
    ratingCtx.textAlign = 'center';
    ratingCtx.fillText('RATING MINGGUAN', 128, 35);
    ratingCtx.fillStyle = '#c58a2c';
    ratingCtx.font = 'bold 34px "JetBrains Mono", monospace';
    ratingCtx.fillText(`${avgStars.toFixed(1)} ★`, 128, 102);
    const full = Math.round(avgStars);
    ratingCtx.font = '24px sans-serif';
    ratingCtx.fillText('★'.repeat(Math.max(1, Math.min(5, full))) + '☆'.repeat(Math.max(0, 5 - full)), 128, 138);
    ratingCtx.fillStyle = '#4a5b53';
    ratingCtx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ratingCtx.fillText(`${count} ulasan · Klik detail`, 128, 168);
  };
  drawRatingBoard(4.8, 2);
  const ratingTex = track(new THREE.CanvasTexture(ratingCanvas));
  ratingTex.colorSpace = THREE.SRGBColorSpace;
  ratingTex.anisotropy = Math.min(4, maxAnisotropy);

  const ratingFrame = addBox(booth, 0.04, 0.56, 0.72, darkWoodMat, -1.75, 1.54, -0.34);
  const ratingFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.64, 0.48)),
    track(
      new THREE.MeshStandardMaterial({
        map: ratingTex,
        roughness: 0.65,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  ratingFace.rotation.y = Math.PI / 2;
  ratingFace.position.set(-1.714, 1.54, -0.34);
  booth.add(ratingFace);
  tagClickable(ratingFace, 'rating_board');
  void ratingFrame;

  // ==================== PERON LUAR & ARSITEKTUR JAWA KLASIK ====================
  const platform = new THREE.Group();
  scene.add(platform);

  // Platform concrete/tile slab (y = 0.0 top surface)
  const platFloorMat = trackPbr(
    createPbrStandardMaterial('platform_tile', maxAnisotropy, {
      repeatX: 11,
      repeatY: 2,
      metalness: 0.02,
      bumpScale: 0.014,
      lowRoughness: 0.84,
    }),
  );
  addBox(platform, 28, 0.30, 3.6, platFloorMat, 0, -0.15, -2.55, false, true);

  // Yellow tactile warning line along platform edge
  const yellowLineMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4a438, roughness: 0.82 }),
  );
  addBox(platform, 28, 0.02, 0.18, yellowLineMat, 0, 0.008, -3.95, false, true);

  // Canopy roof & classic dark green steel pillars
  const roofMat = trackPbr(
    createPbrStandardMaterial('brushed_metal', maxAnisotropy, {
      color: 0x4b5c54,
      repeatX: 8,
      repeatY: 2,
      metalness: 0.38,
      bumpScale: 0.006,
      lowRoughness: 0.62,
    }),
  );
  addBox(platform, 26, 0.14, 4.4, roofMat, 0, 3.35, -2.75, true, true);
  // Decorative wooden fascia under canopy
  addBox(platform, 26, 0.18, 0.10, pillarGreenMat, 0, 3.22, -4.85);

  const platformLampMaterials: THREE.MeshStandardMaterial[] = [];
  for (let px = -7.5; px <= 7.5; px += 5.0) {
    // Pillar
    const pilGeo = track(new THREE.CylinderGeometry(0.085, 0.105, 3.32, 12));
    const pil = new THREE.Mesh(pilGeo, pillarGreenMat);
    pil.position.set(px, 1.66, -3.45);
    pil.castShadow = true;
    pil.receiveShadow = true;
    platform.add(pil);

    // Pillar plinth base
    addBox(platform, 0.30, 0.24, 0.30, wallCreamMat, px, 0.12, -3.45);
    // Decorative brackets
    addBox(platform, 0.10, 0.34, 0.85, pillarGreenMat, px, 3.12, -3.45);

    // Hanging warm station lantern
    const lMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfff2d2,
        emissive: 0xffc86b,
        emissiveIntensity: 0.2,
        roughness: 0.3,
      }),
    );
    platformLampMaterials.push(lMat);
    const lCordGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6));
    const lCord = new THREE.Mesh(lCordGeo, steelDarkMat);
    lCord.position.set(px + 2.5, 3.0, -2.6);
    platform.add(lCord);
    const lShadeGeo = track(new THREE.ConeGeometry(0.22, 0.14, 12));
    const lShade = new THREE.Mesh(lShadeGeo, pillarGreenMat);
    lShade.position.set(px + 2.5, 2.74, -2.6);
    platform.add(lShade);
    const lBulbGeo = track(new THREE.SphereGeometry(0.085, 10, 8));
    const lBulb = new THREE.Mesh(lBulbGeo, lMat);
    lBulb.position.set(px + 2.5, 2.66, -2.6);
    platform.add(lBulb);
  }

  // Hanging classic platform sign "SUKAMAJU"
  const platSignGeo = track(new THREE.BoxGeometry(1.9, 0.44, 0.06));
  const platSignMat = track(
    new THREE.MeshStandardMaterial({ map: platformSignTex, roughness: 0.45 }),
  );
  const platSign = new THREE.Mesh(platSignGeo, platSignMat);
  platSign.position.set(-2.35, 2.48, -2.95);
  platform.add(platSign);

  // Outdoor hanging Split-Flap departure board visible through the front window
  addBox(platform, 1.66, 0.84, 0.08, steelDarkMat, 1.48, 2.46, -2.95);
  const outdoorFlapGeo = track(new THREE.PlaneGeometry(1.56, 0.76));
  const outdoorFlap = new THREE.Mesh(outdoorFlapGeo, flapFaceMat);
  outdoorFlap.position.set(1.48, 2.46, -2.894);
  platform.add(outdoorFlap);

  // Wooden platform bench
  addBox(platform, 1.55, 0.08, 0.46, darkWoodMat, 2.15, 0.44, -2.85, true, true);
  addBox(platform, 1.55, 0.42, 0.07, darkWoodMat, 2.15, 0.72, -3.08, true, true);
  addBox(platform, 0.08, 0.44, 0.42, pillarGreenMat, 1.52, 0.22, -2.85);
  addBox(platform, 0.08, 0.44, 0.42, pillarGreenMat, 2.78, 0.22, -2.85);

  // Subtle sleeping passenger silhouette on platform bench (evening / quiet hours)
  const sleepingGroup = new THREE.Group();
  sleepingGroup.position.set(2.15, 0.48, -2.82);
  sleepingGroup.visible = false;
  platform.add(sleepingGroup);
  const sleepCoatMat = track(new THREE.MeshStandardMaterial({ color: 0x3b586e, roughness: 0.85 }));
  const sleepSkinMat = track(new THREE.MeshStandardMaterial({ color: 0xd9b18e, roughness: 0.78 }));
  const sleepHairMat = track(new THREE.MeshStandardMaterial({ color: 0x26211d, roughness: 0.9 }));
  addBox(sleepingGroup, 0.42, 0.52, 0.26, sleepCoatMat, 0, 0.26, -0.02, true);
  addBox(sleepingGroup, 0.34, 0.28, 0.28, sleepCoatMat, 0, 0.08, 0.14);
  const sleepHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.145, 10, 8)), sleepSkinMat);
  sleepHead.position.set(0.06, 0.62, -0.04);
  sleepHead.rotation.z = -0.35;
  sleepHead.castShadow = true;
  sleepingGroup.add(sleepHead);
  const sleepCap = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55)),
    sleepHairMat,
  );
  sleepCap.position.set(0.06, 0.64, -0.05);
  sleepCap.rotation.z = -0.35;
  sleepingGroup.add(sleepCap);
  // Small travel bag next to bench
  addBox(sleepingGroup, 0.28, 0.24, 0.18, track(new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.82 })), -0.45, 0.12, 0.02);

  // Potted tropical plants (left & right of platform)
  const potMat = track(new THREE.MeshStandardMaterial({ color: 0x9b5a3c, roughness: 0.88 }));
  const leafMat = track(new THREE.MeshStandardMaterial({ color: 0x3b6e47, roughness: 0.82 }));
  [-3.8, 3.8].forEach((tx) => {
    const pot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.17, 0.42, 10)), potMat);
    pot.position.set(tx, 0.21, -2.6);
    pot.castShadow = true;
    platform.add(pot);
    const foliage = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.40, 0)), leafMat);
    foliage.position.set(tx, 0.74, -2.6);
    foliage.scale.set(1.0, 1.15, 1.0);
    foliage.castShadow = true;
    platform.add(foliage);
  });

  // 3D Yellow Wet Floor Warning A-Frame Sign on outer platform
  const wetSignGroup = new THREE.Group();
  wetSignGroup.position.set(-1.12, 0, -2.28);
  wetSignGroup.rotation.y = 0.24;
  wetSignGroup.visible = false;
  platform.add(wetSignGroup);

  const wetCanvas = document.createElement('canvas');
  wetCanvas.width = 160;
  wetCanvas.height = 220;
  const wc = wetCanvas.getContext('2d')!;
  wc.fillStyle = '#f2bf24';
  wc.fillRect(0, 0, 160, 220);
  wc.strokeStyle = '#1b1d1c';
  wc.lineWidth = 8;
  wc.strokeRect(10, 10, 140, 200);
  wc.fillStyle = '#1b1d1c';
  wc.beginPath();
  wc.moveTo(80, 38);
  wc.lineTo(126, 118);
  wc.lineTo(34, 118);
  wc.closePath();
  wc.stroke();
  wc.font = 'bold 42px sans-serif';
  wc.textAlign = 'center';
  wc.fillText('!', 80, 108);
  wc.font = 'bold 20px sans-serif';
  wc.fillText('LANTAI', 80, 158);
  wc.fillText('BASAH', 80, 184);
  const wetTex = track(new THREE.CanvasTexture(wetCanvas));
  wetTex.colorSpace = THREE.SRGBColorSpace;
  wetTex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  const wetMat = track(new THREE.MeshStandardMaterial({ map: wetTex, roughness: 0.45 }));
  const wetPanelFront = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.48, 0.025)), wetMat);
  wetPanelFront.position.set(0, 0.23, 0.075);
  wetPanelFront.rotation.x = -0.22;
  wetPanelFront.castShadow = true;
  wetSignGroup.add(wetPanelFront);
  const wetPanelBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.48, 0.025)), wetMat);
  wetPanelBack.position.set(0, 0.23, -0.075);
  wetPanelBack.rotation.x = 0.22;
  wetPanelBack.castShadow = true;
  wetSignGroup.add(wetPanelBack);

  // ==================== REL & KERETA API LOKAL ====================
  const ballastMat = trackPbr(
    createPbrStandardMaterial('track_ballast', maxAnisotropy, {
      repeatX: 16,
      repeatY: 2,
      metalness: 0.0,
      bumpScale: 0.032,
      lowRoughness: 0.95,
    }),
  );
  addBox(scene, 60, 0.4, 8.0, ballastMat, 0, -0.58, -7.8, false, true);

  // Steel rails
  const railMat = trackPbr(
    createPbrStandardMaterial('brushed_metal', maxAnisotropy, {
      color: 0x8e9598,
      repeatX: 12,
      repeatY: 1,
      metalness: 0.82,
      bumpScale: 0.004,
      lowRoughness: 0.36,
    }),
  );
  addBox(scene, 60, 0.10, 0.10, railMat, 0, -0.28, -5.45);
  addBox(scene, 60, 0.10, 0.10, railMat, 0, -0.28, -6.90);

  // Instanced sleepers
  const sleeperGeo = track(new THREE.BoxGeometry(0.24, 0.08, 2.0));
  const sleeperMat = trackPbr(
    createPbrStandardMaterial('dark_oak', maxAnisotropy, {
      color: 0x7b6553,
      repeatX: 1,
      repeatY: 1,
      metalness: 0.0,
      bumpScale: 0.01,
      lowRoughness: 0.92,
    }),
  );
  const sleeperCount = 46;
  const sleepers = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < sleeperCount; i += 1) {
    dummy.position.set(-22.5 + i * 1.0, -0.34, -6.18);
    dummy.updateMatrix();
    sleepers.setMatrixAt(i, dummy.matrix);
  }
  sleepers.instanceMatrix.needsUpdate = true;
  sleepers.computeBoundingSphere();
  scene.add(sleepers);

  // Distant green Java hills horizon backdrop (never boxed void)
  const fieldMat = track(new THREE.MeshStandardMaterial({ color: 0x4c6848, roughness: 0.96 }));
  addBox(scene, 140, 0.4, 80, fieldMat, 0, -0.85, -45);
  const hillGroup = new THREE.Group();
  scene.add(hillGroup);
  const hillMat = track(new THREE.MeshStandardMaterial({ color: 0x3b5842, roughness: 0.95 }));
  [
    [-18, 2.8, -32, 16, 6.2, 10],
    [4, 4.2, -38, 22, 8.8, 12],
    [24, 2.5, -30, 15, 5.5, 9],
  ].forEach(([hx, hy, hz, sx, sy, sz]) => {
    const hillGeo = track(new THREE.SphereGeometry(1, 14, 10));
    const hill = new THREE.Mesh(hillGeo, hillMat);
    hill.position.set(hx, hy - 1.5, hz);
    hill.scale.set(sx, sy, sz);
    hillGroup.add(hill);
  });

  // Extra tracks & city skyline variants for Menengah & Hub stations
  const extraTrackMenengah = new THREE.Group();
  extraTrackMenengah.visible = false;
  scene.add(extraTrackMenengah);
  addBox(extraTrackMenengah, 60, 0.10, 0.10, railMat, 0, -0.28, -9.2);
  addBox(extraTrackMenengah, 60, 0.10, 0.10, railMat, 0, -0.28, -10.65);
  const townBuildingMat = track(new THREE.MeshStandardMaterial({ color: 0xcbbda4, roughness: 0.88 }));
  [
    [-14, 3.2, -24, 5.2, 6.8, 4.2],
    [-4, 4.0, -26, 6.0, 8.2, 4.8],
    [9, 3.6, -24, 5.5, 7.2, 4.4],
    [19, 2.9, -23, 4.8, 5.8, 4.0],
  ].forEach(([bx, by, bz, bw, bh, bd]) => {
    addBox(extraTrackMenengah, bw, bh, bd, townBuildingMat, bx, by - 0.8, bz);
  });

  const extraTrackHub = new THREE.Group();
  extraTrackHub.visible = false;
  scene.add(extraTrackHub);
  addBox(extraTrackHub, 60, 0.10, 0.10, railMat, 0, -0.28, -13.0);
  addBox(extraTrackHub, 60, 0.10, 0.10, railMat, 0, -0.28, -14.45);
  const hubTowerMat = track(new THREE.MeshStandardMaterial({ color: 0x61737a, roughness: 0.42, metalness: 0.35 }));
  const hubWinMat = track(new THREE.MeshStandardMaterial({ color: 0xffe6a8, emissive: 0xffd07a, emissiveIntensity: 0.32, roughness: 0.3 }));
  [
    [-18, 6.5, -28, 5.8, 13.5, 5.0],
    [-8, 8.2, -31, 6.4, 16.8, 5.4],
    [3, 9.5, -33, 7.2, 19.2, 5.8],
    [14, 7.0, -29, 6.0, 14.2, 5.2],
  ].forEach(([bx, by, bz, bw, bh, bd]) => {
    addBox(extraTrackHub, bw, bh, bd, hubTowerMat, bx, by - 0.8, bz);
    addBox(extraTrackHub, bw * 0.72, bh * 0.08, 0.12, hubWinMat, bx, by + 1.2, bz + bd / 2 + 0.04);
    addBox(extraTrackHub, bw * 0.72, bh * 0.08, 0.12, hubWinMat, bx, by - 1.2, bz + bd / 2 + 0.04);
  });

  // Distant passing Indonesian local train (orange/cream/green heritage livery)
  const trainGroup = new THREE.Group();
  trainGroup.position.set(-26, -0.22, -6.18);
  scene.add(trainGroup);

  const trainCreamMat = track(
    new THREE.MeshStandardMaterial({ color: 0xefe6d2, roughness: 0.52, metalness: 0.12 }),
  );
  const trainStripeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.48, metalness: 0.15 }),
  );
  const trainBlueMat = track(
    new THREE.MeshStandardMaterial({ color: 0x25493b, roughness: 0.55, metalness: 0.2 }),
  );
  const trainWindowMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0x273c40,
      emissive: 0xffc670,
      emissiveIntensity: 0.15,
      roughness: 0.18,
      metalness: 0.4,
    }),
  );

  // Locomotive + 3 carriages
  const cars = [0, -7.8, -15.6, -23.4];
  cars.forEach((cx, idx) => {
    const car = new THREE.Group();
    car.position.x = cx;
    trainGroup.add(car);
    const isLoco = idx === 0;
    addBox(car, 7.2, 2.35, 2.4, isLoco ? trainStripeMat : trainCreamMat, 0, 1.72, 0);
    addBox(car, 7.24, 0.42, 2.44, trainBlueMat, 0, 0.72, 0);
    addBox(car, 7.24, 0.22, 2.44, trainStripeMat, 0, 1.32, 0);
    addBox(car, 7.1, 0.22, 2.28, steelDarkMat, 0, 2.98, 0);

    // Windows along carriage side
    const winCount = isLoco ? 2 : 6;
    for (let w = 0; w < winCount; w += 1) {
      const wx = isLoco ? 1.4 + w * 1.45 : -2.6 + w * 1.04;
      addBox(car, 0.72, 0.68, 0.06, trainWindowMaterial, wx, 1.98, 1.21);
    }

    // Bogies / wheels
    [-2.2, 2.2].forEach((bx) => {
      const wGeo = track(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 12));
      const wheel = new THREE.Mesh(wGeo, steelDarkMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(bx, 0.36, 1.05);
      car.add(wheel);
    });
  });

  const opsVisuals = buildBoothOpsVisuals(booth, DESK_TOP_Y, (obj, t) => tagClickable(obj, t));

  // Platform cleaning staff (walks along outer platform behind passengers)
  const cleanerRig = buildCleanerModel((obj, t) => tagClickable(obj, t));
  cleanerRig.root.position.set(-2.8, 0, -2.42);
  cleanerRig.root.rotation.y = Math.PI / 2;
  scene.add(cleanerRig.root);

  // Cute station cat perched near left outer window sill
  const stationCatRig = buildStationCatModel((obj, t) => tagClickable(obj, t));
  stationCatRig.root.position.set(-0.78, DESK_TOP_Y + 0.005, -0.92);
  stationCatRig.root.rotation.y = 0.55;
  scene.add(stationCatRig.root);

  const personalVisuals = buildPersonalBoothVisuals(booth, DESK_TOP_Y, tagClickable);
  const deskProps = buildDeskProps(
    booth,
    DESK_TOP_Y,
    maxAnisotropy,
    tagClickable,
    onTrinketStateChange,
  );

  // ==================== 360° BACK WALL INTERIOR (BEHIND PLAYER) ====================
  // 1. Pintu Keluar Loket (center-left of back wall, z = 1.85)
  // Kusen 3 bagian (tiang kiri, tiang kanan, ambang atas) — bukan kotak solid agar tidak coplanar dengan daun pintu!
  addBox(booth, 0.06, 2.18, 0.14, darkWoodMat, -0.82, 1.09, 1.835); // Kusen kiri (x = -0.85..-0.79)
  addBox(booth, 0.06, 2.18, 0.14, darkWoodMat, 0.18, 1.09, 1.835); // Kusen kanan (x = 0.15..0.21)
  addBox(booth, 1.06, 0.10, 0.14, darkWoodMat, -0.32, 2.13, 1.835); // Ambang atas (y = 2.08..2.18)

  const backDoorPivot = new THREE.Group();
  backDoorPivot.position.set(-0.79, 0, 1.805); // Hinged on left jamb, offset 0.02+ dari dinding belakang
  booth.add(backDoorPivot);

  const doorBody = addBox(backDoorPivot, 0.936, 2.075, 0.05, woodMat, 0.47, 1.0375, 0, true, true);
  // Inset wood panel (offset 0.015 di depan daun pintu, tidak tembus dinding belakang)
  addBox(backDoorPivot, 0.68, 0.62, 0.02, darkWoodMat, 0.47, 0.50, -0.030);
  // Frosted upper window pane on door
  const doorGlassMat = track(
    new THREE.MeshStandardMaterial({ color: 0xcbe0de, roughness: 0.25, metalness: 0.1 }),
  );
  addBox(backDoorPivot, 0.52, 0.64, 0.072, doorGlassMat, 0.47, 1.48, -0.004);
  // Brass door handle (clickable to exit for break!)
  const handleBackPlate = addBox(backDoorPivot, 0.06, 0.18, 0.018, brassMat, 0.80, 0.98, -0.034);
  const handleLever = addBox(backDoorPivot, 0.13, 0.028, 0.032, brassMat, 0.76, 0.98, -0.058);
  void handleBackPlate;
  void handleLever;

  // Enamel door sign "PINTU KELUAR · Klik untuk Istirahat"
  const backDoorSignCanvas = document.createElement('canvas');
  backDoorSignCanvas.width = 256;
  backDoorSignCanvas.height = 96;
  const bdCtx = backDoorSignCanvas.getContext('2d')!;
  bdCtx.fillStyle = '#1c362c';
  bdCtx.fillRect(0, 0, 256, 96);
  bdCtx.strokeStyle = '#e8c373';
  bdCtx.lineWidth = 6;
  bdCtx.strokeRect(6, 6, 244, 84);
  bdCtx.fillStyle = '#f6efe0';
  bdCtx.font = 'bold 26px sans-serif';
  bdCtx.textAlign = 'center';
  bdCtx.fillText('PINTU KELUAR', 128, 42);
  bdCtx.fillStyle = '#e8c373';
  bdCtx.font = 'bold 18px sans-serif';
  bdCtx.fillText('Klik untuk Istirahat', 128, 72);
  const backDoorSignTex = track(new THREE.CanvasTexture(backDoorSignCanvas));
  backDoorSignTex.colorSpace = THREE.SRGBColorSpace;
  const backDoorSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.56, 0.21)),
    track(
      new THREE.MeshStandardMaterial({
        map: backDoorSignTex,
        roughness: 0.45,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  backDoorSign.position.set(0.47, 1.94, -0.043);
  backDoorSign.rotation.y = Math.PI;
  backDoorPivot.add(backDoorSign);

  const backDoorProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.06, 2.18, 0.28)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  backDoorProxy.position.set(0.47, 1.09, -0.06);
  backDoorPivot.add(backDoorProxy);
  tagClickable(doorBody, 'back_door');
  tagClickable(backDoorProxy, 'back_door');

  // 2. Papan Jadwal / SOP Kecil (right side of door on back wall, offset + polygonOffset anti Z-fighting)
  const sopCanvas = document.createElement('canvas');
  sopCanvas.width = 256;
  sopCanvas.height = 320;
  const sopCtx = sopCanvas.getContext('2d')!;
  sopCtx.fillStyle = '#f4efe4';
  sopCtx.fillRect(0, 0, 256, 320);
  sopCtx.fillStyle = '#1e3a30';
  sopCtx.fillRect(0, 0, 256, 54);
  sopCtx.fillStyle = '#e8c373';
  sopCtx.font = 'bold 22px sans-serif';
  sopCtx.textAlign = 'center';
  sopCtx.fillText('JADWAL & SOP', 128, 35);
  sopCtx.fillStyle = '#2c3634';
  sopCtx.font = 'bold 16px sans-serif';
  sopCtx.textAlign = 'left';
  const sopLines = [
    '• Shift Pagi: 06.00 - 13.30',
    '• Shift Sore: 13.30 - 21.00',
    '• Istirahat: 1x / shift',
    '  (Maks. 60 menit in-game)',
    '• Jaga kebersihan kaca',
    '• Cek keaslian uang UV',
    '• Tutup laci saat keluar',
  ];
  sopLines.forEach((line, i) => {
    sopCtx.fillText(line, 18, 92 + i * 30);
  });
  const sopTex = track(new THREE.CanvasTexture(sopCanvas));
  sopTex.colorSpace = THREE.SRGBColorSpace;
  addBox(booth, 0.56, 0.68, 0.035, darkWoodMat, 0.58, 1.62, 1.835);
  const sopFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.49, 0.61)),
    track(
      new THREE.MeshStandardMaterial({
        map: sopTex,
        roughness: 0.72,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  sopFace.position.set(0.58, 1.62, 1.803);
  sopFace.rotation.y = Math.PI;
  booth.add(sopFace);

  // 4. Loker Pegawai Baja Hijau (back-right corner)
  const lockerGroup = new THREE.Group();
  lockerGroup.position.set(1.32, 0, 1.56);
  booth.add(lockerGroup);
  const lockerMat = track(
    new THREE.MeshStandardMaterial({ color: 0x315246, roughness: 0.48, metalness: 0.42 }),
  );
  const lockerBody = addBox(lockerGroup, 0.76, 1.92, 0.48, lockerMat, 0, 0.96, 0, true, true);
  tagClickable(lockerBody, 'personal_locker');
  // Two vertical door seams & ventilation louvers
  const lockerSeam = addBox(lockerGroup, 0.015, 1.84, 0.02, steelDarkMat, 0, 0.96, -0.245);
  tagClickable(lockerSeam, 'personal_locker');
  [-0.19, 0.19].forEach((lx) => {
    const lockerHandle = addBox(
      lockerGroup,
      0.028,
      0.08,
      0.03,
      brassMat,
      lx + (lx < 0 ? 0.11 : -0.11),
      1.04,
      -0.255,
    );
    tagClickable(lockerHandle, 'personal_locker');
    for (let v = 0; v < 3; v += 1) {
      const louver = addBox(lockerGroup, 0.22, 0.016, 0.015, steelDarkMat, lx, 1.68 - v * 0.045, -0.246);
      tagClickable(louver, 'personal_locker');
    }
  });
  const lockerProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.90, 2.02, 0.68)),
    track(
      new THREE.MeshBasicMaterial({
        visible: true,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    ),
  );
  lockerProxy.position.set(0, 0.98, -0.08);
  lockerGroup.add(lockerProxy);
  tagClickable(lockerProxy, 'personal_locker');

  // 5. Gantungan Tas & Jaket Seragam (back-left wall)
  const rackGroup = new THREE.Group();
  rackGroup.position.set(-1.32, 1.56, 1.815);
  booth.add(rackGroup);
  addBox(rackGroup, 0.68, 0.10, 0.04, darkWoodMat, 0, 0, 0);
  [-0.22, 0, 0.22].forEach((hx) => {
    const peg = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.012, 0.014, 0.08, 8)),
      brassMat,
    );
    peg.rotation.x = Math.PI / 2;
    peg.position.set(hx, 0, -0.05);
    rackGroup.add(peg);
  });
  // Hanging canvas tote bag
  const bagBody = addBox(
    rackGroup,
    0.24,
    0.30,
    0.09,
    track(new THREE.MeshStandardMaterial({ color: 0xc29e6d, roughness: 0.9 })),
    -0.22,
    -0.28,
    -0.06,
  );
  void bagBody;
  const bagStrap = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.075, 0.01, 6, 12, Math.PI)),
    track(new THREE.MeshStandardMaterial({ color: 0x6e5130, roughness: 0.85 })),
  );
  bagStrap.position.set(-0.22, -0.08, -0.06);
  rackGroup.add(bagStrap);
  // Hanging spare uniform jacket
  addBox(
    rackGroup,
    0.32,
    0.48,
    0.08,
    track(new THREE.MeshStandardMaterial({ color: 0x26486b, roughness: 0.82 })),
    0.22,
    -0.28,
    -0.06,
  );

  // (Tepat 1 kipas angin dinding berada di dinding samping kiri)

  // 7. Kursi / Bangku Petugas Loket 3D (tepat di bawah/belakang kamera pemain)
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0, 0, 1.06);
  booth.add(chairGroup);

  // Varian A: Bangku kayu sederhana klasik
  const chairBasicGroup = new THREE.Group();
  chairGroup.add(chairBasicGroup);
  addBox(chairBasicGroup, 0.46, 0.045, 0.44, woodMat, 0, 0.46, 0, true, true);
  [
    [-0.18, -0.17],
    [0.18, -0.17],
    [-0.18, 0.17],
    [0.18, 0.17],
  ].forEach(([lx, lz]) => {
    addBox(chairBasicGroup, 0.045, 0.45, 0.045, darkWoodMat, lx, 0.225, lz, true);
  });
  // Cross brace & low wooden backrest behind camera
  addBox(chairBasicGroup, 0.36, 0.03, 0.03, darkWoodMat, 0, 0.18, -0.17);
  addBox(chairBasicGroup, 0.36, 0.03, 0.03, darkWoodMat, 0, 0.18, 0.17);
  addBox(chairBasicGroup, 0.04, 0.44, 0.04, darkWoodMat, -0.18, 0.68, 0.19, true);
  addBox(chairBasicGroup, 0.04, 0.44, 0.04, darkWoodMat, 0.18, 0.68, 0.19, true);
  addBox(chairBasicGroup, 0.44, 0.14, 0.038, woodMat, 0, 0.84, 0.19, true);
  addBox(chairBasicGroup, 0.40, 0.08, 0.03, woodMat, 0, 0.66, 0.19);

  // Varian B: Upgrade Kursi Putar Empuk Modern (ergo_chair)
  const chairErgoGroup = new THREE.Group();
  chairErgoGroup.visible = false;
  chairGroup.add(chairErgoGroup);
  const cushionMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e4f3e, roughness: 0.72, metalness: 0.06 }),
  );
  const chromeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xbfc8cc, roughness: 0.28, metalness: 0.85 }),
  );
  // Hydraulic column
  const gasLift = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.03, 0.038, 0.36, 12)),
    chromeMat,
  );
  gasLift.position.y = 0.24;
  gasLift.castShadow = true;
  chairErgoGroup.add(gasLift);
  // 5-spoke base with caster wheels
  for (let i = 0; i < 5; i += 1) {
    const ang = (i * Math.PI * 2) / 5;
    const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.038, 0.028, 0.28)), steelDarkMat);
    arm.position.set(Math.sin(ang) * 0.14, 0.075, Math.cos(ang) * 0.14);
    arm.rotation.y = ang;
    chairErgoGroup.add(arm);
    const wheel = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.028, 0.028, 0.026, 10)),
      steelDarkMat,
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(ang) * 0.26, 0.028, Math.cos(ang) * 0.26);
    chairErgoGroup.add(wheel);
  }
  // Thick padded seat & ergonomic backrest + armrests
  addBox(chairErgoGroup, 0.52, 0.085, 0.48, cushionMat, 0, 0.46, 0, true, true);
  addBox(chairErgoGroup, 0.48, 0.02, 0.44, brassMat, 0, 0.415, 0);
  addBox(chairErgoGroup, 0.045, 0.44, 0.06, steelDarkMat, 0, 0.64, 0.22);
  addBox(chairErgoGroup, 0.48, 0.54, 0.075, cushionMat, 0, 0.84, 0.21, true, true);
  addBox(chairErgoGroup, 0.32, 0.14, 0.07, cushionMat, 0, 1.16, 0.21, true);
  [-0.27, 0.27].forEach((ax) => {
    addBox(chairErgoGroup, 0.032, 0.20, 0.04, steelDarkMat, ax, 0.56, 0.02);
    addBox(chairErgoGroup, 0.065, 0.032, 0.26, steelDarkMat, ax, 0.66, 0.02, true);
  });

  // Return dynamic updaters
  return {
    clickables,
    fanBlades,
    fanHead,
    stampAssembly,
    cashTray,
    printedTicket,
    printedTicketSecond,
    trainGroup,
    coffeeSteam,
    clockHourHand,
    clockMinuteHand,
    boothLampMaterial,
    platformLampMaterials,
    trainWindowMaterial,
    deskLampLight,
    deskLampShadeMat,
    deskProps,
    backDoorPivot,
    splitFlapBoard,
    setBoothVisible(visible: boolean) {
      booth.visible = visible;
      platform.visible = visible;
      trainGroup.visible = visible;
      cleanerRig.root.visible = visible;
      stationCatRig.root.visible = visible;
      hutRiGroup.visible = visible && Boolean(initialCalendar.activeEvent?.isHutRi);
    },
    updateMonitor(info) {
      drawMonitorCanvas(monitorCtx, info);
      monitorTex.needsUpdate = true;
    },
    updateQris(status, amountLabel) {
      drawQrisCanvas(qrisCtx, status, amountLabel);
      qrisTex.needsUpdate = true;
    },
    updateCalendar(info) {
      if (info.month !== lastCalMonth) {
        lastCalMonth = info.month;
        calFlipAnim = 1.0;
      }
      drawDeskCalendarCanvas(calCtx, info);
      calTex.needsUpdate = true;
    },
    updateScheduleBoard(activeEvent) {
      drawScheduleBoardCanvas(scheduleCtx, activeEvent);
      scheduleTex.needsUpdate = true;
    },
    setDecorations(ownedItems) {
      // Desk lamp is always visible so player can toggle lighting mood anytime;
      // owning decor_lamp upgrades its brass sheen slightly.
      deskLampGroup.visible = true;
      deskLampShadeMat.metalness = ownedItems.includes('decor_lamp') ? 0.55 : 0.25;
      cactusGroup.visible = ownedItems.includes('decor_cactus');
      const hasCustomMug = ownedItems.includes('decor_mug');
      customMugGroup.visible = hasCustomMug;
      cup.visible = !hasCustomMug;
      handle.visible = !hasCustomMug;
      frameGroup.visible = ownedItems.includes('decor_frame');
      const hasErgoChair = ownedItems.includes('ergo_chair');
      chairBasicGroup.visible = !hasErgoChair;
      chairErgoGroup.visible = hasErgoChair;
    },
    setHutRiDecor(visible) {
      hutRiGroup.visible = visible;
    },
    setIdCardOnTray(visible) {
      idCardTrayMesh.visible = visible;
    },
    setLostItemOnTray(type) {
      lostItemGroup.visible = type !== null;
      lfPayung.visible = type === 'payung';
      lfKacamata.visible = type === 'kacamata';
      lfDompet.visible = type === 'dompet';
    },
    setGiftSnackOnTray(visible) {
      giftGroup.visible = visible;
    },
    setRestSignVisible(visible) {
      restSignGroup.visible = visible;
    },
    setHtAlertActive(active) {
      htLedMat.emissive.setHex(active ? 0xffae34 : 0x2b7352);
      htLedMat.emissiveIntensity = active ? 1.5 : 0.2;
    },
    setDeskRadioPower(on) {
      radioLedMat.emissiveIntensity = on ? 0.9 : 0.0;
      radioLedMat.color.setHex(on ? 0xe8c373 : 0x454a47);
    },
    setStationVariant(stationId) {
      const info = getStationVariant(stationId);
      drawStationSignCanvas(boothSignCtx, `LOKET 1 · ${info.name.replace('Stasiun ', '').toUpperCase()}`, info.subtitle);
      boothSignTex.needsUpdate = true;
      drawStationSignCanvas(platSignCtx, info.name.replace('Stasiun ', '').toUpperCase(), info.elevationLabel);
      platformSignTex.needsUpdate = true;

      if (stationId === 'pinggiran') {
        wallGreenMat.color.setHex(0xf7ebd6);
        hillGroup.visible = true;
        extraTrackMenengah.visible = false;
        extraTrackHub.visible = false;
      } else if (stationId === 'menengah') {
        wallGreenMat.color.setHex(0xebdfca);
        hillGroup.visible = true;
        extraTrackMenengah.visible = true;
        extraTrackHub.visible = false;
      } else {
        wallGreenMat.color.setHex(0xe2d6c4);
        hillGroup.visible = false;
        extraTrackMenengah.visible = true;
        extraTrackHub.visible = true;
      }
    },
    setWindowSmudge(level) {
      opsVisuals.setWindowSmudge(level);
    },
    setEmergencyActive(active) {
      opsVisuals.setEmergencyActive(active);
    },
    cleanerRig,
    stationCatRig,
    personalVisuals,
    updateRatingBoard(avgStars, reviewCount) {
      drawRatingBoard(avgStars, reviewCount);
      ratingTex.needsUpdate = true;
    },
    applyCustomization(cust) {
      personalVisuals.applyCustomization(cust);
    },
    setActiveDeskSnack(snack) {
      personalVisuals.setActiveDeskSnack(snack);
    },
    setUnlockedMiniatures(ids) {
      personalVisuals.setUnlockedMiniatures(ids);
    },
    updateStickyNote(text: string) {
      drawStickyNote(text);
      stickyTex.needsUpdate = true;
    },
    setWallSwitchOn(on: boolean) {
      switchRocker.rotation.z = on ? 0.22 : -0.22;
    },
    setWetFloorSignVisible(visible: boolean) {
      wetSignGroup.visible = visible;
    },
    setStampInkLow(low: boolean) {
      inkMat.color.setHex(low ? 0x6f687a : 0x3b2a78);
      deskProps.setInkLowHighlight(low);
    },
    setSleepingPassengerVisible(visible: boolean) {
      sleepingGroup.visible = visible;
    },
    setWindowBlindClosed(closed: boolean) {
      blindClosed = closed;
    },
    showScreensaver(clockLabel: string, stationName: string, phase: number) {
      drawMonitorScreensaverCanvas(monitorCtx, clockLabel, stationName, phase);
      monitorTex.needsUpdate = true;
    },
    updateQueueDisplay(queueCode: string, waiting: boolean) {
      drawQueueDisplayCanvas(queueCtx, queueCode, waiting);
      queueTex.needsUpdate = true;
    },
    triggerQueueBellAnim() {
      bellBounceTimer = 0.28;
    },
    setBoothStatusLed(open: boolean) {
      statusLedMat.color.setHex(open ? 0x34d399 : 0xd97706);
      statusLedMat.emissive.setHex(open ? 0x34d399 : 0xd97706);
      statusLedMat.emissiveIntensity = open ? 1.25 : 0.72;
    },
    setPrinterLidOpen(open: boolean) {
      printerLidOpenTarget = open;
    },
    setPrinterRollHighlight(active: boolean) {
      printerRollHighlight = active;
      if (!active) printerLidAlertMat.opacity = 0;
    },
    setPrinterRollInstalled(installed: boolean) {
      printerInternalRoll.visible = installed;
    },
    setTrayCashVisible(visible: boolean, nominal = 50000) {
      trayCashGroup.visible = visible;
      if (visible) {
        const keys = [100000, 50000, 20000, 10000, 5000, 2000, 1000];
        const chosen = keys.find((k) => nominal >= k) ?? 5000;
        trayCashBillMesh.material = trayCashBillMaterials[chosen];
        trayCashDropAnim = 0.30;
      }
    },
    triggerTicketSlide(doubleTicket = false) {
      slideTicketTwo.visible = doubleTicket;
      slotSlideGroup.visible = true;
      slotSlideGroup.position.set(0, DESK_TOP_Y + 0.026, -0.56);
      ticketSlideAnim = 0.42;
    },
    triggerClockWobble() {
      clockWobbleTimer = 0.42;
    },
    triggerCalendarWobble() {
      calFlipAnim = Math.max(calFlipAnim, 0.55);
    },
    setHtMutedVisual(muted: boolean) {
      htMuteCapMat.color.setHex(muted ? 0xc24938 : 0x34d399);
      htMuteCapMat.emissive.setHex(muted ? 0x7f1d1d : 0x2b7352);
      htMuteBtn.position.y = muted ? 0.008 : 0.013;
    },
    setCoffeeCupFilled(filled: boolean) {
      liquid.visible = filled;
      if (!filled) {
        coffeeSteam.visible = false;
      }
    },
    animateBoothExtras(dt: number, elapsed: number, fanSpeed: number, coffeeWarmth: number) {
      if (calFlipAnim > 0) {
        calFlipAnim = Math.max(0, calFlipAnim - dt * 1.85);
        const wave = Math.sin(calFlipAnim * Math.PI);
        calFace.rotation.x = -0.22 - wave * 0.72;
        calFace.position.y = 0.11 + wave * 0.028;
      } else {
        calFace.rotation.x = -0.22;
        calFace.position.y = 0.11;
      }

      if (clockWobbleTimer > 0) {
        clockWobbleTimer = Math.max(0, clockWobbleTimer - dt);
        const p = clockWobbleTimer / 0.42;
        clockGroup.rotation.z = Math.sin(p * Math.PI * 3) * 0.085 * p;
      } else {
        clockGroup.rotation.z = 0;
      }

      if (bellBounceTimer > 0) {
        bellBounceTimer = Math.max(0, bellBounceTimer - dt);
        const p = 1 - bellBounceTimer / 0.28;
        bellStriker.position.y = 0.056 - Math.sin(p * Math.PI) * 0.009;
      } else {
        bellStriker.position.y = 0.056;
      }

      const targetLidAngle = printerLidOpenTarget ? -1.12 : 0;
      printerLidAngle = THREE.MathUtils.damp(printerLidAngle, targetLidAngle, 10, dt);
      printerLidPivot.rotation.x = printerLidAngle;
      if (printerRollHighlight) {
        printerLidAlertMat.opacity = 0.42 + Math.sin(elapsed * 6.5) * 0.38;
      }

      if (trayCashDropAnim > 0) {
        trayCashDropAnim = Math.max(0, trayCashDropAnim - dt);
        const p = 1 - trayCashDropAnim / 0.30;
        trayCashGroup.position.y = DESK_TOP_Y + 0.022 + (1 - p) * (1 - p) * 0.14;
      } else {
        trayCashGroup.position.y = DESK_TOP_Y + 0.022;
      }

      if (ticketSlideAnim > 0) {
        ticketSlideAnim = Math.max(0, ticketSlideAnim - dt);
        const p = 1 - ticketSlideAnim / 0.42;
        const eased = 1 - Math.pow(1 - p, 2);
        slotSlideGroup.position.z = THREE.MathUtils.lerp(-0.56, -0.94, eased);
        if (ticketSlideAnim <= 0) {
          slotSlideGroup.visible = false;
        }
      }

      // Fan wind reaction on monitor sticky note
      if (fanSpeed >= 2) {
        const amp = fanSpeed === 3 ? 0.085 : 0.04;
        stickyMesh.rotation.x = Math.sin(elapsed * (fanSpeed === 3 ? 11 : 6.5)) * amp;
      } else {
        stickyMesh.rotation.x = THREE.MathUtils.damp(stickyMesh.rotation.x, 0, 8, dt);
      }

      // Coffee steam fades gradually as cup cools
      const clampedWarmth = THREE.MathUtils.clamp(coffeeWarmth, 0, 1);
      coffeeSteam.visible = clampedWarmth > 0.04;
      steamMat.opacity = 0.24 * clampedWarmth;

      const targetBlind = blindClosed ? 1 : 0;
      blindProgress = THREE.MathUtils.damp(blindProgress, targetBlind, 8.5, dt);
      for (let i = 0; i < blindSlats.length; i += 1) {
        const slat = blindSlats[i];
        const idx = (slat.userData.blindIndex as number) ?? 0;
        const openY = -0.04 - idx * 0.02;
        const closedY = -0.08 - idx * 0.118;
        slat.position.y = THREE.MathUtils.lerp(openY, closedY, blindProgress);
        slat.rotation.x = THREE.MathUtils.lerp(0.14, 1.15, blindProgress);
      }
    },
    dispose() {
      splitFlapBoard.dispose();
      deskProps.dispose();
      personalVisuals.dispose();
      cleanerRig.dispose();
      stationCatRig.dispose();
      opsVisuals.dispose();
      pbrMats.forEach((m) => unregisterPbrMaterial(m));
      disposables.forEach((d) => d.dispose());
    },
  };
}
