import * as THREE from 'three';
import type { ShiftType, WeatherType } from '../types/game';

export interface WeatherController {
  setWeather: (weather: WeatherType) => void;
  setLowQuality: (low: boolean) => void;
  update: (dt: number) => void;
  dispose: () => void;
}

/** Pilih cuaca harian yang hangat & bervariasi (hujan lebih sering di sore hari) */
export function rollDailyWeather(shift: ShiftType, seed: number): WeatherType {
  const x = Math.sin(seed * 127.1 + (shift === 'sore' ? 19.3 : 3.7)) * 43758.5453;
  const frac = x - Math.floor(x);
  if (shift === 'sore') {
    if (frac < 0.34) return 'hujan';
    if (frac < 0.64) return 'mendung';
    return 'cerah';
  }
  if (frac < 0.16) return 'hujan';
  if (frac < 0.42) return 'mendung';
  return 'cerah';
}

function createWindowRainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  // Subtle mist condensation along bottom edges
  const mist = ctx.createLinearGradient(0, 175, 0, 256);
  mist.addColorStop(0, 'rgba(215, 232, 235, 0)');
  mist.addColorStop(1, 'rgba(215, 232, 235, 0.24)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 175, 512, 81);

  // Raindrop beads & short streaks
  for (let i = 0; i < 90; i += 1) {
    const x = Math.random() * 512;
    const y = Math.random() * 238;
    const len = 4 + Math.random() * 14;
    ctx.strokeStyle = 'rgba(235, 245, 250, 0.38)';
    ctx.lineWidth = 1.1 + Math.random() * 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 1.2, y + len);
    ctx.stroke();

    ctx.fillStyle = 'rgba(245, 252, 255, 0.46)';
    ctx.beginPath();
    ctx.arc(x - 1.2, y + len, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Sistem cuaca 3D ringan (60fps mobile):
 * - Partikel rintik hujan LineSegments di luar kaca
 * - Lapisan embun & tetes hujan tipis di kaca jendela loket
 */
export function createWeatherSystem(
  scene: THREE.Scene,
  maxAnisotropy: number,
): WeatherController {
  const dropCount = 260;
  const positions = new Float32Array(dropCount * 2 * 3);
  const speeds = new Float32Array(dropCount);

  for (let i = 0; i < dropCount; i += 1) {
    const x = (Math.random() - 0.5) * 18;
    const y = Math.random() * 6.5;
    const z = -1.6 - Math.random() * 11;
    const idx = i * 6;
    positions[idx] = x;
    positions[idx + 1] = y;
    positions[idx + 2] = z;
    positions[idx + 3] = x - 0.06;
    positions[idx + 4] = y - 0.38;
    positions[idx + 5] = z;
    speeds[i] = 7.5 + Math.random() * 4.5;
  }

  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xd0e3ef,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  rainLines.visible = false;
  scene.add(rainLines);

  // Subtle raindrops overlay right behind booth glass
  const mistTex = createWindowRainTexture(maxAnisotropy);
  const mistMat = new THREE.MeshBasicMaterial({
    map: mistTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const mistGeo = new THREE.PlaneGeometry(2.08, 1.05);
  const mistPlane = new THREE.Mesh(mistGeo, mistMat);
  mistPlane.position.set(0, 1.50, -0.812);
  mistPlane.renderOrder = 4;
  scene.add(mistPlane);

  let targetOpacity = 0;
  let currentOpacity = 0;
  let activeDrops = dropCount;

  return {
    setWeather(weather: WeatherType) {
      targetOpacity = weather === 'hujan' ? 1 : weather === 'mendung' ? 0.14 : 0;
      if (weather === 'hujan') {
        rainLines.visible = true;
      }
    },
    setLowQuality(low: boolean) {
      activeDrops = low ? 95 : dropCount;
      rainGeo.setDrawRange(0, activeDrops * 2);
    },
    update(dt: number) {
      currentOpacity = THREE.MathUtils.damp(currentOpacity, targetOpacity, 2.2, dt);
      rainMat.opacity = currentOpacity * 0.45;
      mistMat.opacity = currentOpacity > 0.3 ? (currentOpacity - 0.15) * 0.72 : 0;

      if (currentOpacity < 0.02 && targetOpacity === 0) {
        rainLines.visible = false;
        return;
      }

      if (rainLines.visible && currentOpacity > 0.15) {
        const attr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < activeDrops; i += 1) {
          const idx = i * 6;
          const dy = speeds[i] * dt;
          arr[idx + 1] -= dy;
          arr[idx + 4] -= dy;
          arr[idx] -= dy * 0.08;
          arr[idx + 3] -= dy * 0.08;

          if (arr[idx + 1] < -0.2) {
            const rx = (Math.random() - 0.5) * 18;
            const ry = 5.8 + Math.random() * 1.4;
            arr[idx] = rx;
            arr[idx + 1] = ry;
            arr[idx + 3] = rx - 0.06;
            arr[idx + 4] = ry - 0.38;
          }
        }
        attr.needsUpdate = true;
      }
    },
    dispose() {
      rainGeo.dispose();
      rainMat.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      mistTex.dispose();
      scene.remove(rainLines);
      scene.remove(mistPlane);
    },
  };
}
