import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildStationBooth, type BoothRefs } from './boothBuilder';
import { buildPassengerModel, type PassengerRig } from './passengerBuilder';
import { createWeatherSystem } from './weatherSystem';
import { buildSpecialEventsVisuals } from './specialEventsVisuals';
import { createCameraController } from './cameraController';
import { buildOutsideFoodCourt } from './outsideFoodCourtBuilder';
import { getDeskLampPreset } from '../audio/radioChannels';
import { getStationVariant } from '../systems/stationSystem';
import { pickPrioritizedIntersection } from '../systems/deskInteractionSystem';
import { disposeCachedTextures, setPbrQualityMode } from './textures';
import type {
  AnnualEvent,
  CalendarInfo,
  CameraPreset,
  CatCoat,
  CustomizationState,
  DeskLampColorId,
  FanSpeed,
  FoodItemId,
  GraphicsQualityMode,
  InteractiveTarget,
  LostItemType,
  PassengerAppearance,
  PassengerPhase,
  PhotoSnapshot,
  QrisStatus,
  SnackTypeId,
  SpecialEventType,
  StationId,
  VisualMoodMode,
  WeatherType,
  DeskSlotId,
  DeskSlotsMap,
  DeskTrinketId,
  DeskTrinketState,
} from '../types/game';

export interface SceneController {
  setCameraPreset: (preset: CameraPreset) => void;
  setTimeOfDay: (minutesFromMidnight: number) => void;
  setCalendar: (info: CalendarInfo) => void;
  setScheduleEvent: (event: AnnualEvent | null) => void;
  setDecorations: (ownedItems: string[]) => void;
  setHutRiDecor: (visible: boolean) => void;
  setIdCardOnTray: (visible: boolean) => void;
  setLostItemOnTray: (type: LostItemType | null) => void;
  setGiftSnackOnTray: (visible: boolean) => void;
  setRestSignVisible: (visible: boolean) => void;
  setHtAlertActive: (active: boolean) => void;
  setDeskRadioPower: (on: boolean) => void;
  setStationVariant: (stationId: StationId) => void;
  setWeather: (weather: WeatherType) => void;
  setFanSpeed: (speed: FanSpeed) => void;
  setWindowSmudge: (level: number) => void;
  setPowerMode: (mode: 'normal' | 'flicker' | 'emergency') => void;
  setPlatformOutage: (active: boolean) => void;
  setCatCoat: (coat: CatCoat) => void;
  setCatVisible: (visible: boolean) => void;
  triggerCatHappy: () => void;
  updateRatingBoard: (avgStars: number, reviewCount: number) => void;
  applyCustomization: (cust: CustomizationState) => void;
  setActiveDeskSnack: (snack: SnackTypeId | null) => void;
  setUnlockedMiniatures: (ids: string[]) => void;
  setDeskLampColor: (color: DeskLampColorId) => void;
  setSpecialEvent: (type: SpecialEventType) => void;
  setBreakMode: (enabled: boolean) => void;
  setJoystickInput: (x: number, y: number) => void;
  setPaperLowHighlight: (low: boolean) => void;
  setBreakUsedVisual: (used: boolean) => void;
  setScheduleDelay: (delayed: boolean, delayMinutes?: number) => void;
  setWallLightOn: (on: boolean) => void;
  setFailedTicketVisible: (visible: boolean) => void;
  triggerPaperToss: () => void;
  triggerThermosSteam: () => void;
  updateStickyNote: (text: string) => void;
  setWetFloorSignVisible: (visible: boolean) => void;
  setGraphicsQuality: (mode: GraphicsQualityMode) => void;
  setStampInkLow: (low: boolean) => void;
  triggerInkRefillAnim: () => void;
  setSleepingPassengerVisible: (visible: boolean) => void;
  setWindowBlindClosed: (closed: boolean) => void;
  setSeatedOutdoor: (seated: boolean, seat?: 'courtyard' | 'roadside') => void;
  triggerOutdoorCatHappy: () => void;
  adjustZoom: (deltaFov: number) => void;
  resetZoom: () => void;
  triggerHandAction: () => void;
  triggerCameraDip: (amount?: number) => void;
  triggerTicketSlide: (doubleTicket?: boolean) => void;
  setTrayCashVisible: (visible: boolean, nominal?: number) => void;
  updateQueueDisplay: (code: string, waiting: boolean) => void;
  triggerQueueBellAnim: () => void;
  setBoothStatusLed: (open: boolean) => void;
  setPrinterLidOpen: (open: boolean) => void;
  setPrinterRollHighlight: (active: boolean) => void;
  setPrinterRollInstalled: (installed: boolean) => void;
  triggerPenClick: () => void;
  triggerClockWobble: () => void;
  triggerCalendarWobble: () => void;
  setHtMutedVisual: (muted: boolean) => void;
  setDeskCrumbsVisible: (visible: boolean) => void;
  setCoffeeWarmth: (level: number) => void;
  setCoffeeCupFilled: (filled: boolean) => void;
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
  triggerTrinketInteraction: (trinketId?: DeskTrinketId | null) => void;
  getEquippedTrinketId: () => DeskTrinketId | null;
  setOutdoorTableFood: (foodId: FoodItemId | null) => void;
  setOutdoorNoticeText: (text: string) => void;
  setVisualMood: (mode: VisualMoodMode) => void;
  setScreensaverContext: (
    activeOrderPresent: boolean,
    modalOpen: boolean,
    clockLabel: string,
    stationName: string,
  ) => void;
  captureSnapshot: () => string | null;
  setMonitorState: (info: {
    destinationName: string;
    trainClass: string;
    departureTime: string;
    quantity: number;
    statusText: string;
    eventBadge?: string | null;
  }) => void;
  setQrisState: (status: QrisStatus, amountLabel: string) => void;
  setCashDrawerOpen: (open: boolean) => void;
  setPrintedTicketVisible: (visible: boolean, doubleTicket?: boolean) => void;
  triggerStampAnimation: () => void;
  triggerNodAnimation: () => void;
  spawnPassenger: (appearance: PassengerAppearance) => void;
  setPassengerPhase: (phase: PassengerPhase) => void;
  clearPassenger: () => void;
  dispose: () => void;
}

// Pre-allocated math helpers (Zero GC inside render loop)
const _colorSky = new THREE.Color();
const _colorZenith = new THREE.Color();
const _colorSun = new THREE.Color();
const _colorHemiSky = new THREE.Color();
const _colorHemiGround = new THREE.Color();
const _sunDir = new THREE.Vector3();

const COLOR_MORNING_SKY = new THREE.Color(0xf6e2c2);
const COLOR_MORNING_ZENITH = new THREE.Color(0x78b9eb);
const COLOR_NOON_SKY = new THREE.Color(0xdcf0ff);
const COLOR_NOON_ZENITH = new THREE.Color(0x69b6f0);
const COLOR_SUNSET_SKY = new THREE.Color(0xf2aa6c);
const COLOR_SUNSET_ZENITH = new THREE.Color(0x5d5789);
const COLOR_NIGHT_SKY = new THREE.Color(0x1f2e42);
const COLOR_NIGHT_ZENITH = new THREE.Color(0x0c1424);

const COLOR_MORNING_SUN = new THREE.Color(0xffe6bc);
const COLOR_NOON_SUN = new THREE.Color(0xfff8ea);
const COLOR_SUNSET_SUN = new THREE.Color(0xff9f52);
const COLOR_NIGHT_SUN = new THREE.Color(0x5f7da6);

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function createStationScene(
  container: HTMLDivElement,
  initialCalendar: CalendarInfo,
  callbacks: {
    onObjectClick: (target: InteractiveTarget) => void;
    onObjectHover?: (target: InteractiveTarget | null) => void;
    onFootstep?: () => void;
    onFlapTick?: () => void;
    onTrainDeparting?: () => void;
    onTrainWaveOpportunity?: () => void;
    onOutdoorTrainPass?: () => void;
    onBaksoTing?: () => void;
    onRoadVehiclePass?: (kind: 'motor' | 'mobil' | 'angkot') => void;
    onPassengerArrived: () => void;
    onPassengerLeft: () => void;
    onCashDrawerClosed?: () => void;
    onCameraPresetChanged?: () => void;
    onCameraInteract?: () => void;
    onDeskSlotClick?: (slotId: DeskSlotId) => void;
    onTrinketStateChange?: (state: DeskTrinketState) => void;
  },
): SceneController {
  const isSoftwareGl = detectSoftwareGl();

  const width = Math.max(1, container.clientWidth);
  const height = Math.max(1, container.clientHeight);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.88;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = COLOR_MORNING_SKY.clone();
  scene.fog = new THREE.FogExp2(0xe6d3bc, 0.015);

  // Smooth procedural gradient Sky Dome (follows time of day & weather)
  const skyUniforms = {
    uZenithColor: { value: COLOR_MORNING_ZENITH.clone() },
    uHorizonColor: { value: COLOR_MORNING_SKY.clone() },
    uGroundColor: { value: new THREE.Color(0xd0c2ae) },
    uSunDir: { value: new THREE.Vector3(0.55, 0.35, -0.75).normalize() },
    uSunColor: { value: COLOR_MORNING_SUN.clone() },
    uSunIntensity: { value: 0.75 },
  };
  const skyGeo = new THREE.SphereGeometry(95, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uGroundColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunIntensity;
      varying vec3 vWorldDir;
      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = dir.y;
        vec3 col = h >= 0.0
          ? mix(uHorizonColor, uZenithColor, pow(clamp(h, 0.0, 1.0), 0.72))
          : mix(uHorizonColor, uGroundColor, pow(clamp(-h, 0.0, 1.0), 0.5));
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        float halo = pow(sunDot, 10.0) * 0.32 * uSunIntensity;
        float glow = pow(sunDot, 72.0) * 0.65 * uSunIntensity;
        col += uSunColor * (halo + glow);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // Studio IBL reflections via RoomEnvironment
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.62;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(54, width / height, 0.08, 130);
  camera.position.set(0, 1.46, 0.96);

  // Balanced Cozy Stylized Lighting Rig (warm amber interior + gentle shadows, no overexposure)
  const hemiLight = new THREE.HemisphereLight(0xf8eee0, 0x7e6851, 0.56);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffe6bd, 1.18);
  sunLight.position.set(8, 11, -5);
  sunLight.castShadow = !isSoftwareGl;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.left = -8;
  sunLight.shadow.camera.right = 8;
  sunLight.shadow.camera.top = 6;
  sunLight.shadow.camera.bottom = -4;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 28;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Main ceiling neon uses physical decay:2 with soft warm white (#fff1dc)
  const boothLight = new THREE.PointLight(0xfff1dc, 2.35, 9.2, 2.0);
  boothLight.position.set(0, 2.42, 0.22);
  scene.add(boothLight);

  const platformGlow = new THREE.PointLight(0xffd28d, 0.85, 10.5, 2.0);
  platformGlow.position.set(0, 2.55, -2.55);
  scene.add(platformGlow);

  const booth: BoothRefs = buildStationBooth(
    scene,
    renderer.capabilities.getMaxAnisotropy(),
    initialCalendar,
    (nextState) => callbacks.onTrinketStateChange?.(nextState),
  );
  const initialStInfo = getStationVariant('pinggiran');
  const foodCourt = buildOutsideFoodCourt(
    scene,
    renderer.capabilities.getMaxAnisotropy(),
    initialStInfo.name,
    initialStInfo.code,
  );
  const weatherSys = createWeatherSystem(scene, renderer.capabilities.getMaxAnisotropy());
  const specialEventsVisuals = buildSpecialEventsVisuals(scene);
  const camCtrl = createCameraController(() => callbacks.onCameraInteract?.());
  let currentWeather: WeatherType = 'cerah';
  let currentSpecialEvent: SpecialEventType = 'none';
  let breakModeActive = false;
  let arrangeModeActive = false;
  let footstepCooldown = 0;

  // Pre-warm shaders once on GPU devices
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Mutable animation states

  let cashDrawerOpen = false;
  let cashTrayZ = 0.02;
  let stampAnim = 0; // 0..1 impulse
  let nodAnim = 0;
  let trainTimer = 4.0;
  let trainActive = false;
  let trainX = -28;
  let lastFlapHour = -1;
  let trainDelayActive = false;
  let timeOfDayMinutes = 6 * 60;
  let fanSpeed: FanSpeed = 2;
  let fanOmega = 11.5;
  let powerMode: 'normal' | 'flicker' | 'emergency' = 'normal';
  let platformOutage = false;
  let wallLightOn = true;
  let visualMood: VisualMoodMode = 'cozy';
  let neonBlend = 1.0; // smooth 0..1 inside-booth ceiling neon factor
  let baseHemiLight = 0.56;
  let baseSunLight = 1.18;
  let baseBoothLight = 2.35;
  let basePlatformGlow = 0.65;
  let baseBoothEmissive = 0.62;
  let basePlatEmissive = 0.14;
  let baseDeskLampLight = 1.15;
  let baseDeskLampEmissive = 0.62;
  const NEON_COLOR_ON = new THREE.Color(0xfff1dc);
  const NEON_COLOR_CRISP = new THREE.Color(0xfffaf2);
  const NEON_COLOR_OFF = new THREE.Color(0x3f4643);
  const DESK_LAMP_WARM_BOOST = new THREE.Color(0xffbe70);
  const _deskLampBaseColor = new THREE.Color(0xffbe70);
  const _deskLampTargetColor = new THREE.Color();

  const applyRoomLighting = (elapsedSec: number) => {
    const insideDim = 1.0 - neonBlend;
    const isCrisp = visualMood === 'crisp';
    const exposureOn = isCrisp ? 0.97 : 0.88;
    const exposureOff = isCrisp ? 0.78 : 0.72;
    const envOn = isCrisp ? 0.76 : 0.62;
    const envOff = isCrisp ? 0.22 : 0.17;
    const neonOnCol = isCrisp ? NEON_COLOR_CRISP : NEON_COLOR_ON;

    if (breakModeActive) {
      // Outdoor break mode: keep exterior/global sun & ambient bright while interior booth lights stay off
      boothLight.intensity = 0.0;
      boothLight.color.copy(neonOnCol);
      booth.boothLampMaterial.emissiveIntensity = 0.04;
      booth.boothLampMaterial.color.copy(NEON_COLOR_OFF);
      booth.deskLampLight.intensity = 0.0;
      booth.deskLampShadeMat.emissiveIntensity = 0.08;
      booth.setEmergencyActive(false);

      hemiLight.intensity = baseHemiLight;
      sunLight.intensity = baseSunLight;
      scene.environmentIntensity = envOn;
      renderer.toneMappingExposure = exposureOn;
      return;
    }

    if (powerMode === 'flicker') {
      const pulse = Math.sin(elapsedSec * 42) > -0.15 ? 1 : 0.18;
      const effNeon = neonBlend * pulse;
      boothLight.intensity = baseBoothLight * effNeon;
      boothLight.color.copy(neonOnCol);
      booth.boothLampMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.04, baseBoothEmissive, effNeon);
      booth.boothLampMaterial.color.lerpColors(NEON_COLOR_OFF, neonOnCol, effNeon);
      hemiLight.intensity = baseHemiLight * THREE.MathUtils.lerp(0.24, 1.0, effNeon);
      sunLight.intensity = baseSunLight * THREE.MathUtils.lerp(0.28, 1.0, effNeon);
      scene.environmentIntensity = THREE.MathUtils.lerp(envOff, envOn, effNeon);
      renderer.toneMappingExposure = THREE.MathUtils.lerp(exposureOff, exposureOn, effNeon);
      booth.setEmergencyActive(pulse < 0.5);
      booth.deskLampLight.intensity = Math.max(baseDeskLampLight, 2.15) * deskLampPreset.intensityMul;
      booth.deskLampShadeMat.emissiveIntensity = Math.max(baseDeskLampEmissive, 1.2);
    } else if (powerMode === 'emergency') {
      boothLight.intensity = 0.0;
      boothLight.color.copy(neonOnCol);
      booth.boothLampMaterial.emissiveIntensity = 0.05;
      booth.boothLampMaterial.color.copy(NEON_COLOR_OFF);
      hemiLight.intensity = baseHemiLight * 0.22;
      sunLight.intensity = baseSunLight * 0.25;
      scene.environmentIntensity = envOff;
      renderer.toneMappingExposure = exposureOff;
      booth.setEmergencyActive(true);
      booth.deskLampLight.intensity = Math.max(baseDeskLampLight, 2.55) * deskLampPreset.intensityMul;
      booth.deskLampShadeMat.emissiveIntensity = Math.max(baseDeskLampEmissive, 1.35);
    } else {
      // Ceiling neon tube light & emissive material
      boothLight.intensity = baseBoothLight * neonBlend;
      boothLight.color.copy(neonOnCol);
      booth.boothLampMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.04, baseBoothEmissive, neonBlend);
      booth.boothLampMaterial.color.lerpColors(NEON_COLOR_OFF, neonOnCol, neonBlend);

      // Balanced ambient, directional sunlight, IBL reflections, and ACES exposure
      hemiLight.intensity = baseHemiLight * THREE.MathUtils.lerp(0.2, 1.0, neonBlend);
      sunLight.intensity = baseSunLight * THREE.MathUtils.lerp(0.22, 1.0, neonBlend);
      scene.environmentIntensity = THREE.MathUtils.lerp(envOff, envOn, neonBlend);
      renderer.toneMappingExposure = THREE.MathUtils.lerp(exposureOff, exposureOn, neonBlend);

      booth.setEmergencyActive(false);

      // Warm amber desk lamp becomes the focal cozy pool when main neon is dimmed
      const normalDeskIntensity = platformOutage
        ? Math.max(baseDeskLampLight, 1.85)
        : baseDeskLampLight;
      const dimDeskIntensity = Math.max(baseDeskLampLight, 2.85);
      booth.deskLampLight.intensity =
        THREE.MathUtils.lerp(dimDeskIntensity, normalDeskIntensity, neonBlend) *
        deskLampPreset.intensityMul;
      booth.deskLampShadeMat.emissiveIntensity = THREE.MathUtils.lerp(
        Math.max(baseDeskLampEmissive, 1.38),
        baseDeskLampEmissive,
        neonBlend,
      );
      _deskLampBaseColor.setHex(deskLampPreset.lightHex);
      _deskLampTargetColor.copy(_deskLampBaseColor).lerp(DESK_LAMP_WARM_BOOST, isCrisp ? insideDim * 0.25 : 0.35 + insideDim * 0.4);
      booth.deskLampLight.color.copy(_deskLampTargetColor);
    }
  };

  const applyPlatformLighting = () => {
    if (breakModeActive) {
      platformGlow.intensity = 0;
      return;
    }
    if (platformOutage) {
      platformGlow.intensity = Math.min(basePlatformGlow * 0.14, 0.22);
      for (let i = 0; i < booth.platformLampMaterials.length; i += 1) {
        booth.platformLampMaterials[i].emissiveIntensity = 0.05;
      }
    } else {
      platformGlow.intensity = basePlatformGlow;
      for (let i = 0; i < booth.platformLampMaterials.length; i += 1) {
        booth.platformLampMaterials[i].emissiveIntensity = basePlatEmissive;
      }
    }
  };

  // Passenger state
  let passengerRig: PassengerRig | null = null;
  let passengerPhase: PassengerPhase = 'none';
  let passengerX = -3.4;
  let passengerZ = -2.45;
  let walkCycle = 0;

  // Phase 6 ecosystem animations (cleaner patrol & station cat)
  let cleanerX = -3.0;
  let cleanerDir = 1;
  let cleanerPause = 0;
  let catHappyAnim = 0;

  // Phase 7 personal desk lamp & POV hand animation
  let deskLampPreset = getDeskLampPreset('warm');
  let handAnim = 0;
  let windowBlindClosed = false;

  // Polishing Final states: tap ripple, hover ring, screensaver, coffee warmth
  let currentQualityMode: GraphicsQualityMode = 'normal';
  let lowQualityMode = false;
  const applyRendererPixelRatio = () => {
    const isLow = currentQualityMode === 'low';
    renderer.setPixelRatio(
      isLow || isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
  };
  let coffeeWarmth = 1.0;
  let screensaverIdleSec = 0;
  let screensaverActive = false;
  let lastScreensaverDrawSec = -99;
  let ssOrderActive = false;
  let ssModalOpen = false;
  let ssClockLabel = '06.00';
  let ssStationName = initialStInfo.name;
  let lastMonitorInfo: Parameters<SceneController['setMonitorState']>[0] = {
    destinationName: 'Siap Melayani',
    trainClass: 'Ekonomi',
    departureTime: '--:--',
    quantity: 1,
    statusText: 'Menunggu penumpang...',
    eventBadge: null,
  };

  const tapRippleGeo = new THREE.RingGeometry(0.022, 0.042, 22);
  const tapRippleMat = new THREE.MeshBasicMaterial({
    color: 0xe8c373,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const tapRippleMesh = new THREE.Mesh(tapRippleGeo, tapRippleMat);
  tapRippleMesh.visible = false;
  tapRippleMesh.renderOrder = 6;
  scene.add(tapRippleMesh);
  let tapRippleTimer = 0;

  const hoverRingGeo = new THREE.RingGeometry(0.032, 0.042, 20);
  const hoverRingMat = new THREE.MeshBasicMaterial({
    color: 0xf7e3a8,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const hoverRingMesh = new THREE.Mesh(hoverRingGeo, hoverRingMat);
  hoverRingMesh.visible = false;
  hoverRingMesh.renderOrder = 5;
  scene.add(hoverRingMesh);

  const resetMonitorIdle = () => {
    screensaverIdleSec = 0;
    if (screensaverActive) {
      screensaverActive = false;
      booth.updateMonitor(lastMonitorInfo);
    }
  };

  const setTimeOfDay = (minutesFromMidnight: number) => {
    timeOfDayMinutes = minutesFromMidnight;
    const hr = Math.floor(minutesFromMidnight / 60);
    if (lastFlapHour !== -1 && hr !== lastFlapHour && !trainDelayActive) {
      booth.splitFlapBoard.setHeadlineStatus(hr % 2 === 0 ? 'BOARDING' : 'ON TIME');
    }
    lastFlapHour = hr;

    // Update analog clock hands (single wall clock above front window)
    const hours = (minutesFromMidnight / 60) % 12;
    const mins = minutesFromMidnight % 60;
    booth.clockHourHand.rotation.z = -(hours / 12) * Math.PI * 2;
    booth.clockMinuteHand.rotation.z = -(mins / 60) * Math.PI * 2;
    const outdoorMood =
      minutesFromMidnight >= 1080 ||
      currentWeather === 'hujan' ||
      currentSpecialEvent === 'eclipse_meteor'
        ? 'night'
        : minutesFromMidnight >= 945 || currentWeather === 'mendung'
          ? 'dusk_overcast'
          : 'day';
    foodCourt.setLightingMood(outdoorMood);
    foodCourt.setHourOfDay(minutesFromMidnight);

    const zOffset = breakModeActive ? 42 : 0;
    sunLight.target.position.set(0, 0, zOffset);
    sunLight.target.updateMatrixWorld();

    let sunGlowIntensity = 0.72;
    const crispBoost = visualMood === 'crisp' ? 1.14 : 1.0;
    // Blend sky/sun/interior lamp across 06:00 (360) -> 12:00 (720) -> 17:30 (1050) -> 20:30 (1230)
    if (minutesFromMidnight < 600) {
      // Morning 06:00 -> 10:00
      const t = THREE.MathUtils.clamp((minutesFromMidnight - 360) / 240, 0, 1);
      _colorSky.lerpColors(COLOR_MORNING_SKY, COLOR_NOON_SKY, t);
      _colorZenith.lerpColors(COLOR_MORNING_ZENITH, COLOR_NOON_ZENITH, t);
      _colorSun.lerpColors(COLOR_MORNING_SUN, COLOR_NOON_SUN, t);
      sunGlowIntensity = THREE.MathUtils.lerp(0.76, 0.6, t);
      sunLight.intensity = THREE.MathUtils.lerp(1.05, 1.32, t) * crispBoost;
      sunLight.position.set(THREE.MathUtils.lerp(9, 2, t), THREE.MathUtils.lerp(6, 12, t), zOffset - 5);
      hemiLight.intensity = THREE.MathUtils.lerp(0.50, 0.60, t) * crispBoost;
      boothLight.intensity = THREE.MathUtils.lerp(2.4, 1.85, t);
      platformGlow.intensity = THREE.MathUtils.lerp(0.7, 0.35, t);
      booth.boothLampMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.62, 0.36, t);
      booth.platformLampMaterials.forEach((m) => (m.emissiveIntensity = 0.14));
      booth.trainWindowMaterial.emissiveIntensity = 0.12;
      booth.deskLampLight.intensity = THREE.MathUtils.lerp(1.25, 0.45, t);
      booth.deskLampShadeMat.emissiveIntensity = THREE.MathUtils.lerp(0.65, 0.25, t);
    } else if (minutesFromMidnight < 930) {
      // Midday 10:00 -> 15:30
      _colorSky.copy(COLOR_NOON_SKY);
      _colorZenith.copy(COLOR_NOON_ZENITH);
      _colorSun.copy(COLOR_NOON_SUN);
      sunGlowIntensity = 0.6;
      sunLight.intensity = 1.32 * crispBoost;
      sunLight.position.set(2, 12, zOffset - 5);
      hemiLight.intensity = 0.62 * crispBoost;
      boothLight.intensity = 1.85;
      platformGlow.intensity = 0.38;
      booth.boothLampMaterial.emissiveIntensity = 0.38;
      booth.platformLampMaterials.forEach((m) => (m.emissiveIntensity = 0.1));
      booth.trainWindowMaterial.emissiveIntensity = 0.1;
      booth.deskLampLight.intensity = 0.42;
      booth.deskLampShadeMat.emissiveIntensity = 0.22;
    } else if (minutesFromMidnight < 1110) {
      // Golden afternoon 15:30 -> 18:30
      const t = THREE.MathUtils.clamp((minutesFromMidnight - 930) / 180, 0, 1);
      _colorSky.lerpColors(COLOR_NOON_SKY, COLOR_SUNSET_SKY, t);
      _colorZenith.lerpColors(COLOR_NOON_ZENITH, COLOR_SUNSET_ZENITH, t);
      _colorSun.lerpColors(COLOR_NOON_SUN, COLOR_SUNSET_SUN, t);
      sunGlowIntensity = THREE.MathUtils.lerp(0.6, 0.96, t);
      sunLight.intensity = THREE.MathUtils.lerp(1.28, 0.96, t) * crispBoost;
      sunLight.position.set(THREE.MathUtils.lerp(0, -10, t), THREE.MathUtils.lerp(11, 3.8, t), zOffset - 5.5);
      hemiLight.intensity = THREE.MathUtils.lerp(0.58, 0.44, t) * crispBoost;
      boothLight.intensity = THREE.MathUtils.lerp(1.95, 2.95, t);
      platformGlow.intensity = THREE.MathUtils.lerp(0.45, 2.0, t);
      booth.boothLampMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.46, 0.98, t);
      booth.platformLampMaterials.forEach(
        (m) => (m.emissiveIntensity = THREE.MathUtils.lerp(0.14, 0.85, t)),
      );
      booth.trainWindowMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.14, 0.72, t);
      booth.deskLampLight.intensity = THREE.MathUtils.lerp(0.48, 1.85, t);
      booth.deskLampShadeMat.emissiveIntensity = THREE.MathUtils.lerp(0.28, 0.92, t);
    } else {
      // Evening / Night 18:30 -> 21:00
      const t = THREE.MathUtils.clamp((minutesFromMidnight - 1110) / 120, 0, 1);
      _colorSky.lerpColors(COLOR_SUNSET_SKY, COLOR_NIGHT_SKY, t);
      _colorZenith.lerpColors(COLOR_SUNSET_ZENITH, COLOR_NIGHT_ZENITH, t);
      _colorSun.lerpColors(COLOR_SUNSET_SUN, COLOR_NIGHT_SUN, t);
      sunGlowIntensity = THREE.MathUtils.lerp(0.5, 0.08, t);
      sunLight.intensity = THREE.MathUtils.lerp(0.84, 0.42, t) * crispBoost;
      sunLight.position.set(-10, 5, zOffset - 6);
      hemiLight.intensity = THREE.MathUtils.lerp(0.42, 0.30, t) * crispBoost;
      boothLight.intensity = THREE.MathUtils.lerp(3.0, 3.65, t);
      platformGlow.intensity = THREE.MathUtils.lerp(2.1, 2.85, t);
      booth.boothLampMaterial.emissiveIntensity = 1.18;
      booth.platformLampMaterials.forEach((m) => (m.emissiveIntensity = 1.15));
      booth.trainWindowMaterial.emissiveIntensity = 1.1;
      booth.deskLampLight.intensity = 2.25;
      booth.deskLampShadeMat.emissiveIntensity = 1.12;
    }

    // Weather tinting for overcast & rainy cozy mood
    if (currentWeather === 'mendung') {
      _colorSky.lerp(new THREE.Color(0x8896a0), 0.48);
      _colorZenith.lerp(new THREE.Color(0x5d6c78), 0.52);
      sunGlowIntensity *= 0.28;
      sunLight.intensity *= 0.72;
      boothLight.intensity = Math.max(boothLight.intensity, 2.4);
    } else if (currentWeather === 'hujan') {
      _colorSky.lerp(new THREE.Color(0x566573), 0.65);
      _colorZenith.lerp(new THREE.Color(0x36434f), 0.68);
      sunGlowIntensity *= 0.1;
      sunLight.intensity *= 0.54;
      boothLight.intensity = Math.max(boothLight.intensity, 2.9);
      platformGlow.intensity = Math.max(platformGlow.intensity, 1.5);
      booth.deskLampLight.intensity = Math.max(booth.deskLampLight.intensity, 1.5);
    }

    // Rare eclipse / meteor shower dramatic sky tint
    if (currentSpecialEvent === 'eclipse_meteor') {
      _colorSky.lerp(new THREE.Color(0x161f33), 0.84);
      _colorZenith.lerp(new THREE.Color(0x090d1a), 0.88);
      sunGlowIntensity *= 0.2;
      sunLight.intensity *= 0.44;
      boothLight.intensity = Math.max(boothLight.intensity, 3.1);
      platformGlow.intensity = Math.max(platformGlow.intensity, 2.1);
      booth.deskLampLight.intensity = Math.max(booth.deskLampLight.intensity, 1.9);
    }

    // Soften harsh exterior sunlight glare inside booth when Venetian blinds are lowered
    if (!breakModeActive && windowBlindClosed) {
      sunLight.intensity *= 0.68;
      sunGlowIntensity *= 0.72;
    }

    baseHemiLight = hemiLight.intensity;
    baseSunLight = sunLight.intensity;
    baseBoothLight = boothLight.intensity;
    basePlatformGlow = platformGlow.intensity;
    baseBoothEmissive = booth.boothLampMaterial.emissiveIntensity;
    basePlatEmissive =
      booth.platformLampMaterials.length > 0
        ? booth.platformLampMaterials[0].emissiveIntensity
        : 0.16;
    baseDeskLampLight = booth.deskLampLight.intensity;
    baseDeskLampEmissive = booth.deskLampShadeMat.emissiveIntensity;

    // Immediately re-apply wall switch / power mode & platform lighting so clock ticks never reset brightness
    applyRoomLighting(performance.now() * 0.001);
    applyPlatformLighting();

    if (scene.background instanceof THREE.Color) {
      scene.background.copy(_colorSky);
    }
    skyUniforms.uHorizonColor.value.copy(_colorSky);
    skyUniforms.uZenithColor.value.copy(_colorZenith);
    skyUniforms.uGroundColor.value.copy(_colorSky).multiplyScalar(0.72);
    skyUniforms.uSunColor.value.copy(_colorSun);
    skyUniforms.uSunIntensity.value = sunGlowIntensity;
    _sunDir.subVectors(sunLight.position, sunLight.target.position).normalize();
    skyUniforms.uSunDir.value.copy(_sunDir);

    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(_colorSky);
      if (breakModeActive) {
        scene.fog.density = currentWeather === 'hujan' ? 0.023 : currentWeather === 'mendung' ? 0.018 : 0.0115;
      } else {
        scene.fog.density = currentWeather === 'hujan' ? 0.027 : currentWeather === 'mendung' ? 0.020 : 0.014;
      }
    }
    sunLight.color.copy(_colorSun);
    _colorHemiSky.copy(_colorSky).lerp(COLOR_MORNING_SUN, visualMood === 'crisp' ? 0.18 : 0.38);
    _colorHemiGround.setHex(visualMood === 'crisp' ? 0x7c766d : 0x7d654d);
    hemiLight.color.copy(_colorHemiSky);
    hemiLight.groundColor.copy(_colorHemiGround);
  };

  setTimeOfDay(initialCalendar.shiftStartMinutes);

  // Raycaster for direct 3D clicks & throttled hover hints
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let lastHoverAt = 0;

  const getActiveClickables = () =>
    breakModeActive ? foodCourt.clickables : booth.clickables;

  const onPointerDown = (e: PointerEvent) => {
    resetMonitorIdle();
    camCtrl.handlePointerDown(e);
  };

  const onPointerMove = (e: PointerEvent) => {
    camCtrl.handlePointerMove(e);
    if (callbacks.onObjectHover && e.pointerType === 'mouse') {
      const now = performance.now();
      if (now - lastHoverAt > 85) {
        lastHoverAt = now;
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(getActiveClickables(), false);
        const prioritized = pickPrioritizedIntersection(hits);
        const hitTarget = prioritized?.target ?? null;
        renderer.domElement.style.cursor = hitTarget ? 'pointer' : 'grab';
        if (prioritized && !lowQualityMode) {
          hoverRingMesh.position.copy(prioritized.hit.point).lerp(camera.position, 0.04);
          hoverRingMesh.lookAt(camera.position);
          hoverRingMesh.visible = true;
        } else {
          hoverRingMesh.visible = false;
        }
        callbacks.onObjectHover(hitTarget);
      }
    }
  };

  const onPointerUp = (e: PointerEvent) => {
    const isClick = camCtrl.handlePointerUp(e);
    if (!isClick) return;
    // Ignore stray pointerup events that originated on overlays/modals instead of the 3D canvas
    if (e.target !== renderer.domElement) return;
    resetMonitorIdle();

    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointerNdc, camera);
    if (!breakModeActive) {
      const slotHits = raycaster.intersectObjects(booth.deskProps.slotClickables, false);
      if (arrangeModeActive) {
        if (slotHits.length > 0) {
          const slotId = slotHits[0].object.userData.deskSlotId as DeskSlotId | undefined;
          if (slotId) {
            e.stopPropagation();
            callbacks.onDeskSlotClick?.(slotId);
            return;
          }
        }
        return; // Ignore normal desk tool clicks while arranging
      }
      for (let i = 0; i < slotHits.length; i += 1) {
        const sh = slotHits[i];
        const slotId = sh.object.userData.deskSlotId as DeskSlotId | undefined;
        if (slotId && booth.deskProps.getSlotItemId(slotId)) {
          e.stopPropagation();
          if (!lowQualityMode) {
            tapRippleMesh.position.copy(sh.point).lerp(camera.position, 0.05);
            tapRippleMesh.lookAt(camera.position);
            tapRippleMesh.scale.setScalar(0.5);
            tapRippleMesh.visible = true;
            tapRippleTimer = 0.34;
          }
          callbacks.onDeskSlotClick?.(slotId);
          return;
        }
      }
    }
    const hits = raycaster.intersectObjects(getActiveClickables(), false);
    const prioritized = pickPrioritizedIntersection(hits);
    if (prioritized) {
      e.stopPropagation();
      if (!lowQualityMode) {
        tapRippleMesh.position.copy(prioritized.hit.point).lerp(camera.position, 0.05);
        tapRippleMesh.lookAt(camera.position);
        tapRippleMesh.scale.setScalar(0.5);
        tapRippleMesh.visible = true;
        tapRippleTimer = 0.34;
      }
      callbacks.onObjectClick(prioritized.target);
    }
  };

  const onPointerCancel = (e: PointerEvent) => {
    camCtrl.handlePointerUp(e);
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    camCtrl.handleWheel(e);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    camCtrl.handleKeyDown(e);
  };
  const onKeyUp = (e: KeyboardEvent) => {
    camCtrl.handleKeyUp(e);
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerCancel);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // Resize observer for portrait/landscape rotation
  const handleResize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    applyRendererPixelRatio();
    renderer.setSize(w, h);
  };
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);
  handleResize();

  // Animation loop with software WebGL pacing
  const clock = new THREE.Clock();
  let frameId = 0;
  let disposed = false;

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  };

  const tick = () => {
    if (disposed) return;
    const dt = Math.min(0.05, clock.getDelta());
    const elapsed = clock.elapsedTime;

    // 1. 360° Free-Look Camera / Smooth Preset Snaps / Outdoor First-Person Walk
    const isPortrait = container.clientHeight > container.clientWidth;
    camCtrl.update(dt, elapsed, isPortrait, camera);

    if (breakModeActive && camCtrl.isMoving()) {
      footstepCooldown -= dt;
      if (footstepCooldown <= 0) {
        footstepCooldown = 0.44;
        callbacks.onFootstep?.();
      }
    }

    // 2. Wall fan rotation & gentle oscillation (single wall fan on left wall)
    const targetOmega = fanSpeed === 0 ? 0 : fanSpeed === 1 ? 5.5 : fanSpeed === 2 ? 11.5 : 19.0;
    fanOmega = THREE.MathUtils.damp(fanOmega, targetOmega, 3.2, dt);
    booth.fanBlades.rotation.z -= dt * fanOmega;
    if (fanSpeed > 0) {
      const oscSpeed = 0.25 + fanSpeed * 0.12;
      const oscTarget = Math.sin(elapsed * oscSpeed) * 0.36;
      booth.fanHead.rotation.y = THREE.MathUtils.damp(
        booth.fanHead.rotation.y,
        oscTarget,
        4.0,
        dt,
      );
    }

    // 2a. Keep sky dome centered on camera & tick outdoor ambient animation during break mode
    skyDome.position.copy(camera.position);
    if (breakModeActive) {
      foodCourt.update(
        dt,
        elapsed,
        callbacks.onOutdoorTrainPass,
        callbacks.onBaksoTing,
        callbacks.onRoadVehiclePass,
      );
    }

    // 2b. Interior booth switch / power mode vs exterior platform lighting (separated cleanly)
    const targetNeon = wallLightOn ? 1.0 : 0.0;
    neonBlend = THREE.MathUtils.damp(neonBlend, targetNeon, 14, dt);
    applyRoomLighting(elapsed);
    applyPlatformLighting();

    // 3. Coffee & snack gentle steam wisps
    booth.coffeeSteam.children.forEach((puff, idx) => {
      const cycle = (elapsed * 0.45 + idx * 0.33) % 1;
      puff.position.y = cycle * 0.16;
      puff.position.x = Math.sin(elapsed * 1.4 + idx) * 0.015;
      puff.scale.setScalar(0.65 + cycle * 0.8);
    });
    if (booth.personalVisuals.snackSteam.visible) {
      booth.personalVisuals.snackSteam.children.forEach((puff, idx) => {
        const cycle = (elapsed * 0.52 + idx * 0.34) % 1;
        puff.position.y = cycle * 0.12;
        puff.position.x = Math.sin(elapsed * 1.6 + idx) * 0.012;
        puff.scale.setScalar(0.6 + cycle * 0.7);
      });
    }

    // 4. Cash drawer tray slide
    const targetTrayZ = cashDrawerOpen ? 0.22 : 0.02;
    cashTrayZ = THREE.MathUtils.damp(cashTrayZ, targetTrayZ, 9.0, dt);
    booth.cashTray.position.z = cashTrayZ;

    // 5. Stamp "ceklek" animation & POV hand reach
    if (stampAnim > 0) {
      stampAnim = Math.max(0, stampAnim - dt * 3.4);
      const wave = Math.sin(stampAnim * Math.PI);
      booth.stampAssembly.position.y = 0.036 + (stampAnim > 0.5 ? (1 - stampAnim) * 0.16 : stampAnim * 0.06);
      booth.stampAssembly.position.x = -wave * 0.18;
      booth.stampAssembly.position.z = -wave * 0.16;
    } else {
      booth.stampAssembly.position.set(0, 0.036, 0);
    }

    if (handAnim > 0) {
      handAnim = Math.max(0, handAnim - dt * 1.85);
      const wave = Math.sin(handAnim * Math.PI);
      booth.personalVisuals.povHandGroup.position.set(
        cashDrawerOpen ? 0.56 : 0.1 - wave * 0.12,
        0.72 + wave * 0.21,
        0.3 - wave * 0.28,
      );
      booth.personalVisuals.povHandGroup.rotation.x = -wave * 0.12;
    } else {
      booth.personalVisuals.povHandGroup.position.set(0.14, 0.72, 0.34);
      booth.personalVisuals.povHandGroup.rotation.x = 0;
    }

    // 5b. Weather particles, glass condensation & Fase 8 special events
    weatherSys.update(dt);
    specialEventsVisuals.update(dt, elapsed);

    // 5c. Split-flap mechanical departure board & desk prop micro-animations
    booth.splitFlapBoard.update(dt, callbacks.onFlapTick);
    booth.deskProps.updateAnimations(dt, elapsed);
    booth.animateBoothExtras(dt, elapsed, fanSpeed, coffeeWarmth);

    // 5d. Tap ripple pulse & 3D monitor screensaver idle check
    if (tapRippleTimer > 0) {
      tapRippleTimer = Math.max(0, tapRippleTimer - dt);
      const p = 1 - tapRippleTimer / 0.34;
      tapRippleMesh.scale.setScalar(0.55 + p * 1.45);
      tapRippleMat.opacity = (1 - p) * 0.78;
      tapRippleMesh.lookAt(camera.position);
      if (tapRippleTimer <= 0) {
        tapRippleMesh.visible = false;
      }
    }

    if (!breakModeActive && !ssOrderActive && !ssModalOpen) {
      screensaverIdleSec += dt;
      if (screensaverIdleSec >= 12.0) {
        screensaverActive = true;
        if (elapsed - lastScreensaverDrawSec >= 1.0) {
          lastScreensaverDrawSec = elapsed;
          booth.showScreensaver(ssClockLabel, ssStationName, elapsed);
        }
      }
    } else if (screensaverIdleSec > 0 || screensaverActive) {
      resetMonitorIdle();
    }

    // 6. Passing local train outside platform
    if (!trainActive) {
      trainTimer -= dt;
      if (trainTimer <= 0) {
        trainActive = true;
        trainX = -26;
        if (!trainDelayActive) {
          booth.splitFlapBoard.setHeadlineStatus('BOARDING');
        }
        callbacks.onTrainDeparting?.();
        if (!breakModeActive && Math.random() < 0.65) {
          callbacks.onTrainWaveOpportunity?.();
        }
      }
    } else {
      trainX += dt * 4.2;
      booth.trainGroup.position.x = trainX;
      if (trainX > 52) {
        trainActive = false;
        trainTimer = 18 + Math.random() * 14;
        if (!trainDelayActive) {
          booth.splitFlapBoard.setHeadlineStatus('BERANGKAT');
        }
      }
    }

    // 7. Passenger movement & idle animation (diagonal depth approach & exit)
    if (passengerRig) {
      if (passengerPhase === 'approaching') {
        walkCycle += dt * 7.5;
        const prevX = passengerX;
        const prevZ = passengerZ;
        passengerX += dt * 1.38;
        const progress = THREE.MathUtils.clamp((passengerX + 3.4) / 3.4, 0, 1);
        passengerZ = THREE.MathUtils.lerp(-2.45, -1.36, progress);
        passengerRig.root.position.set(passengerX, 0, passengerZ);
        const dx = passengerX - prevX;
        const dz = passengerZ - prevZ;
        if (Math.abs(dx) + Math.abs(dz) > 0.0001) {
          passengerRig.root.rotation.y = Math.atan2(dx, dz);
        }
        const swing = Math.sin(walkCycle) * 0.42;
        passengerRig.leftLeg.rotation.x = swing;
        passengerRig.rightLeg.rotation.x = -swing;
        passengerRig.leftArm.rotation.x = -swing * 0.6;
        passengerRig.rightArm.rotation.x = swing * 0.6;
        passengerRig.body.position.y = 0.78 + Math.abs(Math.sin(walkCycle)) * 0.03;

        if (passengerX >= 0) {
          passengerX = 0;
          passengerZ = -1.36;
          passengerRig.root.position.set(0, 0, passengerZ);
          passengerPhase = 'waiting';
          nodAnim = 1.0;
          callbacks.onPassengerArrived();
        }
      } else if (passengerPhase === 'waiting') {
        // Face directly into the ticket window (+Z)
        passengerRig.root.rotation.y = THREE.MathUtils.damp(
          passengerRig.root.rotation.y,
          0,
          9.0,
          dt,
        );
        passengerRig.leftLeg.rotation.x = THREE.MathUtils.damp(
          passengerRig.leftLeg.rotation.x,
          0,
          8,
          dt,
        );
        passengerRig.rightLeg.rotation.x = THREE.MathUtils.damp(
          passengerRig.rightLeg.rotation.x,
          0,
          8,
          dt,
        );
        passengerRig.leftArm.rotation.x = THREE.MathUtils.damp(
          passengerRig.leftArm.rotation.x,
          0,
          8,
          dt,
        );
        passengerRig.rightArm.rotation.x = THREE.MathUtils.damp(
          passengerRig.rightArm.rotation.x,
          0,
          8,
          dt,
        );
        // Gentle breathing bob
        passengerRig.body.position.y = 0.78 + Math.sin(elapsed * 2.1) * 0.012;
        // Friendly nod impulse
        if (nodAnim > 0) {
          nodAnim = Math.max(0, nodAnim - dt * 1.9);
          passengerRig.head.rotation.x = Math.sin(nodAnim * Math.PI * 2) * 0.16;
        } else {
          passengerRig.head.rotation.x = Math.sin(elapsed * 0.9) * 0.03;
        }
      } else if (passengerPhase === 'leaving') {
        walkCycle += dt * 7.8;
        const prevX = passengerX;
        const prevZ = passengerZ;
        passengerX += dt * 1.5;
        const outProgress = THREE.MathUtils.clamp(passengerX / 4.4, 0, 1);
        passengerZ = THREE.MathUtils.lerp(-1.36, -2.35, outProgress);
        passengerRig.root.position.set(passengerX, 0, passengerZ);
        const dx = passengerX - prevX;
        const dz = passengerZ - prevZ;
        const targetYaw = Math.abs(dx) + Math.abs(dz) > 0.0001 ? Math.atan2(dx, dz) : Math.PI / 2;
        passengerRig.root.rotation.y = THREE.MathUtils.damp(
          passengerRig.root.rotation.y,
          targetYaw,
          9.0,
          dt,
        );
        const swing = Math.sin(walkCycle) * 0.45;
        passengerRig.leftLeg.rotation.x = swing;
        passengerRig.rightLeg.rotation.x = -swing;
        passengerRig.leftArm.rotation.x = -swing * 0.6;
        passengerRig.rightArm.rotation.x = swing * 0.6;
        passengerRig.body.position.y = 0.78 + Math.abs(Math.sin(walkCycle)) * 0.03;

        if (passengerX >= 4.4) {
          scene.remove(passengerRig.root);
          passengerRig.dispose();
          passengerRig = null;
          passengerPhase = 'none';
          callbacks.onPassengerLeft();
        }
      }
    }

    // 8. Platform cleaner patrol with gentle broom sweep & occasional wave
    if (cleanerPause > 0) {
      cleanerPause = Math.max(0, cleanerPause - dt);
      booth.cleanerRig.root.rotation.y = THREE.MathUtils.damp(
        booth.cleanerRig.root.rotation.y,
        0,
        6,
        dt,
      );
      booth.cleanerRig.leftArm.rotation.x = -2.3 + Math.sin(elapsed * 9) * 0.35;
      booth.cleanerRig.rightArm.rotation.x = 0.08;
      booth.cleanerRig.leftLeg.rotation.x = THREE.MathUtils.damp(booth.cleanerRig.leftLeg.rotation.x, 0, 8, dt);
      booth.cleanerRig.rightLeg.rotation.x = THREE.MathUtils.damp(booth.cleanerRig.rightLeg.rotation.x, 0, 8, dt);
      booth.cleanerRig.broom.rotation.z = 0;
    } else {
      cleanerX += cleanerDir * dt * 0.62;
      booth.cleanerRig.root.position.x = cleanerX;
      booth.cleanerRig.root.rotation.y = cleanerDir > 0 ? Math.PI / 2 : -Math.PI / 2;
      const stride = Math.sin(elapsed * 4.5) * 0.25;
      booth.cleanerRig.leftLeg.rotation.x = stride;
      booth.cleanerRig.rightLeg.rotation.x = -stride;
      booth.cleanerRig.leftArm.rotation.x = -stride * 0.5;
      booth.cleanerRig.rightArm.rotation.x = -0.35 + Math.sin(elapsed * 5.2) * 0.16;
      booth.cleanerRig.broom.rotation.z = Math.sin(elapsed * 5.2) * 0.26;
      if (Math.abs(cleanerX) < 0.06 && Math.random() < 0.015) {
        cleanerPause = 3.8;
      }
      if (cleanerX > 4.8) cleanerDir = -1;
      if (cleanerX < -4.8) cleanerDir = 1;
    }

    // 9. Station cat gentle tail wag & happy hop when petted/fed
    const tailFreq = catHappyAnim > 0 ? 9.5 : 2.1;
    const tailAmp = catHappyAnim > 0 ? 0.45 : 0.2;
    booth.stationCatRig.tail.rotation.y = Math.sin(elapsed * tailFreq) * tailAmp;
    if (catHappyAnim > 0) {
      catHappyAnim = Math.max(0, catHappyAnim - dt * 1.4);
      booth.stationCatRig.head.rotation.x = Math.sin(elapsed * 14) * 0.18;
      booth.stationCatRig.root.position.y = 0.885 + Math.abs(Math.sin(elapsed * 10)) * 0.045;
    } else {
      booth.stationCatRig.head.rotation.x = Math.sin(elapsed * 1.2) * 0.04;
      booth.stationCatRig.root.position.y = 0.885;
    }

    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  };

  tick();

  // Keep timeOfDayMinutes reference used for debugging/potential extensions
  void timeOfDayMinutes;

  return {
    setCameraPreset(preset: CameraPreset) {
      if (camCtrl.getPreset() !== preset) {
        callbacks.onCameraPresetChanged?.();
      }
      camCtrl.setPreset(preset);
    },
    setTimeOfDay,
    setCalendar(info: CalendarInfo) {
      booth.updateCalendar(info);
    },
    setScheduleEvent(event: AnnualEvent | null) {
      booth.updateScheduleBoard(event);
    },
    setDecorations(ownedItems: string[]) {
      booth.setDecorations(ownedItems);
    },
    setHutRiDecor(visible: boolean) {
      booth.setHutRiDecor(visible);
    },
    setIdCardOnTray(visible: boolean) {
      booth.setIdCardOnTray(visible);
    },
    setLostItemOnTray(type: LostItemType | null) {
      booth.setLostItemOnTray(type);
    },
    setGiftSnackOnTray(visible: boolean) {
      booth.setGiftSnackOnTray(visible);
    },
    setRestSignVisible(visible: boolean) {
      booth.setRestSignVisible(visible);
    },
    setHtAlertActive(active: boolean) {
      booth.setHtAlertActive(active);
    },
    setDeskRadioPower(on: boolean) {
      booth.setDeskRadioPower(on);
    },
    setStationVariant(stationId: StationId) {
      booth.setStationVariant(stationId);
      const stInfo = getStationVariant(stationId);
      foodCourt.updateStationName(stInfo.name, stInfo.code);
    },
    setWeather(weather: WeatherType) {
      currentWeather = weather;
      weatherSys.setWeather(weather);
      foodCourt.setWeather(weather);
      setTimeOfDay(timeOfDayMinutes);
    },
    setFanSpeed(speed: FanSpeed) {
      fanSpeed = speed;
    },
    setWindowSmudge(level: number) {
      booth.setWindowSmudge(level);
    },
    setPowerMode(mode: 'normal' | 'flicker' | 'emergency') {
      powerMode = mode;
      booth.setEmergencyActive(mode === 'emergency');
    },
    setPlatformOutage(active: boolean) {
      platformOutage = active;
    },
    setCatCoat(coat: CatCoat) {
      booth.stationCatRig.setCoat(coat);
    },
    setCatVisible(visible: boolean) {
      booth.stationCatRig.root.visible = visible;
    },
    triggerCatHappy() {
      catHappyAnim = 1.6;
    },
    updateRatingBoard(avgStars: number, reviewCount: number) {
      booth.updateRatingBoard(avgStars, reviewCount);
    },
    applyCustomization(cust: CustomizationState) {
      booth.applyCustomization(cust);
    },
    setActiveDeskSnack(snack: SnackTypeId | null) {
      booth.setActiveDeskSnack(snack);
    },
    setUnlockedMiniatures(ids: string[]) {
      booth.setUnlockedMiniatures(ids);
    },
    setDeskLampColor(color: DeskLampColorId) {
      deskLampPreset = getDeskLampPreset(color);
      booth.deskLampLight.color.setHex(deskLampPreset.lightHex);
      booth.deskLampShadeMat.emissive.setHex(deskLampPreset.emissiveHex);
    },
    setSpecialEvent(type: SpecialEventType) {
      if (currentSpecialEvent === type) return;
      currentSpecialEvent = type;
      specialEventsVisuals.setEvent(type);
      setTimeOfDay(timeOfDayMinutes);
    },
    setBreakMode(enabled: boolean) {
      breakModeActive = enabled;
      booth.setBoothVisible(!enabled);
      foodCourt.root.visible = enabled;
      sunLight.shadow.camera.left = enabled ? -12 : -8;
      sunLight.shadow.camera.right = enabled ? 12 : 8;
      sunLight.shadow.camera.top = enabled ? 12 : 6;
      sunLight.shadow.camera.bottom = enabled ? -12 : -4;
      sunLight.shadow.camera.far = enabled ? 34 : 28;
      sunLight.shadow.camera.updateProjectionMatrix();
      setTimeOfDay(timeOfDayMinutes);
      if (enabled) {
        camCtrl.setWalkMode(true, foodCourt.spawnPos, foodCourt.spawnYaw, foodCourt.walkBounds);
        boothLight.intensity = 0;
        platformGlow.intensity = 0;
      } else {
        camCtrl.setWalkMode(false);
      }
      if (passengerRig) {
        passengerRig.root.visible = !enabled;
      }
    },
    setJoystickInput(x: number, y: number) {
      camCtrl.setJoystickInput(x, y);
    },
    setPaperLowHighlight(low: boolean) {
      booth.deskProps.setPaperLowHighlight(low);
    },
    setBreakUsedVisual(used: boolean) {
      booth.deskProps.setBreakUsedVisual(used);
    },
    setScheduleDelay(delayed: boolean, delayMinutes?: number) {
      trainDelayActive = delayed;
      booth.splitFlapBoard.setHeadlineStatus(
        delayed ? 'DELAY' : 'ON TIME',
        delayMinutes,
      );
    },
    setWallLightOn(on: boolean) {
      wallLightOn = on;
      booth.setWallSwitchOn(on);
    },
    setVisualMood(mode: VisualMoodMode) {
      visualMood = mode === 'crisp' ? 'crisp' : 'cozy';
      setTimeOfDay(timeOfDayMinutes);
    },
    setFailedTicketVisible(visible: boolean) {
      booth.deskProps.setFailedTicketVisible(visible);
    },
    triggerPaperToss() {
      booth.deskProps.triggerPaperToss();
    },
    triggerThermosSteam() {
      booth.deskProps.triggerThermosSteam();
    },
    updateStickyNote(text: string) {
      booth.updateStickyNote(text);
    },
    setWetFloorSignVisible(visible: boolean) {
      booth.setWetFloorSignVisible(visible);
    },
    setGraphicsQuality(mode: GraphicsQualityMode) {
      currentQualityMode = mode === 'low' ? 'low' : 'normal';
      const isLow = currentQualityMode === 'low';
      lowQualityMode = isLow;
      if (isLow) hoverRingMesh.visible = false;
      applyRendererPixelRatio();
      sunLight.castShadow = !isLow && !isSoftwareGl;
      renderer.shadowMap.enabled = !isLow && !isSoftwareGl;
      weatherSys.setLowQuality(isLow);
      foodCourt.setLowQuality(isLow);
      setPbrQualityMode(isLow);
    },
    setStampInkLow(low: boolean) {
      booth.setStampInkLow(low);
    },
    triggerInkRefillAnim() {
      booth.deskProps.triggerInkRefillAnim();
    },
    setSleepingPassengerVisible(visible: boolean) {
      booth.setSleepingPassengerVisible(visible);
    },
    setWindowBlindClosed(closed: boolean) {
      windowBlindClosed = closed;
      booth.setWindowBlindClosed(closed);
      if (!breakModeActive) {
        setTimeOfDay(timeOfDayMinutes);
      }
    },
    setSeatedOutdoor(seated: boolean, seat: 'courtyard' | 'roadside' = 'courtyard') {
      if (seat === 'roadside') {
        camCtrl.setSeated(seated, foodCourt.roadsideBenchSeatPos, foodCourt.roadsideBenchSeatYaw);
      } else {
        camCtrl.setSeated(seated, foodCourt.benchSeatPos, foodCourt.benchSeatYaw);
      }
    },
    triggerOutdoorCatHappy() {
      foodCourt.triggerOutdoorCatHappy();
    },
    adjustZoom(deltaFov: number) {
      camCtrl.adjustZoom(deltaFov);
    },
    resetZoom() {
      camCtrl.resetZoom();
    },
    triggerHandAction() {
      handAnim = 1.0;
    },
    triggerCameraDip(amount = 1) {
      camCtrl.triggerDip(amount);
    },
    triggerTicketSlide(doubleTicket = false) {
      booth.triggerTicketSlide(doubleTicket);
    },
    setTrayCashVisible(visible: boolean, nominal?: number) {
      booth.setTrayCashVisible(visible, nominal);
    },
    updateQueueDisplay(code: string, waiting: boolean) {
      booth.updateQueueDisplay(code, waiting);
    },
    triggerQueueBellAnim() {
      booth.triggerQueueBellAnim();
    },
    setBoothStatusLed(open: boolean) {
      booth.setBoothStatusLed(open);
    },
    setPrinterLidOpen(open: boolean) {
      booth.setPrinterLidOpen(open);
    },
    setPrinterRollHighlight(active: boolean) {
      booth.setPrinterRollHighlight(active);
    },
    setPrinterRollInstalled(installed: boolean) {
      booth.setPrinterRollInstalled(installed);
    },
    triggerPenClick() {
      booth.deskProps.triggerPenClick();
    },
    triggerClockWobble() {
      booth.triggerClockWobble();
    },
    triggerCalendarWobble() {
      booth.triggerCalendarWobble();
    },
    setHtMutedVisual(muted: boolean) {
      booth.setHtMutedVisual(muted);
    },
    setDeskCrumbsVisible(visible: boolean) {
      booth.deskProps.setCrumbsVisible(visible);
    },
    setCoffeeWarmth(level: number) {
      coffeeWarmth = level;
    },
    setCoffeeCupFilled(filled: boolean) {
      booth.setCoffeeCupFilled(filled);
    },
    setEquippedTrinket(trinketId, state, albumPhotos) {
      booth.deskProps.setEquippedTrinket(trinketId, state, albumPhotos);
    },
    setDeskSlots(slots, state, albumPhotos) {
      booth.deskProps.setDeskSlots(slots, state, albumPhotos);
    },
    setArrangeMode(active, selectedSlotId) {
      arrangeModeActive = active;
      booth.deskProps.setArrangeMode(active, selectedSlotId);
    },
    triggerSlotInteraction(slotId) {
      booth.deskProps.triggerSlotInteraction(slotId);
    },
    triggerTrinketInteraction(trinketId) {
      booth.deskProps.triggerTrinketInteraction(trinketId);
    },
    getEquippedTrinketId() {
      return booth.deskProps.getEquippedTrinketId();
    },
    setOutdoorTableFood(foodId) {
      foodCourt.setOutdoorTableFood(foodId);
    },
    setOutdoorNoticeText(text: string) {
      foodCourt.updateNoticeBoard(text);
    },
    setScreensaverContext(activeOrderPresent: boolean, modalOpen: boolean, clockLabel: string, stationName: string) {
      ssOrderActive = activeOrderPresent;
      ssModalOpen = modalOpen;
      ssClockLabel = clockLabel;
      ssStationName = stationName;
      if (activeOrderPresent) {
        resetMonitorIdle();
      }
    },
    captureSnapshot(): string | null {
      try {
        renderer.render(scene, camera);
        const src = renderer.domElement;
        const maxW = 480;
        const scale = Math.min(1, maxW / Math.max(1, src.width));
        const out = document.createElement('canvas');
        out.width = Math.max(1, Math.round(src.width * scale));
        out.height = Math.max(1, Math.round(src.height * scale));
        const ctx = out.getContext('2d');
        if (!ctx) return null;
        ctx.drawImage(src, 0, 0, out.width, out.height);
        return out.toDataURL('image/jpeg', 0.62);
      } catch {
        return null;
      }
    },
    setMonitorState(info) {
      lastMonitorInfo = info;
      resetMonitorIdle();
      booth.updateMonitor(info);
    },
    setQrisState(status, amountLabel) {
      booth.updateQris(status, amountLabel);
    },
    setCashDrawerOpen(open: boolean) {
      const wasOpen = cashDrawerOpen;
      cashDrawerOpen = open;
      if (open) handAnim = Math.max(handAnim, 0.85);
      if (wasOpen && !open) {
        callbacks.onCashDrawerClosed?.();
      }
    },
    setPrintedTicketVisible(visible: boolean, doubleTicket = false) {
      booth.printedTicket.visible = visible;
      booth.printedTicketSecond.visible = visible && doubleTicket;
      if (visible) handAnim = 1.0;
    },
    triggerStampAnimation() {
      stampAnim = 1.0;
      handAnim = 1.0;
    },
    triggerNodAnimation() {
      nodAnim = 1.0;
    },
    spawnPassenger(appearance: PassengerAppearance) {
      if (passengerRig) {
        scene.remove(passengerRig.root);
        passengerRig.dispose();
      }
      passengerRig = buildPassengerModel(appearance);
      passengerX = -3.4;
      passengerZ = -2.45;
      passengerRig.root.position.set(passengerX, 0, passengerZ);
      passengerRig.root.rotation.y = Math.atan2(3.4, 1.09);
      scene.add(passengerRig.root);
      passengerPhase = 'approaching';
    },
    setPassengerPhase(phase: PassengerPhase) {
      passengerPhase = phase;
      if (phase === 'leaving') {
        nodAnim = 1.0;
      }
    },
    clearPassenger() {
      if (passengerRig) {
        scene.remove(passengerRig.root);
        passengerRig.dispose();
        passengerRig = null;
      }
      passengerPhase = 'none';
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      if (passengerRig) {
        scene.remove(passengerRig.root);
        passengerRig.dispose();
        passengerRig = null;
      }
      tapRippleGeo.dispose();
      tapRippleMat.dispose();
      hoverRingGeo.dispose();
      hoverRingMat.dispose();
      weatherSys.dispose();
      specialEventsVisuals.dispose();
      foodCourt.dispose();
      booth.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      envRT.dispose();
      disposeCachedTextures();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
