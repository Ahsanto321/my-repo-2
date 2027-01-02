import * as THREE from 'three';
import type { SceneMaterialLibrary } from './materials';

export type CharacterPoseMode = 'idle' | 'walk' | 'press' | 'watch' | 'gesture';

export interface RiggedCharacterHandle {
  group: THREE.Group;
  update: (time: number) => void;
  setPose: (
    mode: CharacterPoseMode,
    time: number,
    opts?: { lookYaw?: number; walkPhase?: number }
  ) => void;
  dispose: () => void;
}

/**
 * Articulated hierarchical rigged site engineer character standing near the parking bay.
 * Driven smoothly by joint rotations (pelvis, spine, chest, neck/head, shoulders, elbows, hips, knees).
 */
export function buildRiggedCharacter(mats: SceneMaterialLibrary): RiggedCharacterHandle {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const track = <T extends THREE.BufferGeometry | THREE.Material>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Materials tailored for a dark midnight rain scene (matte fabric + reflective safety stripe)
  const jacketMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x262d36,
      roughness: 0.85,
      metalness: 0.05,
    })
  );
  const pantsMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x16191e,
      roughness: 0.9,
      metalness: 0.04,
    })
  );
  const vestMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc29808,
      roughness: 0.65,
      metalness: 0.1,
    })
  );
  const reflectiveStripe = track(
    new THREE.MeshStandardMaterial({
      color: 0xdce4ee,
      emissive: 0x7ea6c8,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.5,
    })
  );
  const skinMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xb88b6b,
      roughness: 0.72,
      metalness: 0.02,
    })
  );
  const helmetMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xcfa000,
      roughness: 0.25,
      metalness: 0.15,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    })
  );
  const tabletScreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x99d6ff,
      emissive: 0x5ab2f6,
      emissiveIntensity: 1.25,
      roughness: 0.2,
      toneMapped: false,
    })
  );

  // Ground contact shadow beneath boots
  const footAo = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.95, 0.95)),
    mats.contactShadow
  );
  footAo.rotation.x = -Math.PI / 2;
  footAo.position.y = 0.016;
  group.add(footAo);

  // Root Pelvis Joint (y = 0.94m)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.94, 0);
  group.add(pelvis);

  const pelvisMesh = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.145, 0.135, 0.18, 20)),
    pantsMat
  );
  pelvisMesh.scale.set(1.1, 1, 0.8);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  // Legs (Hip -> Thigh -> Knee -> Shin -> Boot)
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.1, -0.04, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.072, 0.34, 8, 16)),
      pantsMat
    );
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.44, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.06, 0.32, 8, 16)),
      pantsMat
    );
    shin.position.y = -0.2;
    shin.castShadow = true;
    knee.add(shin);

    const boot = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.115, 0.09, 0.24)),
      mats.steelDark
    );
    boot.position.set(0, -0.415, 0.045);
    boot.castShadow = true;
    knee.add(boot);

    return { hip, knee };
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // Spine -> Torso / High-Vis Vest -> Neck -> Head & Hard Hat
  const spine = new THREE.Group();
  spine.position.set(0, 0.09, 0);
  pelvis.add(spine);

  const torso = new THREE.Mesh(
    track(new THREE.CapsuleGeometry(0.165, 0.32, 10, 20)),
    jacketMat
  );
  torso.position.y = 0.24;
  torso.scale.set(1.08, 1, 0.72);
  torso.castShadow = true;
  spine.add(torso);

  const vest = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.176, 0.168, 0.36, 20)),
    vestMat
  );
  vest.position.y = 0.24;
  vest.scale.set(1.08, 1, 0.76);
  spine.add(vest);

  // Reflective safety stripes wrapping torso
  [0.18, 0.31].forEach((sy) => {
    const band = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.181, 0.181, 0.032, 20)),
      reflectiveStripe
    );
    band.position.y = sy;
    band.scale.set(1.08, 1, 0.77);
    spine.add(band);
  });

  // Neck & Head Joint
  const neck = new THREE.Group();
  neck.position.set(0, 0.5, 0);
  spine.add(neck);

  const neckMesh = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.056, 0.064, 0.11, 16)),
    skinMat
  );
  neckMesh.position.y = 0.04;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.13, 0);
  neck.add(head);

  const skull = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.115, 24, 20)),
    skinMat
  );
  skull.scale.set(0.92, 1.06, 0.96);
  skull.castShadow = true;
  head.add(skull);

  // Safety hard hat with brim
  const helmetDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.128, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58)),
    helmetMat
  );
  helmetDome.position.y = 0.03;
  helmetDome.castShadow = true;
  head.add(helmetDome);

  const helmetBrim = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.155, 0.158, 0.018, 24)),
    helmetMat
  );
  helmetBrim.position.set(0, 0.035, 0.025);
  helmetBrim.scale.set(0.94, 1, 1.08);
  head.add(helmetBrim);

  // Arms (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand)
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.23, 0.42, 0);
    spine.add(shoulder);

    const upper = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.052, 0.24, 8, 14)),
      jacketMat
    );
    upper.position.y = -0.15;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.3, 0);
    shoulder.add(elbow);

    const fore = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.044, 0.22, 8, 14)),
      jacketMat
    );
    fore.position.y = -0.14;
    fore.castShadow = true;
    elbow.add(fore);

    const hand = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.044, 14, 12)),
      skinMat
    );
    hand.position.y = -0.27;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // Subtle diagnostic tablet held in right hand (emissive screen casts tiny bloom accent)
  const tabletBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 0.016, 0.16)),
    mats.steelDark
  );
  tabletBody.position.set(-0.08, -0.28, 0.08);
  tabletBody.rotation.set(-0.65, -0.25, 0.15);
  const tabletScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.19, 0.13)),
    tabletScreenMat
  );
  tabletScreen.rotation.x = -Math.PI / 2;
  tabletScreen.position.y = 0.01;
  tabletBody.add(tabletScreen);
  armR.elbow.add(tabletBody);

  // Natural standing pose defaults
  legL.hip.rotation.set(-0.04, 0, -0.02);
  legR.hip.rotation.set(0.04, 0, 0.02);
  legL.knee.rotation.x = 0.05;
  legR.knee.rotation.x = 0.02;

  const update = (time: number) => {
    // Gentle weight shift & breathing
    pelvis.position.y = 0.94 + Math.sin(time * 1.9) * 0.01;
    pelvis.rotation.y = Math.sin(time * 0.55) * 0.06;
    spine.rotation.x = 0.03 + Math.sin(time * 1.9) * 0.018;
    spine.rotation.z = Math.sin(time * 0.7) * 0.02;

    // Head looks smoothly between the tablet and the rising parking lift
    const lookUp = Math.sin(time * 0.8) * 0.5 + 0.5;
    neck.rotation.y = -0.18 + Math.sin(time * 0.45) * 0.34;
    head.rotation.x = -0.18 + lookUp * 0.24;

    // Right arm holds diagnostic tablet up steadily
    armR.shoulder.rotation.x = -0.58 + Math.sin(time * 1.3) * 0.04;
    armR.shoulder.rotation.z = 0.16;
    armR.elbow.rotation.x = -0.78 + Math.sin(time * 1.9) * 0.03;

    // Left arm relaxed swing / subtle inspection motion
    armL.shoulder.rotation.x = -0.12 + Math.sin(time * 0.9) * 0.14;
    armL.shoulder.rotation.z = -0.14 - Math.sin(time * 1.9) * 0.02;
    armL.elbow.rotation.x = -0.35 + Math.cos(time * 0.9) * 0.12;
  };

  const setPose = (
    mode: CharacterPoseMode,
    time: number,
    opts?: { lookYaw?: number; walkPhase?: number }
  ) => {
    const lookYaw = opts?.lookYaw ?? 0;

    if (mode === 'walk') {
      const ph = opts?.walkPhase ?? time * 7.2;
      const stride = Math.sin(ph);
      const liftL = Math.max(0, Math.cos(ph));
      const liftR = Math.max(0, -Math.cos(ph));

      pelvis.position.y = 0.94 + Math.abs(Math.sin(ph)) * 0.032;
      pelvis.rotation.y = stride * 0.08;
      spine.rotation.x = 0.06;
      spine.rotation.z = -stride * 0.03;

      legL.hip.rotation.set(stride * 0.48, 0, -0.02);
      legR.hip.rotation.set(-stride * 0.48, 0, 0.02);
      legL.knee.rotation.x = 0.08 + liftL * 0.42;
      legR.knee.rotation.x = 0.08 + liftR * 0.42;

      armL.shoulder.rotation.set(-stride * 0.42, 0, -0.12);
      armL.elbow.rotation.x = -0.32 - Math.max(0, stride) * 0.2;
      armR.shoulder.rotation.set(stride * 0.24 - 0.16, 0, 0.14);
      armR.elbow.rotation.x = -0.58;

      neck.rotation.y = lookYaw * 0.4;
      head.rotation.x = -0.05;
      return;
    }

    // Reset legs smoothly to stable stance for non-walking poses
    legL.hip.rotation.set(-0.04, 0, -0.02);
    legR.hip.rotation.set(0.04, 0, 0.02);
    legL.knee.rotation.x = 0.05;
    legR.knee.rotation.x = 0.02;

    if (mode === 'press') {
      const tap = Math.sin(time * 5.6) * 0.06;
      pelvis.position.y = 0.935;
      pelvis.rotation.y = 0;
      spine.rotation.x = 0.12;
      spine.rotation.z = 0;

      // Left arm reaches forward cleanly onto the control pedestal keypad & taps
      armL.shoulder.rotation.set(-1.32 + tap, 0, -0.1);
      armL.elbow.rotation.x = -0.26 - tap * 0.8;

      // Right arm holds diagnostic tablet / RFID card near torso
      armR.shoulder.rotation.set(-0.55, 0, 0.16);
      armR.elbow.rotation.x = -0.82;

      neck.rotation.y = lookYaw * 0.2;
      head.rotation.x = 0.18;
      return;
    }

    if (mode === 'gesture') {
      const wave = Math.sin(time * 3.8) * 0.12;
      pelvis.position.y = 0.94 + Math.sin(time * 2.0) * 0.008;
      pelvis.rotation.y = 0.04;
      spine.rotation.x = 0.02;
      spine.rotation.z = -0.03;

      // Left arm extended warmly directing driver into / out of parking bay
      armL.shoulder.rotation.set(-1.12 + wave * 0.5, 0, -0.58 + wave);
      armL.elbow.rotation.x = -0.24;

      armR.shoulder.rotation.set(-0.48, 0, 0.16);
      armR.elbow.rotation.x = -0.78;

      neck.rotation.y = lookYaw;
      head.rotation.x = -0.06;
      return;
    }

    if (mode === 'watch') {
      pelvis.position.y = 0.94 + Math.sin(time * 1.8) * 0.008;
      pelvis.rotation.y = Math.sin(time * 0.5) * 0.04;
      spine.rotation.x = 0.02 + Math.sin(time * 1.8) * 0.012;
      spine.rotation.z = 0;

      // Hands clearly away from machinery behind the safety line
      armL.shoulder.rotation.set(-0.14, 0, -0.16);
      armL.elbow.rotation.x = -0.45;
      armR.shoulder.rotation.set(-0.56, 0, 0.16);
      armR.elbow.rotation.x = -0.82;

      neck.rotation.y = lookYaw + Math.sin(time * 0.9) * 0.14;
      head.rotation.x = -0.22;
      return;
    }

    update(time);
  };

  update(0);

  return {
    group,
    update,
    setPose,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
