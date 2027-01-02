import * as THREE from 'three';
import type { SceneMaterialLibrary } from './materials';

/**
 * True architectural H-beam steel column (flanges + web + anchor base plate).
 * Bottom-center pivoted at y = 0.
 */
export function buildHColumn(height: number, mats: SceneMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const flangeGeo = new THREE.BoxGeometry(0.24, height, 0.055);
  const webGeo = new THREE.BoxGeometry(0.055, height, 0.19);

  const f1 = new THREE.Mesh(flangeGeo, mats.steelDark);
  f1.position.set(0, height / 2, 0.11);
  f1.castShadow = true;
  f1.receiveShadow = true;

  const f2 = new THREE.Mesh(flangeGeo, mats.steelDark);
  f2.position.set(0, height / 2, -0.11);
  f2.castShadow = true;
  f2.receiveShadow = true;

  const web = new THREE.Mesh(webGeo, mats.steelBrushed);
  web.position.set(0, height / 2, 0);
  web.castShadow = true;
  web.receiveShadow = true;

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.075, 0.48), mats.steelDark);
  plate.position.set(0, 0.0375, 0);
  plate.receiveShadow = true;

  // Top cap gusset plate
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.36), mats.steelDark);
  cap.position.set(0, height, 0);

  group.add(f1, f2, web, plate, cap);
  return group;
}

/**
 * Instanced hex anchor bolts for all column base plates (single draw call).
 */
export function buildAnchorBolts(
  columnPositions: [number, number][],
  baseY: number,
  mats: SceneMaterialLibrary
): THREE.InstancedMesh {
  const boltGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.055, 6);
  const count = columnPositions.length * 4;
  const inst = new THREE.InstancedMesh(boltGeo, mats.rim, count);
  const dummy = new THREE.Object3D();
  let idx = 0;
  columnPositions.forEach(([x, z]) => {
    [
      [-0.17, -0.17],
      [0.17, -0.17],
      [-0.17, 0.17],
      [0.17, 0.17],
    ].forEach(([dx, dz]) => {
      dummy.position.set(x + dx, baseY + 0.095, z + dz);
      dummy.updateMatrix();
      inst.setMatrixAt(idx++, dummy.matrix);
    });
  });
  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingSphere();
  return inst;
}

/**
 * Diagonal X-bracing panel between two structural steel bays.
 */
export function buildCrossBracing(
  spanWidth: number,
  spanHeight: number,
  mats: SceneMaterialLibrary
): THREE.Group {
  const group = new THREE.Group();
  const diagLen = Math.hypot(spanWidth, spanHeight);
  const angle = Math.atan2(spanWidth, spanHeight);
  const barGeo = new THREE.BoxGeometry(0.05, diagLen, 0.05);

  const b1 = new THREE.Mesh(barGeo, mats.steelBrushed);
  b1.rotation.z = angle;
  b1.castShadow = true;

  const b2 = new THREE.Mesh(barGeo, mats.steelBrushed);
  b2.rotation.z = -angle;
  b2.castShadow = true;

  const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.08), mats.goldMatte);
  group.add(b1, b2, gusset);
  return group;
}

/**
 * Ground concrete plinth slab with dark perimeter trim.
 */
export function buildFoundationPlinth(
  width: number,
  depth: number,
  mats: SceneMaterialLibrary
): THREE.Group {
  const group = new THREE.Group();
  const slabGeo = new THREE.BoxGeometry(width, 0.2, depth);
  slabGeo.setAttribute('uv1', slabGeo.attributes.uv);
  const slab = new THREE.Mesh(slabGeo, mats.concrete);
  slab.position.y = 0.1;
  slab.receiveShadow = true;
  slab.castShadow = true;

  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.14, 0.06, depth + 0.14),
    mats.steelDark
  );
  trim.position.y = 0.03;
  trim.receiveShadow = true;

  group.add(slab, trim);
  return group;
}
