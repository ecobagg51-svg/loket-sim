import * as THREE from 'three';
import type { SpecialEventType } from '../types/game';

export interface SpecialEventsVisuals {
  setEvent: (type: SpecialEventType) => void;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

/**
 * Visual 3D ringan untuk Event Khusus Fase 8:
 * - Festival Kuliner: Lampion warna-warni hangat di peron luar
 * - Gerhana & Hujan Meteor: Bulan gerhana bercahaya, bintang, dan partikel meteor jatuh pelan
 */
export function buildSpecialEventsVisuals(scene: THREE.Scene): SpecialEventsVisuals {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // ==================== 1. FESTIVAL KULINER LANTERNS ====================
  const lanternGroup = new THREE.Group();
  lanternGroup.visible = false;
  scene.add(lanternGroup);

  const wireMat = track(new THREE.LineBasicMaterial({ color: 0x3b352d }));
  const wirePoints = [
    new THREE.Vector3(-4.2, 3.05, -2.95),
    new THREE.Vector3(0, 2.75, -3.05),
    new THREE.Vector3(4.2, 3.05, -2.95),
  ];
  const wireGeo = track(new THREE.BufferGeometry().setFromPoints(wirePoints));
  lanternGroup.add(new THREE.Line(wireGeo, wireMat));

  const lanternColors = [0xff8c5a, 0xffd268, 0xe86b7a, 0x73d4a5, 0xffa852];
  const lanternGeo = track(new THREE.SphereGeometry(0.11, 8, 8));
  const lanternMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i += 1) {
    const t = i / 8;
    const x = THREE.MathUtils.lerp(-3.8, 3.8, t);
    const sag = Math.sin(t * Math.PI) * 0.28;
    const mat = track(
      new THREE.MeshBasicMaterial({ color: lanternColors[i % lanternColors.length] }),
    );
    const bulb = new THREE.Mesh(lanternGeo, mat);
    bulb.position.set(x, 2.96 - sag, -3.02);
    lanternGroup.add(bulb);
    lanternMeshes.push(bulb);
  }

  // ==================== 2. ECLIPSE / METEOR SHOWER ====================
  const skyEventGroup = new THREE.Group();
  skyEventGroup.visible = false;
  scene.add(skyEventGroup);

  // Glowing eclipse moon disc high beyond window
  const halo = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.45, 24)),
    track(new THREE.MeshBasicMaterial({ color: 0xffb26b, transparent: true, opacity: 0.45 })),
  );
  halo.position.set(-2.6, 5.2, -19.2);
  skyEventGroup.add(halo);

  const moonShadow = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.22, 24)),
    track(new THREE.MeshBasicMaterial({ color: 0x161d2b })),
  );
  moonShadow.position.set(-2.5, 5.22, -19.0);
  skyEventGroup.add(moonShadow);

  // Starfield points
  const starCount = 90;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    starPos[i * 3] = (Math.random() - 0.5) * 30;
    starPos[i * 3 + 1] = 2.6 + Math.random() * 8.5;
    starPos[i * 3 + 2] = -18.5 - Math.random() * 2;
  }
  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    track(new THREE.PointsMaterial({ color: 0xfff3d4, size: 0.14, transparent: true, opacity: 0.85 })),
  );
  skyEventGroup.add(stars);

  // Slow-streaking meteor particles
  interface MeteorState {
    mesh: THREE.Mesh;
    speed: number;
    delay: number;
    baseX: number;
    baseY: number;
  }
  const meteorGeo = track(new THREE.BoxGeometry(0.95, 0.045, 0.045));
  const meteorMat = track(
    new THREE.MeshBasicMaterial({ color: 0xffe4ad, transparent: true, opacity: 0.85 }),
  );
  const meteors: MeteorState[] = [];
  for (let i = 0; i < 4; i += 1) {
    const mesh = new THREE.Mesh(meteorGeo, meteorMat);
    mesh.rotation.z = -0.35;
    const baseX = 7 + i * 3.5;
    const baseY = 7.4 + (i % 2) * 1.4;
    mesh.position.set(baseX, baseY, -17.8);
    skyEventGroup.add(mesh);
    meteors.push({ mesh, speed: 4.5 + i * 0.9, delay: i * 1.8, baseX, baseY });
  }

  let currentEvent: SpecialEventType = 'none';

  return {
    setEvent(type) {
      currentEvent = type;
      lanternGroup.visible = type === 'culinary_festival';
      skyEventGroup.visible = type === 'eclipse_meteor';
    },
    update(dt, elapsed) {
      if (currentEvent === 'culinary_festival') {
        for (let i = 0; i < lanternMeshes.length; i += 1) {
          lanternMeshes[i].position.x += Math.sin(elapsed * 1.1 + i) * 0.0005;
        }
      } else if (currentEvent === 'eclipse_meteor') {
        for (let i = 0; i < meteors.length; i += 1) {
          const m = meteors[i];
          if (m.delay > 0) {
            m.delay -= dt;
            m.mesh.visible = false;
            continue;
          }
          m.mesh.visible = true;
          m.mesh.position.x -= m.speed * dt;
          m.mesh.position.y -= m.speed * 0.36 * dt;
          if (m.mesh.position.x < -12 || m.mesh.position.y < 2.2) {
            m.mesh.position.set(m.baseX, m.baseY, -17.8);
            m.delay = 2.2 + Math.random() * 3.0;
          }
        }
      }
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
