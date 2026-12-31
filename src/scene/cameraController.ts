import * as THREE from 'three';
import type { CameraPreset } from '../types/game';

export interface PresetPose {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
}

export const CAMERA_PRESETS: Record<CameraPreset, PresetPose> = {
  front: {
    pos: new THREE.Vector3(0, 1.46, 0.96),
    target: new THREE.Vector3(0, 1.32, -1.28),
    fov: 54,
  },
  monitor: {
    pos: new THREE.Vector3(-0.34, 1.30, 0.34),
    target: new THREE.Vector3(-0.70, 1.15, -0.34),
    fov: 48,
  },
  cash_drawer: {
    pos: new THREE.Vector3(0.42, 1.48, 0.42),
    target: new THREE.Vector3(0.76, 0.94, -0.18),
    fov: 48,
  },
  qris: {
    pos: new THREE.Vector3(0.24, 1.24, 0.14),
    target: new THREE.Vector3(0.56, 1.04, -0.58),
    fov: 46,
  },
};

export interface WalkBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  eyeY: number;
  obstacles: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }>;
}

export interface CameraController {
  setPreset: (preset: CameraPreset) => void;
  getPreset: () => CameraPreset;
  setWalkMode: (enabled: boolean, spawnPos?: THREE.Vector3, initialYaw?: number, bounds?: WalkBounds) => void;
  isWalkMode: () => boolean;
  setSeated: (seated: boolean, seatPos?: THREE.Vector3, seatYaw?: number) => void;
  isSeated: () => boolean;
  setJoystickInput: (x: number, y: number) => void;
  handlePointerDown: (e: PointerEvent) => void;
  handlePointerMove: (e: PointerEvent) => void;
  /** Returns true if the ended gesture was a clean tap/click (not a drag) */
  handlePointerUp: (e: PointerEvent) => boolean;
  handleWheel: (e: WheelEvent) => void;
  adjustZoom: (deltaFov: number) => void;
  resetZoom: () => void;
  handleKeyDown: (e: KeyboardEvent) => void;
  handleKeyUp: (e: KeyboardEvent) => void;
  update: (dt: number, elapsed: number, isPortrait: boolean, camera: THREE.PerspectiveCamera) => void;
  getPlayerPosition: () => THREE.Vector3;
  isMoving: () => boolean;
  triggerDip: (amount?: number) => void;
  resetInput: () => void;
}

// Pre-allocated math helpers (zero GC inside tick)
const _lookDir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

const DRAG_THRESHOLD_PX = 10;

/**
 * Mengatur kamera loket 360° free-look (di pandangan Depan),
 * smooth lerp untuk tombol Snap Kamera (Depan, Monitor, Laci, QRIS),
 * serta mode jalan bebas First-Person saat istirahat di luar loket.
 */
export function createCameraController(onCameraInteract?: () => void): CameraController {
  let activePreset: CameraPreset = 'front';
  const currentPos = CAMERA_PRESETS.front.pos.clone();
  const currentTarget = CAMERA_PRESETS.front.target.clone();
  let currentFov = CAMERA_PRESETS.front.fov;

  // Booth look-around state
  let yaw = 0;
  let pitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;

  // Walk mode state
  let walkMode = false;
  let walkBounds: WalkBounds = {
    minX: -12,
    maxX: 12,
    minZ: -12,
    maxZ: 12,
    eyeY: 1.62,
    obstacles: [],
  };
  const walkPos = new THREE.Vector3(0, 1.62, 0);
  let walkYaw = 0;
  let walkPitch = 0;
  let targetWalkYaw = 0;
  let targetWalkPitch = 0;
  let walkBobPhase = 0;
  let movingNow = false;
  let seatedMode = false;
  let seatedEyeY = 1.62;
  const savedStandingPos = new THREE.Vector3();

  // Inputs (single-pointer drag + two-finger pinch-to-zoom)
  let dragPointerId: number | null = null;
  let pointerMoved = false;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  const activePointers = new Map<number, { x: number; y: number }>();
  let pinchPrevDist: number | null = null;
  let zoomFovOffset = 0; // relative zoom offset added to base FOV, final clamped 35..75
  let lastBaseFov = CAMERA_PRESETS.front.fov;

  let joyX = 0;
  let joyY = 0;
  const keys = new Set<string>();
  let dipTimer = 0;
  let dipStrength = 0;

  const applyClampedZoomDelta = (deltaFov: number) => {
    const nextFinal = THREE.MathUtils.clamp(lastBaseFov + zoomFovOffset + deltaFov, 35, 75);
    zoomFovOffset = nextFinal - lastBaseFov;
  };

  const clampAgainstObstacles = (nextX: number, nextZ: number): [number, number] => {
    let x = THREE.MathUtils.clamp(nextX, walkBounds.minX, walkBounds.maxX);
    let z = THREE.MathUtils.clamp(nextZ, walkBounds.minZ, walkBounds.maxZ);
    const r = 0.42;
    for (let i = 0; i < walkBounds.obstacles.length; i += 1) {
      const ob = walkBounds.obstacles[i];
      if (x > ob.minX - r && x < ob.maxX + r && z > ob.minZ - r && z < ob.maxZ + r) {
        const dLeft = Math.abs(x - (ob.minX - r));
        const dRight = Math.abs(ob.maxX + r - x);
        const dBack = Math.abs(z - (ob.minZ - r));
        const dFront = Math.abs(ob.maxZ + r - z);
        const m = Math.min(dLeft, dRight, dBack, dFront);
        if (m === dLeft) x = ob.minX - r;
        else if (m === dRight) x = ob.maxX + r;
        else if (m === dBack) z = ob.minZ - r;
        else z = ob.maxZ + r;
      }
    }
    return [x, z];
  };

  return {
    setPreset(preset: CameraPreset) {
      activePreset = preset;
      // Smoothly return gaze to canonical preset direction (normalize yaw shortest arc)
      const normYaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
      yaw = normYaw;
      targetYaw = 0;
      targetPitch = 0;
      if (preset !== 'front') {
        zoomFovOffset = 0;
      }
    },
    getPreset() {
      return activePreset;
    },
    setWalkMode(enabled, spawnPos, initialYaw = 0, bounds) {
      walkMode = enabled;
      joyX = 0;
      joyY = 0;
      keys.clear();
      dragPointerId = null;
      pointerMoved = false;
      movingNow = false;
      seatedMode = false;
      zoomFovOffset = 0;
      pinchPrevDist = null;
      activePointers.clear();
      seatedEyeY = walkBounds.eyeY;
      if (enabled) {
        if (bounds) walkBounds = bounds;
        if (spawnPos) {
          walkPos.copy(spawnPos);
          walkPos.y = walkBounds.eyeY;
        }
        walkYaw = initialYaw;
        targetWalkYaw = initialYaw;
        walkPitch = -0.04;
        targetWalkPitch = -0.04;
        seatedEyeY = walkBounds.eyeY;
      } else {
        activePreset = 'front';
        yaw = 0;
        pitch = 0;
        targetYaw = 0;
        targetPitch = 0;
      }
    },
    isWalkMode() {
      return walkMode;
    },
    setSeated(seated: boolean, seatPos?: THREE.Vector3, seatYaw?: number) {
      if (!walkMode) return;
      if (seated && !seatedMode) {
        savedStandingPos.copy(walkPos);
        seatedMode = true;
        if (seatPos) {
          walkPos.x = seatPos.x;
          walkPos.z = seatPos.z;
        }
        if (typeof seatYaw === 'number') {
          targetWalkYaw = seatYaw;
        }
        targetWalkPitch = 0.04;
      } else if (!seated && seatedMode) {
        seatedMode = false;
        walkPos.x = savedStandingPos.x;
        walkPos.z = savedStandingPos.z;
      }
    },
    isSeated() {
      return seatedMode;
    },
    setJoystickInput(x, y) {
      joyX = THREE.MathUtils.clamp(x, -1, 1);
      joyY = THREE.MathUtils.clamp(y, -1, 1);
    },
    handlePointerDown(e) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size >= 2) {
        // Two-finger pinch started: suspend 1-finger drag rotation & avoid accidental tap
        pointerMoved = true;
        const pts = Array.from(activePointers.values());
        pinchPrevDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        return;
      }
      if (dragPointerId !== null) return;
      dragPointerId = e.pointerId;
      pointerMoved = false;
      pointerStartX = e.clientX;
      pointerStartY = e.clientY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    },
    handlePointerMove(e) {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (activePointers.size >= 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (pinchPrevDist !== null && Math.abs(dist - pinchPrevDist) > 1) {
          // Spreading fingers apart => zoom in (decrease FOV)
          const delta = (pinchPrevDist - dist) * 0.14;
          if (walkMode || activePreset === 'front') {
            applyClampedZoomDelta(delta);
            onCameraInteract?.();
          }
        }
        pinchPrevDist = dist;
        pointerMoved = true;
        return;
      }
      if (dragPointerId === null || e.pointerId !== dragPointerId) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      if (!pointerMoved && Math.hypot(e.clientX - pointerStartX, e.clientY - pointerStartY) > DRAG_THRESHOLD_PX) {
        pointerMoved = true;
        onCameraInteract?.();
      }

      if (walkMode) {
        const sens = 0.0046;
        targetWalkYaw -= dx * sens;
        targetWalkPitch = THREE.MathUtils.clamp(targetWalkPitch - dy * sens, -0.78, 0.72);
        return;
      }

      if (activePreset === 'front') {
        // Full 360° free-look horizontally, generous vertical range
        const sens = 0.0052;
        targetYaw -= dx * sens;
        targetPitch = THREE.MathUtils.clamp(targetPitch - dy * sens, -0.92, 0.85);
      } else {
        // Subtle bounded tilt while inspecting focused stations
        const sens = 0.0018;
        targetYaw = THREE.MathUtils.clamp(targetYaw - dx * sens, -0.22, 0.22);
        targetPitch = THREE.MathUtils.clamp(targetPitch - dy * sens, -0.16, 0.16);
      }
    },
    handlePointerUp(e) {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) {
        pinchPrevDist = null;
      }
      if (dragPointerId === null || e.pointerId !== dragPointerId) return false;
      const wasClick = !pointerMoved;
      dragPointerId = null;
      pointerMoved = false;
      return wasClick;
    },
    handleWheel(e) {
      if (!walkMode && activePreset !== 'front') return;
      applyClampedZoomDelta(Math.sign(e.deltaY) * Math.min(8, Math.max(2, Math.abs(e.deltaY) * 0.06)));
      onCameraInteract?.();
    },
    adjustZoom(deltaFov) {
      if (!walkMode && activePreset !== 'front') return;
      applyClampedZoomDelta(deltaFov);
      onCameraInteract?.();
    },
    resetZoom() {
      zoomFovOffset = 0;
    },
    handleKeyDown(e) {
      keys.add(e.code);
    },
    handleKeyUp(e) {
      keys.delete(e.code);
    },
    update(dt, _elapsed, isPortrait, camera) {
      if (walkMode) {
        lastBaseFov = isPortrait ? 68 : 60;
        const desiredFov = THREE.MathUtils.clamp(lastBaseFov + zoomFovOffset, 35, 75);
        currentFov = THREE.MathUtils.damp(currentFov, desiredFov, 8, dt);
        if (Math.abs(camera.fov - currentFov) > 0.05) {
          camera.fov = currentFov;
          camera.updateProjectionMatrix();
        }

        walkYaw = THREE.MathUtils.damp(walkYaw, targetWalkYaw, 10, dt);
        walkPitch = THREE.MathUtils.damp(walkPitch, targetWalkPitch, 10, dt);

        // Compute movement input (desktop WASD/Arrows + mobile virtual joystick)
        let moveX = joyX;
        let moveZ = -joyY; // joystick up = negative Z forward
        if (keys.has('KeyA') || keys.has('ArrowLeft')) moveX -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) moveX += 1;
        if (keys.has('KeyW') || keys.has('ArrowUp')) moveZ -= 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) moveZ += 1;

        const mag = Math.hypot(moveX, moveZ);
        if (mag > 1) {
          moveX /= mag;
          moveZ /= mag;
        }

        movingNow = !seatedMode && mag > 0.08;
        if (movingNow) {
          const speed = 3.2;
          _forward.set(-Math.sin(walkYaw), 0, -Math.cos(walkYaw));
          _right.crossVectors(_forward, _up).normalize();
          const stepX = (_forward.x * (-moveZ) + _right.x * moveX) * speed * dt;
          const stepZ = (_forward.z * (-moveZ) + _right.z * moveX) * speed * dt;
          const [cx, cz] = clampAgainstObstacles(walkPos.x + stepX, walkPos.z + stepZ);
          walkPos.x = cx;
          walkPos.z = cz;
          walkBobPhase += dt * 9.0;
        }

        const targetEyeY = seatedMode ? 1.02 : walkBounds.eyeY;
        seatedEyeY = THREE.MathUtils.damp(seatedEyeY, targetEyeY, 6.5, dt);
        const bobY = movingNow ? Math.sin(walkBobPhase) * 0.032 : 0;
        camera.position.set(walkPos.x, seatedEyeY + bobY, walkPos.z);

        const cosP = Math.cos(walkPitch);
        _lookDir.set(
          -Math.sin(walkYaw) * cosP,
          Math.sin(walkPitch),
          -Math.cos(walkYaw) * cosP,
        );
        camera.lookAt(
          camera.position.x + _lookDir.x,
          camera.position.y + _lookDir.y,
          camera.position.z + _lookDir.z,
        );
        return;
      }

      // Booth preset smooth interpolation
      const pose = CAMERA_PRESETS[activePreset];
      lastBaseFov = pose.fov + (isPortrait ? 14 : 0);
      const desiredFov = THREE.MathUtils.clamp(
        lastBaseFov + (activePreset === 'front' ? zoomFovOffset : 0),
        35,
        75,
      );

      currentPos.x = THREE.MathUtils.damp(currentPos.x, pose.pos.x, 7.5, dt);
      currentPos.y = THREE.MathUtils.damp(currentPos.y, pose.pos.y, 7.5, dt);
      currentPos.z = THREE.MathUtils.damp(currentPos.z, pose.pos.z, 7.5, dt);
      currentTarget.x = THREE.MathUtils.damp(currentTarget.x, pose.target.x, 7.5, dt);
      currentTarget.y = THREE.MathUtils.damp(currentTarget.y, pose.target.y, 7.5, dt);
      currentTarget.z = THREE.MathUtils.damp(currentTarget.z, pose.target.z, 7.5, dt);
      currentFov = THREE.MathUtils.damp(currentFov, desiredFov, 7.5, dt);

      if (Math.abs(camera.fov - currentFov) > 0.05) {
        camera.fov = currentFov;
        camera.updateProjectionMatrix();
      }

      yaw = THREE.MathUtils.damp(yaw, targetYaw, 9.5, dt);
      pitch = THREE.MathUtils.damp(pitch, targetPitch, 9.5, dt);

      // Relax subtle look offset only on focused desk presets (NOT on 360° front view)
      if (dragPointerId === null && activePreset !== 'front') {
        targetYaw = THREE.MathUtils.damp(targetYaw, 0, 2.8, dt);
        targetPitch = THREE.MathUtils.damp(targetPitch, 0, 2.8, dt);
      }

      if (dipTimer > 0) {
        dipTimer = Math.max(0, dipTimer - dt);
      }
      const dipWave = dipTimer > 0 ? Math.sin((1 - dipTimer / 0.28) * Math.PI) * dipStrength : 0;

      camera.position.copy(currentPos);
      camera.position.y -= dipWave * 0.022;

      if (activePreset === 'front') {
        // Compute base pitch from front preset direction
        _lookDir.copy(currentTarget).sub(currentPos).normalize();
        const basePitch = Math.asin(THREE.MathUtils.clamp(_lookDir.y, -0.95, 0.95));
        const finalPitch = THREE.MathUtils.clamp(basePitch + pitch - dipWave * 0.032, -1.08, 1.02);
        const cosP = Math.cos(finalPitch);
        // Base direction is looking toward -Z (yaw = 0)
        _lookDir.set(
          -Math.sin(yaw) * cosP,
          Math.sin(finalPitch),
          -Math.cos(yaw) * cosP,
        );
        camera.lookAt(
          camera.position.x + _lookDir.x * 2,
          camera.position.y + _lookDir.y * 2,
          camera.position.z + _lookDir.z * 2,
        );
      } else {
        _lookDir.copy(currentTarget).sub(currentPos);
        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);
        const rx = _lookDir.x * cosY - _lookDir.z * sinY;
        const rz = _lookDir.x * sinY + _lookDir.z * cosY;
        _lookDir.x = rx;
        _lookDir.z = rz;
        _lookDir.y += (pitch - dipWave * 0.028) * 1.1;
        camera.lookAt(camera.position.x + _lookDir.x, camera.position.y + _lookDir.y, camera.position.z + _lookDir.z);
      }
    },
    getPlayerPosition() {
      return walkPos;
    },
    isMoving() {
      return movingNow;
    },
    triggerDip(amount = 1) {
      if (walkMode) return;
      dipTimer = 0.28;
      dipStrength = THREE.MathUtils.clamp(amount, 0.2, 1.4);
    },
    resetInput() {
      dragPointerId = null;
      pointerMoved = false;
      pinchPrevDist = null;
      activePointers.clear();
      joyX = 0;
      joyY = 0;
      keys.clear();
      movingNow = false;
    },
  };
}
