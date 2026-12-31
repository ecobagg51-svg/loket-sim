import * as THREE from 'three';
import type { InteractiveTarget } from '../types/game';

export interface CleanerRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  broom: THREE.Group;
  dispose: () => void;
}

/**
 * Membangun sosok petugas kebersihan peron low-poly prosedural lengkap dengan topi & sapu.
 */
export function buildCleanerModel(
  tagClickable: (obj: THREE.Object3D, target: InteractiveTarget) => void,
): CleanerRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();

  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xd9a882, roughness: 0.72 }));
  const vestMat = track(new THREE.MeshStandardMaterial({ color: 0x3b6e8c, roughness: 0.65 }));
  const stripeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6e07a,
      emissive: 0x5c581e,
      emissiveIntensity: 0.25,
      roughness: 0.5,
    }),
  );
  const pantsMat = track(new THREE.MeshStandardMaterial({ color: 0x26313a, roughness: 0.8 }));
  const capMat = track(new THREE.MeshStandardMaterial({ color: 0x2b536b, roughness: 0.65 }));
  const woodMat = track(new THREE.MeshStandardMaterial({ color: 0x8a5e34, roughness: 0.8 }));
  const bristleMat = track(new THREE.MeshStandardMaterial({ color: 0xc29e5b, roughness: 0.92 }));

  const body = new THREE.Group();
  body.position.y = 0.78;
  root.add(body);

  // Torso + safety stripe
  const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.54, 0.24)), vestMat);
  torso.position.y = 0.24;
  body.add(torso);

  const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.435, 0.06, 0.255)), stripeMat);
  stripe.position.y = 0.14;
  body.add(stripe);

  // Head + cap
  const head = new THREE.Group();
  head.position.set(0, 0.64, 0);
  body.add(head);

  const headMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.28, 0.28)), skinMat);
  head.add(headMesh);

  const cap = new THREE.Mesh(track(new THREE.BoxGeometry(0.30, 0.09, 0.31)), capMat);
  cap.position.set(0, 0.14, 0);
  head.add(cap);

  const brim = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.03, 0.16)), capMat);
  brim.position.set(0, 0.10, 0.17);
  head.add(brim);

  // Friendly eyes
  const eyeMat = track(new THREE.MeshStandardMaterial({ color: 0x1b1715, roughness: 0.3 }));
  [-0.065, 0.065].forEach((ex) => {
    const eye = new THREE.Mesh(track(new THREE.BoxGeometry(0.036, 0.036, 0.02)), eyeMat);
    eye.position.set(ex, 0.02, 0.142);
    head.add(eye);
  });

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.26, 0.45, 0);
  const lArmMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.44, 0.11)), vestMat);
  lArmMesh.position.y = -0.18;
  leftArm.add(lArmMesh);
  body.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.26, 0.45, 0);
  const rArmMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.44, 0.11)), vestMat);
  rArmMesh.position.y = -0.18;
  rightArm.add(rArmMesh);
  body.add(rightArm);

  // Broom held in right arm
  const broom = new THREE.Group();
  broom.position.set(0.02, -0.34, 0.12);
  broom.rotation.x = 0.28;
  const handle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 6)), woodMat);
  handle.position.y = -0.16;
  broom.add(handle);
  const broomHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.18, 0.08)), bristleMat);
  broomHead.position.y = -0.74;
  broom.add(broomHead);
  rightArm.add(broom);

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.11, 0.72, 0);
  const lLegMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.72, 0.15)), pantsMat);
  lLegMesh.position.y = -0.36;
  leftLeg.add(lLegMesh);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.11, 0.72, 0);
  const rLegMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.72, 0.15)), pantsMat);
  rLegMesh.position.y = -0.36;
  rightLeg.add(rLegMesh);
  root.add(rightLeg);

  // Generous clickable hit proxy
  const hitProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.85, 1.85, 0.75)),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  hitProxy.position.set(0, 0.95, 0);
  root.add(hitProxy);
  tagClickable(hitProxy, 'cleaner');

  return {
    root,
    body,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    broom,
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
