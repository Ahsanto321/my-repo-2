import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Unlock,
  UserCheck,
} from 'lucide-react';
import { PARKING_SYSTEMS, type ParkingSystem } from '../../data/tangent';
import { ProductScene } from './ProductScene';
import type {
  CameraPresetId,
  ProductSceneHandle,
  SystemId,
  TimelinePhase,
} from './types';

export interface ProductSceneControllerProps {
  initialSystem?: SystemId;
  activeSystem?: SystemId;
  onSystemChange?: (id: SystemId) => void;
  variant?: 'stage' | 'modal';
  onRequestQuote?: (systemName: string) => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;

const CAMERA_PRESETS: { id: CameraPresetId; label: string }[] = [
  { id: 'isometric', label: 'Iso' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'top', label: 'Top' },
  { id: 'detail', label: 'Detail' },
];

export default function ProductSceneController({
  initialSystem = 'stackpark',
  activeSystem,
  onSystemChange,
  variant = 'stage',
  onRequestQuote,
}: ProductSceneControllerProps) {
  const sceneRef = useRef<ProductSceneHandle>(null);
  const [internalSystem, setInternalSystem] = useState<SystemId>(initialSystem);
  const currentSystem = activeSystem ?? internalSystem;

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [progress, setProgress] = useState(0);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('isometric');
  const [controlsOpen, setControlsOpen] = useState(variant === 'modal');
  // In fullscreen modal, zoom is locked in automatically; on inline page, user explicitly locks in!
  const [zoomLocked, setZoomLocked] = useState(variant === 'modal');
  const [phases, setPhases] = useState<TimelinePhase[]>([]);

  const systemMeta: ParkingSystem =
    PARKING_SYSTEMS.find((s) => s.id === currentSystem) ?? PARKING_SYSTEMS[0];

  const handleSelectSystem = useCallback(
    (id: SystemId) => {
      if (id === currentSystem) return;
      if (activeSystem === undefined) {
        setInternalSystem(id);
      }
      onSystemChange?.(id);
      setActivePreset('isometric');
      setProgress(0);
      setIsPlaying(true);
    },
    [activeSystem, currentSystem, onSystemChange]
  );

  // Release zoom lock cleanly on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && zoomLocked && variant === 'stage') {
        setZoomLocked(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomLocked, variant]);

  useEffect(() => {
    setActivePreset('isometric');
    setProgress(0);
  }, [currentSystem]);

  const handleTogglePlay = () => setIsPlaying((prev) => !prev);

  const handleRestart = () => {
    sceneRef.current?.restart();
    setProgress(0);
    setIsPlaying(true);
  };

  const handleScrub = (val: number) => {
    setProgress(val);
    sceneRef.current?.seek(val);
  };

  const handlePreset = (id: CameraPresetId) => {
    setActivePreset(id);
    sceneRef.current?.setPreset(id);
  };

  const handleToggleLock = () => {
    setZoomLocked((prev) => !prev);
  };

  const activePhase =
    phases.find((p) => progress >= p.start && progress <= p.end) ?? phases[0];

  const getOperatorStep = (sys: SystemId, p: number): string => {
    if (sys === 'stackpark') {
      if (p < 0.13) return 'Walk up to the control pedestal beside the bay.';
      if (p < 0.30) return 'Guide or drive the lower vehicle clear onto the apron.';
      if (p < 0.47) return 'Press and hold the run button while the upper deck lowers.';
      if (p < 0.68) return 'Drive the upper vehicle off (or park inside) once aligned.';
      if (p < 0.83) return 'Hold the button to raise the upper deck back into storage.';
      return 'Step behind the yellow line while the lower vehicle reparks.';
    }
    if (sys === 'gridpark') {
      if (p < 0.10) return 'Approach the keypad kiosk outside the bay.';
      if (p < 0.18) return 'Enter your bay number to call the upper platform down.';
      if (p < 0.46) return 'Stand clear behind the yellow zone as the shuttle shifts.';
      if (p < 0.68) return 'Drive smoothly out of (or into) the open ground bay.';
      return 'Stay behind the safety line while the grid resets itself.';
    }
    if (p < 0.13) return 'Drive slowly into the ground-level hoist bay and exit the car.';
    if (p < 0.22) return 'Tap your RFID key card at the kiosk to confirm parking.';
    if (p < 0.56) return 'Wait outside the safety zone — the lift stores your car automatically.';
    if (p < 0.68) return 'Tap your card at the kiosk when you return to retrieve the car.';
    if (p < 0.89) return 'Stand clear while the automated lift brings your car back down.';
    return 'Enter your vehicle and drive safely off the approach apron.';
  };

  const operatorStep = getOperatorStep(currentSystem, progress);

  const isModal = variant === 'modal';

  return (
    <div
      className={
        isModal
          ? 'flex h-full min-h-[560px] flex-col bg-[#141414] text-[#F7F6F2]'
          : 'flex flex-col overflow-hidden border border-white/15 bg-[#141414] text-[#F7F6F2] sm:rounded-2xl'
      }
    >
      {/* Top Bar: Instant System Switcher & Quote Button */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5 sm:px-7">
        <div
          className="flex items-center gap-1.5 rounded-full bg-white/[0.06] p-1"
          role="tablist"
          aria-label="Parking system 3D models"
        >
          {PARKING_SYSTEMS.map((sys) => {
            const active = sys.id === currentSystem;
            return (
              <button
                key={sys.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectSystem(sys.id)}
                className={`tab-kinetic rounded-full px-4 py-1.5 text-xs font-semibold tracking-tight transition-all sm:text-sm ${
                  active
                    ? 'bg-[#FCCC00] text-[#181818] scale-[1.03] shadow-sm'
                    : 'text-[#EEEDE8]/75 hover:text-white'
                }`}
              >
                {sys.name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          {!isModal && (
            <button
              type="button"
              data-silent
              onClick={handleToggleLock}
              aria-pressed={zoomLocked}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.06em] transition-all active:scale-95 ${
                zoomLocked
                  ? 'border-[#FCCC00] bg-[#FCCC00] text-[#181818]'
                  : 'border-white/25 bg-white/[0.06] text-[#F7F6F2] hover:border-[#FCCC00] hover:text-[#FCCC00]'
              }`}
            >
              {zoomLocked ? (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>Zoom Locked · Esc</span>
                </>
              ) : (
                <>
                  <Unlock className="h-3.5 w-3.5" />
                  <span>Lock Zoom</span>
                </>
              )}
            </button>
          )}
          {onRequestQuote && (
            <button
              type="button"
              onClick={() => onRequestQuote(systemMeta.name)}
              className="btn-kinetic btn-kinetic-accent rounded-full px-5 py-2 text-xs font-bold uppercase tracking-[0.08em]"
            >
              <span>Request Quote</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Unobstructed 3D WebGL Viewport */}
      <div
        className={`relative w-full overflow-hidden bg-[#c8daea] ${
          isModal
            ? 'min-h-[380px] flex-1 sm:min-h-[480px]'
            : 'h-[58vh] min-h-[420px] max-h-[700px] sm:h-[64vh]'
        }`}
      >
        <ProductScene
          ref={sceneRef}
          systemId={currentSystem}
          isPlaying={isPlaying}
          speed={speed}
          activePreset={activePreset}
          showAnnotations={false}
          zoomLocked={zoomLocked}
          onProgress={setProgress}
          onPhasesReady={setPhases}
          fallbackImage={systemMeta.image}
        />

        {/* Clear Lock-In Zoom Status Pill */}
        <div className="pointer-events-none absolute top-4 left-5 hidden items-center gap-2 rounded-full bg-[#141414]/82 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.09em] text-[#F7F6F2]/90 sm:flex">
          {zoomLocked ? (
            <>
              <Lock className="h-3 w-3 text-[#FCCC00]" />
              <span className="text-[#FCCC00]">Scroll-to-zoom active · page frozen</span>
            </>
          ) : (
            <>
              <span>Drag to orbit</span>
              <span aria-hidden="true">·</span>
              <span>Click Lock Zoom to scroll-zoom</span>
            </>
          )}
        </div>

        {/* Bottom Dock Transport Bar */}
        <div className="absolute right-0 bottom-0 left-0 flex flex-col border-t border-white/10 bg-[#181818]/96">
          <div className="flex flex-wrap items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-6">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#FCCC00] text-[#181818] transition-transform hover:scale-105 hover:bg-[#E5B800] active:scale-95"
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5 translate-x-[1px]" />
                )}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                aria-label="Restart animation"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 text-[#F7F6F2] transition-colors hover:border-[#FCCC00] hover:text-[#FCCC00]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex min-w-[140px] flex-1 items-center gap-3">
              <input
                type="range"
                min={0}
                max={1}
                step={0.002}
                value={progress}
                onChange={(e) => handleScrub(parseFloat(e.target.value))}
                aria-label="Animation timeline progress"
                className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/20 accent-[#FCCC00]"
              />
              <span className="w-10 text-right font-sans text-xs tabular-nums text-[#EEEDE8]/85">
                {Math.round(progress * 100)}%
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setControlsOpen((v) => !v)}
                aria-expanded={controlsOpen}
                className="flex h-9 cursor-pointer items-center gap-1 rounded-full border border-white/25 px-3.5 text-xs font-semibold text-[#F7F6F2] transition-colors hover:border-[#FCCC00] hover:text-[#FCCC00]"
              >
                <span>{controlsOpen ? 'Less' : 'Camera'}</span>
                {controlsOpen ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {controlsOpen && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-4 py-3 sm:px-6">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#EEEDE8]/55">
                  Camera
                </span>
                {CAMERA_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePreset(preset.id)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      activePreset === preset.id
                        ? 'border-[#FCCC00] bg-[#FCCC00] text-[#181818]'
                        : 'border-white/20 text-[#EEEDE8]/80 hover:border-white/50 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#EEEDE8]/55">
                  Speed
                </span>
                {SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSpeed(opt)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                      speed === opt
                        ? 'border-[#FCCC00] bg-[#FCCC00] text-[#181818]'
                        : 'border-white/20 text-[#EEEDE8]/80 hover:border-white/50 hover:text-white'
                    }`}
                  >
                    {opt}×
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Synchronized Cycle Phase & Human Operator Step Strip */}
      <div className="grid grid-cols-1 divide-y divide-white/10 border-t border-white/10 bg-[#181818] sm:grid-cols-12 sm:divide-x sm:divide-y-0">
        <div className="p-5 sm:col-span-5 sm:px-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#FCCC00]">
            Active Cycle Phase
          </p>
          <p className="mt-1 font-display text-xl text-white">
            {activePhase?.label ?? systemMeta.name}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#EEEDE8]/75">
            {activePhase?.description ?? systemMeta.summary}
          </p>
          <div className="mt-3 flex items-start gap-2 border-t border-white/10 pt-2.5">
            <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FCCC00]" />
            <p className="text-xs leading-relaxed text-[#F7F6F2]/90">
              <span className="font-bold uppercase tracking-[0.06em] text-[#FCCC00]">
                What you do:{' '}
              </span>
              {operatorStep}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 p-5 sm:col-span-7 sm:px-7">
          {phases.map((phase) => {
            const isCurrent = activePhase?.id === phase.id;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => {
                  handleScrub(phase.start + 0.01);
                  setIsPlaying(false);
                }}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-left text-xs font-semibold transition-colors ${
                  isCurrent
                    ? 'border-[#FCCC00] bg-[#FCCC00] text-[#181818]'
                    : 'border-white/20 text-[#EEEDE8]/75 hover:border-[#FCCC00]/60 hover:text-white'
                }`}
              >
                {phase.label}
              </button>
            );
          })}
          <p className="mt-2 w-full text-xs text-[#EEEDE8]/50 md:hidden">
            Illustrative 3D visualization — not an exact CAD specification.
          </p>
        </div>
      </div>
    </div>
  );
}
