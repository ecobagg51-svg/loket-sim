import * as THREE from 'three';
import type { AnnualEvent, CalendarInfo, QrisStatus } from '../types/game';
import { STATIONS, STATION_NAME } from '../systems/ticketSystem';
import { formatShiftLabel } from '../systems/calendarSystem';
import { applyEventModifier } from '../systems/eventSystem';

function applyTextureDefaults(
  tex: THREE.CanvasTexture,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export type PbrKind =
  | 'light_oak'
  | 'dark_oak'
  | 'warm_plaster'
  | 'booth_tile'
  | 'platform_tile'
  | 'paving_block'
  | 'brushed_metal'
  | 'matte_rubber'
  | 'woven_fabric'
  | 'track_ballast';

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpScale: number;
  lowRoughness: number;
}

interface PbrMaterialRecord {
  bumpMap: THREE.Texture;
  roughnessMap: THREE.Texture;
  bumpScale: number;
  lowRoughness: number;
}

const pbrCanvasCache = new Map<
  PbrKind,
  { map: HTMLCanvasElement; bump: HTMLCanvasElement; rough: HTMLCanvasElement; bumpScale: number; lowRoughness: number }
>();
const pbrSetCache = new Map<string, PbrTextureSet>();
const pbrMaterialRegistry = new Map<THREE.MeshStandardMaterial, PbrMaterialRecord>();
let currentPbrLowQuality = false;

function hash2Periodic(ix: number, iy: number, period: number, seed: number): number {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoisePeriodic(u: number, v: number, freq: number, seed: number): number {
  const x = u * freq;
  const y = v * freq;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const v00 = hash2Periodic(x0, y0, freq, seed);
  const v10 = hash2Periodic(x0 + 1, y0, freq, seed);
  const v01 = hash2Periodic(x0, y0 + 1, freq, seed);
  const v11 = hash2Periodic(x0 + 1, y0 + 1, freq, seed);
  const a = v00 + (v10 - v00) * sx;
  const b = v01 + (v11 - v01) * sx;
  return a + (b - a) * sy;
}

function fbmPeriodic(u: number, v: number, baseFreq: number, seed: number, octaves = 3): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let f = baseFreq;
  for (let i = 0; i < octaves; i += 1) {
    sum += smoothNoisePeriodic(u, v, f, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    f *= 2;
  }
  return sum / norm;
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return [c, c.getContext('2d')!];
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : n | 0;
}

function buildPbrCanvases(kind: PbrKind): {
  map: HTMLCanvasElement;
  bump: HTMLCanvasElement;
  rough: HTMLCanvasElement;
  bumpScale: number;
  lowRoughness: number;
} {
  const cached = pbrCanvasCache.get(kind);
  if (cached) return cached;

  const size = kind === 'warm_plaster' || kind === 'matte_rubber' || kind === 'woven_fabric' ? 256 : 512;
  const [mapC, mapCtx] = makeCanvas(size);
  const [bumpC, bumpCtx] = makeCanvas(size);
  const [roughC, roughCtx] = makeCanvas(size);

  const mapImg = mapCtx.createImageData(size, size);
  const bumpImg = bumpCtx.createImageData(size, size);
  const roughImg = roughCtx.createImageData(size, size);
  const md = mapImg.data;
  const bd = bumpImg.data;
  const rd = roughImg.data;

  let bumpScale = 0.008;
  let lowRoughness = 0.72;

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      let r = 200;
      let g = 200;
      let b = 200;
      let h = 128; // bump height 0..255
      let rg = 180; // roughness 0..255

      if (kind === 'light_oak' || kind === 'dark_oak') {
        const isDark = kind === 'dark_oak';
        bumpScale = 0.0055;
        lowRoughness = isDark ? 0.50 : 0.56;
        const warp = fbmPeriodic(u, v, 4, isDark ? 19 : 7, 3) * 0.075;
        const ringPhase = (v * 22 + warp * 13 + Math.sin(u * Math.PI * 2 * 1) * 0.35) * Math.PI * 2;
        const ring = Math.sin(ringPhase) * 0.5 + 0.5;
        const fineGrain = smoothNoisePeriodic(u, v, 64, 53);
        const pore = Math.pow(smoothNoisePeriodic(u * 0.25, v, 96, 89), 6);
        const plankIdx = Math.floor(v * 4);
        const plankSeamDist = Math.min((v * 4) % 1, 1 - ((v * 4) % 1));
        const plankTint = (hash2Periodic(plankIdx, 3, 16, 101) - 0.5) * 14;
        const seam = plankSeamDist < 0.012 ? 0.78 : 1.0;

        // Warm cozy oak without blown-out highlights
        const baseR = isDark ? 136 : 204;
        const baseG = isDark ? 98 : 168;
        const baseB = isDark ? 68 : 124;
        const grainDelta = (ring - 0.5) * (isDark ? 22 : 18) + (fineGrain - 0.5) * 9 - pore * 14;

        r = clampByte((baseR + grainDelta + plankTint) * seam);
        g = clampByte((baseG + grainDelta * 0.85 + plankTint * 0.8) * seam);
        b = clampByte((baseB + grainDelta * 0.65 + plankTint * 0.6) * seam);
        h = clampByte((142 + (ring - 0.5) * 28 - pore * 58 + (fineGrain - 0.5) * 16) * seam);
        rg = clampByte((isDark ? 124 : 138) + (1 - ring) * 28 + pore * 42 + (seam < 1 ? 52 : 0));
      } else if (kind === 'warm_plaster') {
        bumpScale = 0.0035;
        lowRoughness = 0.91;
        const n1 = fbmPeriodic(u, v, 8, 11, 3);
        const n2 = smoothNoisePeriodic(u, v, 32, 43);
        const trowel = Math.sin((u * 3 + n1 * 0.9) * Math.PI * 2) * 0.5 + 0.5;
        const delta = (n1 - 0.5) * 12 + (n2 - 0.5) * 7 + (trowel - 0.5) * 3;
        // Soft warm cream ivory (never harsh pure white)
        r = clampByte(237 + delta);
        g = clampByte(227 + delta * 0.95);
        b = clampByte(211 + delta * 0.88);
        h = clampByte(128 + (n1 - 0.5) * 30 + (n2 - 0.5) * 24);
        rg = clampByte(228 + (n2 - 0.5) * 18);
      } else if (kind === 'booth_tile') {
        bumpScale = 0.011;
        lowRoughness = 0.42;
        const tiles = 4;
        const tx = (u * tiles) % 1;
        const ty = (v * tiles) % 1;
        const ix = Math.floor(u * tiles);
        const iy = Math.floor(v * tiles);
        const edge = Math.min(tx, 1 - tx, ty, 1 - ty);
        const isGrout = edge < 0.022;
        const bevel = Math.min(1, Math.max(0, (edge - 0.022) / 0.03));

        const isAlt = (ix + iy) % 2 === 0;
        const tileVar = (hash2Periodic(ix, iy, tiles, 131) - 0.5) * 10;
        const micro = (fbmPeriodic(u, v, 16, 17, 2) - 0.5) * 8;

        if (isGrout) {
          r = clampByte(178 + micro);
          g = clampByte(170 + micro);
          b = clampByte(156 + micro);
          h = clampByte(55 + micro);
          rg = 232;
        } else {
          // Subtle classic diamond motif inside clean cream-sage tiles
          const dx = Math.abs(tx - 0.5);
          const dy = Math.abs(ty - 0.5);
          const diam = dx + dy;
          const border = diam > 0.25 && diam < 0.285;
          const centerDot = Math.hypot(tx - 0.5, ty - 0.5) < 0.08;

          let tr = (isAlt ? 228 : 216) + tileVar + micro * 0.6;
          let tg = (isAlt ? 218 : 204) + tileVar + micro * 0.6;
          let tb = (isAlt ? 198 : 183) + tileVar + micro * 0.6;
          if (border) {
            tr = 74;
            tg = 104;
            tb = 90;
          } else if (centerDot) {
            if (isAlt) {
              tr = 56;
              tg = 86;
              tb = 73;
            } else {
              tr = 166;
              tg = 108;
              tb = 72;
            }
          }
          r = clampByte(tr);
          g = clampByte(tg);
          b = clampByte(tb);
          h = clampByte(150 + bevel * 24 + micro * 0.8);
          rg = clampByte(86 + (1 - bevel) * 28 + micro * 0.9);
        }
      } else if (kind === 'platform_tile') {
        bumpScale = 0.014;
        lowRoughness = 0.82;
        const tiles = 4;
        const tx = (u * tiles) % 1;
        const ty = (v * tiles) % 1;
        const ix = Math.floor(u * tiles);
        const iy = Math.floor(v * tiles);
        const edge = Math.min(tx, 1 - tx, ty, 1 - ty);
        const isJoint = edge < 0.02;
        const speck = smoothNoisePeriodic(u, v, 64, 71);
        const patch = fbmPeriodic(u, v, 8, 29, 3);
        const tileVar = (hash2Periodic(ix, iy, tiles, 157) - 0.5) * 16;

        if (isJoint) {
          r = clampByte(126 + speck * 12);
          g = clampByte(120 + speck * 12);
          b = clampByte(110 + speck * 12);
          h = 48;
          rg = 242;
        } else {
          const base = 186 + tileVar + (patch - 0.5) * 20 + (speck - 0.5) * 14;
          r = clampByte(base + 4);
          g = clampByte(base - 2);
          b = clampByte(base - 12);
          h = clampByte(140 + (patch - 0.5) * 34 + (speck - 0.5) * 22);
          rg = clampByte(188 + (patch - 0.5) * 30 + (speck - 0.5) * 16);
        }
      } else if (kind === 'paving_block') {
        bumpScale = 0.02;
        lowRoughness = 0.9;
        const rows = 8;
        const cols = 4;
        const row = Math.floor(v * rows);
        const offset = row % 2 === 0 ? 0 : 0.5;
        const cu = (u * cols + offset) % 1;
        const cv = (v * rows) % 1;
        const col = Math.floor((u * cols + offset) % cols);
        const edgeX = Math.min(cu, 1 - cu);
        const edgeY = Math.min(cv, 1 - cv) * (cols / rows);
        const edge = Math.min(edgeX, edgeY);
        const isMortar = edge < 0.026;
        const bevel = Math.min(1, Math.max(0, (edge - 0.026) / 0.045));
        const grit = smoothNoisePeriodic(u, v, 64, 97);
        const tone = (hash2Periodic(col, row, 16, 211) - 0.5) * 24;
        const patch = (fbmPeriodic(u, v, 8, 41, 2) - 0.5) * 15;

        if (isMortar) {
          r = clampByte(124 + (grit - 0.5) * 18);
          g = clampByte(115 + (grit - 0.5) * 17);
          b = clampByte(101 + (grit - 0.5) * 15);
          h = clampByte(42 + grit * 24);
          rg = 248;
        } else {
          const base = 158 + tone + patch + (grit - 0.5) * 12;
          const warm = (hash2Periodic(col + 5, row + 2, 16, 239) - 0.5) * 12;
          r = clampByte(base + 10 + warm);
          g = clampByte(base + 3 + warm * 0.45);
          b = clampByte(base - 9 - warm * 0.55);
          h = clampByte(126 + bevel * 52 + (grit - 0.5) * 22);
          rg = clampByte(206 + (1 - bevel) * 22 + (grit - 0.5) * 18);
        }
      } else if (kind === 'brushed_metal') {
        bumpScale = 0.0045;
        lowRoughness = 0.36;
        const streak = smoothNoisePeriodic(u * 0.12, v, 128, 73);
        const micro = smoothNoisePeriodic(u, v, 64, 109);
        const sheen = Math.sin(u * Math.PI * 2 * 2) * 3;
        const base = 192 + (streak - 0.5) * 22 + (micro - 0.5) * 7 + sheen;
        r = clampByte(base + 2);
        g = clampByte(base + 1);
        b = clampByte(base);
        h = clampByte(128 + (streak - 0.5) * 48);
        rg = clampByte(84 + (streak - 0.5) * 36);
      } else if (kind === 'matte_rubber') {
        bumpScale = 0.007;
        lowRoughness = 0.88;
        const dot = smoothNoisePeriodic(u, v, 64, 149);
        const soft = fbmPeriodic(u, v, 16, 61, 2);
        const base = 46 + (dot - 0.5) * 12 + (soft - 0.5) * 8;
        r = clampByte(base);
        g = clampByte(base + 4);
        b = clampByte(base + 4);
        h = clampByte(128 + (dot - 0.5) * 76);
        rg = clampByte(224 + (dot - 0.5) * 22);
      } else if (kind === 'woven_fabric') {
        bumpScale = 0.009;
        lowRoughness = 0.82;
        const warp = Math.sin(u * 48 * Math.PI * 2) * 0.5 + 0.5;
        const weft = Math.sin(v * 48 * Math.PI * 2) * 0.5 + 0.5;
        const weave = (warp * 0.55 + weft * 0.45);
        const checker = ((Math.floor(u * 48) + Math.floor(v * 48)) % 2 === 0 ? warp : weft);
        const fuzz = (smoothNoisePeriodic(u, v, 32, 163) - 0.5) * 10;
        const base = 228 + (checker - 0.5) * 24 + fuzz;
        r = clampByte(base);
        g = clampByte(base - 2);
        b = clampByte(base - 6);
        h = clampByte(96 + weave * 84 + fuzz);
        rg = clampByte(198 + (1 - weave) * 34);
      } else if (kind === 'track_ballast') {
        bumpScale = 0.032;
        lowRoughness = 0.94;
        const s1 = smoothNoisePeriodic(u, v, 32, 191);
        const s2 = smoothNoisePeriodic(u, v, 64, 223);
        const pebble = Math.max(s1, s2 * 0.92);
        const macro = fbmPeriodic(u, v, 8, 59, 3);
        const warmTint = (hash2Periodic(Math.floor(u * 24), Math.floor(v * 24), 24, 251) - 0.5) * 18;
        const base = 84 + pebble * 58 + (macro - 0.5) * 24;
        r = clampByte(base + 8 + warmTint);
        g = clampByte(base + 3 + warmTint * 0.5);
        b = clampByte(base - 6);
        h = clampByte(30 + pebble * 200);
        rg = clampByte(226 + (1 - pebble) * 24);
      }

      md[idx] = r;
      md[idx + 1] = g;
      md[idx + 2] = b;
      md[idx + 3] = 255;

      bd[idx] = h;
      bd[idx + 1] = h;
      bd[idx + 2] = h;
      bd[idx + 3] = 255;

      rd[idx] = rg;
      rd[idx + 1] = rg;
      rd[idx + 2] = rg;
      rd[idx + 3] = 255;
    }
  }

  mapCtx.putImageData(mapImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const pack = { map: mapC, bump: bumpC, rough: roughC, bumpScale, lowRoughness };
  pbrCanvasCache.set(kind, pack);
  return pack;
}

function makeTiledCanvasTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Mengambil paket tekstur PBR seamless (`map`, `bumpMap`, `roughnessMap`) dari cache.
 * Setiap jenis tekstur hanya digenerate sekali untuk menghemat RAM & waktu load.
 */
export function getPbrTextureSet(
  kind: PbrKind,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): PbrTextureSet {
  const key = `${kind}_${repeatX}x${repeatY}`;
  const existing = pbrSetCache.get(key);
  if (existing) {
    const targetAniso = Math.min(8, Math.max(1, maxAnisotropy));
    if (existing.map.anisotropy !== targetAniso) {
      existing.map.anisotropy = targetAniso;
      existing.bumpMap.anisotropy = targetAniso;
      existing.roughnessMap.anisotropy = targetAniso;
      existing.map.needsUpdate = true;
      existing.bumpMap.needsUpdate = true;
      existing.roughnessMap.needsUpdate = true;
    }
    return existing;
  }

  const pack = buildPbrCanvases(kind);
  const set: PbrTextureSet = {
    map: makeTiledCanvasTexture(pack.map, true, maxAnisotropy, repeatX, repeatY),
    bumpMap: makeTiledCanvasTexture(pack.bump, false, maxAnisotropy, repeatX, repeatY),
    roughnessMap: makeTiledCanvasTexture(pack.rough, false, maxAnisotropy, repeatX, repeatY),
    bumpScale: pack.bumpScale,
    lowRoughness: pack.lowRoughness,
  };
  pbrSetCache.set(key, set);
  return set;
}

/**
 * Menerapkan paket tekstur PBR ke `MeshStandardMaterial` sekaligus mendaftarkannya
 * agar mode `graphicsQuality` (`Low` / `Normal`) dapat mematikan/menyalakan
 * `bumpMap` dan `roughnessMap` secara instan.
 */
export function createPbrStandardMaterial(
  kind: PbrKind,
  maxAnisotropy: number,
  options: {
    color?: number;
    metalness?: number;
    repeatX?: number;
    repeatY?: number;
    bumpScale?: number;
    lowRoughness?: number;
    polygonOffset?: boolean;
    polygonOffsetFactor?: number;
    polygonOffsetUnits?: number;
  } = {},
): THREE.MeshStandardMaterial {
  const set = getPbrTextureSet(kind, maxAnisotropy, options.repeatX ?? 1, options.repeatY ?? 1);
  const bumpScale = options.bumpScale ?? set.bumpScale;
  const lowRoughness = options.lowRoughness ?? set.lowRoughness;

  const mat = new THREE.MeshStandardMaterial({
    color: options.color ?? 0xffffff,
    map: set.map,
    bumpMap: currentPbrLowQuality ? null : set.bumpMap,
    bumpScale: currentPbrLowQuality ? 0 : bumpScale,
    roughnessMap: currentPbrLowQuality ? null : set.roughnessMap,
    roughness: currentPbrLowQuality ? lowRoughness : 1.0,
    metalness: options.metalness ?? 0.0,
    polygonOffset: options.polygonOffset ?? false,
    polygonOffsetFactor: options.polygonOffsetFactor ?? 0,
    polygonOffsetUnits: options.polygonOffsetUnits ?? 0,
  });

  pbrMaterialRegistry.set(mat, {
    bumpMap: set.bumpMap,
    roughnessMap: set.roughnessMap,
    bumpScale,
    lowRoughness,
  });
  return mat;
}

/** Menghapus material dari registry saat dispose untuk mencegah memory leak */
export function unregisterPbrMaterial(mat: THREE.MeshStandardMaterial): void {
  pbrMaterialRegistry.delete(mat);
}

/** Mengalihkan seluruh material PBR antara mode `Normal` (map+bump+roughness) dan `Low` (map saja) */
export function setPbrQualityMode(isLow: boolean): void {
  currentPbrLowQuality = isLow;
  pbrMaterialRegistry.forEach((rec, mat) => {
    mat.bumpMap = isLow ? null : rec.bumpMap;
    mat.bumpScale = isLow ? 0 : rec.bumpScale;
    mat.roughnessMap = isLow ? null : rec.roughnessMap;
    mat.roughness = isLow ? rec.lowRoughness : 1.0;
    mat.needsUpdate = true;
  });
}

/** Tekstur ubin tegel klasik khas stasiun Jawa */
export function createTegelFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ddd2bc';
  ctx.fillRect(0, 0, size, size);

  const half = size / 2;
  ctx.fillStyle = '#cfc2a8';
  ctx.fillRect(0, 0, half, half);
  ctx.fillRect(half, half, half, half);

  for (let gx = 0; gx < 2; gx += 1) {
    for (let gy = 0; gy < 2; gy += 1) {
      const cx = gx * half + half / 2;
      const cy = gy * half + half / 2;
      ctx.strokeStyle = '#364d42';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 34);
      ctx.lineTo(cx + 34, cy);
      ctx.lineTo(cx, cy + 34);
      ctx.lineTo(cx - 34, cy);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = (gx + gy) % 2 === 0 ? '#2b473b' : '#9c5e3a';
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(55, 48, 38, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(gx * half + 1, gy * half + 1, half - 2, half - 2);
    }
  }

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, 4, 4);
}

/** Tekstur serat kayu jati hangat */
export function createWoodTexture(maxAnisotropy: number, dark = false): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = dark ? '#4d321f' : '#7b5233';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 60; i += 1) {
    const y = (i / 60) * h;
    ctx.strokeStyle =
      i % 2 === 0
        ? dark
          ? 'rgba(32, 19, 10, 0.28)'
          : 'rgba(65, 38, 20, 0.22)'
        : 'rgba(180, 128, 82, 0.12)';
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(w * 0.33, y + Math.sin(i * 0.6) * 6, w * 0.66, y - Math.cos(i * 0.4) * 5, w, y);
    ctx.stroke();
  }

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, 2, 1);
}

/** Papan nama stasiun klasik enamel hijau tua */
export function createStationSignTexture(
  title: string,
  subtitle: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1d3a30';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#efe5d0';
  ctx.lineWidth = 12;
  ctx.strokeRect(18, 18, 988, 220);

  ctx.strokeStyle = '#c58a2c';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, 960, 192);

  ctx.fillStyle = '#f6efe0';
  ctx.font = 'bold 84px "Bricolage Grotesque", Georgia, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 512, 108);

  ctx.fillStyle = '#e5bd6f';
  ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 512, 178);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/** Updater dinamis papan jadwal keberangkatan dengan badge event tahunan */
export function drawScheduleBoardCanvas(
  ctx: CanvasRenderingContext2D,
  activeEvent: AnnualEvent | null,
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#182b24';
  ctx.fillRect(0, 0, w, h);

  // Header
  ctx.fillStyle = '#c58a2c';
  ctx.fillRect(20, 20, 472, 74);

  ctx.fillStyle = '#182620';
  ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('JADWAL KEBERANGKATAN', 256, 54);
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(STATION_NAME.toUpperCase(), 256, 81);

  // Event badge banner if active
  let rowStartY = 160;
  let rowStep = 54;
  if (activeEvent && activeEvent.priceModifierPercent !== 0) {
    ctx.fillStyle = activeEvent.priceModifierPercent < 0 ? '#2b7352' : '#a8523a';
    ctx.fillRect(20, 102, 472, 38);
    ctx.fillStyle = '#fff9f0';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${activeEvent.badgeLabel} · ${activeEvent.name.toUpperCase()}`,
      256,
      127,
    );
    rowStartY = 192;
    rowStep = 50;
    ctx.fillStyle = '#254237';
    ctx.fillRect(20, 146, 472, 38);
    ctx.fillStyle = '#e7c98a';
    ctx.font = 'bold 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('TUJUAN', 36, 171);
    ctx.textAlign = 'right';
    ctx.fillText('TARIF EKO', 476, 171);
  } else {
    ctx.fillStyle = '#254237';
    ctx.fillRect(20, 108, 472, 42);
    ctx.fillStyle = '#e7c98a';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('TUJUAN', 36, 136);
    ctx.textAlign = 'right';
    ctx.fillText('TARIF EKO', 476, 136);
  }

  const mod = activeEvent?.priceModifierPercent ?? 0;

  STATIONS.forEach((st, idx) => {
    const y = rowStartY + idx * rowStep;
    const fare = applyEventModifier(st.baseFare, mod);
    ctx.fillStyle = idx % 2 === 0 ? '#1f362d' : '#1a2f27';
    ctx.fillRect(20, y, 472, rowStep - 5);

    ctx.fillStyle = '#f4efe4';
    ctx.font = 'bold 21px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${st.code} · ${st.name}`, 36, y + (rowStep - 5) / 2 + 7);

    ctx.fillStyle = mod < 0 ? '#85e0b0' : mod > 0 ? '#f4a98e' : '#e8c77e';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`Rp${(fare / 1000).toFixed(0)}rb`, 476, y + (rowStep - 5) / 2 + 7);
  });

  ctx.fillStyle = '#c5bfb0';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Bisnis ×1,5 · Eksekutif ×2,25', 256, 616);
}

/** Tekstur lembaran uang Rupiah prosedural untuk laci kasir */
export function createRupiahBillTexture(
  nominal: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const palette: Record<number, { bg: string; accent: string; label: string }> = {
    100000: { bg: '#c95c5c', accent: '#7e2a2a', label: '100.000' },
    50000: { bg: '#4e84b8', accent: '#234a73', label: '50.000' },
    20000: { bg: '#5a9b75', accent: '#28593d', label: '20.000' },
    10000: { bg: '#7d629c', accent: '#483461', label: '10.000' },
    5000: { bg: '#bd8a52', accent: '#6d4b24', label: '5.000' },
    2000: { bg: '#8a8d91', accent: '#47494c', label: '2.000' },
    1000: { bg: '#b8b279', accent: '#6a6539', label: '1.000' },
  };
  const style = palette[nominal] ?? palette[10000];

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = style.bg;
  ctx.fillRect(0, 0, 256, 128);

  ctx.fillStyle = 'rgba(255,248,232,0.18)';
  ctx.fillRect(10, 10, 236, 108);

  ctx.strokeStyle = style.accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 232, 104);

  ctx.fillStyle = '#fff9ee';
  ctx.font = 'bold 34px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(style.label, 128, 70);

  ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('RUPIAH', 128, 98);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/** Updater dinamis untuk layar monitor komputer 3D */
export function drawMonitorCanvas(
  ctx: CanvasRenderingContext2D,
  info: {
    destinationName: string;
    trainClass: string;
    departureTime: string;
    quantity: number;
    statusText: string;
    eventBadge?: string | null;
  },
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#15251f';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#254a3b';
  ctx.fillRect(0, 0, w, 58);
  ctx.fillStyle = '#f4efe4';
  ctx.font = 'bold 23px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LOKET SUKAMAJU', 22, 37);

  if (info.eventBadge) {
    const isDiscount = info.eventBadge.includes('-');
    ctx.fillStyle = isDiscount ? '#2b7352' : '#a8523a';
    ctx.fillRect(w - 220, 13, 200, 32);
    ctx.fillStyle = '#fff9ee';
    ctx.font = 'bold 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(info.eventBadge, w - 120, 34);
  }

  ctx.fillStyle = '#efe6d4';
  ctx.fillRect(28, 84, w - 56, h - 156);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1e332b';
  ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(info.destinationName, 48, 136);

  ctx.fillStyle = '#4e5d56';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(`${info.trainClass} · ${info.departureTime} · ${info.quantity} Tiket`, 48, 180);

  ctx.fillStyle = '#c9bca3';
  ctx.fillRect(48, 208, w - 96, 3);

  ctx.fillStyle = '#2b7352';
  ctx.font = 'bold 25px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(info.statusText, 48, 256);

  ctx.fillStyle = '#c58a2c';
  ctx.fillRect(28, h - 54, w - 56, 34);
  ctx.fillStyle = '#15241e';
  ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KLIK MONITOR UNTUK INPUT & CETAK', w / 2, h - 31);
}

/** Tekstur foto kecil pegunungan Jawa untuk dekorasi bingkai meja */
export function createPhotoFrameTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 130);
  grad.addColorStop(0, '#5a8ab0');
  grad.addColorStop(1, '#f0d5a8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 192);

  // Sun
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(190, 56, 20, 0, Math.PI * 2);
  ctx.fill();

  // Mountain silhouettes (Merapi-like volcano)
  ctx.fillStyle = '#3b5d50';
  ctx.beginPath();
  ctx.moveTo(0, 145);
  ctx.lineTo(92, 58);
  ctx.lineTo(116, 62);
  ctx.lineTo(196, 145);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2e4a3d';
  ctx.beginPath();
  ctx.moveTo(110, 145);
  ctx.lineTo(205, 86);
  ctx.lineTo(256, 138);
  ctx.lineTo(256, 145);
  ctx.closePath();
  ctx.fill();

  // Rice fields foreground
  ctx.fillStyle = '#6c8c4a';
  ctx.fillRect(0, 136, 256, 56);
  ctx.fillStyle = '#4e6f35';
  ctx.fillRect(0, 158, 256, 34);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/** Tekstur kartu identitas kecil di baki kayu loket */
export function createIdCardTrayTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dceaf5';
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = '#204969';
  ctx.fillRect(0, 0, 256, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('KARTU IDENTITAS', 16, 22);

  ctx.fillStyle = '#7ea3bf';
  ctx.fillRect(18, 48, 58, 72);

  ctx.fillStyle = '#25394a';
  ctx.fillRect(92, 54, 132, 12);
  ctx.fillRect(92, 78, 108, 10);
  ctx.fillRect(92, 100, 88, 10);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/** Updater dinamis untuk layar QRIS 3D */
export function drawQrisCanvas(
  ctx: CanvasRenderingContext2D,
  status: QrisStatus,
  amountLabel: string,
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(0, 0, w, h);

  // Header merah/hijau klasik
  ctx.fillStyle = '#1e332b';
  ctx.fillRect(0, 0, w, 58);
  ctx.fillStyle = '#f4efe4';
  ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('QRIS LOKET', w / 2, 39);

  if (status === 'paid') {
    ctx.fillStyle = '#2b7352';
    ctx.beginPath();
    ctx.arc(w / 2, 168, 62, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 26, 170);
    ctx.lineTo(w / 2 - 6, 192);
    ctx.lineTo(w / 2 + 28, 146);
    ctx.stroke();

    ctx.fillStyle = '#1e332b';
    ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PEMBAYARAN MASUK', w / 2, 272);
    ctx.fillStyle = '#2b7352';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.fillText(amountLabel, w / 2, 316);
    return;
  }

  // Deterministic procedural QR matrix
  const grid = 15;
  const cell = 12;
  const startX = (w - grid * cell) / 2;
  const startY = 82;

  ctx.fillStyle = '#141917';
  for (let r = 0; r < grid; r += 1) {
    for (let c = 0; c < grid; c += 1) {
      const inTL = r < 4 && c < 4;
      const inTR = r < 4 && c >= grid - 4;
      const inBL = r >= grid - 4 && c < 4;
      let fill = false;
      if (inTL || inTR || inBL) {
        const lr = r >= grid - 4 ? r - (grid - 4) : r;
        const lc = c >= grid - 4 ? c - (grid - 4) : c;
        fill = lr === 0 || lr === 3 || lc === 0 || lc === 3 || (lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2);
      } else {
        fill = ((r * 7 + c * 13 + r * c) % 3) === 0;
      }
      if (fill) {
        ctx.fillRect(startX + c * cell, startY + r * cell, cell - 1, cell - 1);
      }
    }
  }

  ctx.fillStyle = status === 'waiting' ? '#b97b24' : '#3d4f47';
  ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    status === 'waiting' ? 'MENUNGGU PEMBAYARAN...' : 'SIAP PINDAI QRIS',
    w / 2,
    294,
  );
  ctx.fillStyle = '#1e332b';
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillText(amountLabel, w / 2, 330);
}

/** Updater dinamis untuk kalender meja 3D */
export function drawDeskCalendarCanvas(
  ctx: CanvasRenderingContext2D,
  info: CalendarInfo,
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#f5efe2';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#a8523a';
  ctx.fillRect(0, 0, w, 74);

  ctx.fillStyle = '#fff9f0';
  ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${info.monthName.toUpperCase()} · TH ${info.year}`, w / 2, 47);

  ctx.fillStyle = '#1e332b';
  ctx.font = 'bold 124px "Bricolage Grotesque", sans-serif';
  ctx.fillText(String(info.dayOfMonth), w / 2, 198);

  ctx.fillStyle = '#52615a';
  ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${info.dayName} · Shift ${formatShiftLabel(info.shift)}`, w / 2, 260);

  ctx.fillStyle = '#8b6a3a';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText(`Hari ${info.dayOfYear}/365 · Mgg ${info.weekNumber}`, w / 2, 298);
}

/** Tekstur jam dinding stasiun klasik */
export function createClockFaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.fillStyle = '#f5efe2';
  ctx.beginPath();
  ctx.arc(c, c, c - 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1e332b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(c, c, c - 10, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const x1 = c + Math.cos(angle) * (i % 3 === 0 ? 84 : 94);
    const y1 = c + Math.sin(angle) * (i % 3 === 0 ? 84 : 94);
    const x2 = c + Math.cos(angle) * 108;
    const y2 = c + Math.sin(angle) * 108;
    ctx.strokeStyle = '#1e332b';
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  ctx.fillStyle = '#1e332b';
  ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUKAMAJU', c, c + 54);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/** Tekstur tiket kertas kecil yang keluar dari printer */
export function createPrintedTicketTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8f2e4';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#c58a2c';
  ctx.fillRect(0, 0, 256, 24);
  ctx.fillStyle = '#1e332b';
  ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TIKET KA LOKAL', 16, 18);

  ctx.fillStyle = '#25332d';
  ctx.fillRect(16, 40, 140, 10);
  ctx.fillRect(16, 62, 180, 8);
  ctx.fillRect(16, 80, 120, 8);
  ctx.fillStyle = '#a8523a';
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.fillText('STASIUN SUKAMAJU', 16, 112);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/** Tekstur papan kecil "ISTIRAHAT" untuk diletakkan di kaca loket saat jeda ngopi */
export function createRestSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f5efe2';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#a8523a';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 112);

  ctx.fillStyle = '#a8523a';
  ctx.font = 'bold 34px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ISTIRAHAT', 128, 62);

  ctx.fillStyle = '#3d4f47';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Kembali Sebentar Lagi', 128, 96);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/** Tekstur sampul Buku Log Serah Terima Shift */
export function createLogbookCoverTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#384b42';
  ctx.fillRect(0, 0, 256, 320);

  ctx.fillStyle = '#24332c';
  ctx.fillRect(0, 0, 32, 320);

  ctx.strokeStyle = '#d4a652';
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 32, 184, 256);

  ctx.fillStyle = '#f4efe4';
  ctx.fillRect(62, 66, 152, 82);

  ctx.fillStyle = '#1e332b';
  ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BUKU LOG', 138, 102);
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SERAH TERIMA', 138, 128);

  ctx.fillStyle = '#e5bd6f';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.fillText('SHIFT LOKET', 138, 250);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/** Tekstur muka radio meja mini retro */
export function createMiniRadioFaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d7ccb6';
  ctx.fillRect(0, 0, 256, 128);

  // Speaker grille lines
  ctx.fillStyle = '#3b2d22';
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(18, 24 + i * 14, 108, 7);
  }

  // Tuning dial box
  ctx.fillStyle = '#22332c';
  ctx.fillRect(142, 24, 96, 38);
  ctx.strokeStyle = '#e8c373';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(154, 44);
  ctx.lineTo(226, 44);
  ctx.stroke();
  ctx.fillStyle = '#c94c38';
  ctx.fillRect(186, 30, 4, 26);

  ctx.fillStyle = '#2b241d';
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RRI SANTAI', 190, 96);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/** Helper menggambar papan nama stasiun agar dapat diupdate saat mutasi */
export function drawStationSignCanvas(
  ctx: CanvasRenderingContext2D,
  title: string,
  subtitle: string,
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#1d3a30';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#efe5d0';
  ctx.lineWidth = 12;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.strokeStyle = '#c58a2c';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, w - 64, h - 64);

  ctx.fillStyle = '#f6efe0';
  ctx.font = 'bold 74px "Bricolage Grotesque", Georgia, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, w / 2, h * 0.42);

  ctx.fillStyle = '#e5bd6f';
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, w / 2, h * 0.7);
}

/** Screensaver idle pada layar monitor komputer 3D */
export function drawMonitorScreensaverCanvas(
  ctx: CanvasRenderingContext2D,
  clockLabel: string,
  stationName: string,
  phase: number,
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#0d1b16';
  ctx.fillRect(0, 0, w, h);

  // Floating ambient rail emblem
  const cx = w / 2 + Math.sin(phase * 0.75) * 62;
  const cy = h * 0.42 + Math.cos(phase * 1.1) * 26;

  ctx.fillStyle = 'rgba(197, 138, 44, 0.14)';
  ctx.beginPath();
  ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(229, 189, 111, 0.38)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.stroke();

  // Clock & station text
  ctx.fillStyle = '#e5bd6f';
  ctx.font = 'bold 54px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(clockLabel, w / 2, h * 0.42);

  ctx.fillStyle = '#b9d6c6';
  ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(stationName.toUpperCase(), w / 2, h * 0.61);

  ctx.fillStyle = 'rgba(244, 239, 228, 0.65)';
  ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MODE SIAGA · KLIK MONITOR UNTUK TRANSAKSI', w / 2, h - 32);
}

/** Updater LED mini nomor antrean loket */
export function drawQueueDisplayCanvas(
  ctx: CanvasRenderingContext2D,
  queueCode: string,
  waiting: boolean,
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#111815';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = waiting ? '#d99b38' : '#2d7a58';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  ctx.fillStyle = '#97ab9f';
  ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(waiting ? 'TEKAN BEL PANGGIL' : 'ANTRIAN DILAYANI', w / 2, 28);

  ctx.fillStyle = waiting ? '#ffbe4f' : '#4be39b';
  ctx.font = 'bold 54px "JetBrains Mono", monospace';
  ctx.fillText(queueCode, w / 2, 82);
}

let cachedContactShadowTex: THREE.CanvasTexture | null = null;
let cachedWallAoTex: THREE.CanvasTexture | null = null;

/** Tekstur bayangan kontak radial lembut & ringan untuk menapakkan objek di tanah/meja (Low & Normal mode) */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 96;
  const [canvas, ctx] = makeCanvas(size);
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, 'rgba(30, 24, 19, 0.52)');
  grad.addColorStop(0.55, 'rgba(30, 24, 19, 0.24)');
  grad.addColorStop(1, 'rgba(30, 24, 19, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Versi ter-cache untuk contact shadow agar semua properti meja & pajangan berbagi 1 tekstur GPU */
export function getSharedContactShadowTexture(): THREE.CanvasTexture {
  if (!cachedContactShadowTex) {
    cachedContactShadowTex = createContactShadowTexture();
  }
  return cachedContactShadowTex;
}

/** Tekstur gradasi bayangan sudut vertikal super ringan (ceiling & floor AO lembut di dinding loket) */
export function createWallAoTexture(): THREE.CanvasTexture {
  if (cachedWallAoTex) return cachedWallAoTex;
  const w = 16;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, 'rgba(43, 38, 35, 0.24)');
  grad.addColorStop(0.18, 'rgba(43, 38, 35, 0.04)');
  grad.addColorStop(0.55, 'rgba(43, 38, 35, 0.0)');
  grad.addColorStop(0.84, 'rgba(43, 38, 35, 0.05)');
  grad.addColorStop(1.0, 'rgba(43, 38, 35, 0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedWallAoTex = tex;
  return tex;
}

/**
 * Membersihkan & men-dispose seluruh cache tekstur GPU shared (PBR set, contact shadow, wall AO)
 * saat scene di-dispose agar tidak terjadi memory leak WebGL saat remount/pindah stasiun.
 */
export function disposeCachedTextures(): void {
  pbrSetCache.forEach((set) => {
    set.map.dispose();
    set.bumpMap.dispose();
    set.roughnessMap.dispose();
  });
  pbrSetCache.clear();
  pbrCanvasCache.clear();
  pbrMaterialRegistry.clear();
  if (cachedContactShadowTex) {
    cachedContactShadowTex.dispose();
    cachedContactShadowTex = null;
  }
  if (cachedWallAoTex) {
    cachedWallAoTex.dispose();
    cachedWallAoTex = null;
  }
}
