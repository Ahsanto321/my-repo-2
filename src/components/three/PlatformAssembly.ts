import * as THREE from 'three';
import type { SceneMaterialLibrary } from './materials';

export interface PlatformOptions {
  width: number;
  depth: number;
  accent?: boolean;
  includeRails?: boolean;
}

// Reusable shared matrix helper to avoid per-build garbage allocation
const _dummy = new THREE.Object3D();

/**
 * High-detail, draw-call-optimized steel platform deck using InstancedMesh:
 * - Beveled structural steel deck plate (top contact at y = 0.14)
 * - Instanced anti-slip diamond-tread steel ribs along both tire tracks (1 draw call!)
 * - Instanced structural hex bolt fasteners along side curbs (1 draw call!)
 * - Safety side curb guards, wheel-stop chocks, and brushed steel handrails
 * - Under-deck structural stiffening I-ribs
 */
export function buildPlatformAssembly(
  mats: SceneMaterialLibrary,
  options: PlatformOptions
): THREE.Group {
  const { width, depth, accent = true, includeRails = true } = options;
  const group = new THREE.Group();

  const hw = width / 2;
  const hd = depth / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.closePath();

  const deckGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  deckGeo.rotateX(-Math.PI / 2);

  const deck = new THREE.Mesh(deckGeo, accent ? mats.goldDeck : mats.steelDark);
  deck.position.y = 0.02;
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // Recessed tire runner tracks
  const runnerLen = width - 0.34;
  const runnerGeo = new THREE.BoxGeometry(runnerLen, 0.016, 0.42);
  const runnerF = new THREE.Mesh(runnerGeo, mats.steelDark);
  runnerF.position.set(0, 0.14, hd * 0.44);
  runnerF.receiveShadow = true;

  const runnerB = new THREE.Mesh(runnerGeo, mats.steelDark);
  runnerB.position.set(0, 0.14, -hd * 0.44);
  runnerB.receiveShadow = true;
  group.add(runnerF, runnerB);

  // Instanced anti-slip steel tread ribs along both tire tracks (1 single GPU draw call!)
  const ribsPerTrack = Math.max(8, Math.floor(runnerLen / 0.24));
  const ribGeo = new THREE.BoxGeometry(0.028, 0.008, 0.34);
  const treadMesh = new THREE.InstancedMesh(
    ribGeo,
    mats.steelBrushed,
    ribsPerTrack * 2
  );
  let tIdx = 0;
  [-hd * 0.44, hd * 0.44].forEach((tz) => {
    for (let i = 0; i < ribsPerTrack; i++) {
      const tx = -runnerLen / 2 + 0.12 + (i / (ribsPerTrack - 1)) * (runnerLen - 0.24);
      _dummy.position.set(tx, 0.151, tz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      treadMesh.setMatrixAt(tIdx++, _dummy.matrix);
    }
  });
  treadMesh.instanceMatrix.needsUpdate = true;
  treadMesh.receiveShadow = true;
  group.add(treadMesh);

  // Front safety fascia edge stripe
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.02, 0.075, 0.04),
    accent ? mats.steelDark : mats.goldMatte
  );
  stripe.position.set(0, 0.07, hd + 0.02);
  group.add(stripe);

  // Side curb guards, wheel-stop chocks, instanced structural bolts & safety guardrail posts
  if (includeRails) {
    const curbGeo = new THREE.BoxGeometry(0.11, 0.15, depth + 0.02);
    const curbL = new THREE.Mesh(curbGeo, mats.steelDark);
    curbL.position.set(-hw - 0.01, 0.155, 0);
    curbL.castShadow = true;

    const curbR = new THREE.Mesh(curbGeo, mats.steelDark);
    curbR.position.set(hw + 0.01, 0.155, 0);
    curbR.castShadow = true;

    // Wheel stop chocks
    const chockGeo = new THREE.BoxGeometry(0.12, 0.09, 0.4);
    const chockF = new THREE.Mesh(chockGeo, accent ? mats.steelDark : mats.goldDeck);
    chockF.position.set(hw - 0.42, 0.18, hd * 0.44);
    const chockB = chockF.clone();
    chockB.position.z = -hd * 0.44;

    group.add(curbL, curbR, chockF, chockB);

    // Instanced structural hex bolt heads along both curbs (1 draw call!)
    const boltsPerSide = 6;
    const boltGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.026, 6);
    const boltMesh = new THREE.InstancedMesh(
      boltGeo,
      mats.steelChrome,
      boltsPerSide * 2
    );
    let bIdx = 0;
    [-hw - 0.01, hw + 0.01].forEach((bx) => {
      for (let i = 0; i < boltsPerSide; i++) {
        const bz = -hd + 0.2 + (i / (boltsPerSide - 1)) * (depth - 0.4);
        _dummy.position.set(bx, 0.238, bz);
        _dummy.rotation.set(0, Math.PI / 6, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        boltMesh.setMatrixAt(bIdx++, _dummy.matrix);
      }
    });
    boltMesh.instanceMatrix.needsUpdate = true;
    group.add(boltMesh);

    // Sleek low industrial safety posts + wire cables along side edges (instanced posts!)
    const postGeo = new THREE.BoxGeometry(0.042, 0.34, 0.042);
    const postMesh = new THREE.InstancedMesh(postGeo, mats.steelBrushed, 6);
    let pIdx = 0;
    [-hw - 0.01, hw + 0.01].forEach((px) => {
      [-hd + 0.16, 0, hd - 0.16].forEach((pz) => {
        _dummy.position.set(px, 0.38, pz);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        postMesh.setMatrixAt(pIdx++, _dummy.matrix);
      });
    });
    postMesh.instanceMatrix.needsUpdate = true;
    postMesh.castShadow = true;
    group.add(postMesh);

    // Brushed top safety rail bars
    const railGeo = new THREE.CylinderGeometry(0.016, 0.016, depth - 0.24, 10);
    railGeo.rotateX(Math.PI / 2);
    [-hw - 0.01, hw + 0.01].forEach((rx) => {
      const topRail = new THREE.Mesh(railGeo, mats.steelChrome);
      topRail.position.set(rx, 0.54, 0);
      group.add(topRail);
    });
  }

  // Structural under-deck stiffening I-ribs (instanced!)
  const ribZOffsets = [-hd * 0.62, 0, hd * 0.62];
  const underRibGeo = new THREE.BoxGeometry(width * 0.94, 0.11, 0.12);
  const underRibs = new THREE.InstancedMesh(
    underRibGeo,
    mats.steelBrushed,
    ribZOffsets.length
  );
  ribZOffsets.forEach((rz, i) => {
    _dummy.position.set(0, -0.04, rz);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    underRibs.setMatrixAt(i, _dummy.matrix);
  });
  underRibs.instanceMatrix.needsUpdate = true;
  group.add(underRibs);

  return group;
}
