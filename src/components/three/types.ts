import type * as THREE from 'three';

export type SystemId = 'stackpark' | 'gridpark' | 'parkingtower';

export type CameraPresetId = 'isometric' | 'front' | 'side' | 'top' | 'detail';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface TimelinePhase {
  id: string;
  label: string;
  description: string;
  start: number; // 0..1
  end: number;   // 0..1
}

export interface AnnotationSpec {
  id: string;
  label: string;
  detail: string;
  anchor: [number, number, number];
  attachTo?: 'root' | 'primaryDeck' | 'shuttleDeck' | 'liftCab';
}

export interface ProjectedAnnotation {
  id: string;
  label: string;
  detail: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface WheelRef {
  mesh: THREE.Object3D;
  radius: number;
}

export interface VehicleRig {
  group: THREE.Group;
  wheels: WheelRef[];
  headlightMat?: THREE.MeshStandardMaterial;
}

export interface HydraulicCylinderRig {
  group: THREE.Group;
  rod: THREE.Mesh;
  baseY: number;
  setTopY: (topY: number) => void;
}

export interface StackParkRig {
  kind: 'stackpark';
  root: THREE.Group;
  upperDeck: THREE.Group;
  upperCar: VehicleRig;
  lowerCar: VehicleRig;
  hydraulics: HydraulicCylinderRig[];
  annotations: AnnotationSpec[];
  cameraPresets: Record<CameraPresetId, CameraPreset>;
  phases: TimelinePhase[];
}

export interface GridParkRig {
  kind: 'gridpark';
  root: THREE.Group;
  lowerShuttleDeck: THREE.Group;
  lowerShuttleCar: VehicleRig;
  upperCenterDeck: THREE.Group;
  upperCenterCar: VehicleRig;
  railHighlight: THREE.Mesh;
  annotations: AnnotationSpec[];
  cameraPresets: Record<CameraPresetId, CameraPreset>;
  phases: TimelinePhase[];
}

export interface ParkingTowerRig {
  kind: 'parkingtower';
  root: THREE.Group;
  liftCab: THREE.Group;
  incomingCar: VehicleRig;
  transferTray: THREE.Group;
  level3SlotHighlight: THREE.Mesh;
  cabIndicator: THREE.Mesh;
  annotations: AnnotationSpec[];
  cameraPresets: Record<CameraPresetId, CameraPreset>;
  phases: TimelinePhase[];
}

export type ParkingRig = StackParkRig | GridParkRig | ParkingTowerRig;

export interface ProductSceneHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  seek: (progress: number) => void;
  setSpeed: (speed: number) => void;
  setPreset: (preset: CameraPresetId) => void;
  getProgress: () => number;
}

export const PALETTE_HEX = {
  gold: 0xfccc00,
  goldHover: 0xe5b800,
  goldInk: 0x8c6d00,
  charcoal: 0x181818,
  obsidian: 0x141414,
  steel: 0x525252,
  ivory: 0xf7f6f2,
  mist: 0xeeede8,
  white: 0xffffff,
  concreteMid: 0xd9d6ce,
} as const;
