import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { CameraPreset } from './types';

export interface CameraControllerHandle {
  controls: OrbitControls;
  setPreset: (preset: CameraPreset, immediate?: boolean) => void;
  setZoomEnabled: (enabled: boolean) => void;
  update: (delta: number) => boolean;
  dispose: () => void;
}

/**
 * Manages OrbitControls with smooth damped camera preset transitions
 * that immediately yield whenever the user grabs or scrolls the viewport.
 */
export function createCameraController(
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement,
  initialPreset: CameraPreset,
  isSoftwareGl: boolean,
  onUserInteract?: () => void
): CameraControllerHandle {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.enableZoom = false; // Unlocked explicitly when user locks into 3D viewport
  controls.minPolarAngle = 0.16;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.minDistance = 4.2;
  controls.maxDistance = 30;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.9;

  camera.position.set(...initialPreset.position);
  controls.target.set(...initialPreset.target);
  controls.update();

  let goalPos: THREE.Vector3 | null = null;
  let goalTarget: THREE.Vector3 | null = null;

  const handleStart = () => {
    goalPos = null;
    goalTarget = null;
    onUserInteract?.();
  };
  controls.addEventListener('start', handleStart);

  const setPreset = (preset: CameraPreset, immediate = false) => {
    if (immediate || isSoftwareGl) {
      goalPos = null;
      goalTarget = null;
      camera.position.set(...preset.position);
      controls.target.set(...preset.target);
      controls.update();
      return;
    }
    goalPos = new THREE.Vector3(...preset.position);
    goalTarget = new THREE.Vector3(...preset.target);
  };

  const setZoomEnabled = (enabled: boolean) => {
    controls.enableZoom = enabled;
  };

  const update = (delta: number): boolean => {
    let moving = false;
    if (goalPos && goalTarget) {
      const dt = Math.min(delta, 0.05);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, goalPos.x, 5.6, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, goalPos.y, 5.6, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, goalPos.z, 5.6, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, goalTarget.x, 5.6, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, goalTarget.y, 5.6, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, goalTarget.z, 5.6, dt);

      if (
        camera.position.distanceTo(goalPos) < 0.03 &&
        controls.target.distanceTo(goalTarget) < 0.03
      ) {
        camera.position.copy(goalPos);
        controls.target.copy(goalTarget);
        goalPos = null;
        goalTarget = null;
      } else {
        moving = true;
      }
    }
    controls.update();
    return moving;
  };

  const dispose = () => {
    controls.removeEventListener('start', handleStart);
    controls.dispose();
  };

  return { controls, setPreset, setZoomEnabled, update, dispose };
}
