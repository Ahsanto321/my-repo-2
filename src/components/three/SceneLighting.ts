import * as THREE from 'three';

export const SUN_DIRECTION = new THREE.Vector3(-18, 22, 16).normalize();

export interface SceneLightingSetup {
  envTexture: THREE.Texture;
  dispose: () => void;
}

/**
 * Generates a balanced natural DAYTIME Image-Based Lighting (IBL) PMREM environment
 * (soft sky blue dome + neutral concrete bounce + restrained sun highlight — zero glare).
 */
function buildDaylightIblScene(): THREE.Scene {
  const iblScene = new THREE.Scene();
  iblScene.background = new THREE.Color(0x9fbcd8);

  const skyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26),
    new THREE.MeshBasicMaterial({ color: 0xb7d2ec, side: THREE.DoubleSide })
  );
  skyPanel.rotation.x = Math.PI / 2;
  skyPanel.position.y = 12;
  iblScene.add(skyPanel);

  const sunPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffe8c2, side: THREE.DoubleSide })
  );
  sunPanel.position.set(-14, 10, 12);
  sunPanel.lookAt(0, 0, 0);
  iblScene.add(sunPanel);

  const groundBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshBasicMaterial({ color: 0x6f7378, side: THREE.DoubleSide })
  );
  groundBounce.rotation.x = -Math.PI / 2;
  groundBounce.position.y = -6;
  iblScene.add(groundBounce);

  return iblScene;
}

/**
 * Configures balanced natural daytime architectural lighting:
 * soft warm-white sunlight, crisp PCF soft shadows, sky-blue hemisphere fill, and gentle horizon haze.
 */
export function setupSceneLighting(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): SceneLightingSetup {
  scene.background = new THREE.Color(0xc8daea);
  scene.fog = new THREE.FogExp2(0xc8daea, 0.011);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const iblScene = buildDaylightIblScene();
  const envRT = pmremGenerator.fromScene(iblScene, 0.055);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.68; // Crisp natural reflections without excessive shine
  pmremGenerator.dispose();
  iblScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });

  // Natural daylight sky/ground ambient bounce
  const hemi = new THREE.HemisphereLight(0xd2e4f5, 0x8a857a, 0.92);
  hemi.position.set(0, 24, 0);
  scene.add(hemi);

  // Clean soft afternoon sun casting crisp architectural PCF shadows
  const sunLight = new THREE.DirectionalLight(0xfff4df, 2.05);
  sunLight.position.copy(SUN_DIRECTION).multiplyScalar(30);
  sunLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 4;
    sunLight.shadow.camera.far = 72;
    const d = 15.5;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.00035;
    sunLight.shadow.normalBias = 0.025;
    sunLight.shadow.radius = 4.0;
  }
  scene.add(sunLight);

  // Soft cool fill from opposite side to keep shaded columns readable
  const coolFill = new THREE.DirectionalLight(0xb8d0e8, 0.55);
  coolFill.position.set(16, 10, -14);
  scene.add(coolFill);

  return {
    envTexture: envRT.texture,
    dispose: () => {
      envRT.texture.dispose();
      envRT.dispose();
    },
  };
}
