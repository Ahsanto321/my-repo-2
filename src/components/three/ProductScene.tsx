import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import gsap from 'gsap';
import { createSceneMaterials, type SceneMaterialLibrary } from './materials';
import { setupSceneLighting } from './SceneLighting';
import { buildSceneScenery } from './SceneScenery';
import { buildParkingRig } from './ParkingStructure';
import { buildRigTimeline } from './AnimationTimeline';
import { createCameraController, type CameraControllerHandle } from './CameraController';
import { setLenisPaused } from '../../lib/motion';
import type {
  CameraPresetId,
  ParkingRig,
  ProductSceneHandle,
  ProjectedAnnotation,
  SystemId,
  TimelinePhase,
  VehicleRig,
} from './types';

function probeSoftwareWebGL(): { supported: boolean; software: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { supported: false, software: false };
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL))
      : '';
    const software = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      rendererStr
    );
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, software };
  } catch {
    return { supported: false, software: false };
  }
}

export interface ProductSceneProps {
  systemId: SystemId;
  darkBackdrop?: boolean;
  isPlaying: boolean;
  speed: number;
  activePreset: CameraPresetId;
  showAnnotations: boolean;
  zoomLocked: boolean;
  onProgress?: (progress: number) => void;
  onPhasesReady?: (phases: TimelinePhase[]) => void;
  onAnnotationsProjected?: (pins: ProjectedAnnotation[]) => void;
  onPresetUserCancel?: () => void;
  fallbackImage?: string;
}

/**
 * Persistent zero-lag WebGL engine:
 * - Builds renderer, daylight IBL, procedural PBR textures, scenery, Reflector & subtle bloom ONCE.
 * - Caches all 3 parking rigs in memory so switching between StackPark / GridPark / ParkingTower
 *   is instant (<2ms) with a smooth elastic GSAP pop-in & rotation transition.
 * - Keeps page scroll smooth until `zoomLocked` is enabled, which freezes page scrolling during wheel zoom.
 */
export const ProductScene = forwardRef<ProductSceneHandle, ProductSceneProps>(
  function ProductScene(
    {
      systemId,
      isPlaying,
      speed,
      activePreset,
      showAnnotations,
      zoomLocked,
      onProgress,
      onPhasesReady,
      onAnnotationsProjected,
      onPresetUserCancel,
      fallbackImage,
    },
    ref
  ) {
    const mountRef = useRef<HTMLDivElement>(null);
    const [contextLost, setContextLost] = useState(false);
    const [webglUnavailable, setWebglUnavailable] = useState(false);

    const timelineRef = useRef<gsap.core.Timeline | null>(null);
    const cameraCtrlRef = useRef<CameraControllerHandle | null>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const matsRef = useRef<SceneMaterialLibrary | null>(null);
    const rigCacheRef = useRef<Map<SystemId, ParkingRig>>(new Map());
    const activeRigRef = useRef<ParkingRig | null>(null);
    const trackedVehiclesRef = useRef<{ rig: VehicleRig; prevPos: THREE.Vector3 }[]>([]);
    const isPlayingRef = useRef(isPlaying);
    const speedRef = useRef(speed);
    const showAnnotationsRef = useRef(showAnnotations);
    const zoomLockedRef = useRef(zoomLocked);
    const isHoveredRef = useRef(false);
    const onProgressRef = useRef(onProgress);
    const onPhasesReadyRef = useRef(onPhasesReady);
    const onAnnotationsProjectedRef = useRef(onAnnotationsProjected);
    const onPresetUserCancelRef = useRef(onPresetUserCancel);
    const isSoftwareGlRef = useRef(false);
    const prefersReducedMotionRef = useRef(false);

    isPlayingRef.current = isPlaying;
    speedRef.current = speed;
    showAnnotationsRef.current = showAnnotations;
    zoomLockedRef.current = zoomLocked;
    onProgressRef.current = onProgress;
    onPhasesReadyRef.current = onPhasesReady;
    onAnnotationsProjectedRef.current = onAnnotationsProjected;
    onPresetUserCancelRef.current = onPresetUserCancel;

    const bindTrackedVehicles = (rig: ParkingRig) => {
      const list: { rig: VehicleRig; prevPos: THREE.Vector3 }[] = [];
      const tmp = new THREE.Vector3();
      const push = (v: VehicleRig) => {
        v.group.getWorldPosition(tmp);
        list.push({ rig: v, prevPos: tmp.clone() });
      };
      if (rig.kind === 'stackpark') {
        push(rig.lowerCar);
        push(rig.upperCar);
      } else if (rig.kind === 'gridpark') {
        push(rig.upperCenterCar);
      } else {
        push(rig.incomingCar);
      }
      trackedVehiclesRef.current = list;
    };

    const activateRig = (id: SystemId, animateTransition: boolean) => {
      const scene = sceneRef.current;
      const mats = matsRef.current;
      if (!scene || !mats) return;

      // Kill previous timeline cleanly without disturbing WebGL state
      timelineRef.current?.kill();
      timelineRef.current = null;

      // Hide all cached rigs instantly
      rigCacheRef.current.forEach((cached) => {
        cached.root.visible = false;
      });

      // Retrieve cached rig or build once
      let rig = rigCacheRef.current.get(id);
      if (!rig) {
        rig = buildParkingRig(id, mats);
        rigCacheRef.current.set(id, rig);
        scene.add(rig.root);
      }

      rig.root.visible = true;
      activeRigRef.current = rig;
      bindTrackedVehicles(rig);
      onPhasesReadyRef.current?.(rig.phases);

      // Fun elastic pop-scale + subtle yaw settle animation on switch
      gsap.killTweensOf(rig.root.scale);
      gsap.killTweensOf(rig.root.rotation);
      if (animateTransition && !prefersReducedMotionRef.current && !isSoftwareGlRef.current) {
        gsap.fromTo(
          rig.root.scale,
          { x: 0.88, y: 0.84, z: 0.88 },
          { x: 1, y: 1, z: 1, duration: 0.56, ease: 'back.out(1.45)' }
        );
        gsap.fromTo(
          rig.root.rotation,
          { y: -0.14 },
          { y: 0, duration: 0.58, ease: 'power3.out' }
        );
      } else {
        rig.root.scale.set(1, 1, 1);
        rig.root.rotation.y = 0;
      }

      // Smoothly glide camera to new system's isometric framing
      const camCtrl = cameraCtrlRef.current;
      if (camCtrl) {
        camCtrl.setPreset(rig.cameraPresets.isometric, !animateTransition);
      }

      // Build lightweight fresh GSAP timeline for the active rig
      const tl = buildRigTimeline(rig, (p) => onProgressRef.current?.(p));
      tl.timeScale(speedRef.current);
      timelineRef.current = tl;
      if (isPlayingRef.current && !prefersReducedMotionRef.current) {
        tl.play(0);
      } else {
        tl.pause();
        tl.progress(0.28);
        onProgressRef.current?.(0.28);
      }
    };

    useImperativeHandle(ref, () => ({
      play: () => {
        timelineRef.current?.play();
      },
      pause: () => {
        timelineRef.current?.pause();
      },
      restart: () => {
        const tl = timelineRef.current;
        if (!tl) return;
        tl.progress(0);
        if (isPlayingRef.current) tl.play(0);
        onProgressRef.current?.(0);
      },
      seek: (progress: number) => {
        const clamped = Math.max(0, Math.min(1, progress));
        timelineRef.current?.progress(clamped);
        onProgressRef.current?.(clamped);
      },
      setSpeed: (nextSpeed: number) => {
        timelineRef.current?.timeScale(nextSpeed);
      },
      setPreset: (preset: CameraPresetId) => {
        const rig = activeRigRef.current;
        const ctrl = cameraCtrlRef.current;
        if (rig && ctrl) {
          ctrl.setPreset(rig.cameraPresets[preset]);
        }
      },
      getProgress: () => timelineRef.current?.progress() ?? 0,
    }));

    // Instant zero-lag system switching
    useEffect(() => {
      if (!sceneRef.current) return;
      activateRig(systemId, true);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [systemId]);

    // Sync lock-in scroll-to-zoom state to OrbitControls & Lenis smooth page scroll
    useEffect(() => {
      cameraCtrlRef.current?.setZoomEnabled(zoomLocked);
      if (!zoomLocked) {
        setLenisPaused(false);
      } else if (isHoveredRef.current) {
        setLenisPaused(true);
      }
      return () => {
        setLenisPaused(false);
      };
    }, [zoomLocked]);

    useEffect(() => {
      const tl = timelineRef.current;
      if (!tl) return;
      if (isPlaying) tl.play();
      else tl.pause();
    }, [isPlaying]);

    useEffect(() => {
      timelineRef.current?.timeScale(speed);
    }, [speed]);

    useEffect(() => {
      const rig = activeRigRef.current;
      const ctrl = cameraCtrlRef.current;
      if (rig && ctrl) {
        ctrl.setPreset(rig.cameraPresets[activePreset]);
      }
    }, [activePreset]);

    // One-time persistent WebGL setup (never torn down on tab switch!)
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const capability = probeSoftwareWebGL();
      if (!capability.supported) {
        setWebglUnavailable(true);
        return;
      }
      setWebglUnavailable(false);
      setContextLost(false);

      const isSoftwareGl = capability.software;
      isSoftwareGlRef.current = isSoftwareGl;
      const enablePlanarReflection = !isSoftwareGl;
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      prefersReducedMotionRef.current = prefersReducedMotion;

      const width = container.clientWidth || 640;
      const height = container.clientHeight || 420;

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
        alpha: false,
      });
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75)
      );
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.9;
      renderer.shadowMap.enabled = !isSoftwareGl;
      if (!isSoftwareGl) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }

      const canvas = renderer.domElement;
      canvas.style.display = 'block';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.outline = 'none';
      container.innerHTML = '';
      container.appendChild(canvas);

      const scene = new THREE.Scene();
      sceneRef.current = scene;
      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 180);

      const lighting = setupSceneLighting(scene, renderer, isSoftwareGl);
      const mats = createSceneMaterials(
        renderer.capabilities.getMaxAnisotropy(),
        enablePlanarReflection
      );
      matsRef.current = mats;

      const scenery = buildSceneScenery(mats, enablePlanarReflection, isSoftwareGl);
      scene.add(scenery.group);

      // Build initial active rig immediately
      const initialRig = buildParkingRig(systemId, mats);
      rigCacheRef.current.set(systemId, initialRig);
      scene.add(initialRig.root);
      activeRigRef.current = initialRig;
      bindTrackedVehicles(initialRig);
      onPhasesReadyRef.current?.(initialRig.phases);

      // Restrained HDR bloom (bypassed on software GL)
      let composer: EffectComposer | null = null;
      let bloomPass: UnrealBloomPass | null = null;
      if (!isSoftwareGl) {
        composer = new EffectComposer(renderer);
        composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        composer.addPass(new RenderPass(scene, camera));
        bloomPass = new UnrealBloomPass(
          new THREE.Vector2(width, height),
          0.14,
          0.32,
          1.08
        );
        composer.addPass(bloomPass);
        composer.addPass(new OutputPass());
      }

      const initialPreset = initialRig.cameraPresets[activePreset] || initialRig.cameraPresets.isometric;
      const camCtrl = createCameraController(
        camera,
        canvas,
        initialPreset,
        isSoftwareGl,
        () => onPresetUserCancelRef.current?.()
      );
      camCtrl.setZoomEnabled(zoomLockedRef.current);
      cameraCtrlRef.current = camCtrl;

      // Wheel scroll isolation: page flows freely when unlocked, stays frozen when locked in!
      const handleWheel = (e: WheelEvent) => {
        if (zoomLockedRef.current) {
          e.preventDefault();
          e.stopPropagation();
        }
      };
      const handleEnter = () => {
        isHoveredRef.current = true;
        if (zoomLockedRef.current) setLenisPaused(true);
      };
      const handleLeave = () => {
        isHoveredRef.current = false;
        setLenisPaused(false);
      };
      container.addEventListener('wheel', handleWheel, { passive: false });
      container.addEventListener('mouseenter', handleEnter);
      container.addEventListener('mouseleave', handleLeave);

      // Warm up the other 2 rigs lazily right after first frame so every click is 0ms instant!
      const warmupTimer = window.setTimeout(() => {
        if (!sceneRef.current || !matsRef.current) return;
        (['stackpark', 'gridpark', 'parkingtower'] as SystemId[]).forEach((id) => {
          if (!rigCacheRef.current.has(id) && matsRef.current && sceneRef.current) {
            const extra = buildParkingRig(id, matsRef.current);
            extra.root.visible = false;
            rigCacheRef.current.set(id, extra);
            sceneRef.current.add(extra.root);
          }
        });
      }, 280);

      // Timeline for initial rig
      const tl = buildRigTimeline(initialRig, (p) => onProgressRef.current?.(p));
      tl.timeScale(speedRef.current);
      timelineRef.current = tl;
      if (isPlayingRef.current && !prefersReducedMotion) {
        tl.play();
      } else {
        tl.pause();
        tl.progress(0.28);
        onProgressRef.current?.(0.28);
      }

      const onLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const onRestored = () => {
        setContextLost(false);
      };
      canvas.addEventListener('webglcontextlost', onLost, false);
      canvas.addEventListener('webglcontextrestored', onRestored, false);

      let isInView = true;
      const io = new IntersectionObserver(
        ([entry]) => {
          isInView = entry.isIntersecting;
          if (isInView && isPlayingRef.current && !prefersReducedMotion) {
            timelineRef.current?.resume();
          } else if (!isInView) {
            timelineRef.current?.pause();
          }
        },
        { threshold: 0.05 }
      );
      io.observe(container);

      const ro = new ResizeObserver(() => {
        if (!container) return;
        const w = container.clientWidth || 1;
        const h = container.clientHeight || 1;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (composer && bloomPass) {
          composer.setSize(w, h);
          bloomPass.resolution.set(w, h);
        }
      });
      ro.observe(container);

      const projVec = new THREE.Vector3();
      const tmpPos = new THREE.Vector3();
      let lastProjTime = 0;

      const projectPins = (now: number) => {
        const rig = activeRigRef.current;
        if (!rig || !onAnnotationsProjectedRef.current || !showAnnotationsRef.current) return;
        if (now - lastProjTime < 65) return;
        lastProjTime = now;
        const w = container.clientWidth || 1;
        const h = container.clientHeight || 1;

        const pins: ProjectedAnnotation[] = rig.annotations.map((spec) => {
          projVec.set(...spec.anchor);
          let attachObj: THREE.Object3D = rig.root;
          if (spec.attachTo === 'primaryDeck') {
            if (rig.kind === 'stackpark') attachObj = rig.upperDeck;
            else if (rig.kind === 'gridpark') attachObj = rig.upperCenterDeck;
          } else if (spec.attachTo === 'shuttleDeck' && rig.kind === 'gridpark') {
            attachObj = rig.lowerShuttleDeck;
          } else if (spec.attachTo === 'liftCab' && rig.kind === 'parkingtower') {
            attachObj = rig.liftCab;
          }
          attachObj.localToWorld(projVec);
          projVec.project(camera);
          const visible = projVec.z >= -1 && projVec.z <= 1;
          return {
            id: spec.id,
            label: spec.label,
            detail: spec.detail,
            x: (projVec.x * 0.5 + 0.5) * w,
            y: (-projVec.y * 0.5 + 0.5) * h,
            visible,
          };
        });
        onAnnotationsProjectedRef.current(pins);
      };

      const updateMotionBlurStreaks = (delta: number) => {
        const dt = Math.max(delta, 0.008);
        trackedVehiclesRef.current.forEach((entry) => {
          entry.rig.group.getWorldPosition(tmpPos);
          const vel = tmpPos.distanceTo(entry.prevPos) / dt;
          entry.prevPos.copy(tmpPos);
          const streakMat = entry.rig.group.userData
            .motionStreakMat as THREE.MeshBasicMaterial | undefined;
          if (streakMat) {
            const targetOpacity = isPlayingRef.current
              ? Math.min(0.45, Math.max(0, (vel - 0.35) * 0.14))
              : 0;
            streakMat.opacity += (targetOpacity - streakMat.opacity) * 0.18;
          }
        });
      };

      const clock = new THREE.Clock();
      let disposed = false;
      let rafId = 0;
      let timeoutId = 0;
      let elapsed = 0;

      const scheduleNext = (cb: () => void) => {
        if (disposed) return;
        if (isSoftwareGl) {
          timeoutId = window.setTimeout(cb, 50);
        } else {
          rafId = window.requestAnimationFrame(cb);
        }
      };

      const tick = (now?: number) => {
        if (disposed) return;
        const delta = Math.min(clock.getDelta(), 0.05);
        elapsed += delta;
        if (isInView && !document.hidden) {
          camCtrl.update(delta);
          const currentRigKind = activeRigRef.current?.kind ?? systemId;
          const currentProgress = timelineRef.current?.progress() ?? 0;
          scenery.updateOperator(currentRigKind, currentProgress, elapsed);
          updateMotionBlurStreaks(delta);
          if (composer) {
            composer.render();
          } else {
            renderer.render(scene, camera);
          }
          projectPins(now ?? performance.now());
        }
        scheduleNext(tick);
      };

      scheduleNext(tick);

      return () => {
        disposed = true;
        window.clearTimeout(warmupTimer);
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(timeoutId);
        setLenisPaused(false);
        container.removeEventListener('wheel', handleWheel);
        container.removeEventListener('mouseenter', handleEnter);
        container.removeEventListener('mouseleave', handleLeave);
        io.disconnect();
        ro.disconnect();
        canvas.removeEventListener('webglcontextlost', onLost);
        canvas.removeEventListener('webglcontextrestored', onRestored);
        timelineRef.current?.kill();
        timelineRef.current = null;
        camCtrl.dispose();
        cameraCtrlRef.current = null;
        activeRigRef.current = null;
        rigCacheRef.current.clear();
        sceneRef.current = null;
        matsRef.current = null;
        composer?.dispose();
        scenery.dispose();

        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
          }
        });
        mats.dispose();
        lighting.dispose();
        renderer.dispose();
        if (canvas.parentElement === container) {
          container.removeChild(canvas);
        }
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
      <div
        className={`relative h-full w-full select-none overflow-hidden transition-shadow duration-300 ${
          zoomLocked ? 'ring-2 ring-inset ring-[#FCCC00]/75' : ''
        }`}
      >
        <div
          ref={mountRef}
          className={`h-full w-full ${
            zoomLocked
              ? 'cursor-zoom-in active:cursor-grabbing'
              : 'cursor-grab active:cursor-grabbing'
          }`}
          aria-label={`Interactive 3D visualization of ${systemId}`}
        />
        {(webglUnavailable || contextLost) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#181818] p-6 text-center text-[#F7F6F2]">
            {fallbackImage && (
              <img
                src={fallbackImage}
                alt="Parking system photograph"
                className="mb-5 max-h-56 w-auto rounded-xl object-cover opacity-85"
              />
            )}
            <p className="font-display text-xl text-white">
              3D preview unavailable on this device
            </p>
            <p className="mt-2 max-w-md text-sm text-[#EEEDE8]/75">
              WebGL hardware graphics could not be initialized. You can still explore system photography and request a customised site plan.
            </p>
          </div>
        )}
      </div>
    );
  }
);
