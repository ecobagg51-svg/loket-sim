import * as THREE from 'three';
import type { CatCoat, InteractiveTarget } from '../types/game';

export interface StationCatRig {
  root: THREE.Group;
  tail: THREE.Group;
  head: THREE.Group;
  setCoat: (coat: CatCoat) => void;
  dispose: () => void;
}

const COAT_PALETTE: Record<CatCoat, { body: number; patch: number }> = {
  orange: { body: 0xd98a42, patch: 0xf4ead8 },
  white: { body: 0xf0ebe2, patch: 0x5c4d42 },
  black: { body: 0x2a2c30, patch: 0xd9a86c },
};

/**
 * Membangun kucing kampung 3D low-poly lucu yang bertengger di bibir luar kaca loket.
 */
export function buildStationCatModel(
  tagClickable: (obj: THREE.Object3D, target: InteractiveTarget) => void,
): StationCatRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.scale.setScalar(0.95);

  const bodyMat = track(
    new THREE.MeshStandardMaterial({ color: COAT_PALETTE.orange.body, roughness: 0.88 }),
  );
  const patchMat = track(
    new THREE.MeshStandardMaterial({ color: COAT_PALETTE.orange.patch, roughness: 0.9 }),
  );
  const eyeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1c1c18, roughness: 0.25 }),
  );
  const noseMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd98585, roughness: 0.6 }),
  );

  // Loaf body sitting cozy
  const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.13, 0.28)), bodyMat);
  torso.position.set(0, 0.065, 0);
  root.add(torso);

  // Belly/chest patch
  const chestPatch = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.09, 0.06)), patchMat);
  chestPatch.position.set(0, 0.055, 0.125);
  root.add(chestPatch);

  // Stripe patch on back
  const backPatch = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.03, 0.12)), patchMat);
  backPatch.position.set(0, 0.125, -0.02);
  root.add(backPatch);

  // Front paws tucked in
  [-0.05, 0.05].forEach((px) => {
    const paw = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.04, 0.07)), patchMat);
    paw.position.set(px, 0.02, 0.14);
    root.add(paw);
  });

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.14, 0.14);
  root.add(head);

  const skull = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.12, 0.12)), bodyMat);
  head.add(skull);

  const muzzle = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.05, 0.04)), patchMat);
  muzzle.position.set(0, -0.025, 0.058);
  head.add(muzzle);

  const nose = new THREE.Mesh(track(new THREE.BoxGeometry(0.025, 0.018, 0.02)), noseMat);
  nose.position.set(0, -0.012, 0.078);
  head.add(nose);

  [-0.036, 0.036].forEach((ex) => {
    const eye = new THREE.Mesh(track(new THREE.BoxGeometry(0.024, 0.026, 0.016)), eyeMat);
    eye.position.set(ex, 0.015, 0.062);
    head.add(eye);
  });

  // Ears
  const earGeo = track(new THREE.ConeGeometry(0.034, 0.06, 4));
  [-0.045, 0.045].forEach((ex) => {
    const ear = new THREE.Mesh(earGeo, bodyMat);
    ear.position.set(ex, 0.078, 0.0);
    ear.rotation.y = Math.PI / 4;
    head.add(ear);
  });

  // Wagging tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.07, -0.14);
  const tailMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.042, 0.042, 0.2)), bodyMat);
  tailMesh.position.set(0, 0.05, -0.09);
  tailMesh.rotation.x = 0.52;
  tail.add(tailMesh);
  root.add(tail);

  // Generous invisible click proxy
  const hitProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.42, 0.36, 0.44)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  hitProxy.position.set(0, 0.14, 0.04);
  root.add(hitProxy);
  tagClickable(hitProxy, 'station_cat');

  return {
    root,
    tail,
    head,
    setCoat(coat: CatCoat) {
      const pal = COAT_PALETTE[coat];
      bodyMat.color.setHex(pal.body);
      patchMat.color.setHex(pal.patch);
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
