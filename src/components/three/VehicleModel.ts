import * as THREE from 'three';
import type { SceneMaterialLibrary } from './materials';
import type { VehicleRig, WheelRef } from './types';

export interface VehicleOptions {
  finish: 'dark' | 'light' | 'muted';
  scale?: number;
}

/**
 * Helper to create a clean beveled architectural panel from a closed 2D shape centered on Z = 0.
 */
function extrudeCentered(
  shape: THREE.Shape,
  depth: number,
  bevelThickness = 0.025,
  bevelSize = 0.018,
  bevelSegments = 2
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelThickness > 0,
    bevelThickness,
    bevelSize,
    bevelSegments,
    curveSegments: 24,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/** Smooth rounded-shoulder tire via LatheGeometry */
function buildTireGeometry(radius: number, halfWidth: number): THREE.BufferGeometry {
  const rInner = radius * 0.62;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(rInner, -halfWidth * 0.88),
    new THREE.Vector2(radius * 0.8, -halfWidth),
    new THREE.Vector2(radius * 0.95, -halfWidth * 0.94),
    new THREE.Vector2(radius, -halfWidth * 0.68),
    new THREE.Vector2(radius, halfWidth * 0.68),
    new THREE.Vector2(radius * 0.95, halfWidth * 0.94),
    new THREE.Vector2(radius * 0.8, halfWidth),
    new THREE.Vector2(rInner, halfWidth * 0.88),
    new THREE.Vector2(rInner, -halfWidth * 0.88),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Crisp, unmistakable, architecturally proportioned 3D executive sedan (bottom-center y = 0, faces +X).
 * Built from clean layered solid automotive volumes (NO soap-bubble lofting, NO z-fighting,
 * NO wheels clipped by bumpers, NO floating roof awnings):
 *   1. Open-arch outer body shell (exact circular wheel-arch cutouts via CCW/CW safe trace)
 *   2. Recessed dark underbody tub behind wheels for real shadow depth inside arches
 *   3. Crisp angled A-pillars, thin B-pillars, solid C-pillars framing recessed tinted glass
 *   4. Flush painted roof panel bonded directly on top of all 6 pillars
 *   5. Crisp front/rear bumpers, chrome slatted grille, flat-mounted LED headlamps & OLED tailbar
 *   6. Contoured radial tires, deep barrels, ventilated discs, gold calipers, 10-spoke alloys
 */
export function buildVehicleModel(
  mats: SceneMaterialLibrary,
  options: VehicleOptions
): VehicleRig {
  const group = new THREE.Group();
  const bodyMat =
    options.finish === 'dark'
      ? mats.carDark
      : options.finish === 'light'
        ? mats.carLight
        : mats.carMuted;

  const rearX = -0.96;
  const frontX = 0.96;
  const wheelR = 0.295;
  const archR = wheelR + 0.055; // clean generous clearance around tire
  const archCenterY = wheelR;
  const halfTrack = 0.65;
  const bodyDepth = 1.44;
  const xBack = -1.62;
  const xFront = 1.62;

  // Ground contact AO pad
  const carAo = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 1.92),
    mats.contactShadow
  );
  carAo.rotation.x = -Math.PI / 2;
  carAo.position.set(0, 0.012, 0);
  group.add(carAo);

  // 1. Crisp lower body side profile with REAL open semicircular wheel arches
  //    Traced strictly in order from rear bumper -> rear arch -> sill -> front arch -> front bumper -> hood -> beltline -> trunk
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(xBack, 0.27);
  // Under-rear overhang to rear edge of rear arch
  lowerShape.lineTo(rearX - archR, 0.23);
  // Rear wheel arch semicircle going UP and over (PI -> 0 clockwise = true)
  const archSteps = 18;
  for (let i = 0; i <= archSteps; i++) {
    const a = Math.PI - (i / archSteps) * Math.PI;
    lowerShape.lineTo(
      rearX + Math.cos(a) * archR,
      archCenterY + Math.sin(a) * archR
    );
  }
  // Flat rocker sill strictly horizontal between wheel arches
  lowerShape.lineTo(rearX + archR, 0.22);
  lowerShape.lineTo(frontX - archR, 0.22);
  // Front wheel arch semicircle going UP and over
  for (let i = 0; i <= archSteps; i++) {
    const a = Math.PI - (i / archSteps) * Math.PI;
    lowerShape.lineTo(
      frontX + Math.cos(a) * archR,
      archCenterY + Math.sin(a) * archR
    );
  }
  lowerShape.lineTo(frontX + archR, 0.22);
  // Front bumper bottom chin & crisp upright nose fascia
  lowerShape.lineTo(xFront - 0.06, 0.22);
  lowerShape.lineTo(xFront, 0.28);
  lowerShape.lineTo(xFront, 0.56);
  // Sleek sloped hood line back to base of windshield
  lowerShape.lineTo(1.48, 0.635);
  lowerShape.lineTo(0.76, 0.725);
  // Straight crisp executive shoulder/beltline flowing cleanly to rear deck
  lowerShape.lineTo(-1.12, 0.765);
  lowerShape.lineTo(-1.54, 0.715);
  // Upright clean rear trunk fascia
  lowerShape.lineTo(xBack, 0.62);
  lowerShape.closePath();

  const lowerMesh = new THREE.Mesh(
    extrudeCentered(lowerShape, bodyDepth, 0.035, 0.016, 3),
    bodyMat
  );
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  group.add(lowerMesh);

  // 2. Recessed matte-black inner chassis core (sits inside bodyDepth = 1.44 so zero z-fighting, dark depth inside wheel arches!)
  const innerCore = new THREE.Mesh(
    new THREE.BoxGeometry(2.96, 0.4, 1.06),
    mats.tire
  );
  innerCore.position.set(0, 0.42, 0);
  group.add(innerCore);

  // Subtle dark lower rocker trim strip strictly between wheel arches (never crosses arches!)
  const sillTrim = new THREE.Mesh(
    new THREE.BoxGeometry(frontX - rearX - archR * 2 - 0.04, 0.045, bodyDepth + 0.05),
    mats.steelDark
  );
  sillTrim.position.set(0, 0.23, 0);
  group.add(sillTrim);

  // Crisp front & rear lower chin bumper lips
  const frontLip = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.05, bodyDepth + 0.02),
    mats.steelDark
  );
  frontLip.position.set(xFront - 0.07, 0.23, 0);
  group.add(frontLip);

  const rearDiffuser = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.09, 1.18),
    mats.steelDark
  );
  rearDiffuser.position.set(xBack + 0.03, 0.27, 0);
  group.add(rearDiffuser);

  // Twin crisp brushed chrome exhaust tips flush inside diffuser
  const tipGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.08, 16);
  tipGeo.rotateZ(Math.PI / 2);
  [-0.4, 0.4].forEach((ez) => {
    const tip = new THREE.Mesh(tipGeo, mats.steelChrome);
    tip.position.set(xBack - 0.025, 0.27, ez);
    group.add(tip);
  });

  // 3. Recessed tinted cabin core (slightly narrower than painted pillars/roof frame!)
  const glassShape = new THREE.Shape();
  glassShape.moveTo(0.7, 0.715); // base of windshield
  glassShape.lineTo(0.24, 1.09); // top of windshield
  glassShape.lineTo(-0.66, 1.09); // rear roof edge
  glassShape.lineTo(-1.14, 0.75); // base of rear glass
  glassShape.closePath();

  const glassDepth = 1.18;
  const glassMesh = new THREE.Mesh(
    extrudeCentered(glassShape, glassDepth, 0.015, 0.01, 2),
    mats.carGlass
  );
  glassMesh.castShadow = true;
  group.add(glassMesh);

  // 4. Crisp solid painted roof cap sitting FLUSH directly over the glass cabin
  const roofShape = new THREE.Shape();
  roofShape.moveTo(0.28, 1.08);
  roofShape.lineTo(-0.7, 1.08);
  roofShape.lineTo(-0.68, 1.145);
  roofShape.lineTo(0.24, 1.145);
  roofShape.closePath();

  const roofMesh = new THREE.Mesh(
    extrudeCentered(roofShape, 1.24, 0.022, 0.012, 2),
    bodyMat
  );
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  group.add(roofMesh);

  // Small sleek shark-fin antenna cleanly seated on roof centerline
  const finGeo = new THREE.ConeGeometry(0.024, 0.085, 8);
  finGeo.rotateZ(0.45);
  finGeo.scale(1.3, 1, 0.4);
  const fin = new THREE.Mesh(finGeo, bodyMat);
  fin.position.set(-0.5, 1.18, 0);
  group.add(fin);

  // Flush body-colored A-pillars, thin dark B-pillars, and tapered C-pillars on both sides
  [-1, 1].forEach((side) => {
    const pz = side * (glassDepth / 2 + 0.024);

    // Front A-pillar connecting beltline (0.70, 0.72) -> roof corner (0.24, 1.10)
    const aShape = new THREE.Shape();
    aShape.moveTo(0.65, 0.71);
    aShape.lineTo(0.75, 0.71);
    aShape.lineTo(0.29, 1.12);
    aShape.lineTo(0.19, 1.12);
    aShape.closePath();
    const aGeo = new THREE.ExtrudeGeometry(aShape, { depth: 0.048, bevelEnabled: false });
    aGeo.translate(0, 0, -0.024);
    const aPillar = new THREE.Mesh(aGeo, bodyMat);
    aPillar.position.z = pz;
    group.add(aPillar);

    // Gloss black B-pillar divider flush between front & rear side glass
    const bPillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.37, 0.036),
      mats.steelDark
    );
    bPillar.position.set(-0.18, 0.905, pz);
    group.add(bPillar);

    // Solid body-colored C-pillar connecting rear beltline (-1.14, 0.75) -> roof corner (-0.66, 1.12)
    const cShape = new THREE.Shape();
    cShape.moveTo(-1.18, 0.745);
    cShape.lineTo(-0.98, 0.745);
    cShape.lineTo(-0.58, 1.12);
    cShape.lineTo(-0.72, 1.12);
    cShape.closePath();
    const cGeo = new THREE.ExtrudeGeometry(cShape, { depth: 0.052, bevelEnabled: false });
    cGeo.translate(0, 0, -0.026);
    const cPillar = new THREE.Mesh(cGeo, bodyMat);
    cPillar.position.z = pz;
    group.add(cPillar);

    // Subtle brushed chrome horizontal window beltline molding
    const beltTrim = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 0.014, 0.03),
      mats.steelChrome
    );
    beltTrim.position.set(-0.2, 0.74, side * (bodyDepth / 2 + 0.008));
    group.add(beltTrim);

    // Crisp flush metallic door handles aligned on beltline
    const handleGeo = new THREE.BoxGeometry(0.14, 0.02, 0.022);
    const hf = new THREE.Mesh(handleGeo, mats.steelChrome);
    hf.position.set(0.16, 0.635, side * (bodyDepth / 2 + 0.036));
    const hr = new THREE.Mesh(handleGeo, mats.steelChrome);
    hr.position.set(-0.48, 0.65, side * (bodyDepth / 2 + 0.036));
    group.add(hf, hr);

    // Subtle crisp lower door shadow line crease
    const doorLine = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.012, 0.014),
      mats.steelDark
    );
    doorLine.position.set(0, 0.36, side * (bodyDepth / 2 + 0.036));
    group.add(doorLine);

    // Compact wing mirrors anchored squarely at base of A-pillar
    const stalk = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.026, 0.08),
      mats.steelDark
    );
    stalk.position.set(0.49, 0.755, side * (bodyDepth / 2 + 0.03));
    const mirrorCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.068, 0.12),
      bodyMat
    );
    mirrorCap.position.set(0.46, 0.775, side * (bodyDepth / 2 + 0.1));
    mirrorCap.castShadow = true;
    group.add(stalk, mirrorCap);
  });

  // 5. Crisp Front Grille + Flat-Mounted LED Headlamps (zero poking boxes!)
  const frontFaceX = xFront + 0.036;
  const grilleBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.16, 0.66),
    mats.tire
  );
  grilleBack.position.set(frontFaceX, 0.37, 0);
  group.add(grilleBack);

  [-0.045, 0, 0.045].forEach((gy) => {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 0.012, 0.62),
      mats.steelChrome
    );
    slat.position.set(frontFaceX + 0.004, 0.37 + gy, 0);
    group.add(slat);
  });

  const headlightMat = mats.lampGold.clone();
  [-0.5, 0.5].forEach((lz) => {
    const housing = new THREE.Mesh(
      new THREE.BoxGeometry(0.026, 0.065, 0.32),
      mats.steelDark
    );
    housing.position.set(frontFaceX, 0.495, lz);
    const hl = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.028, 0.28),
      headlightMat
    );
    hl.position.set(frontFaceX + 0.003, 0.495, lz);
    group.add(housing, hl);
  });

  // 6. Crisp Rear Full-Width OLED Taillamp Bar + Subtle Flush Decklid Lip Spoiler
  const rearFaceX = xBack - 0.036;
  const tailHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.072, 1.32),
    mats.steelDark
  );
  tailHousing.position.set(rearFaceX, 0.555, 0);
  group.add(tailHousing);

  const rearBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 0.03, 1.24),
    mats.lampTail
  );
  rearBar.position.set(rearFaceX - 0.003, 0.555, 0);
  group.add(rearBar);

  // Subtle integrated trunk lip resting flush on top rear deck edge
  const lip = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.024, 1.34),
    mats.steelDark
  );
  lip.position.set(-1.54, 0.728, 0);
  group.add(lip);

  // 7. Contoured Radial Tires + Deep Rim Barrels + Discs + Gold Calipers + 10-Spoke Alloys
  const tireGeo = buildTireGeometry(wheelR, 0.105);
  const rimBarrelGeo = new THREE.CylinderGeometry(0.184, 0.184, 0.17, 36, 1, true);
  rimBarrelGeo.rotateX(Math.PI / 2);
  const rimOuterGeo = new THREE.TorusGeometry(0.18, 0.015, 12, 40);
  const discGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.026, 28);
  discGeo.rotateX(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.044, 0.046, 0.19, 20);
  hubGeo.rotateX(Math.PI / 2);
  const caliperGeo = new THREE.BoxGeometry(0.064, 0.115, 0.05);
  const spokeGeo = new THREE.BoxGeometry(0.17, 0.015, 0.028);
  const tireAoGeo = new THREE.PlaneGeometry(0.74, 0.42);
  tireAoGeo.rotateX(-Math.PI / 2);

  const wheels: WheelRef[] = [];
  const wheelCoords: [number, number][] = [
    [rearX, halfTrack],
    [frontX, halfTrack],
    [rearX, -halfTrack],
    [frontX, -halfTrack],
  ];

  wheelCoords.forEach(([wx, wz]) => {
    const side = wz > 0 ? 1 : -1;

    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(wx, wheelR, wz);

    const tireMesh = new THREE.Mesh(tireGeo, mats.tire);
    tireMesh.castShadow = true;
    tireMesh.receiveShadow = true;

    const barrelMesh = new THREE.Mesh(rimBarrelGeo, mats.steelDark);
    const discMesh = new THREE.Mesh(discGeo, mats.steelBrushed);
    discMesh.position.z = -side * 0.016;
    const hubMesh = new THREE.Mesh(hubGeo, mats.rim);
    const rimOuter = new THREE.Mesh(rimOuterGeo, mats.rim);
    rimOuter.position.z = side * 0.084;

    wheelGroup.add(tireMesh, barrelMesh, discMesh, hubMesh, rimOuter);

    for (let s = 0; s < 5; s++) {
      const baseAng = (s / 5) * Math.PI * 2;
      [-0.14, 0.14].forEach((offset) => {
        const ang = baseAng + offset;
        const spoke = new THREE.Mesh(spokeGeo, mats.rim);
        spoke.rotation.z = ang;
        spoke.position.set(Math.cos(ang) * 0.086, Math.sin(ang) * 0.086, side * 0.072);
        wheelGroup.add(spoke);
      });
    }

    // Gold painted brake caliper fixed cleanly behind spokes
    const caliper = new THREE.Mesh(caliperGeo, mats.goldDeck);
    caliper.position.set(wx - 0.1, wheelR + 0.02, wz + side * 0.014);
    group.add(caliper);

    const tirePatch = new THREE.Mesh(tireAoGeo, mats.tireShadow);
    tirePatch.position.set(wx, 0.017, wz);
    group.add(tirePatch);

    group.add(wheelGroup);
    wheels.push({ mesh: wheelGroup, radius: wheelR });
  });

  // 8. Velocity-reactive motion blur trail streaks
  const streakMat = mats.motionStreakMat.clone();
  const streakGeo = new THREE.PlaneGeometry(1.6, 0.045);
  const streakL = new THREE.Mesh(streakGeo, streakMat);
  streakL.position.set(-2.3, 0.52, 0.56);
  const streakR = streakL.clone();
  streakR.position.z = -0.56;
  group.add(streakL, streakR);
  group.userData.motionStreakMat = streakMat;

  if (options.scale && options.scale !== 1) {
    group.scale.setScalar(options.scale);
  }

  return { group, wheels, headlightMat };
}
