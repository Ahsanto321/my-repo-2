import { useState, useEffect } from 'react';
import { X, Play, Pause } from 'lucide-react';
import { PARKING_SYSTEMS, type ParkingSystem } from '../data/tangent';

interface SystemWalkthroughModalProps {
  isOpen: boolean;
  initialSystemId?: ParkingSystem['id'];
  onClose: () => void;
  onRequestQuote: (systemName: string) => void;
}

export function SystemWalkthroughModal({
  isOpen,
  initialSystemId = 'stackpark',
  onClose,
  onRequestQuote,
}: SystemWalkthroughModalProps) {
  const [activeId, setActiveId] = useState<ParkingSystem['id']>(initialSystemId);
  const [isPlaying, setIsPlaying] = useState(true);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    setActiveId(initialSystemId);
    setStepIndex(0);
    setIsPlaying(true);
  }, [initialSystemId, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % 3);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isOpen, isPlaying]);

  if (!isOpen) return null;

  const system = PARKING_SYSTEMS.find((s) => s.id === activeId) ?? PARKING_SYSTEMS[0];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-ink/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkthrough-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-surface rounded-t-2xl sm:rounded-xl border border-line shadow-2xl overflow-hidden max-h-[92svh] flex flex-col pb-[env(safe-area-inset-bottom)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 px-4 sm:px-7 py-3.5 sm:py-4 border-b border-line shrink-0">
          <div>
            <h2 id="walkthrough-title" className="font-display text-2xl sm:text-3xl text-ink">
              System Walkthrough
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close system walkthrough"
            className="inline-flex items-center justify-center w-11 h-11 rounded-md text-ink-muted hover:text-ink hover:bg-surface-subtle transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* System switcher tabs */}
        <div className="px-4 sm:px-7 pt-3.5 pb-3 border-b border-line bg-canvas/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 shrink-0">
          <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-surface-subtle rounded-lg w-full sm:w-auto" role="tablist" aria-label="Select parking system">
            {PARKING_SYSTEMS.map((item) => {
              const selected = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveId(item.id);
                    setStepIndex(0);
                  }}
                  className={`min-h-[40px] px-2 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-all whitespace-nowrap text-center cursor-pointer ${
                    selected
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-semibold text-ink border border-line bg-surface rounded-md hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause Motion' : 'Play Motion'}</span>
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-4 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
          {/* Interactive SVG schematic */}
          <div className="lg:col-span-7 bg-canvas rounded-lg border border-line p-4 sm:p-6">
            <div className="aspect-[16/10] w-full flex items-center justify-center">
              <SystemDiagram systemId={system.id} stepIndex={stepIndex} isPlaying={isPlaying} />
            </div>
            <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs text-ink-muted">
              <span className="font-semibold text-ink">{system.name}</span>
              <span>{system.capacityLabel}</span>
            </div>
          </div>

          {/* Step breakdown */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {system.walkthroughSteps.map((step, idx) => {
              const active = idx === stepIndex;
              return (
                <button
                  key={step.title}
                  type="button"
                  onClick={() => {
                    setStepIndex(idx);
                    setIsPlaying(false);
                  }}
                  className={`text-left p-4 rounded-lg border transition-all cursor-pointer ${
                    active
                      ? 'bg-accent-soft border-tangent-gold text-ink'
                      : 'bg-surface border-line text-ink-muted hover:border-line-strong'
                  }`}
                >
                  <h3 className="font-display text-xl sm:text-2xl text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-ink-muted">
                    {step.detail}
                  </p>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestQuote(system.name);
              }}
              className="mt-2 inline-flex items-center justify-center min-h-[48px] px-6 py-3 text-sm font-semibold text-ink bg-tangent-gold hover:bg-tangent-gold-hover active:scale-[0.98] rounded-full transition-all cursor-pointer"
            >
              Request quote for {system.name}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CarShape({ x, y, fill = '#141918' }: { x: number; y: number; fill?: string }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path d="M8 22 L15 10 L46 10 L56 22 Z" fill={fill} opacity="0.92" />
      <rect x="2" y="20" width="62" height="12" rx="4" fill={fill} />
      <circle cx="15" cy="33" r="4.5" fill="#F6F7F6" stroke={fill} strokeWidth="2.5" />
      <circle cx="51" cy="33" r="4.5" fill="#F6F7F6" stroke={fill} strokeWidth="2.5" />
    </g>
  );
}

function SystemDiagram({
  systemId,
  stepIndex,
  isPlaying,
}: {
  systemId: ParkingSystem['id'];
  stepIndex: number;
  isPlaying: boolean;
}) {
  if (systemId === 'stackpark') {
    const upperOffset = stepIndex === 0 ? 0 : -64;
    const showLowerCar = stepIndex === 2;
    return (
      <svg viewBox="0 0 360 220" className="w-full h-full" aria-label="StackPark two-level hydraulic diagram">
        {/* Concrete floor */}
        <line x1="28" y1="196" x2="332" y2="196" stroke="#141918" strokeWidth="2.5" />
        {/* Side steel columns */}
        <rect x="88" y="42" width="10" height="154" rx="2" fill="#4C5753" />
        <rect x="262" y="42" width="10" height="154" rx="2" fill="#4C5753" />
        {/* Crossbeam header */}
        <rect x="84" y="38" width="192" height="6" rx="1" fill="#141918" />
        {/* Upper lifting platform + car */}
        <g
          className="transition-transform duration-700 ease-out"
          style={{
            transform: `translateY(${upperOffset}px)`,
            ...(isPlaying ? {} : {}),
          }}
        >
          <rect x="98" y="176" width="164" height="8" rx="1.5" fill="#FCCC00" />
          <CarShape x={147} y={139} fill="#141918" />
        </g>
        {/* Lower ground car */}
        <g className="transition-opacity duration-500" style={{ opacity: showLowerCar ? 1 : 0.14 }}>
          <CarShape x={147} y={158} fill="#4C5753" />
        </g>
        {/* Clear guide arrows */}
        <text x="42" y="114" fill="#66736E" fontSize="10" fontFamily="Nunito Sans, sans-serif">
          2x
        </text>
        <text x="292" y="106" fill="#8C6D00" fontSize="10" fontWeight="600" fontFamily="Nunito Sans, sans-serif">
          {stepIndex === 0 ? 'DOWN' : 'LIFT'}
        </text>
      </svg>
    );
  }

  if (systemId === 'gridpark') {
    const shiftX = stepIndex === 0 ? 0 : 88;
    const dropY = stepIndex === 1 ? 76 : stepIndex === 2 ? 76 : 0;
    return (
      <svg viewBox="0 0 360 220" className="w-full h-full" aria-label="GridPark sliding and lifting puzzle diagram">
        <line x1="20" y1="196" x2="340" y2="196" stroke="#141918" strokeWidth="2.5" />
        {/* 3x2 Frame grid */}
        <rect x="44" y="42" width="272" height="154" fill="none" stroke="#C5CEC9" strokeWidth="2" />
        <line x1="135" y1="42" x2="135" y2="196" stroke="#DCE2DF" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="225" y1="42" x2="225" y2="196" stroke="#DCE2DF" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="44" y1="119" x2="316" y2="119" stroke="#DCE2DF" strokeWidth="1.5" strokeDasharray="4 4" />

        {/* Upper row stationary cars */}
        <rect x="52" y="104" width="76" height="6" rx="1" fill="#4C5753" />
        <CarShape x={57} y={67} fill="#4C5753" />

        {/* Target upper car dropping into empty ground slot */}
        <g className="transition-transform duration-700 ease-out" style={{ transform: `translateY(${dropY}px)` }}>
          <rect x="142" y="104" width="76" height="6" rx="1" fill="#FCCC00" />
          <CarShape x={147} y={67} fill="#FCCC00" />
        </g>

        <rect x="232" y="104" width="76" height="6" rx="1" fill="#4C5753" />
        <CarShape x={237} y={67} fill="#4C5753" />

        {/* Lower row sliding car */}
        <g className="transition-transform duration-700 ease-out" style={{ transform: `translateX(${shiftX}px)` }}>
          <rect x="142" y="182" width="76" height="6" rx="1" fill="#141918" />
          <CarShape x={147} y={145} fill="#141918" />
        </g>
        <rect x="52" y="182" width="76" height="6" rx="1" fill="#4C5753" />
        <CarShape x={57} y={145} fill="#4C5753" />
      </svg>
    );
  }

  // ParkingTower diagram
  const cabY = stepIndex === 0 ? 156 : stepIndex === 1 ? 68 : 112;
  return (
    <svg viewBox="0 0 360 220" className="w-full h-full" aria-label="ParkingTower vertical residential core diagram">
      <line x1="28" y1="202" x2="332" y2="202" stroke="#141918" strokeWidth="2.5" />
      {/* Tower outer frame */}
      <rect x="96" y="20" width="168" height="182" fill="#FFFFFF" stroke="#141918" strokeWidth="2.5" rx="3" />
      {/* Central lift shaft */}
      <line x1="146" y1="20" x2="146" y2="202" stroke="#DCE2DF" strokeWidth="1.5" />
      <line x1="214" y1="20" x2="214" y2="202" stroke="#DCE2DF" strokeWidth="1.5" />
      {/* Floor shelves */}
      {[64, 110, 156].map((yPos) => (
        <g key={yPos}>
          <line x1="96" y1={yPos} x2="146" y2={yPos} stroke="#C5CEC9" strokeWidth="2" />
          <line x1="214" y1={yPos} x2="264" y2={yPos} stroke="#C5CEC9" strokeWidth="2" />
        </g>
      ))}
      {/* Parked cars in tower bays */}
      <rect x="104" y="42" width="34" height="16" rx="3" fill="#4C5753" />
      <rect x="222" y="42" width="34" height="16" rx="3" fill="#4C5753" />
      <rect x="104" y="88" width="34" height="16" rx="3" fill="#4C5753" />
      <rect x="222" y="134" width="34" height="16" rx="3" fill="#4C5753" />

      {/* Moving central cab */}
      <g className="transition-transform duration-700 ease-out" style={{ transform: `translateY(${cabY}px)` }}>
        <rect x="152" y="0" width="56" height="38" rx="3" fill="#FCF6D8" stroke="#181818" strokeWidth="2" />
        <rect x="163" y="13" width="34" height="16" rx="3" fill="#FCCC00" stroke="#181818" strokeWidth="1" />
      </g>
      {/* Entry arrow */}
      <text x="278" y="185" fill="#8C6D00" fontSize="10" fontWeight="600" fontFamily="Nunito Sans, sans-serif">
        ENTRY
      </text>
      <text x="278" y="54" fill="#66736E" fontSize="10" fontFamily="Nunito Sans, sans-serif">
        LVL 3
      </text>
      <text x="278" y="100" fill="#66736E" fontSize="10" fontFamily="Nunito Sans, sans-serif">
        LVL 2
      </text>
    </svg>
  );
}
