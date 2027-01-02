import { useRef, useState, type PointerEvent } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { playClickSound } from '../lib/sound';
import { CarElevationSvg } from './CarElevationSvg';

const GRIDPARK_SLOTS: {
  row: number;
  col: number;
  color: string;
  variant: 'sedan' | 'suv';
}[] = [
  { row: 0, col: 0, color: '#FCCC00', variant: 'suv' },
  { row: 0, col: 1, color: '#E8E5DC', variant: 'sedan' },
  { row: 0, col: 2, color: '#8A94A0', variant: 'suv' },
  { row: 1, col: 0, color: '#6E7C8B', variant: 'sedan' },
  { row: 1, col: 1, color: '#FCCC00', variant: 'sedan' },
  { row: 1, col: 2, color: '#D7D4CB', variant: 'suv' },
  { row: 2, col: 0, color: '#E8E5DC', variant: 'sedan' },
  // row 2, col 1 is open transfer bay
  { row: 2, col: 2, color: '#FCCC00', variant: 'suv' },
];

const GROUND_SLOTS: { col: number; color: string; variant: 'sedan' | 'suv' }[] = [
  { col: 0, color: '#2F353D', variant: 'sedan' },
  { col: 1, color: '#535C66', variant: 'suv' },
  { col: 2, color: '#282C33', variant: 'sedan' },
];

/**
 * Interactive drag-to-compare architectural elevation showing the exact same
 * 3-bay ground width: flat conventional parking (3 cars) vs GridPark (8 cars).
 */
export function BeforeAfterBlueprint() {
  const [split, setSplit] = useState(50);
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(8, Math.min(92, pct)));
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
    playClickSound('lock');
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
    playClickSound('unlock');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.06em] text-tangent-gold-ink">
            Same Plot Comparison
          </p>
          <h2 className="mt-2 font-display text-[clamp(2.2rem,4.4vw,3.75rem)] leading-[1.06] text-ink">
            Drag to compare the exact same plot.
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-ink-muted sm:text-base">
          Slide across the elevation to compare conventional ground parking (3 cars) with a GridPark layout (8 cars) on the same 3-bay width.
        </p>
      </div>

      {/* Draggable Blueprint Stage */}
      <div
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        role="slider"
        tabIndex={0}
        aria-label="Compare conventional ground parking with Tangent GridPark"
        aria-valuemin={8}
        aria-valuemax={92}
        aria-valuenow={Math.round(split)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setSplit((v) => Math.max(8, v - 5));
          if (e.key === 'ArrowRight') setSplit((v) => Math.min(92, v + 5));
        }}
        className="depth-frame relative min-h-[360px] w-full cursor-ew-resize select-none overflow-hidden border border-[#2C3F5E] bg-[#0D1624] touch-none sm:min-h-[430px]"
      >
        {/* RIGHT / UNDERNEATH: Tangent GridPark 8-in-3 */}
        <div className="absolute inset-0 flex flex-col justify-between bg-[#0D1624] p-5 text-[#F4F1EA] sm:p-10">
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.06em] text-[#FCCC00]">
            <span>3-Bay Ground Width</span>
            <span>Tangent GridPark · 8 Cars</span>
          </div>

          <div className="mx-auto w-full max-w-[760px] flex-1 flex flex-col justify-center py-4">
            <div className="grid grid-cols-3 grid-rows-3 border-2 border-[#FCCC00] bg-[#132036]">
              {[0, 1, 2].map((row) =>
                [0, 1, 2].map((col) => {
                  const car = GRIDPARK_SLOTS.find(
                    (c) => c.row === row && c.col === col
                  );
                  return (
                    <div
                      key={`${row}-${col}`}
                      className={`flex items-end justify-center border border-white/15 px-3 pt-4 pb-2 ${
                        row === 2 ? 'border-b-[3px] border-b-[#FCCC00]' : 'border-b-[3px] border-b-[#777d89]'
                      }`}
                    >
                      {car ? (
                        <CarElevationSvg
                          bodyColor={car.color}
                          variant={car.variant}
                          className="h-auto w-full max-w-[185px]"
                        />
                      ) : (
                        <div className="flex h-full min-h-[54px] items-center justify-center text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FCCC00]">
                          Open Bay
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-t-2 border-[#FCCC00] pt-3">
            <span className="text-xs text-[#EEEDE8]/60">Same ground footprint</span>
            <span className="font-display text-xl text-[#FCCC00] sm:text-2xl">
              GridPark: 8 Cars
            </span>
          </div>
        </div>

        {/* LEFT / CLIPPED OVERLAY: Conventional Ground Parking (Muted Architectural Blue-Slate) */}
        <div
          className="absolute inset-0 flex flex-col justify-between bg-[#1B2B45] p-5 text-[#F4F1EA] sm:p-10"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.06em] text-[#A6B4C8]">
            <span>Conventional Ground · 3 Cars</span>
            <span>Same 3-Bay Width</span>
          </div>

          <div className="mx-auto w-full max-w-[760px] flex-1 flex flex-col justify-center py-4">
            <div className="grid grid-cols-3 grid-rows-3 border-2 border-white/20 bg-[#142238]">
              {/* Two upper empty airspace rows */}
              {[0, 1].map((row) =>
                [0, 1, 2].map((col) => (
                  <div
                    key={`empty-${row}-${col}`}
                    className="flex items-center justify-center border border-dashed border-white/12 px-3 pt-4 pb-2 min-h-[78px] sm:min-h-[96px]"
                  >
                    {row === 0 && col === 1 && (
                      <span className="text-center text-xs font-medium text-[#787F8A]">
                        Unused air
                      </span>
                    )}
                  </div>
                ))
              )}
              {/* Ground row: 3 conventional cars */}
              {GROUND_SLOTS.map((car) => (
                <div
                  key={`g-${car.col}`}
                  className="flex items-end justify-center border border-white/12 border-b-[3px] border-b-[#9AA2AE] bg-[#262B35] px-3 pt-4 pb-2"
                >
                  <CarElevationSvg
                    bodyColor={car.color}
                    variant={car.variant}
                    accentLine="rgba(255,255,255,0.22)"
                    className="h-auto w-full max-w-[185px]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t-2 border-white/30 pt-3">
            <span className="font-display text-xl text-[#F2EFE9] sm:text-2xl">
              Standard Ground: 3 Cars
            </span>
            <span className="text-xs text-[#A9AFB8]">Single-level bays</span>
          </div>
        </div>

        {/* Crisp flat divider handle (zero glow) */}
        <div
          style={{ left: `${split}%` }}
          className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-[#FCCC00]"
        >
          <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#181818] bg-[#FCCC00] text-[#181818]">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Quick snap presets */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSplit(88)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              split >= 72
                ? 'bg-[#F2EFE9] text-[#14161A]'
                : 'border border-line-strong text-ink-muted hover:border-white/50 hover:text-ink'
            }`}
          >
            Standard · 3 Cars
          </button>
          <button
            type="button"
            onClick={() => setSplit(50)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              split > 28 && split < 72
                ? 'bg-[#FCCC00] text-[#14161A]'
                : 'border border-line-strong text-ink-muted hover:border-white/50 hover:text-ink'
            }`}
          >
            Split View
          </button>
          <button
            type="button"
            onClick={() => setSplit(12)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              split <= 28
                ? 'bg-[#1D222B] text-[#FCCC00] border border-[#FCCC00]/55'
                : 'border border-line-strong text-ink-muted hover:border-white/50 hover:text-ink'
            }`}
          >
            GridPark · 8 Cars
          </button>
        </div>
        <span className="text-xs text-ink-muted tabular-nums">
          GridPark ratio: 8 in 3 bays · 14 in 5 bays
        </span>
      </div>
    </div>
  );
}
