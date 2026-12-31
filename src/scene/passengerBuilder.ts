import * as THREE from 'three';
import type { PassengerAppearance } from '../types/game';

export interface PassengerRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  dispose: () => void;
}

/**
 * Generator karakter penumpang Full 3D low-poly prosedural.
 * Pivot root berada tepat di tengah telapak kaki (y = 0) agar duduk rata di lantai peron.
 */
export function buildPassengerModel(appearance: PassengerAppearance): PassengerRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  const root = new THREE.Group();
  root.scale.setScalar(appearance.heightScale);

  const skinMat = track(
    new THREE.MeshStandardMaterial({
      color: appearance.skinColor,
      roughness: 0.78,
      metalness: 0.0,
    }),
  );
  const shirtMat = track(
    new THREE.MeshStandardMaterial({
      color: appearance.shirtColor,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );
  const pantsMat = track(
    new THREE.MeshStandardMaterial({
      color: appearance.pantsColor,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );
  const hairMat = track(
    new THREE.MeshStandardMaterial({
      color: appearance.hairColor,
      roughness: 0.82,
      metalness: 0.0,
    }),
  );
  const shoeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x26211e,
      roughness: 0.55,
      metalness: 0.08,
    }),
  );
  const eyeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1a1715,
      roughness: 0.3,
    }),
  );
  const bagMat = track(
    new THREE.MeshStandardMaterial({
      color: appearance.bagColor,
      roughness: 0.75,
      metalness: 0.05,
    }),
  );

  const body = new THREE.Group();
  body.position.y = 0.78;
  root.add(body);

  // Legs
  const makeLeg = (offsetX: number) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(offsetX, 0.76, 0);

    const thighGeo = track(new THREE.BoxGeometry(0.145, 0.68, 0.155));
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.position.y = -0.34;
    thigh.castShadow = true;
    legGroup.add(thigh);

    const shoeGeo = track(new THREE.BoxGeometry(0.15, 0.085, 0.24));
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.715, 0.045);
    shoe.castShadow = true;
    legGroup.add(shoe);

    return legGroup;
  };
  const leftLeg = makeLeg(-0.105);
  const rightLeg = makeLeg(0.105);
  root.add(leftLeg, rightLeg);

  // Torso (slightly tapered shirt)
  const torsoGeo = track(new THREE.BoxGeometry(0.42, 0.54, 0.25));
  const torso = new THREE.Mesh(torsoGeo, shirtMat);
  torso.position.y = 0.26;
  torso.castShadow = true;
  torso.receiveShadow = true;
  body.add(torso);

  // Collar detail
  const collarGeo = track(new THREE.BoxGeometry(0.20, 0.055, 0.18));
  const collarMat = track(
    new THREE.MeshStandardMaterial({ color: 0xeee6d6, roughness: 0.85 }),
  );
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.position.set(0, 0.535, 0.02);
  body.add(collar);

  // Arms
  const makeArm = (offsetX: number) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(offsetX, 0.48, 0);

    const sleeveGeo = track(new THREE.BoxGeometry(0.125, 0.28, 0.13));
    const sleeve = new THREE.Mesh(sleeveGeo, shirtMat);
    sleeve.position.y = -0.14;
    sleeve.castShadow = true;
    armGroup.add(sleeve);

    const handGeo = track(new THREE.BoxGeometry(0.095, 0.26, 0.095));
    const hand = new THREE.Mesh(handGeo, skinMat);
    hand.position.y = -0.37;
    hand.castShadow = true;
    armGroup.add(hand);

    return armGroup;
  };
  const leftArm = makeArm(-0.275);
  const rightArm = makeArm(0.275);
  body.add(leftArm, rightArm);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.57, 0);
  body.add(head);

  const neckGeo = track(new THREE.CylinderGeometry(0.055, 0.065, 0.08, 8));
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.y = 0.02;
  head.add(neck);

  const headGeo = track(new THREE.BoxGeometry(0.26, 0.27, 0.24));
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.position.y = 0.18;
  headMesh.castShadow = true;
  head.add(headMesh);

  // Eyes (facing +Z, passenger faces viewer at +Z)
  const eyeGeo = track(new THREE.BoxGeometry(0.032, 0.038, 0.015));
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.055, 0.19, 0.122);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.055, 0.19, 0.122);
  head.add(leftEye, rightEye);

  // Subtle nose & warm smile bar
  const noseGeo = track(new THREE.BoxGeometry(0.028, 0.045, 0.035));
  const nose = new THREE.Mesh(noseGeo, skinMat);
  nose.position.set(0, 0.155, 0.13);
  head.add(nose);

  const smileMat = track(
    new THREE.MeshStandardMaterial({ color: 0x6b3b30, roughness: 0.6 }),
  );
  const smileGeo = track(new THREE.BoxGeometry(0.068, 0.016, 0.012));
  const smile = new THREE.Mesh(smileGeo, smileMat);
  smile.position.set(0, 0.105, 0.122);
  head.add(smile);

  if (appearance.isHijab) {
    const hijabMat = track(
      new THREE.MeshStandardMaterial({
        color: appearance.hijabColor,
        roughness: 0.9,
      }),
    );
    const wrapTopGeo = track(new THREE.BoxGeometry(0.30, 0.12, 0.29));
    const wrapTop = new THREE.Mesh(wrapTopGeo, hijabMat);
    wrapTop.position.set(0, 0.285, -0.015);
    head.add(wrapTop);

    const wrapBackGeo = track(new THREE.BoxGeometry(0.30, 0.31, 0.16));
    const wrapBack = new THREE.Mesh(wrapBackGeo, hijabMat);
    wrapBack.position.set(0, 0.12, -0.08);
    head.add(wrapBack);

    const drapeGeo = track(new THREE.BoxGeometry(0.34, 0.18, 0.22));
    const drape = new THREE.Mesh(drapeGeo, hijabMat);
    drape.position.set(0, -0.03, 0.01);
    head.add(drape);
  } else {
    const hairStyle = appearance.hairStyle ?? 'short';
    const hairTopGeo = track(new THREE.BoxGeometry(0.28, 0.09, 0.265));
    const hairTop = new THREE.Mesh(hairTopGeo, hairMat);
    hairTop.position.set(0, 0.305, -0.008);
    head.add(hairTop);

    if (hairStyle === 'long') {
      const hairBackGeo = track(new THREE.BoxGeometry(0.29, 0.34, 0.09));
      const hairBack = new THREE.Mesh(hairBackGeo, hairMat);
      hairBack.position.set(0, 0.095, -0.108);
      head.add(hairBack);

      const sideLockGeo = track(new THREE.BoxGeometry(0.045, 0.22, 0.09));
      const leftLock = new THREE.Mesh(sideLockGeo, hairMat);
      leftLock.position.set(-0.132, 0.15, -0.015);
      const rightLock = new THREE.Mesh(sideLockGeo, hairMat);
      rightLock.position.set(0.132, 0.15, -0.015);
      head.add(leftLock, rightLock);
    } else if (hairStyle === 'medium') {
      const hairBackGeo = track(new THREE.BoxGeometry(0.285, 0.22, 0.092));
      const hairBack = new THREE.Mesh(hairBackGeo, hairMat);
      hairBack.position.set(0, 0.175, -0.105);
      head.add(hairBack);
    } else if (hairStyle === 'bun') {
      const hairBackGeo = track(new THREE.BoxGeometry(0.275, 0.16, 0.075));
      const hairBack = new THREE.Mesh(hairBackGeo, hairMat);
      hairBack.position.set(0, 0.20, -0.105);
      head.add(hairBack);

      const bunGeo = track(new THREE.SphereGeometry(0.082, 8, 6));
      const bun = new THREE.Mesh(bunGeo, hairMat);
      bun.position.set(0, 0.22, -0.17);
      head.add(bun);
    } else {
      const hairBackGeo = track(new THREE.BoxGeometry(0.275, 0.16, 0.075));
      const hairBack = new THREE.Mesh(hairBackGeo, hairMat);
      hairBack.position.set(0, 0.20, -0.105);
      head.add(hairBack);
    }

    const headwear =
      appearance.headwearType ?? (appearance.hatColor !== null ? 'cap' : 'none');

    if (headwear === 'peci') {
      const peciMat = track(
        new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.92 }),
      );
      const peciGeo = track(new THREE.BoxGeometry(0.274, 0.105, 0.272));
      const peci = new THREE.Mesh(peciGeo, peciMat);
      peci.position.set(0, 0.34, -0.005);
      head.add(peci);
    } else if (headwear === 'beanie') {
      const beanieMat = track(
        new THREE.MeshStandardMaterial({
          color: appearance.hatColor ?? 0x455361,
          roughness: 0.9,
        }),
      );
      const crown = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.285, 0.10, 0.275)),
        beanieMat,
      );
      crown.position.set(0, 0.34, -0.005);
      head.add(crown);
      const fold = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.294, 0.036, 0.284)),
        beanieMat,
      );
      fold.position.set(0, 0.298, -0.005);
      head.add(fold);
    } else if (headwear === 'cap' || appearance.hatColor !== null) {
      const hatMat = track(
        new THREE.MeshStandardMaterial({
          color: appearance.hatColor ?? 0x22362e,
          roughness: 0.85,
        }),
      );
      const hatCrownGeo = track(new THREE.BoxGeometry(0.285, 0.085, 0.28));
      const hatCrown = new THREE.Mesh(hatCrownGeo, hatMat);
      hatCrown.position.set(0, 0.34, 0.0);
      head.add(hatCrown);

      const brimGeo = track(new THREE.BoxGeometry(0.26, 0.02, 0.14));
      const brim = new THREE.Mesh(brimGeo, hatMat);
      brim.position.set(0, 0.30, 0.18);
      head.add(brim);
    }
  }

  // Optional glasses (e.g. Bapak Pegawai, Mbah Yatmi)
  if (appearance.hasGlasses) {
    const rimMat = track(
      new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.35, metalness: 0.65 }),
    );
    const lensGeo = track(new THREE.BoxGeometry(0.068, 0.052, 0.012));
    const leftRim = new THREE.Mesh(lensGeo, rimMat);
    leftRim.position.set(-0.056, 0.19, 0.132);
    const rightRim = new THREE.Mesh(lensGeo, rimMat);
    rightRim.position.set(0.056, 0.19, 0.132);
    const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.012, 0.012)), rimMat);
    bridge.position.set(0, 0.195, 0.134);
    head.add(leftRim, rightRim, bridge);
  }

  // Optional bag (backpack, shoulder tote, or rolling cabin suitcase)
  const resolvedBagStyle =
    appearance.bagStyle ?? (appearance.hasBag ? 'backpack' : 'none');

  if (resolvedBagStyle === 'backpack') {
    const bagGeo = track(new THREE.BoxGeometry(0.28, 0.34, 0.14));
    const bag = new THREE.Mesh(bagGeo, bagMat);
    bag.position.set(0, 0.24, -0.19);
    bag.castShadow = true;
    body.add(bag);

    const pocketGeo = track(new THREE.BoxGeometry(0.20, 0.14, 0.04));
    const pocket = new THREE.Mesh(pocketGeo, shirtMat);
    pocket.position.set(0, 0.16, -0.27);
    body.add(pocket);
  } else if (resolvedBagStyle === 'tote') {
    const sideSign = appearance.hasUmbrella || !appearance.hasBasket ? 1 : -1;
    const toteX = 0.26 * sideSign;
    const toteBody = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.08, 0.24, 0.22)),
      bagMat,
    );
    toteBody.position.set(toteX, 0.02, 0.02);
    toteBody.castShadow = true;
    body.add(toteBody);

    const strap = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.03, 0.32, 0.03)),
      bagMat,
    );
    strap.position.set(toteX * 0.92, 0.26, 0.02);
    body.add(strap);
  } else if (resolvedBagStyle === 'suitcase') {
    const suitX = appearance.baggageType === 'sepeda_lipat' ? 0.37 : -0.37;
    const suitGroup = new THREE.Group();
    suitGroup.position.set(suitX, 0, 0.05);
    root.add(suitGroup);

    const handleMat = track(
      new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: 0.45, metalness: 0.6 }),
    );
    const shell = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.24, 0.38, 0.15)),
      bagMat,
    );
    shell.position.y = 0.22;
    shell.castShadow = true;
    suitGroup.add(shell);

    const wheelGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 0.025, 8));
    [-0.07, 0.07].forEach((wx) => {
      const wheel = new THREE.Mesh(wheelGeo, handleMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.022, 0);
      suitGroup.add(wheel);
    });

    const pole = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.09, 0.24, 0.02)),
      handleMat,
    );
    pole.position.set(0, 0.52, -0.02);
    suitGroup.add(pole);

    const grip = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.12, 0.025, 0.03)),
      handleMat,
    );
    grip.position.set(0, 0.64, -0.02);
    suitGroup.add(grip);
  }

  // Railfan compact camera on neck strap
  if (
    appearance.ageProfile === 'railfan' &&
    !appearance.isScoutOrTour &&
    !appearance.eventOutfit
  ) {
    const camMat = track(
      new THREE.MeshStandardMaterial({ color: 0x212426, roughness: 0.45, metalness: 0.5 }),
    );
    const lensMat = track(
      new THREE.MeshStandardMaterial({ color: 0xbac2c7, roughness: 0.3, metalness: 0.75 }),
    );
    const camBody = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.095, 0.06, 0.045)),
      camMat,
    );
    camBody.position.set(0, 0.34, 0.148);
    body.add(camBody);

    const camLens = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.022, 0.022, 0.035, 8)),
      lensMat,
    );
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(0, 0.34, 0.178);
    body.add(camLens);
  }

  // Optional woven market basket carried by Ibu Pedagang
  if (appearance.hasBasket) {
    const basketMat = track(new THREE.MeshStandardMaterial({ color: 0xa47a43, roughness: 0.92 }));
    const clothMat = track(new THREE.MeshStandardMaterial({ color: 0xc95f44, roughness: 0.85 }));
    const basket = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.14, 0.10, 0.20, 10)),
      basketMat,
    );
    basket.position.set(0.32, 0.12, 0.14);
    basket.castShadow = true;
    body.add(basket);

    const goods = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.11, 8, 6)),
      clothMat,
    );
    goods.scale.set(1, 0.6, 1);
    goods.position.set(0.32, 0.23, 0.14);
    body.add(goods);
  }

  // Optional rain umbrella held overhead during hujan weather
  if (appearance.hasUmbrella) {
    const umbGroup = new THREE.Group();
    umbGroup.position.set(-0.26, 0.16, 0.12);
    body.add(umbGroup);

    const shaftMat = track(
      new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: 0.4, metalness: 0.7 }),
    );
    const shaft = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.012, 0.012, 1.05, 8)),
      shaftMat,
    );
    shaft.position.set(0.16, 0.50, -0.05);
    shaft.rotation.z = -0.14;
    umbGroup.add(shaft);

    const canopyMat = track(
      new THREE.MeshStandardMaterial({
        color: appearance.umbrellaColor ?? 0x2f5d7c,
        roughness: 0.58,
        side: THREE.DoubleSide,
      }),
    );
    const canopy = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.56, 0.22, 8, 1, true)),
      canopyMat,
    );
    canopy.position.set(0.23, 1.0, -0.06);
    canopy.rotation.z = -0.14;
    canopy.castShadow = true;
    umbGroup.add(canopy);
  }

  // ==================== PHASE 4 VISUAL ATTRIBUTES ====================

  // 1. Excess baggage props grounded flush beside passenger (y = 0)
  if (appearance.baggageType === 'kardus') {
    const boxGroup = new THREE.Group();
    boxGroup.position.set(0.50, 0, 0.08);
    root.add(boxGroup);

    const cardboardMat = track(
      new THREE.MeshStandardMaterial({ color: 0xb9915d, roughness: 0.92, metalness: 0.0 }),
    );
    const tapeMat = track(
      new THREE.MeshStandardMaterial({ color: 0xdfd3b4, roughness: 0.55, metalness: 0.02 }),
    );
    const carton = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.42, 0.44, 0.36)),
      cardboardMat,
    );
    carton.position.y = 0.22;
    carton.castShadow = true;
    carton.receiveShadow = true;
    boxGroup.add(carton);

    // Top packing tape strip
    const tapeTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.43, 0.014, 0.08)),
      tapeMat,
    );
    tapeTop.position.y = 0.442;
    boxGroup.add(tapeTop);

    // Side strap detail
    const tapeFront = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.08, 0.20, 0.014)),
      tapeMat,
    );
    tapeFront.position.set(0, 0.34, 0.184);
    boxGroup.add(tapeFront);

    // Fragile terracotta label patch
    const labelMat = track(
      new THREE.MeshStandardMaterial({ color: 0xa8523a, roughness: 0.8 }),
    );
    const label = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.11, 0.075, 0.012)),
      labelMat,
    );
    label.position.set(-0.10, 0.28, 0.184);
    boxGroup.add(label);
  } else if (appearance.baggageType === 'sepeda_lipat') {
    const bikeGroup = new THREE.Group();
    bikeGroup.position.set(-0.52, 0, 0.04);
    bikeGroup.rotation.y = 0.22;
    root.add(bikeGroup);

    const tireMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1e2220, roughness: 0.88, metalness: 0.05 }),
    );
    const rimMat = track(
      new THREE.MeshStandardMaterial({ color: 0xc2c8c6, roughness: 0.32, metalness: 0.78 }),
    );
    const frameMat = track(
      new THREE.MeshStandardMaterial({ color: 0x2b7352, roughness: 0.42, metalness: 0.35 }),
    );
    const saddleMat = track(
      new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.78 }),
    );

    const wheelGeo = track(new THREE.TorusGeometry(0.16, 0.03, 6, 12));
    const rimGeo = track(new THREE.CylinderGeometry(0.125, 0.125, 0.018, 10));

    // Folded front & rear wheels side by side
    [-0.07, 0.07].forEach((offsetZ, idx) => {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(idx === 0 ? -0.10 : 0.10, 0.19, offsetZ);
      wheel.castShadow = true;
      bikeGroup.add(wheel);

      const hub = new THREE.Mesh(rimGeo, rimMat);
      hub.rotation.x = Math.PI / 2;
      hub.position.copy(wheel.position);
      bikeGroup.add(hub);
    });

    // Main folded frame bar
    const frameBar = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.32, 0.055, 0.05)),
      frameMat,
    );
    frameBar.position.set(0, 0.28, 0);
    frameBar.rotation.z = 0.28;
    bikeGroup.add(frameBar);

    // Handlebar stem
    const stem = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6)),
      rimMat,
    );
    stem.position.set(0.14, 0.45, 0.04);
    stem.rotation.z = -0.1;
    bikeGroup.add(stem);

    const handleBar = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 6)),
      tireMat,
    );
    handleBar.rotation.x = Math.PI / 2;
    handleBar.position.set(0.16, 0.66, 0.04);
    bikeGroup.add(handleBar);

    // Folded seat post & saddle
    const seatPost = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 6)),
      rimMat,
    );
    seatPost.position.set(-0.12, 0.42, -0.02);
    bikeGroup.add(seatPost);

    const saddle = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.11, 0.036, 0.07)),
      saddleMat,
    );
    saddle.position.set(-0.12, 0.56, -0.02);
    bikeGroup.add(saddle);
  } else if (appearance.baggageType === 'paket_kerajinan') {
    const craftGroup = new THREE.Group();
    craftGroup.position.set(0.50, 0, 0.06);
    root.add(craftGroup);

    const rattanMat = track(
      new THREE.MeshStandardMaterial({ color: 0xc28f4d, roughness: 0.88, metalness: 0.02 }),
    );
    const ribbonMat = track(
      new THREE.MeshStandardMaterial({ color: 0x9b3b2f, roughness: 0.72 }),
    );
    const parcelBase = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.20, 0.17, 0.34, 10)),
      rattanMat,
    );
    parcelBase.position.y = 0.17;
    parcelBase.castShadow = true;
    craftGroup.add(parcelBase);

    const lid = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.215, 0.215, 0.05, 10)),
      ribbonMat,
    );
    lid.position.y = 0.35;
    craftGroup.add(lid);

    const handleLoop = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.08, 0.015, 6, 10, Math.PI)),
      rattanMat,
    );
    handleLoop.position.y = 0.38;
    craftGroup.add(handleLoop);
  } else if (appearance.baggageType === 'peti_kayu') {
    const crateGroup = new THREE.Group();
    crateGroup.position.set(0.52, 0, 0.08);
    root.add(crateGroup);

    const crateMat = track(
      new THREE.MeshStandardMaterial({ color: 0xa47440, roughness: 0.86, metalness: 0.02 }),
    );
    const trimMat = track(
      new THREE.MeshStandardMaterial({ color: 0x744e29, roughness: 0.8 }),
    );
    const bodyCrate = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.46, 0.42, 0.38)),
      crateMat,
    );
    bodyCrate.position.y = 0.21;
    bodyCrate.castShadow = true;
    crateGroup.add(bodyCrate);

    [-0.14, 0.14].forEach((offsetY) => {
      const slat = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.475, 0.05, 0.395)),
        trimMat,
      );
      slat.position.y = 0.21 + offsetY;
      crateGroup.add(slat);
    });
  }

  // 2. Priority cues (cane for lansia/disabilitas, soft maternity tunic accent for ibu_hamil, floating badge)
  if (appearance.priorityType === 'lansia' || appearance.priorityType === 'disabilitas') {
    const caneMat = track(
      new THREE.MeshStandardMaterial({ color: 0x6b472a, roughness: 0.65, metalness: 0.1 }),
    );
    const tipMat = track(
      new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: 0.85 }),
    );
    const cane = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.014, 0.012, 0.88, 6)),
      caneMat,
    );
    cane.position.set(0.32, 0.44, 0.16);
    cane.rotation.z = 0.08;
    root.add(cane);

    const caneHandle = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.085, 0.026, 0.028)),
      caneMat,
    );
    caneHandle.position.set(0.30, 0.88, 0.16);
    root.add(caneHandle);

    const caneTip = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.016, 0.018, 0.04, 6)),
      tipMat,
    );
    caneTip.position.set(0.35, 0.02, 0.16);
    root.add(caneTip);
  } else if (appearance.priorityType === 'ibu_hamil') {
    const bump = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.155, 8, 6)),
      shirtMat,
    );
    bump.scale.set(1.05, 0.92, 0.82);
    bump.position.set(0, 0.16, 0.12);
    body.add(bump);
  }

  // Soft priority overhead badge (CanvasTexture)
  if (appearance.priorityType && appearance.priorityType !== 'none') {
    const badgeCanvas = document.createElement('canvas');
    badgeCanvas.width = 256;
    badgeCanvas.height = 96;
    const bctx = badgeCanvas.getContext('2d');
    if (bctx) {
      const palette =
        appearance.priorityType === 'lansia'
          ? { bg: '#2b7352', text: 'PRIORITAS · LANSIA' }
          : appearance.priorityType === 'ibu_hamil'
            ? { bg: '#9e526d', text: 'PRIORITAS · IBU HAMIL' }
            : { bg: '#386296', text: 'PRIORITAS · DISABILITAS' };
      bctx.fillStyle = palette.bg;
      bctx.fillRect(4, 10, 248, 76);
      bctx.strokeStyle = '#f4efe4';
      bctx.lineWidth = 4;
      bctx.strokeRect(8, 14, 240, 68);
      bctx.fillStyle = '#fffaf0';
      bctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
      bctx.textAlign = 'center';
      bctx.textBaseline = 'middle';
      bctx.fillText(palette.text, 128, 48);
    }
    const badgeTex = track(new THREE.CanvasTexture(badgeCanvas));
    badgeTex.colorSpace = THREE.SRGBColorSpace;
    const badgeMat = track(
      new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false }),
    );
    const sprite = new THREE.Sprite(badgeMat);
    sprite.scale.set(0.76, 0.28, 1);
    sprite.position.set(0, 1.98, 0.08);
    sprite.renderOrder = 20;
    root.add(sprite);
  }

  // 3. Group / family indicator (companion low-poly silhouettes + crisp count badge)
  if (appearance.groupCount && appearance.groupCount >= 3) {
    const companionCount = Math.min(2, appearance.groupCount - 1);
    const compOffsets = [-0.58, 0.58];
    const compColors = [0x4c687a, 0x8b6b4d];
    for (let i = 0; i < companionCount; i += 1) {
      const comp = new THREE.Group();
      comp.position.set(compOffsets[i], 0, -0.44);
      comp.scale.setScalar(i === 0 ? 0.88 : 0.78);
      root.add(comp);

      const compShirtMat = track(
        new THREE.MeshStandardMaterial({ color: compColors[i], roughness: 0.88 }),
      );
      const cLegs = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.28, 0.68, 0.16)),
        pantsMat,
      );
      cLegs.position.y = 0.34;
      comp.add(cLegs);

      const cTorso = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.36, 0.48, 0.22)),
        compShirtMat,
      );
      cTorso.position.y = 0.92;
      comp.add(cTorso);

      const cHead = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.23, 0.24, 0.22)),
        skinMat,
      );
      cHead.position.y = 1.31;
      comp.add(cHead);
    }

    const gCanvas = document.createElement('canvas');
    gCanvas.width = 256;
    gCanvas.height = 96;
    const gctx = gCanvas.getContext('2d');
    if (gctx) {
      gctx.fillStyle = '#c58a2c';
      gctx.fillRect(16, 12, 224, 72);
      gctx.strokeStyle = '#182620';
      gctx.lineWidth = 4;
      gctx.strokeRect(20, 16, 216, 64);
      gctx.fillStyle = '#15241e';
      gctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
      gctx.textAlign = 'center';
      gctx.textBaseline = 'middle';
      gctx.fillText(`ROMBONGAN ${appearance.groupCount}`, 128, 48);
    }
    const gTex = track(new THREE.CanvasTexture(gCanvas));
    gTex.colorSpace = THREE.SRGBColorSpace;
    const gMat = track(
      new THREE.SpriteMaterial({ map: gTex, transparent: true, depthTest: false }),
    );
    const gSprite = new THREE.Sprite(gMat);
    gSprite.scale.set(0.76, 0.28, 1);
    gSprite.position.set(0, appearance.priorityType && appearance.priorityType !== 'none' ? 2.26 : 1.98, 0.06);
    gSprite.renderOrder = 21;
    root.add(gSprite);
  }

  // ==================== PHASE 8 EVENT & TOURIST OUTFITS ====================
  if (appearance.eventOutfit === 'supporter' || appearance.eventOutfit === 'concert') {
    const scarfColor = appearance.scarfColor ?? (appearance.eventOutfit === 'supporter' ? 0xe03a3a : 0x7a48c7);
    const scarfMat = track(new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.85 }));

    // Neck scarf + hanging tails
    const scarfWrap = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.08, 0.28)), scarfMat);
    scarfWrap.position.set(0, 0.54, 0.01);
    body.add(scarfWrap);

    const scarfTailL = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.26, 0.025)), scarfMat);
    scarfTailL.position.set(-0.08, 0.40, 0.14);
    body.add(scarfTailL);

    const scarfTailR = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.20, 0.025)), scarfMat);
    scarfTailR.position.set(0.08, 0.42, 0.14);
    body.add(scarfTailR);

    // Jersey / merch chest stripe
    const stripeMat = track(new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.82 }));
    const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.425, 0.08, 0.258)), stripeMat);
    stripe.position.set(0, 0.30, 0);
    body.add(stripe);
  } else if (appearance.eventOutfit === 'tourist') {
    // Oversized hiking backpack
    const packMat = track(new THREE.MeshStandardMaterial({ color: 0x3b6e68, roughness: 0.86 }));
    const strapMat = track(new THREE.MeshStandardMaterial({ color: 0xc2913e, roughness: 0.82 }));
    const bigPack = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.56, 0.22)), packMat);
    bigPack.position.set(0, 0.34, -0.22);
    bigPack.castShadow = true;
    body.add(bigPack);

    const bedroll = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.075, 0.075, 0.36, 8)),
      strapMat,
    );
    bedroll.rotation.z = Math.PI / 2;
    bedroll.position.set(0, 0.65, -0.22);
    body.add(bedroll);

    // Wide-brim sun hat
    if (!appearance.isHijab) {
      const sunHatMat = track(new THREE.MeshStandardMaterial({ color: 0xd9be8a, roughness: 0.9 }));
      const ribbonMat = track(new THREE.MeshStandardMaterial({ color: 0x2f5d7c, roughness: 0.85 }));
      const crown = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 0.11, 10)), sunHatMat);
      crown.position.set(0, 0.35, 0);
      head.add(crown);

      const ribbon = new THREE.Mesh(track(new THREE.CylinderGeometry(0.158, 0.162, 0.03, 10)), ribbonMat);
      ribbon.position.set(0, 0.32, 0);
      head.add(ribbon);

      const wideBrim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.30, 0.018, 12)), sunHatMat);
      wideBrim.position.set(0, 0.305, 0);
      head.add(wideBrim);
    }
  }

  // Phase 12: Study Tour / Pramuka red-and-white neckerchief & beret
  if (appearance.isScoutOrTour) {
    const redMat = track(new THREE.MeshStandardMaterial({ color: 0xc8322b, roughness: 0.8 }));
    const whiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.82 }));
    const neckWrap = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.075, 0.28)), redMat);
    neckWrap.position.set(0, 0.54, 0.01);
    body.add(neckWrap);

    const tieL = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.22, 0.02)), redMat);
    tieL.position.set(-0.04, 0.42, 0.14);
    tieL.rotation.z = 0.16;
    body.add(tieL);

    const tieR = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.22, 0.02)), whiteMat);
    tieR.position.set(0.04, 0.42, 0.14);
    tieR.rotation.z = -0.16;
    body.add(tieR);

    if (!appearance.isHijab) {
      const beretMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.85 }));
      const beret = new THREE.Mesh(track(new THREE.CylinderGeometry(0.155, 0.145, 0.06, 10)), beretMat);
      beret.position.set(0.02, 0.34, -0.01);
      beret.rotation.z = -0.14;
      head.add(beret);
    }
  }

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return { root, body, head, leftArm, rightArm, leftLeg, rightLeg, dispose };
}
