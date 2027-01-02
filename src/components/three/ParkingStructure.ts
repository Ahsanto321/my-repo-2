import * as THREE from 'three';
import type { SceneMaterialLibrary } from './materials';
import {
  buildAnchorBolts,
  buildCrossBracing,
  buildFoundationPlinth,
  buildHColumn,
} from './StructuralFrame';
import { buildPlatformAssembly } from './PlatformAssembly';
import {
  buildHydraulicCylinder,
  buildLiftGuideTracks,
  buildTransferRails,
} from './MechanicalAssembly';
import { buildVehicleModel } from './VehicleModel';
import type {
  AnnotationSpec,
  CameraPreset,
  CameraPresetId,
  GridParkRig,
  ParkingRig,
  ParkingTowerRig,
  StackParkRig,
  SystemId,
  TimelinePhase,
} from './types';

function addGroundAndShadow(
  root: THREE.Group,
  mats: SceneMaterialLibrary,
  shadowWidth: number,
  shadowDepth: number,
  groundSize = 46
): void {
  const groundGeo = new THREE.PlaneGeometry(groundSize, groundSize);
  groundGeo.setAttribute('uv1', groundGeo.attributes.uv);
  const ground = new THREE.Mesh(groundGeo, mats.ground);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.004;
  ground.receiveShadow = true;
  root.add(ground);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(shadowWidth, shadowDepth),
    mats.contactShadow
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.008;
  root.add(shadowPlane);
}

/**
 * StackPark: Dependent two-level hydraulic lift for 2 vehicles inside one ground bay.
 */
export function buildStackParkRig(mats: SceneMaterialLibrary): StackParkRig {
  const root = new THREE.Group();
  addGroundAndShadow(root, mats, 9.2, 6.2);

  // Foundation plinth (top surface y = 0.2)
  const plinth = buildFoundationPlinth(5.8, 3.6, mats);
  root.add(plinth);

  // Subtle ground tire runner strips on plinth
  const guideGeo = new THREE.BoxGeometry(3.8, 0.015, 0.28);
  [-0.56, 0.56].forEach((gz) => {
    const strip = new THREE.Mesh(guideGeo, mats.steelDark);
    strip.position.set(0, 0.208, gz);
    strip.receiveShadow = true;
    root.add(strip);
  });

  // 4 H-beam structural columns
  const colPositions: [number, number][] = [
    [-2.18, -1.24],
    [2.18, -1.24],
    [-2.18, 1.24],
    [2.18, 1.24],
  ];
  colPositions.forEach(([x, z]) => {
    const col = buildHColumn(4.55, mats);
    col.position.set(x, 0.2, z);
    root.add(col);
  });
  root.add(buildAnchorBolts(colPositions, 0.2, mats));

  // Overhead longitudinal tie beams & rear cross-bracing
  const sideBeamGeo = new THREE.BoxGeometry(4.6, 0.22, 0.22);
  [-1.24, 1.24].forEach((bz) => {
    const beam = new THREE.Mesh(sideBeamGeo, mats.steelDark);
    beam.position.set(0, 4.72, bz);
    beam.castShadow = true;
    root.add(beam);
  });
  const endBeamGeo = new THREE.BoxGeometry(0.22, 0.22, 2.7);
  [-2.18, 2.18].forEach((bx) => {
    const beam = new THREE.Mesh(endBeamGeo, mats.steelDark);
    beam.position.set(bx, 4.72, 0);
    beam.castShadow = true;
    root.add(beam);
  });
  const rearBrace = buildCrossBracing(4.2, 4.2, mats);
  rearBrace.position.set(0, 2.4, -1.28);
  root.add(rearBrace);

  // Tangent gold fascia signage strip on front top beam
  const topTrim = new THREE.Mesh(
    new THREE.BoxGeometry(4.64, 0.075, 0.05),
    mats.goldDeck
  );
  topTrim.position.set(0, 4.72, 1.37);
  root.add(topTrim);

  // Upper lifting deck (starts raised at y = 2.15)
  const upperDeck = buildPlatformAssembly(mats, {
    width: 3.92,
    depth: 2.08,
    accent: true,
    includeRails: true,
  });
  upperDeck.position.set(0, 2.15, 0);

  // Side lifting lug brackets meeting hydraulic rods at x = ±1.84, z = ±1.14
  const lugGeo = new THREE.BoxGeometry(0.32, 0.16, 0.24);
  [
    [-1.84, -1.14],
    [1.84, -1.14],
    [-1.84, 1.14],
    [1.84, 1.14],
  ].forEach(([lx, lz]) => {
    const lug = new THREE.Mesh(lugGeo, mats.steelDark);
    lug.position.set(lx, 0.06, lz);
    upperDeck.add(lug);
  });

  // Upper vehicle mounted inside upperDeck (top deck contact y = 0.14)
  const upperCar = buildVehicleModel(mats, { finish: 'light', scale: 0.96 });
  upperCar.group.position.set(0, 0.14, 0);
  upperDeck.add(upperCar.group);
  root.add(upperDeck);

  // Lower vehicle rests on foundation plinth y = 0.2
  const lowerCar = buildVehicleModel(mats, { finish: 'dark', scale: 0.96 });
  lowerCar.group.position.set(0, 0.2, 0);
  root.add(lowerCar.group);

  // 4 telescoping hydraulic cylinders anchored inside column perimeter
  const hydCoords: [number, number][] = [
    [-1.84, -1.14],
    [1.84, -1.14],
    [-1.84, 1.14],
    [1.84, 1.14],
  ];
  const hydraulics = hydCoords.map(([hx, hz]) => {
    const cyl = buildHydraulicCylinder(hx, hz, 0.2, 0.85, mats);
    cyl.setTopY(2.21);
    root.add(cyl.group);
    return cyl;
  });

  // Flush concrete staging apron (top y = 0.2 matching plinth) so exiting cars roll with zero floating gap
  const stagingPad = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.2, 3.2),
    mats.concreteDark
  );
  stagingPad.position.set(6.3, 0.1, 0);
  stagingPad.receiveShadow = true;
  root.add(stagingPad);

  const annotations: AnnotationSpec[] = [
    {
      id: 'frame',
      label: 'Structural H-Columns',
      detail: 'Four bolted steel H-beam posts transfer elevated deck load directly to the reinforced concrete slab.',
      anchor: [-2.18, 3.9, 1.24],
      attachTo: 'root',
    },
    {
      id: 'deck',
      label: 'Upper Lifting Deck',
      detail: 'Beveled steel platform with tire runner tracks, curb guards, and front wheel-stop chocks.',
      anchor: [0.4, 0.35, 1.08],
      attachTo: 'primaryDeck',
    },
    {
      id: 'hydraulics',
      label: 'Hydraulic Cylinders',
      detail: 'Synchronised vertical telescoping rams raise and lower the upper carrier with balanced load distribution.',
      anchor: [1.84, 1.45, 1.18],
      attachTo: 'root',
    },
    {
      id: 'bay',
      label: 'Dependent Ground Bay',
      detail: 'Lower vehicle exits first before the upper deck lowers to ground level for retrieval.',
      anchor: [1.3, 0.85, 0],
      attachTo: 'root',
    },
  ];

  const cameraPresets: Record<CameraPresetId, CameraPreset> = {
    isometric: {
      id: 'isometric',
      label: 'Isometric',
      position: [9.4, 5.2, 10.6],
      target: [0, 1.85, 0],
    },
    front: {
      id: 'front',
      label: 'Front',
      position: [0, 2.8, 12.6],
      target: [0, 2.0, 0],
    },
    side: {
      id: 'side',
      label: 'Side',
      position: [13.2, 3.0, 0.2],
      target: [0, 1.9, 0],
    },
    top: {
      id: 'top',
      label: 'Top',
      position: [0.2, 13.8, 3.0],
      target: [0, 1.2, 0],
    },
    detail: {
      id: 'detail',
      label: 'Hydraulic Detail',
      position: [5.4, 2.8, 5.2],
      target: [1.5, 1.6, 0.7],
    },
  };

  const phases: TimelinePhase[] = [
    {
      id: 'parked',
      label: 'Two-Level Stowed',
      description: 'Both vehicles occupy a single ground footprint with the upper deck elevated clear.',
      start: 0,
      end: 0.14,
    },
    {
      id: 'lower-exit',
      label: 'Lower Bay Egress',
      description: 'The ground-level vehicle rolls clear of the footprint so the upper carrier can descend.',
      start: 0.14,
      end: 0.3,
    },
    {
      id: 'descend',
      label: 'Deck Lowering',
      description: 'Telescoping cylinders retract smoothly, bringing the upper deck flush with entry height.',
      start: 0.3,
      end: 0.48,
    },
    {
      id: 'upper-exit',
      label: 'Upper Vehicle Cycle',
      description: 'With the platform grounded, the upper vehicle drives off and back onto the tire tracks.',
      start: 0.48,
      end: 0.68,
    },
    {
      id: 'ascend',
      label: 'Platform Elevation',
      description: 'The hydraulic rams extend evenly to restore full clearance over the lower bay.',
      start: 0.68,
      end: 0.84,
    },
    {
      id: 'lower-return',
      label: 'Ground Bay Reload',
      description: 'The lower vehicle returns beneath the suspended platform to complete the cycle.',
      start: 0.84,
      end: 1.0,
    },
  ];

  return {
    kind: 'stackpark',
    root,
    upperDeck,
    upperCar,
    lowerCar,
    hydraulics,
    annotations,
    cameraPresets,
    phases,
  };
}

/**
 * GridPark: 3-wide × 2-level semi-automated puzzle parking matrix (5 vehicles, 1 shuffling gap).
 */
export function buildGridParkRig(mats: SceneMaterialLibrary): GridParkRig {
  const root = new THREE.Group();
  addGroundAndShadow(root, mats, 14.4, 8.2, 54);

  // Foundation plinth (top y = 0.2)
  const plinth = buildFoundationPlinth(10.2, 4.4, mats);
  root.add(plinth);

  // Twin floor transfer rails spanning all 3 lower bays along X
  const rails = buildTransferRails(9.0, 1.8, 0.2, mats);
  root.add(rails);

  // Luminous gold guide overlay highlighting active rail track between Left (-3) and Center (0)
  const railHighlight = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.25),
    mats.goldHighlight.clone()
  );
  railHighlight.rotation.x = -Math.PI / 2;
  railHighlight.position.set(-1.5, 0.214, 0);
  (railHighlight.material as THREE.MeshBasicMaterial).opacity = 0.0;
  root.add(railHighlight);

  // 8 structural columns defining 3 bays centered at x = -3.0, 0, +3.0
  const bayXs = [-4.5, -1.5, 1.5, 4.5];
  const colPositions: [number, number][] = [];
  bayXs.forEach((bx) => {
    colPositions.push([bx, -1.72], [bx, 1.72]);
  });
  colPositions.forEach(([x, z]) => {
    const col = buildHColumn(4.5, mats);
    col.position.set(x, 0.2, z);
    root.add(col);
  });
  root.add(buildAnchorBolts(colPositions, 0.2, mats));

  // Overhead longitudinal beams & gold fascia header
  const topBeamGeo = new THREE.BoxGeometry(9.35, 0.24, 0.24);
  [-1.72, 1.72].forEach((bz) => {
    const beam = new THREE.Mesh(topBeamGeo, mats.steelDark);
    beam.position.set(0, 4.66, bz);
    beam.castShadow = true;
    root.add(beam);
  });
  const fascia = new THREE.Mesh(
    new THREE.BoxGeometry(9.38, 0.08, 0.05),
    mats.goldDeck
  );
  fascia.position.set(0, 4.66, 1.86);
  root.add(fascia);

  // Rear structural cross-bracing on outer bays
  [-3.0, 3.0].forEach((cx) => {
    const brace = buildCrossBracing(2.7, 4.0, mats);
    brace.position.set(cx, 2.35, -1.75);
    root.add(brace);
  });

  // Helper to mount car facing +Z (toward driveway apron)
  const addBayCar = (
    parent: THREE.Object3D,
    finish: 'dark' | 'light' | 'muted',
    yOffset = 0.14
  ) => {
    const car = buildVehicleModel(mats, { finish, scale: 0.85 });
    car.group.rotation.y = -Math.PI / 2;
    car.group.position.set(0, yOffset, 0);
    parent.add(car.group);
    return car;
  };

  // --- UPPER LEVEL (y = 2.24) ---
  // Left upper static bay
  const upperLeft = buildPlatformAssembly(mats, {
    width: 2.38,
    depth: 3.05,
    accent: false,
    includeRails: true,
  });
  upperLeft.position.set(-3.0, 2.24, 0);
  addBayCar(upperLeft, 'muted');
  root.add(upperLeft);

  // Center upper ACTIVE vertical deck (gold accent)
  const upperCenterDeck = buildPlatformAssembly(mats, {
    width: 2.38,
    depth: 3.05,
    accent: true,
    includeRails: true,
  });
  upperCenterDeck.position.set(0, 2.24, 0);
  const upperCenterCar = addBayCar(upperCenterDeck, 'light');
  root.add(upperCenterDeck);

  // Right upper static bay
  const upperRight = buildPlatformAssembly(mats, {
    width: 2.38,
    depth: 3.05,
    accent: false,
    includeRails: true,
  });
  upperRight.position.set(3.0, 2.24, 0);
  addBayCar(upperRight, 'dark');
  root.add(upperRight);

  // --- LOWER LEVEL (y = 0.28) ---
  // Center lower ACTIVE horizontal shuttle deck (slides between x = 0 and x = -3.0)
  const lowerShuttleDeck = buildPlatformAssembly(mats, {
    width: 2.38,
    depth: 3.05,
    accent: false,
    includeRails: true,
  });
  lowerShuttleDeck.position.set(0, 0.28, 0);
  // Subtle rail bogie wheels beneath shuttle
  const bogieGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.16, 14);
  bogieGeo.rotateX(Math.PI / 2);
  [
    [-0.9, -0.9],
    [0.9, -0.9],
    [-0.9, 0.9],
    [0.9, 0.9],
  ].forEach(([bx, bz]) => {
    const bogie = new THREE.Mesh(bogieGeo, mats.steelChrome);
    bogie.position.set(bx, -0.02, bz);
    lowerShuttleDeck.add(bogie);
  });
  const lowerShuttleCar = addBayCar(lowerShuttleDeck, 'dark');
  root.add(lowerShuttleDeck);

  // Right lower static bay
  const lowerRight = buildPlatformAssembly(mats, {
    width: 2.38,
    depth: 3.05,
    accent: false,
    includeRails: true,
  });
  lowerRight.position.set(3.0, 0.28, 0);
  addBayCar(lowerRight, 'muted');
  root.add(lowerRight);

  const annotations: AnnotationSpec[] = [
    {
      id: 'rails',
      label: 'Lateral Transfer Rails',
      detail: 'Ground-mounted steel rails let lower pallets slide horizontally to open a vertical drop lane.',
      anchor: [-2.4, 0.34, 1.05],
      attachTo: 'root',
    },
    {
      id: 'shuttle',
      label: 'Horizontal Shuttle Deck',
      detail: 'Moves laterally into the vacant ground slot, clearing the bay directly beneath the requested upper car.',
      anchor: [0, 0.72, 1.48],
      attachTo: 'shuttleDeck',
    },
    {
      id: 'upper-deck',
      label: 'Vertical Carrier Deck',
      detail: 'Once the bay below clears, the upper deck descends straight to ground level for independent exit.',
      anchor: [0, 0.65, 1.5],
      attachTo: 'primaryDeck',
    },
    {
      id: 'matrix',
      label: 'Modular Matrix Frame',
      detail: 'Expandable multi-bay steel grid tailored to basement clearances and plot width.',
      anchor: [4.5, 3.85, 1.72],
      attachTo: 'root',
    },
  ];

  const cameraPresets: Record<CameraPresetId, CameraPreset> = {
    isometric: {
      id: 'isometric',
      label: 'Isometric',
      position: [12.4, 6.2, 14.2],
      target: [0, 1.9, 0],
    },
    front: {
      id: 'front',
      label: 'Front',
      position: [0, 3.2, 16.5],
      target: [0, 2.0, 0],
    },
    side: {
      id: 'side',
      label: 'Side',
      position: [15.8, 3.4, 1.5],
      target: [0, 1.9, 0],
    },
    top: {
      id: 'top',
      label: 'Top',
      position: [0.4, 17.5, 4.2],
      target: [0, 1.0, 0],
    },
    detail: {
      id: 'detail',
      label: 'Rail Detail',
      position: [-5.4, 2.4, 6.4],
      target: [-1.4, 0.8, 0.2],
    },
  };

  const phases: TimelinePhase[] = [
    {
      id: 'ready',
      label: 'Matrix Balanced',
      description: 'Five vehicles rest in the six-bay grid, leaving one vacant ground slot on the left.',
      start: 0,
      end: 0.14,
    },
    {
      id: 'shuttle-left',
      label: 'Horizontal Shift',
      description: 'The center ground pallet glides laterally into the empty bay along twin floor rails.',
      start: 0.14,
      end: 0.34,
    },
    {
      id: 'drop-upper',
      label: 'Vertical Descent',
      description: 'With the lower lane clear, the selected upper carrier descends straight to ground level.',
      start: 0.34,
      end: 0.52,
    },
    {
      id: 'egress',
      label: 'Independent Exit',
      description: 'The upper vehicle exits directly onto the driveway without disturbing surrounding cars.',
      start: 0.52,
      end: 0.7,
    },
    {
      id: 'lift-upper',
      label: 'Carrier Ascent',
      description: 'The upper pallet returns to level two, re-opening the ground shuttle corridor.',
      start: 0.7,
      end: 0.86,
    },
    {
      id: 'shuttle-reset',
      label: 'Shuttle Return',
      description: 'The lower pallet glides back to center position, resetting the puzzle matrix.',
      start: 0.86,
      end: 1.0,
    },
  ];

  return {
    kind: 'gridpark',
    root,
    lowerShuttleDeck,
    lowerShuttleCar,
    upperCenterDeck,
    upperCenterCar,
    railHighlight,
    annotations,
    cameraPresets,
    phases,
  };
}

/**
 * ParkingTower: Multi-level vertical steel core with central hoist lift and flanking storage racks.
 */
export function buildParkingTowerRig(mats: SceneMaterialLibrary): ParkingTowerRig {
  const root = new THREE.Group();
  addGroundAndShadow(root, mats, 16.4, 7.6, 62);

  const levelYs = [0.26, 2.38, 4.5, 6.62];
  const towerHeight = 9.4;

  // Foundation plinth (top y = 0.2)
  const plinth = buildFoundationPlinth(11.4, 3.8, mats);
  root.add(plinth);

  // Entry apron on Left (-X) ground level leading straight into hoist core
  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.04, 2.8),
    mats.concreteDark
  );
  apron.position.set(-6.8, 0.02, 0);
  apron.receiveShadow = true;
  root.add(apron);

  // Subtle gold approach stripes
  [-0.78, 0.78].forEach((sz) => {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.015, 0.1),
      mats.goldMatte
    );
    stripe.position.set(-5.0, 0.21, sz);
    root.add(stripe);
  });

  // Structural H-columns for central lift core & flanking storage racks
  const xs = [-5.1, -1.78, 1.78, 5.1];
  const colPositions: [number, number][] = [];
  xs.forEach((x) => {
    colPositions.push([x, -1.52], [x, 1.52]);
  });
  colPositions.forEach(([x, z]) => {
    const col = buildHColumn(towerHeight, mats);
    col.position.set(x, 0.2, z);
    root.add(col);
  });
  root.add(buildAnchorBolts(colPositions, 0.2, mats));

  // Overhead roof crown & hoist machine housing
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(10.65, 0.34, 3.4),
    mats.steelDark
  );
  crown.position.set(0, towerHeight + 0.32, 0);
  crown.castShadow = true;
  root.add(crown);

  const motorHouse = new THREE.Mesh(
    new THREE.BoxGeometry(3.55, 0.85, 2.9),
    mats.steelBrushed
  );
  motorHouse.position.set(0, towerHeight + 0.88, 0);
  motorHouse.castShadow = true;
  root.add(motorHouse);

  const crownTrim = new THREE.Mesh(
    new THREE.BoxGeometry(10.72, 0.1, 0.06),
    mats.goldDeck
  );
  crownTrim.position.set(0, towerHeight + 0.32, 1.73);
  root.add(crownTrim);

  // Twin vertical lift guide tracks & overhead gold sheaves inside central shaft
  const guideTracks = buildLiftGuideTracks(towerHeight - 0.15, 2.48, 0.2, mats);
  root.add(guideTracks);

  // Rear structural X-bracing on central shaft & outer racks
  const shaftBrace = buildCrossBracing(3.3, 4.0, mats);
  shaftBrace.position.set(0, 2.4, -1.56);
  root.add(shaftBrace);
  const shaftBraceTop = buildCrossBracing(3.3, 4.0, mats);
  shaftBraceTop.position.set(0, 6.6, -1.56);
  root.add(shaftBraceTop);

  // Helper to build rack bay shelf & optional static vehicle
  const addRackBay = (
    x: number,
    y: number,
    finish?: 'dark' | 'light' | 'muted'
  ) => {
    const shelf = buildPlatformAssembly(mats, {
      width: 2.95,
      depth: 2.25,
      accent: false,
      includeRails: false,
    });
    shelf.position.set(x, y, 0);
    root.add(shelf);

    // Side structural rack cross-beams linking columns to shelf
    [-1.18, 1.18].forEach((rz) => {
      const tie = new THREE.Mesh(
        new THREE.BoxGeometry(3.25, 0.12, 0.12),
        mats.steelDark
      );
      tie.position.set(x, y + 0.04, rz);
      root.add(tie);
    });

    if (finish) {
      const car = buildVehicleModel(mats, { finish, scale: 0.84 });
      car.group.position.set(0, 0.14, 0);
      shelf.add(car.group);
    }
  };

  // Left Rack (x = -3.44): Level 1 stays OPEN as drive-through entry lane!
  addRackBay(-3.44, levelYs[1], 'dark');
  addRackBay(-3.44, levelYs[2], 'muted');
  addRackBay(-3.44, levelYs[3], 'light');

  // Right Rack (x = +3.44): Level 3 (index 2, y = 4.5) stays VACANT as target stowage slot!
  addRackBay(3.44, levelYs[0], 'muted');
  addRackBay(3.44, levelYs[1], 'light');
  addRackBay(3.44, levelYs[2]); // Vacant target slot!
  addRackBay(3.44, levelYs[3], 'dark');

  // Highlight plane inside vacant Right Level 3 slot
  const level3SlotHighlight = new THREE.Mesh(
    new THREE.PlaneGeometry(2.85, 2.15),
    mats.goldHighlight.clone()
  );
  level3SlotHighlight.rotation.x = -Math.PI / 2;
  level3SlotHighlight.position.set(3.44, levelYs[2] + 0.155, 0);
  (level3SlotHighlight.material as THREE.MeshBasicMaterial).opacity = 0;
  root.add(level3SlotHighlight);

  // Central animated hoist lift cab (travels along Y)
  const liftCab = new THREE.Group();
  liftCab.position.set(0, levelYs[0], 0);

  // Cab steel portal frame around tray
  const cabFrameBeam = new THREE.BoxGeometry(0.14, 1.9, 0.14);
  [
    [-1.46, -1.2],
    [1.46, -1.2],
    [-1.46, 1.2],
    [1.46, 1.2],
  ].forEach(([cx, cz]) => {
    const post = new THREE.Mesh(cabFrameBeam, mats.steelBrushed);
    post.position.set(cx, 0.98, cz);
    liftCab.add(post);
  });
  const cabRoof = new THREE.Mesh(
    new THREE.BoxGeometry(3.06, 0.12, 2.54),
    mats.steelDark
  );
  cabRoof.position.set(0, 1.94, 0);
  liftCab.add(cabRoof);

  // Status beacon bar on front top edge of liftCab
  const cabIndicatorMat = mats.lampGold.clone();
  cabIndicatorMat.emissiveIntensity = 0.2;
  const cabIndicator = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.085, 0.08),
    cabIndicatorMat
  );
  cabIndicator.position.set(0, 1.96, 1.3);
  liftCab.add(cabIndicator);

  // Sliding horizontal transfer tray inside liftCab (slides along X)
  const transferTray = buildPlatformAssembly(mats, {
    width: 2.86,
    depth: 2.15,
    accent: true,
    includeRails: false,
  });
  transferTray.position.set(0, 0, 0);
  liftCab.add(transferTray);

  // Incoming vehicle is parented to ROOT (NOT liftCab!) so once stowed in the Level 3 rack
  // it stays solidly parked on that shelf while the empty lift cab descends independently!
  const incomingCar = buildVehicleModel(mats, { finish: 'light', scale: 0.84 });
  incomingCar.group.position.set(-6.0, levelYs[0] + 0.14, 0);
  root.add(incomingCar.group);

  root.add(liftCab);

  const annotations: AnnotationSpec[] = [
    {
      id: 'entry',
      label: 'Ground Entry Lane',
      detail: 'Vehicles enter straight through the open ground bay onto the aligned central transfer tray.',
      anchor: [-4.2, 0.85, 1.1],
      attachTo: 'root',
    },
    {
      id: 'cab',
      label: 'Vertical Hoist Core',
      detail: 'Central lift carriage travels vertically along twin steel guide tracks driven by overhead sheaves.',
      anchor: [0, 1.75, 1.32],
      attachTo: 'liftCab',
    },
    {
      id: 'tray',
      label: 'Horizontal Transfer Tray',
      detail: 'Slides seamlessly out of the lift carriage to deposit the vehicle inside the assigned rack slot.',
      anchor: [0.6, 0.42, 1.12],
      attachTo: 'liftCab',
    },
    {
      id: 'rack',
      label: 'Multi-Level Steel Bays',
      detail: 'Flanking vertical racks maximize car density inside a narrow urban site footprint.',
      anchor: [3.44, 5.2, 1.2],
      attachTo: 'root',
    },
  ];

  const cameraPresets: Record<CameraPresetId, CameraPreset> = {
    isometric: {
      id: 'isometric',
      label: 'Isometric',
      position: [15.5, 9.2, 18.8],
      target: [0, 4.4, 0],
    },
    front: {
      id: 'front',
      label: 'Front',
      position: [0, 5.2, 22.0],
      target: [0, 4.4, 0],
    },
    side: {
      id: 'side',
      label: 'Side',
      position: [20.5, 5.6, 2.4],
      target: [0, 4.4, 0],
    },
    top: {
      id: 'top',
      label: 'Top',
      position: [0.5, 22.0, 6.2],
      target: [0, 2.2, 0],
    },
    detail: {
      id: 'detail',
      label: 'Transfer Core',
      position: [6.0, 6.6, 9.2],
      target: [1.0, 4.5, 0],
    },
  };

  const phases: TimelinePhase[] = [
    {
      id: 'entry',
      label: 'Ground Entry',
      description: 'The incoming vehicle drives through the open ground bay onto the central hoist platform.',
      start: 0,
      end: 0.18,
    },
    {
      id: 'hoist-up',
      label: 'Vertical Hoist',
      description: 'The lift carriage ascends along steel guide tracks to the assigned Level 3 bay.',
      start: 0.18,
      end: 0.36,
    },
    {
      id: 'stow-right',
      label: 'Horizontal Transfer',
      description: 'The shuttle tray extends laterally to stow the vehicle securely in the flanking rack.',
      start: 0.36,
      end: 0.52,
    },
    {
      id: 'retract-down',
      label: 'Empty Return',
      description: 'The tray retracts inside the lift core and the carriage returns to ground level.',
      start: 0.52,
      end: 0.66,
    },
    {
      id: 'retrieve',
      label: 'Rack Retrieval',
      description: 'For exit, the carriage ascends, draws the vehicle back onto the tray, and lowers to ground.',
      start: 0.66,
      end: 0.88,
    },
    {
      id: 'exit',
      label: 'Driveway Exit',
      description: 'The retrieved vehicle rolls forward onto the ground apron ready for departure.',
      start: 0.88,
      end: 1.0,
    },
  ];

  return {
    kind: 'parkingtower',
    root,
    liftCab,
    incomingCar,
    transferTray,
    level3SlotHighlight,
    cabIndicator,
    annotations,
    cameraPresets,
    phases,
  };
}

export function buildParkingRig(
  systemId: SystemId,
  mats: SceneMaterialLibrary
): ParkingRig {
  switch (systemId) {
    case 'stackpark':
      return buildStackParkRig(mats);
    case 'gridpark':
      return buildGridParkRig(mats);
    case 'parkingtower':
      return buildParkingTowerRig(mats);
  }
}
