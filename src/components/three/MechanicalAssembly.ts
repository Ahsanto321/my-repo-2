import * as THREE from 'three';
import type { SceneMaterialLibrary } from './materials';
import type { HydraulicCylinderRig } from './types';

/**
 * Dynamic telescoping hydraulic cylinder assembly.
 * Calling setTopY(y) stretches/translates the inner chrome piston rod cleanly to meet the deck.
 */
export function buildHydraulicCylinder(
  x: number,
  z: number,
  baseY: number,
  barrelHeight: number,
  mats: SceneMaterialLibrary
): HydraulicCylinderRig {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Base collar flange
  const basePlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.08, 16),
    mats.steelDark
  );
  basePlate.position.y = baseY + 0.04;
  group.add(basePlate);

  // Outer painted steel barrel
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.088, barrelHeight, 18),
    mats.steelDark
  );
  barrel.position.y = baseY + barrelHeight / 2;
  barrel.castShadow = true;
  group.add(barrel);

  // Brass/gold seal ring at top of barrel
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.112, 0.112, 0.1, 18),
    mats.goldMatte
  );
  collar.position.y = baseY + barrelHeight;
  group.add(collar);

  // Inner brushed chrome piston rod (unit height 1, scaled along Y)
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 1, 16),
    mats.steelChrome
  );
  rod.castShadow = true;
  group.add(rod);

  const setTopY = (topY: number) => {
    const rodBottom = baseY + 0.18;
    const len = Math.max(0.2, topY - rodBottom);
    rod.scale.y = len;
    rod.position.y = rodBottom + len / 2;
  };

  setTopY(baseY + barrelHeight + 0.4);

  return { group, rod, baseY, setTopY };
}

/**
 * Twin floor transfer rail pair for horizontal shuttle systems (GridPark).
 */
export function buildTransferRails(
  length: number,
  spacingZ: number,
  y: number,
  mats: SceneMaterialLibrary
): THREE.Group {
  const group = new THREE.Group();
  const railGeo = new THREE.BoxGeometry(length, 0.06, 0.09);
  const sleeperGeo = new THREE.BoxGeometry(0.14, 0.025, spacingZ + 0.36);

  [-spacingZ / 2, spacingZ / 2].forEach((rz) => {
    const rail = new THREE.Mesh(railGeo, mats.steelChrome);
    rail.position.set(0, y + 0.03, rz);
    rail.receiveShadow = true;
    group.add(rail);
  });

  const sleeperCount = Math.max(4, Math.floor(length / 1.4));
  for (let i = 0; i <= sleeperCount; i++) {
    const sx = -length / 2 + (length * i) / sleeperCount;
    const sleeper = new THREE.Mesh(sleeperGeo, mats.steelDark);
    sleeper.position.set(sx, y + 0.0125, 0);
    group.add(sleeper);
  }

  return group;
}

/**
 * Overhead hoist sheave & twin vertical guide rails for tower lift cores (ParkingTower).
 */
export function buildLiftGuideTracks(
  height: number,
  spacingZ: number,
  baseY: number,
  mats: SceneMaterialLibrary
): THREE.Group {
  const group = new THREE.Group();
  const guideGeo = new THREE.BoxGeometry(0.08, height, 0.09);
  const sheaveGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.1, 20);
  sheaveGeo.rotateX(Math.PI / 2);

  [-spacingZ / 2, spacingZ / 2].forEach((gz) => {
    const guide = new THREE.Mesh(guideGeo, mats.steelChrome);
    guide.position.set(0, baseY + height / 2, gz);
    group.add(guide);

    const sheave = new THREE.Mesh(sheaveGeo, mats.goldDeck);
    sheave.position.set(0, baseY + height - 0.15, gz);
    group.add(sheave);
  });

  return group;
}
