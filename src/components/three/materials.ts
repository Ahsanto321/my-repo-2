import * as THREE from 'three';

export interface SceneMaterialLibrary {
  ground: THREE.MeshPhysicalMaterial;
  concrete: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshPhysicalMaterial;
  steelBrushed: THREE.MeshPhysicalMaterial;
  steelChrome: THREE.MeshPhysicalMaterial;
  goldDeck: THREE.MeshPhysicalMaterial;
  goldMatte: THREE.MeshStandardMaterial;
  goldHighlight: THREE.MeshBasicMaterial;
  carDark: THREE.MeshPhysicalMaterial;
  carLight: THREE.MeshPhysicalMaterial;
  carMuted: THREE.MeshPhysicalMaterial;
  carGlass: THREE.MeshPhysicalMaterial;
  tire: THREE.MeshStandardMaterial;
  rim: THREE.MeshPhysicalMaterial;
  lampGold: THREE.MeshStandardMaterial;
  lampTail: THREE.MeshStandardMaterial;
  bollardGlow: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  trunk: THREE.MeshStandardMaterial;
  buildingFar: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  tireShadow: THREE.MeshBasicMaterial;
  motionStreakMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

function hash2(ix: number, iy: number): number {
  const s = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves = 5): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise(x * freq, y * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

interface ProceduralPbrSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  aoMap: THREE.CanvasTexture;
}

function createProceduralSurfaceSet(
  size: number,
  options: {
    baseRgb: [number, number, number];
    variation: number;
    noiseScale: number;
    normalStrength: number;
    roughMin: number;
    roughMax: number;
    drawGrid?: boolean;
    linearStreaks?: boolean;
    puddles?: boolean;
    repeat: [number, number];
    maxAnisotropy: number;
  }
): ProceduralPbrSet {
  const heightField = new Float32Array(size * size);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  const aoCanvas = document.createElement('canvas');
  aoCanvas.width = size;
  aoCanvas.height = size;
  const aoCtx = aoCanvas.getContext('2d')!;
  const aoImg = aoCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const nx = (x / size) * options.noiseScale;
      const ny = (y / size) * options.noiseScale;
      const n = options.linearStreaks
        ? fbm(nx * 0.2, ny * 4.5, 4)
        : fbm(nx, ny, 5);

      let seam = 0;
      if (options.drawGrid) {
        const cell = size / 4;
        const gx = x % cell;
        const gy = y % cell;
        if (gx < 2 || gy < 2) seam = 1;
      }

      // Wet rain puddle patches flatten roughness locally while keeping asphalt grit between puddles
      let puddleFactor = 0;
      if (options.puddles) {
        const pNoise = fbm(nx * 0.35 + 11.4, ny * 0.35 + 4.7, 3);
        puddleFactor = pNoise > 0.56 ? Math.min(1, (pNoise - 0.56) * 4.5) : 0;
      }

      const h = Math.max(0, Math.min(1, n * (1 - puddleFactor * 0.65) - seam * 0.42));
      heightField[idx] = h;

      const delta = (h - 0.5) * options.variation - puddleFactor * 10;
      const p4 = idx * 4;
      aImg.data[p4] = Math.max(0, Math.min(255, options.baseRgb[0] + delta));
      aImg.data[p4 + 1] = Math.max(0, Math.min(255, options.baseRgb[1] + delta));
      aImg.data[p4 + 2] = Math.max(0, Math.min(255, options.baseRgb[2] + delta + puddleFactor * 4));
      aImg.data[p4 + 3] = 255;

      const rawRough = options.roughMin + (1 - h) * (options.roughMax - options.roughMin);
      const finalRough = rawRough * (1 - puddleFactor * 0.85) + 0.08 * puddleFactor;
      const rough = Math.round(Math.max(0.05, Math.min(1, finalRough)) * 255);
      rImg.data[p4] = rough;
      rImg.data[p4 + 1] = rough;
      rImg.data[p4 + 2] = rough;
      rImg.data[p4 + 3] = 255;

      const aoVal = Math.round((seam ? 0.45 : 0.72 + h * 0.28) * 255);
      aoImg.data[p4] = aoVal;
      aoImg.data[p4 + 1] = aoVal;
      aoImg.data[p4 + 2] = aoVal;
      aoImg.data[p4 + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  aoCtx.putImageData(aoImg, 0, 0);

  // Sobel tangent-space normal map from heightField
  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d')!;
  const nImg = nCtx.createImageData(size, size);

  const sample = (sx: number, sy: number) => {
    const wx = ((sx % size) + size) % size;
    const wy = ((sy % size) + size) % size;
    return heightField[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx =
        sample(x + 1, y - 1) + 2 * sample(x + 1, y) + sample(x + 1, y + 1) -
        (sample(x - 1, y - 1) + 2 * sample(x - 1, y) + sample(x - 1, y + 1));
      const dy =
        sample(x - 1, y + 1) + 2 * sample(x, y + 1) + sample(x + 1, y + 1) -
        (sample(x - 1, y - 1) + 2 * sample(x, y - 1) + sample(x + 1, y - 1));

      let nx = -dx * options.normalStrength;
      let ny = -dy * options.normalStrength;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;

      const p4 = (y * size + x) * 4;
      nImg.data[p4] = Math.round((nx * 0.5 + 0.5) * 255);
      nImg.data[p4 + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      nImg.data[p4 + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      nImg.data[p4 + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);

  const configure = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(options.repeat[0], options.repeat[1]);
    tex.anisotropy = Math.min(8, options.maxAnisotropy);
    return tex;
  };

  return {
    map: configure(albedoCanvas, true),
    normalMap: configure(normCanvas, false),
    roughnessMap: configure(roughCanvas, false),
    aoMap: configure(aoCanvas, false),
  };
}

function createContactShadowTexture(innerAlpha: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      8,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, `rgba(4, 6, 10, ${innerAlpha})`);
    grad.addColorStop(0.5, `rgba(4, 6, 10, ${innerAlpha * 0.45})`);
    grad.addColorStop(1, 'rgba(4, 6, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Calibrated moody midnight rain PBR materials (deliberately less shiny & zero blown-out white glare).
 */
export function createSceneMaterials(
  maxAnisotropy: number,
  enablePlanarReflection = false
): SceneMaterialLibrary {
  // Crisp dry architectural tarmac/asphalt with natural surface grit (no puddles)
  const asphalt = createProceduralSurfaceSet(256, {
    baseRgb: [108, 110, 112],
    variation: 32,
    noiseScale: 14,
    normalStrength: 3.1,
    roughMin: 0.56,
    roughMax: 0.92,
    drawGrid: true,
    puddles: false,
    repeat: [9, 9],
    maxAnisotropy,
  });

  // Clean light architectural concrete plinths
  const concreteSet = createProceduralSurfaceSet(256, {
    baseRgb: [198, 194, 184],
    variation: 26,
    noiseScale: 9,
    normalStrength: 2.3,
    roughMin: 0.68,
    roughMax: 0.95,
    drawGrid: true,
    repeat: [2, 2],
    maxAnisotropy,
  });

  // Brushed industrial structural steel
  const steelSet = createProceduralSurfaceSet(256, {
    baseRgb: [56, 60, 66],
    variation: 22,
    noiseScale: 16,
    normalStrength: 1.7,
    roughMin: 0.3,
    roughMax: 0.56,
    linearStreaks: true,
    repeat: [2, 2],
    maxAnisotropy,
  });

  const shadowTexture = createContactShadowTexture(0.5);
  const tireShadowTexture = createContactShadowTexture(0.76);

  // Clean daylight plaza with subtle planar reflection underneath
  const ground = new THREE.MeshPhysicalMaterial({
    map: asphalt.map,
    normalMap: asphalt.normalMap,
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughnessMap: asphalt.roughnessMap,
    aoMap: asphalt.aoMap,
    aoMapIntensity: 0.72,
    roughness: 0.74,
    metalness: 0.08,
    clearcoat: 0.18,
    clearcoatRoughness: 0.42,
    transparent: enablePlanarReflection,
    opacity: enablePlanarReflection ? 0.9 : 1.0,
  });

  const concrete = new THREE.MeshStandardMaterial({
    map: concreteSet.map,
    normalMap: concreteSet.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: concreteSet.roughnessMap,
    aoMap: concreteSet.aoMap,
    aoMapIntensity: 0.7,
    roughness: 0.88,
    metalness: 0.03,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const concreteDark = new THREE.MeshStandardMaterial({
    color: 0x7b7870,
    normalMap: concreteSet.normalMap,
    normalScale: new THREE.Vector2(0.72, 0.72),
    roughnessMap: concreteSet.roughnessMap,
    roughness: 0.9,
    metalness: 0.04,
  });

  // Realistic satin dark steel (metallic without harsh glare)
  const steelDark = new THREE.MeshPhysicalMaterial({
    color: 0x22262c,
    normalMap: steelSet.normalMap,
    normalScale: new THREE.Vector2(0.52, 0.52),
    roughnessMap: steelSet.roughnessMap,
    roughness: 0.42,
    metalness: 0.84,
    clearcoat: 0.28,
    clearcoatRoughness: 0.35,
  });

  const steelBrushed = new THREE.MeshPhysicalMaterial({
    color: 0x525860,
    normalMap: steelSet.normalMap,
    normalScale: new THREE.Vector2(0.72, 0.72),
    roughnessMap: steelSet.roughnessMap,
    roughness: 0.34,
    metalness: 0.9,
    clearcoat: 0.35,
    clearcoatRoughness: 0.3,
  });

  const steelChrome = new THREE.MeshPhysicalMaterial({
    color: 0xc9ced4,
    roughness: 0.22,
    metalness: 0.95,
    clearcoat: 0.55,
    clearcoatRoughness: 0.14,
  });

  // Rich balanced Tangent Gold decks (clearcoat satin, not neon)
  const goldDeck = new THREE.MeshPhysicalMaterial({
    color: 0xcfa00b,
    normalMap: steelSet.normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.38,
    metalness: 0.48,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });

  const goldMatte = new THREE.MeshStandardMaterial({
    color: 0xb88d0a,
    roughness: 0.56,
    metalness: 0.22,
  });

  const goldHighlight = new THREE.MeshBasicMaterial({
    color: 0xe6b414,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Rich luxury automotive clearcoat paints tuned for natural daylight contrast
  const carDark = new THREE.MeshPhysicalMaterial({
    color: 0x164236, // British Racing Emerald metallic
    roughness: 0.26,
    metalness: 0.76,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 0.88,
  });

  const carLight = new THREE.MeshPhysicalMaterial({
    color: 0xb8966e, // Warm Champagne Bronze metallic
    roughness: 0.28,
    metalness: 0.58,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 0.86,
  });

  const carMuted = new THREE.MeshPhysicalMaterial({
    color: 0x1f3f5c, // Deep Sapphire Blue metallic
    roughness: 0.27,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 0.86,
  });

  const carGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0b1016,
    roughness: 0.06,
    metalness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    ior: 1.5,
    transparent: true,
    opacity: 0.9,
  });

  const tire = new THREE.MeshStandardMaterial({
    color: 0x111214,
    normalMap: asphalt.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.88,
    metalness: 0.05,
  });

  const rim = new THREE.MeshPhysicalMaterial({
    color: 0x9aa2ab,
    roughness: 0.26,
    metalness: 0.92,
    clearcoat: 0.5,
    clearcoatRoughness: 0.16,
  });

  // Subtle daytime emissives: crisp LED presence without glare or washout
  const lampGold = new THREE.MeshStandardMaterial({
    color: 0xfff0c8,
    emissive: 0xffd073,
    emissiveIntensity: 0.65,
    roughness: 0.22,
  });

  const lampTail = new THREE.MeshStandardMaterial({
    color: 0xd9382e,
    emissive: 0xff2d20,
    emissiveIntensity: 0.72,
    roughness: 0.22,
  });

  const bollardGlow = new THREE.MeshStandardMaterial({
    color: 0xe6e1d3,
    emissive: 0xffd27a,
    emissiveIntensity: 0.2,
    roughness: 0.28,
  });

  const foliage = new THREE.MeshStandardMaterial({
    color: 0x3e5e36,
    normalMap: concreteSet.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.86,
    metalness: 0.0,
  });

  const trunk = new THREE.MeshStandardMaterial({
    color: 0x59493b,
    roughness: 0.92,
    metalness: 0.0,
  });

  const buildingFar = new THREE.MeshStandardMaterial({
    color: 0x8c9aa8,
    roughness: 0.82,
    metalness: 0.08,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });

  const tireShadow = new THREE.MeshBasicMaterial({
    map: tireShadowTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.9,
  });

  const motionStreakMat = new THREE.MeshBasicMaterial({
    color: 0xffb74d,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const allTextures: THREE.Texture[] = [
    asphalt.map,
    asphalt.normalMap,
    asphalt.roughnessMap,
    asphalt.aoMap,
    concreteSet.map,
    concreteSet.normalMap,
    concreteSet.roughnessMap,
    concreteSet.aoMap,
    steelSet.map,
    steelSet.normalMap,
    steelSet.roughnessMap,
    steelSet.aoMap,
    shadowTexture,
    tireShadowTexture,
  ];

  const allMaterials: THREE.Material[] = [
    ground,
    concrete,
    concreteDark,
    steelDark,
    steelBrushed,
    steelChrome,
    goldDeck,
    goldMatte,
    goldHighlight,
    carDark,
    carLight,
    carMuted,
    carGlass,
    tire,
    rim,
    lampGold,
    lampTail,
    bollardGlow,
    foliage,
    trunk,
    buildingFar,
    contactShadow,
    tireShadow,
    motionStreakMat,
  ];

  return {
    ground,
    concrete,
    concreteDark,
    steelDark,
    steelBrushed,
    steelChrome,
    goldDeck,
    goldMatte,
    goldHighlight,
    carDark,
    carLight,
    carMuted,
    carGlass,
    tire,
    rim,
    lampGold,
    lampTail,
    bollardGlow,
    foliage,
    trunk,
    buildingFar,
    contactShadow,
    tireShadow,
    motionStreakMat,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
      allTextures.forEach((t) => t.dispose());
    },
  };
}
