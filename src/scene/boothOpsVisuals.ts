import * as THREE from 'three';

export interface BoothOpsVisualRefs {
  smudgeMat: THREE.MeshBasicMaterial;
  emergencyLampMat: THREE.MeshStandardMaterial;
  emergencyLight: THREE.PointLight;
  clothGroup: THREE.Group;
  setWindowSmudge: (level: number) => void;
  setEmergencyActive: (active: boolean) => void;
  dispose: () => void;
}

function createSmudgeCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 256);

    // Subtle cool corner & outer-edge condensation mist (keeps center view readable)
    const corners = [
      { x: 0, y: 0, r: 195, a: 0.56 },
      { x: 512, y: 0, r: 195, a: 0.56 },
      { x: 0, y: 256, r: 185, a: 0.52 },
      { x: 512, y: 256, r: 185, a: 0.52 },
    ];
    corners.forEach((c) => {
      const cg = ctx.createRadialGradient(c.x, c.y, 12, c.x, c.y, c.r);
      cg.addColorStop(0, `rgba(214, 228, 232, ${c.a})`);
      cg.addColorStop(1, 'rgba(214, 228, 232, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Soft condensation / dust haze clusters around edges
    const patches = [
      { x: 95, y: 78, r: 96, a: 0.42 },
      { x: 256, y: 120, r: 118, a: 0.24 },
      { x: 410, y: 92, r: 102, a: 0.42 },
      { x: 165, y: 190, r: 88, a: 0.34 },
      { x: 350, y: 185, r: 92, a: 0.34 },
    ];
    patches.forEach((p) => {
      const grad = ctx.createRadialGradient(p.x, p.y, 6, p.x, p.y, p.r);
      grad.addColorStop(0, `rgba(226, 230, 226, ${p.a})`);
      grad.addColorStop(1, 'rgba(226, 230, 226, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle rain droplet speckles
    ctx.fillStyle = 'rgba(240, 244, 242, 0.34)';
    for (let i = 0; i < 46; i += 1) {
      const sx = (i * 73) % 500 + 6;
      const sy = (i * 41) % 230 + 10;
      ctx.fillRect(sx, sy, 2, 7 + (i % 10));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Membangun properti operasional Fase 5 di dalam loket:
 * 1) Lapisan embun/noda tipis pada kaca loket yang bisa dibersihkan.
 * 2) Kain lap meja interaktif (clickable) untuk mengelap kaca.
 * 3) Lampu darurat hangat di langit-langit saat listrik berkedip/padam.
 */
export function buildBoothOpsVisuals(
  booth: THREE.Group,
  deskTopY: number,
  tagClickable: (obj: THREE.Object3D, target: 'wipe_cloth') => void,
): BoothOpsVisualRefs {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  // 1. Subtle Window Smudge / Condensation Layer inside front ticket glass
  const smudgeTex = track(createSmudgeCanvasTexture());
  const smudgeMat = track(
    new THREE.MeshBasicMaterial({
      map: smudgeTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const smudgeGeo = track(new THREE.PlaneGeometry(2.08, 0.96));
  const smudgeMesh = new THREE.Mesh(smudgeGeo, smudgeMat);
  smudgeMesh.position.set(0, 1.54, -0.79);
  smudgeMesh.renderOrder = 4;
  booth.add(smudgeMesh);

  // 2. Folded Microfiber Wiping Cloth on the desk counter (clickable)
  const clothGroup = new THREE.Group();
  clothGroup.position.set(-0.26, deskTopY, -0.24);
  clothGroup.rotation.y = 0.24;
  booth.add(clothGroup);

  const clothBaseMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b8696, roughness: 0.95, metalness: 0.0 }),
  );
  const clothTrimMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd9e8eb, roughness: 0.9, metalness: 0.0 }),
  );
  const foldA = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.022, 0.11)), clothBaseMat);
  foldA.position.y = 0.011;
  foldA.castShadow = true;
  foldA.receiveShadow = true;
  clothGroup.add(foldA);

  const foldB = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.016, 0.095)), clothTrimMat);
  foldB.position.set(0.01, 0.028, -0.006);
  foldB.rotation.y = -0.14;
  clothGroup.add(foldB);

  // Generous touch proxy for easy mobile tapping
  const clothProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.24, 0.12, 0.22)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  clothProxy.position.y = 0.05;
  clothGroup.add(clothProxy);
  tagClickable(clothProxy, 'wipe_cloth');

  // 3. Ceiling Emergency Amber Lamp (glows softly during power flicker/outage)
  const emergencyGroup = new THREE.Group();
  emergencyGroup.position.set(0.68, 2.70, -0.18);
  booth.add(emergencyGroup);

  const housingMat = track(
    new THREE.MeshStandardMaterial({ color: 0x262928, roughness: 0.5, metalness: 0.6 }),
  );
  const housing = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.05, 0.10)), housingMat);
  emergencyGroup.add(housing);

  const emergencyLampMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffd08a,
      emissive: 0xff9b3d,
      emissiveIntensity: 0.08,
      roughness: 0.3,
    }),
  );
  const lens = new THREE.Mesh(track(new THREE.BoxGeometry(0.20, 0.03, 0.075)), emergencyLampMat);
  lens.position.y = -0.028;
  emergencyGroup.add(lens);

  const emergencyLight = new THREE.PointLight(0xffa44d, 0.0, 6.5, 1.4);
  emergencyLight.position.set(0.68, 2.48, -0.12);
  booth.add(emergencyLight);

  return {
    smudgeMat,
    emergencyLampMat,
    emergencyLight,
    clothGroup,
    setWindowSmudge(level: number) {
      const clamped = Math.max(0, Math.min(1, level));
      smudgeMat.opacity = clamped * 0.62;
    },
    setEmergencyActive(active: boolean) {
      emergencyLampMat.emissiveIntensity = active ? 2.2 : 0.08;
      emergencyLight.intensity = active ? 2.4 : 0.0;
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
