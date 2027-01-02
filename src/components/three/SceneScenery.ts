import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import type { SceneMaterialLibrary } from './materials';
import { SUN_DIRECTION } from './SceneLighting';
import { buildRiggedCharacter, type CharacterPoseMode } from './RiggedCharacter';
import type { SystemId } from './types';

export interface SceneSceneryHandle {
  group: THREE.Group;
  update: (time: number) => void;
  updateOperator: (kind: SystemId, progress: number, time: number) => void;
  dispose: () => void;
}

/**
 * Custom GLSL Parallax Interior Mapping material tuned for natural DAYLIGHT glass facades.
 * Shows recessed interior rooms behind reflective daytime architectural windows.
 */
function createInteriorMappingMaterial(
  roomsX: number,
  roomsY: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uRooms: { value: new THREE.Vector2(roomsX, roomsY) },
      uFogColor: { value: new THREE.Color(0xc8daea) },
      uFogDensity: { value: 0.011 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vObjPos;
      varying vec3 vObjCam;
      void main() {
        vUv = uv;
        vObjPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vObjCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec2 uRooms;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vObjPos;
      varying vec3 vObjCam;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec2 gridUv = vUv * uRooms;
        vec2 cellId = floor(gridUv);
        vec2 f = fract(gridUv);

        // Light architectural precast concrete window mullion frame
        float frameMask = step(0.11, f.x) * step(f.x, 0.89) * step(0.14, f.y) * step(f.y, 0.86);
        vec3 concreteWall = vec3(0.68, 0.69, 0.7);

        if (frameMask < 0.5) {
          gl_FragColor = vec4(concreteWall, 1.0);
        } else {
          float rnd = hash(cellId + vec2(3.1, 7.7));
          vec2 local = (f - vec2(0.11, 0.14)) / vec2(0.78, 0.72);
          local = local * 2.0 - 1.0;
          vec3 viewDir = normalize(vObjPos - vObjCam);

          vec2 backUv = clamp(local * 0.5 + 0.5 + viewDir.xy * 0.2 * 0.65, 0.0, 1.0);
          float depthShade = (0.38 + 0.42 * smoothstep(0.0, 0.85, backUv.y)) * (0.78 + 0.22 * rnd);
          vec3 interiorColor = vec3(0.24, 0.30, 0.36) * depthShade;

          // Subtle daytime sky reflection across exterior glass
          vec3 skyRefl = mix(vec3(0.68, 0.78, 0.88), vec3(0.45, 0.62, 0.8), clamp(backUv.y, 0.0, 1.0));
          vec3 finalGlass = mix(interiorColor, skyRefl, 0.48);

          // Occasional warm interior ceiling tone
          if (rnd > 0.72) {
            finalGlass += vec3(0.08, 0.06, 0.02);
          }
          gl_FragColor = vec4(finalGlass, 1.0);
        }

        float dist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uFogColor, clamp(fogFactor, 0.0, 1.0));
      }
    `,
  });
}

/**
 * Clean Daytime architectural environment (zero rain, zero puddles):
 * - Natural crisp blue sky dome with soft horizon & warm sun halo
 * - Daylight parallax interior-mapped cityscape fading gently into sky haze
 * - Subtle polished planar reflection beneath courtyard paving
 * - Landscaped concrete planters with sunlit trees
 * - Animated RiggedCharacter site engineer standing on the approach apron
 */
export function buildSceneScenery(
  mats: SceneMaterialLibrary,
  enablePlanarReflection: boolean,
  isSoftwareGl: boolean
): SceneSceneryHandle {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // 1. Clean Natural Daylight Sky Dome
  const skyGeo = track(new THREE.SphereGeometry(88, 40, 24));
  const skyMat = track(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uSunDir: { value: SUN_DIRECTION.clone() },
        uHorizon: { value: new THREE.Color(0xc8daea) },
        uMid: { value: new THREE.Color(0x7ca7d4) },
        uZenith: { value: new THREE.Color(0x4174a8) },
        uSunColor: { value: new THREE.Color(0xfff3d4) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vDir = normalize(wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uSunDir;
        uniform vec3 uHorizon;
        uniform vec3 uMid;
        uniform vec3 uZenith;
        uniform vec3 uSunColor;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float h = clamp(d.y, 0.0, 1.0);
          vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.34, h));
          sky = mix(sky, uZenith, smoothstep(0.28, 0.9, h));

          float sunAmt = max(dot(d, normalize(uSunDir)), 0.0);
          sky += uSunColor * pow(sunAmt, 16.0) * 0.22;
          sky += vec3(1.0, 0.98, 0.92) * pow(sunAmt, 240.0) * 0.72;

          if (d.y < 0.0) {
            sky = mix(uHorizon, vec3(0.55, 0.56, 0.58), smoothstep(0.0, -0.3, d.y));
          }
          gl_FragColor = vec4(sky, 1.0);
        }
      `,
    })
  );
  group.add(new THREE.Mesh(skyGeo, skyMat));

  // 2. Subtle Planar Reflection underneath crisp semi-transparent architectural plaza paving
  if (enablePlanarReflection && !isSoftwareGl) {
    const mirrorGeo = track(new THREE.PlaneGeometry(58, 58));
    const reflector = new Reflector(mirrorGeo, {
      clipBias: 0.004,
      textureWidth: 512,
      textureHeight: 512,
      color: 0x9aa2aa,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.y = -0.028;
    group.add(reflector);
    disposables.push(reflector);
  }

  // 3. Daylight Cityscape with GLSL Parallax Interior Mapping windows
  const skylineData: [number, number, number, number, number, number, number][] = [
    [-22, -25, 6.8, 16, 5.2, 4, 9],
    [-12, -29, 8.6, 26, 6.2, 5, 14],
    [-1.5, -28, 7.2, 19, 5.6, 4, 11],
    [9, -31, 9.8, 30, 7.0, 6, 16],
    [20, -26, 7.6, 21, 5.6, 4, 11],
    [29, -20, 6.6, 14, 5.8, 4, 8],
    [-28, -14, 6.4, 17, 6.0, 4, 9],
    [28, -3, 6.5, 15, 6.8, 4, 8],
    [-27, 4, 6.8, 12, 6.8, 4, 7],
  ];

  skylineData.forEach(([x, z, w, h, d, rx, ry]) => {
    const bGeo = track(new THREE.BoxGeometry(w, h, d));
    const bMat = track(createInteriorMappingMaterial(rx, ry));
    const b = new THREE.Mesh(bGeo, bMat);
    b.position.set(x, h / 2 - 0.1, z);
    group.add(b);

    const roofGeo = track(new THREE.BoxGeometry(w + 0.35, 0.38, d + 0.35));
    const roof = new THREE.Mesh(roofGeo, mats.concreteDark);
    roof.position.set(x, h, z);
    group.add(roof);
  });

  // 4. Perimeter concrete privacy wall & coping
  const rearWallGeo = track(new THREE.BoxGeometry(26, 2.2, 0.45));
  const rearWall = new THREE.Mesh(rearWallGeo, mats.concreteDark);
  rearWall.position.set(0, 1.05, -7.8);
  rearWall.castShadow = true;
  rearWall.receiveShadow = true;
  group.add(rearWall);

  const copingGeo = track(new THREE.BoxGeometry(26.2, 0.14, 0.62));
  const coping = new THREE.Mesh(copingGeo, mats.concrete);
  coping.position.set(0, 2.2, -7.8);
  group.add(coping);

  // 5. Architectural Daytime Street Lamp Posts (clean unlit glass during daytime)
  const lampPosts: [number, number][] = [
    [-8.4, 5.2],
    [8.4, 5.2],
  ];
  const poleGeo = track(new THREE.CylinderGeometry(0.08, 0.11, 7.2, 16));
  const armGeo = track(new THREE.BoxGeometry(1.4, 0.09, 0.14));
  const headGeo = track(new THREE.BoxGeometry(0.65, 0.08, 0.28));

  lampPosts.forEach(([lx, lz]) => {
    const post = new THREE.Mesh(poleGeo, mats.steelDark);
    post.position.set(lx, 3.6, lz);
    post.castShadow = true;
    group.add(post);

    const dir = lx < 0 ? 1 : -1;
    const arm = new THREE.Mesh(armGeo, mats.steelDark);
    arm.position.set(lx + dir * 0.65, 7.18, lz);
    group.add(arm);

    const fixture = new THREE.Mesh(headGeo, mats.steelBrushed);
    fixture.position.set(lx + dir * 1.15, 7.1, lz);
    group.add(fixture);
  });

  // 6. Landscaped concrete planters & sunlit green trees framing the site
  const treeCoords: [number, number, number][] = [
    [-9.4, -5.8, 1.1],
    [9.4, -5.6, 1.0],
    [-11.2, 4.2, 0.92],
    [11.0, 4.4, 1.05],
  ];
  treeCoords.forEach(([tx, tz, sc]) => {
    const planter = new THREE.Group();
    planter.position.set(tx, 0, tz);

    const pot = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.5, 0.48, 1.5)),
      mats.concreteDark
    );
    pot.position.y = 0.24;
    pot.castShadow = true;
    pot.receiveShadow = true;

    const soil = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.28, 0.08, 1.28)),
      mats.trunk
    );
    soil.position.y = 0.47;

    const trunkMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.08, 0.13, 1.4, 16)),
      mats.trunk
    );
    trunkMesh.position.y = 1.15;
    trunkMesh.castShadow = true;

    const crownA = new THREE.Mesh(
      track(new THREE.DodecahedronGeometry(0.85, 2)),
      mats.foliage
    );
    crownA.position.set(0, 2.15, 0);
    crownA.scale.set(1.05, 1.22, 1.05);
    crownA.castShadow = true;

    const crownB = new THREE.Mesh(
      track(new THREE.DodecahedronGeometry(0.58, 2)),
      mats.foliage
    );
    crownB.position.set(0.45, 1.85, 0.25);
    crownB.castShadow = true;

    planter.add(pot, soil, trunkMesh, crownA, crownB);
    planter.scale.setScalar(sc);
    group.add(planter);
  });

  // 7. Architectural driveway bollards (subtle brushed lens in daylight)
  const bollardPositions: [number, number][] = [
    [-7.2, 5.2],
    [-3.0, 5.2],
    [3.0, 5.2],
    [7.2, 5.2],
    [-7.4, -5.2],
    [7.4, -5.2],
  ];
  const postBGeo = track(new THREE.CylinderGeometry(0.075, 0.09, 0.78, 18));
  const lampBGeo = track(new THREE.CylinderGeometry(0.068, 0.068, 0.16, 18));
  const capBGeo = track(new THREE.CylinderGeometry(0.11, 0.095, 0.055, 18));

  bollardPositions.forEach(([bx, bz]) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(bx, 0, bz);
    const post = new THREE.Mesh(postBGeo, mats.steelDark);
    post.position.y = 0.39;
    post.castShadow = true;
    const lens = new THREE.Mesh(lampBGeo, mats.bollardGlow);
    lens.position.y = 0.84;
    const cap = new THREE.Mesh(capBGeo, mats.steelDark);
    cap.position.y = 0.94;
    bGroup.add(post, lens, cap);
    group.add(bGroup);
  });

  // 8. Crisp driveway lane dashes
  const dashGeo = track(new THREE.PlaneGeometry(1.15, 0.12));
  dashGeo.rotateX(-Math.PI / 2);
  for (let i = -2; i <= 2; i++) {
    const dash = new THREE.Mesh(dashGeo, mats.concrete);
    dash.position.set(i * 2.4, 0.012, 6.4);
    group.add(dash);
  }

  // 9. Operator Control Pedestal Kiosk + Yellow Stand-Clear Safety Zone
  const pedestalGroup = new THREE.Group();
  const pedX = -4.55;
  const pedZ = 4.2;
  pedestalGroup.position.set(pedX, 0, pedZ);
  group.add(pedestalGroup);

  const pedBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.46, 0.08, 0.46)),
    mats.steelDark
  );
  pedBase.position.y = 0.04;
  pedBase.castShadow = true;
  pedBase.receiveShadow = true;
  pedestalGroup.add(pedBase);

  const pedPost = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 1.18, 0.14)),
    mats.steelBrushed
  );
  pedPost.position.y = 0.65;
  pedPost.castShadow = true;
  pedestalGroup.add(pedPost);

  // Angled weatherproof control head facing the operator (-X)
  const pedHead = new THREE.Group();
  pedHead.position.set(-0.04, 1.24, 0);
  pedHead.rotation.z = 0.36;
  pedestalGroup.add(pedHead);

  const headBox = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.28, 0.34, 0.36)),
    mats.steelDark
  );
  headBox.castShadow = true;
  pedHead.add(headBox);

  const keypadScreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      metalness: 0.2,
    })
  );
  const keypadScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.22, 0.16)),
    keypadScreenMat
  );
  keypadScreen.position.set(-0.145, 0.05, 0);
  keypadScreen.rotation.y = -Math.PI / 2;
  pedHead.add(keypadScreen);

  // Red emergency stop mushroom button
  const eStopMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.35,
      metalness: 0.1,
    })
  );
  const eStop = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.036, 0.028, 0.04, 16)),
    eStopMat
  );
  eStop.rotation.z = Math.PI / 2;
  eStop.position.set(-0.155, -0.09, -0.08);
  pedHead.add(eStop);

  // Green start / hold-to-run button
  const startBtnMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    })
  );
  const startBtn = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 16)),
    startBtnMat
  );
  startBtn.rotation.z = Math.PI / 2;
  startBtn.position.set(-0.155, -0.09, 0.06);
  pedHead.add(startBtn);

  // Top status beacon lamp (Green = safe/drive, Blue = card/key, Amber = operating/stand clear)
  const beaconMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      toneMapped: false,
    })
  );
  const beacon = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.055, 0.065, 0.14, 18)),
    beaconMat
  );
  beacon.position.set(0, 1.54, 0);
  pedestalGroup.add(beacon);

  // High-visibility painted safety floor zone beside pedestal
  const safeBorderMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfccc00,
      transparent: true,
      opacity: 0.85,
    })
  );
  const safeZone = new THREE.Group();
  safeZone.position.set(-5.95, 0.015, 4.2);
  group.add(safeZone);

  const edgeLong = track(new THREE.PlaneGeometry(1.12, 0.065));
  edgeLong.rotateX(-Math.PI / 2);
  const edgeShort = track(new THREE.PlaneGeometry(0.065, 1.12));
  edgeShort.rotateX(-Math.PI / 2);

  const eTop = new THREE.Mesh(edgeLong, safeBorderMat);
  eTop.position.z = -0.53;
  const eBot = new THREE.Mesh(edgeLong, safeBorderMat);
  eBot.position.z = 0.53;
  const eLeft = new THREE.Mesh(edgeShort, safeBorderMat);
  eLeft.position.x = -0.53;
  const eRight = new THREE.Mesh(edgeShort, safeBorderMat);
  eRight.position.x = 0.53;
  safeZone.add(eTop, eBot, eLeft, eRight);

  // 10. Articulated Rigged Human Operator / Driver Guide
  const engineer = buildRiggedCharacter(mats);
  engineer.group.position.set(-5.95, 0, 4.2);
  engineer.group.rotation.y = Math.PI * 0.5;
  group.add(engineer.group);

  // Helper: smooth interpolation between two values
  const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t));
  const smoothstep = (edge0: number, edge1: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };

  const BEACON_GREEN = new THREE.Color(0x22c55e);
  const BEACON_AMBER = new THREE.Color(0xf59e0b);
  const BEACON_BLUE = new THREE.Color(0x38bdf8);

  const update = (time: number) => {
    engineer.update(time);
  };

  const updateOperator = (kind: SystemId, progress: number, time: number) => {
    const p = Math.max(0, Math.min(1, progress));
    const safeX = -5.95;
    const keypadX = -5.18;
    const frontZ = 4.2;

    let posX = safeX;
    let posZ = frontZ;
    let yaw = Math.PI * 0.52;
    let mode: CharacterPoseMode = 'watch';
    let lookYaw = 0;
    let beaconColor = BEACON_GREEN;
    let walkPhase = 0;

    if (kind === 'stackpark') {
      if (p < 0.13) {
        // Walks from safety zone toward control pedestal
        const t = smoothstep(0.02, 0.12, p);
        posX = lerp(safeX, keypadX, t);
        yaw = Math.PI * 0.5;
        mode = t > 0.04 && t < 0.96 ? 'walk' : 'idle';
        walkPhase = t * Math.PI * 2.5;
        beaconColor = BEACON_GREEN;
      } else if (p < 0.30) {
        // Lower car drives clear: gestures driver safely out
        posX = keypadX;
        yaw = Math.PI * 0.65;
        mode = 'gesture';
        lookYaw = -0.35;
        beaconColor = BEACON_GREEN;
      } else if (p < 0.47) {
        // Holds button on pedestal to lower upper deck
        posX = keypadX;
        yaw = Math.PI * 0.5;
        mode = 'press';
        beaconColor = BEACON_AMBER;
      } else if (p < 0.68) {
        // Upper car drives out & back: waves driver clear
        posX = lerp(keypadX, safeX, smoothstep(0.47, 0.53, p));
        yaw = Math.PI * 0.68;
        mode = p < 0.53 ? 'walk' : 'gesture';
        walkPhase = smoothstep(0.47, 0.53, p) * Math.PI * 2.2;
        lookYaw = -0.3;
        beaconColor = BEACON_GREEN;
      } else if (p < 0.83) {
        // Steps back to pedestal & holds button to raise deck
        const t = smoothstep(0.68, 0.72, p);
        posX = lerp(safeX, keypadX, t);
        yaw = Math.PI * 0.5;
        mode = t < 0.98 ? 'walk' : 'press';
        walkPhase = t * Math.PI * 2.2;
        beaconColor = BEACON_AMBER;
      } else {
        // Steps back to safety zone while lower car parks back underneath
        const t = smoothstep(0.83, 0.90, p);
        posX = lerp(keypadX, safeX, t);
        yaw = t < 0.95 ? -Math.PI * 0.5 : Math.PI * 0.65;
        mode = t < 0.95 ? 'walk' : 'gesture';
        walkPhase = t * Math.PI * 2.2;
        lookYaw = -0.25;
        beaconColor = BEACON_GREEN;
      }
    } else if (kind === 'gridpark') {
      if (p < 0.10) {
        const t = smoothstep(0.01, 0.09, p);
        posX = lerp(safeX, keypadX, t);
        yaw = Math.PI * 0.5;
        mode = t > 0.04 && t < 0.96 ? 'walk' : 'idle';
        walkPhase = t * Math.PI * 2.4;
        beaconColor = BEACON_GREEN;
      } else if (p < 0.18) {
        // Taps bay number on keypad
        posX = keypadX;
        yaw = Math.PI * 0.5;
        mode = 'press';
        beaconColor = BEACON_BLUE;
      } else if (p < 0.46) {
        // Steps clear to yellow safety zone while shuttle shifts & deck lowers
        const t = smoothstep(0.18, 0.25, p);
        posX = lerp(keypadX, safeX, t);
        yaw = t < 0.95 ? -Math.PI * 0.5 : Math.PI * 0.65;
        mode = t < 0.95 ? 'walk' : 'watch';
        walkPhase = t * Math.PI * 2.2;
        lookYaw = -0.28;
        beaconColor = BEACON_AMBER;
      } else if (p < 0.68) {
        // Safe to drive out/in — gestures driver straight off ground bay
        posX = safeX;
        yaw = Math.PI * 0.72;
        mode = 'gesture';
        lookYaw = -0.2;
        beaconColor = BEACON_GREEN;
      } else {
        // Watches matrix return home from safe zone
        posX = safeX;
        yaw = Math.PI * 0.65;
        mode = 'watch';
        lookYaw = -0.25;
        beaconColor = BEACON_AMBER;
      }
    } else {
      // ParkingTower
      if (p < 0.13) {
        // Guides driver into ground hoist bay
        posX = safeX;
        yaw = Math.PI * 0.68;
        mode = 'gesture';
        lookYaw = -0.25;
        beaconColor = BEACON_GREEN;
      } else if (p < 0.22) {
        // Walks to RFID kiosk and taps card to store car
        const t = smoothstep(0.13, 0.17, p);
        posX = lerp(safeX, keypadX, t);
        yaw = Math.PI * 0.5;
        mode = t < 0.95 ? 'walk' : 'press';
        walkPhase = t * Math.PI * 2.2;
        beaconColor = BEACON_BLUE;
      } else if (p < 0.56) {
        // Steps back behind safety line watching automated lift store vehicle
        const t = smoothstep(0.22, 0.28, p);
        posX = lerp(keypadX, safeX, t);
        yaw = t < 0.95 ? -Math.PI * 0.5 : Math.PI * 0.62;
        mode = t < 0.95 ? 'walk' : 'watch';
        walkPhase = t * Math.PI * 2.2;
        lookYaw = -0.35;
        beaconColor = BEACON_AMBER;
      } else if (p < 0.68) {
        // Walks back to kiosk & taps card to retrieve vehicle
        const t = smoothstep(0.56, 0.61, p);
        posX = lerp(safeX, keypadX, t);
        yaw = Math.PI * 0.5;
        mode = t < 0.95 ? 'walk' : 'press';
        walkPhase = t * Math.PI * 2.2;
        beaconColor = BEACON_BLUE;
      } else if (p < 0.89) {
        // Stands safely behind yellow zone watching lift descend
        const t = smoothstep(0.68, 0.74, p);
        posX = lerp(keypadX, safeX, t);
        yaw = t < 0.95 ? -Math.PI * 0.5 : Math.PI * 0.62;
        mode = t < 0.95 ? 'walk' : 'watch';
        walkPhase = t * Math.PI * 2.2;
        lookYaw = -0.35;
        beaconColor = BEACON_AMBER;
      } else {
        // Car ready — gestures driver safely away
        posX = safeX;
        yaw = Math.PI * 0.7;
        mode = 'gesture';
        lookYaw = -0.2;
        beaconColor = BEACON_GREEN;
      }
    }

    engineer.group.position.set(posX, 0, posZ);
    engineer.group.rotation.y = yaw;
    engineer.setPose(mode, time, { lookYaw, walkPhase });

    beaconMat.color.copy(beaconColor);
    beaconMat.emissive.copy(beaconColor);
    beaconMat.emissiveIntensity = mode === 'press' ? 2.1 : 1.4;
    keypadScreenMat.emissive.copy(mode === 'press' ? BEACON_BLUE : beaconColor);
    keypadScreenMat.emissiveIntensity = mode === 'press' ? 1.35 : 0.65;
  };

  updateOperator('stackpark', 0, 0);

  return {
    group,
    update,
    updateOperator,
    dispose: () => {
      engineer.dispose();
      disposables.forEach((d) => {
        if (typeof d.dispose === 'function') d.dispose();
      });
    },
  };
}
