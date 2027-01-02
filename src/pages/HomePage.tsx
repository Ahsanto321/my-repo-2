import { lazy, Suspense, useRef, useState } from 'react';
import { Minus, Phone, Play, Plus } from 'lucide-react';
import {
  CLIENT_REVIEWS,
  COMPANY,
  MEDIA,
  PARKING_SYSTEMS,
  PROCESS_STEPS,
  SERVICES,
  type ParkingSystem,
  type RouteId,
} from '../data/tangent';
import { scrollToElement, usePageAnimations } from '../lib/motion';
import { BeforeAfterBlueprint } from '../components/BeforeAfterBlueprint';
import { ElevatorScrollRail } from '../components/ElevatorScrollRail';
import { ReviewDeck } from '../components/ReviewDeck';

const ProductSceneController = lazy(
  () => import('../components/three/ProductSceneController')
);

interface HomePageProps {
  onNavigate: (route: RouteId, system?: ParkingSystem['id']) => void;
  onRequestQuote: (systemName: string) => void;
  onOpenWalkthrough: (systemId: ParkingSystem['id']) => void;
}

const SHOWCASE_MARQUEE = [
  'StackPark',
  'GridPark',
  'ParkingTower',
  'Custom Site-Plan Design',
  'In-House Fabrication',
  'TMC OC Readiness',
  '1,000+ Daily Clients in Thane',
];

export function HomePage({
  onNavigate,
  onRequestQuote,
  onOpenWalkthrough,
}: HomePageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [stageSystemId, setStageSystemId] = useState<ParkingSystem['id']>('stackpark');
  const [activeShutterId, setActiveShutterId] = useState<ParkingSystem['id']>('stackpark');
  const [openServiceIdx, setOpenServiceIdx] = useState<number | null>(0);

  usePageAnimations(containerRef, 'home');

  const handleInspectInStage = (id: ParkingSystem['id']) => {
    setStageSystemId(id);
    scrollToElement('interactive-3d-stage');
  };

  return (
    <div ref={containerRef} className="bg-canvas text-ink">
      {/* Vertical Elevator Scroll Rail (Desktop xl+) */}
      <ElevatorScrollRail />

      {/* L1. Sticky Architectural Dusk Hero — next Midnight Navy sheet physically glides UP OVER it on scroll */}
      <section
        id="hero-stage"
        className="sticky top-0 z-0 flex min-h-[100svh] items-end overflow-hidden bg-[#0B121E] pt-[72px]"
      >
        <img
          src={MEDIA.hero}
          alt={MEDIA.heroAlt}
          referrerPolicy="no-referrer"
          data-hero-merge-bg
          className="absolute inset-0 -top-[5%] h-[110%] w-full object-cover object-right opacity-92 will-change-transform"
        />

        {/* Balanced left-side Midnight Navy editorial scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B121E]/90 via-[#0B121E]/46 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B121E] via-[#0B121E]/32 to-[#0B121E]/30"
        />
        {/* Scroll-scrubbed Midnight Navy dissolve veil merging hero into incoming sheet */}
        <div
          aria-hidden="true"
          data-hero-merge-veil
          className="pointer-events-none absolute inset-0 bg-[#0B121E] opacity-0"
        />

        <div
          data-hero-merge-copy
          className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-10 px-5 pt-20 pb-24 sm:px-8 sm:pb-28 lg:grid-cols-12 lg:items-end lg:gap-12 lg:px-12 lg:pb-32 will-change-transform"
        >
          {/* Left: Oversized editorial typography coming in from opposite directions */}
          <div className="lg:col-span-7">
            <p
              data-hero-enter="left"
              className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#FCCC00]"
            >
              Mumbra, Thane · Custom Multiparking Systems
            </p>
            <h1 className="font-display text-[clamp(2.85rem,6.8vw,5.9rem)] leading-[0.99] tracking-[-0.028em] text-white">
              <span data-hero-enter="left" className="block">
                Fit more cars
              </span>
              <span data-hero-enter="right" className="block">
                on the <em className="not-italic text-[#FCCC00]">same</em> plot.
              </span>
            </h1>

            <p
              data-hero-enter="up-left"
              className="mt-6 max-w-xl text-base leading-relaxed text-[#F4F1EA]/88 sm:text-lg"
            >
              {COMPANY.heroSubline}
            </p>

            <div
              data-hero-enter="up"
              className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4"
            >
              <button
                type="button"
                data-magnetic="0.22"
                onClick={() => scrollToElement('interactive-3d-stage')}
                className="btn-kinetic btn-kinetic-accent min-h-[50px] rounded-full px-8 py-3.5 text-sm font-bold uppercase tracking-[0.06em] whitespace-nowrap"
              >
                Explore 3D Systems
              </button>

              <button
                type="button"
                data-magnetic="0.16"
                onClick={() => onNavigate('products-services')}
                className="btn-kinetic btn-kinetic-outline-light min-h-[50px] rounded-full px-7 py-3.5 text-sm font-semibold whitespace-nowrap"
              >
                Products &amp; Services
              </button>
            </div>
          </div>

          {/* Right: Recessed architectural positioning plinth gliding from right */}
          <div
            data-hero-enter="right"
            className="hidden border border-white/15 bg-[#0B121E]/75 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_28px_60px_-20px_rgba(2,6,14,0.9)] transition-transform duration-300 hover:-translate-y-1 lg:col-span-5 lg:block"
          >
            <p className="font-display text-2xl text-white">
              {COMPANY.positioning}
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#A6B4C8]">
              Engineered, fabricated, and supported locally in Mumbra, Thane for residential developments.
            </p>
          </div>
        </div>

        {/* Soft Glowing Architectural Horizon Edge Seam */}
        <div
          aria-hidden="true"
          data-hero-merge-seam
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 origin-center will-change-transform"
        >
          <div className="mx-auto h-20 w-full max-w-[1220px] bg-gradient-to-t from-[#FCCC00]/[0.15] via-[#E5B800]/[0.05] to-transparent blur-2xl" />
          <div className="mx-auto h-px w-[92%] max-w-[1320px] bg-gradient-to-r from-transparent via-[#FCCC00]/70 to-transparent" />
        </div>
      </section>

      {/* Rising Curtain Sheet — physically glides UP over the sticky hero with curved gold crown edge */}
      <div className="relative z-20 -mt-12 rounded-t-[28px] border-t border-[#FCCC00]/35 bg-[#0E1625] shadow-[0_-32px_80px_rgba(2,6,14,0.85)] sm:-mt-16 sm:rounded-t-[44px]">
        {/* Deep Midnight Navy Refined Ticker Ribbon */}
        <div className="relative overflow-hidden rounded-t-[28px] bg-[#0E1625] py-6 text-[#F4F1EA] sm:rounded-t-[44px] sm:py-7">
          <div
            data-scroll-drift="-240"
            className="flex w-max items-center gap-12 whitespace-nowrap"
          >
            {[...SHOWCASE_MARQUEE, ...SHOWCASE_MARQUEE].map((item, i) => (
              <div key={`${item}-${i}`} className="flex items-center gap-12">
                <span className="font-display text-xl font-medium tracking-[-0.015em] transition-colors hover:text-[#FCCC00] sm:text-2xl">
                  {item}
                </span>
                <span aria-hidden="true" className="text-base font-light text-[#FCCC00]/75">
                  /
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Seamless Atmospheric Gradient Bridge into Systems Showcase */}
        <div
          aria-hidden="true"
          className="relative h-12 w-full bg-gradient-to-b from-[#0E1625] to-[#121D30] sm:h-16"
        >
          <div data-line-draw className="mx-auto h-px w-[84%] max-w-[1180px] bg-gradient-to-r from-transparent via-[#FCCC00]/45 to-transparent" />
        </div>

      {/* L2. Interactive Expanding Architectural Shutter Showcase — Elevated Midnight Navy Slab */}
      <section
        id="systems-showcase"
        className="depth-slab relative scroll-mt-20 overflow-hidden border-b border-line bg-[#121D30]"
      >
        <div aria-hidden="true" className="depth-grid-bg pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          data-parallax="-48"
          className="pointer-events-none absolute -top-10 right-6 select-none font-display text-[clamp(8rem,19vw,16rem)] leading-none font-medium text-white/[0.032] lg:right-14"
        >
          01
        </div>
        <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div className="mb-12 flex flex-col justify-between gap-6 border-b border-ink/15 pb-8 md:flex-row md:items-end">
            <div>
              <p data-enter="left" className="text-xs font-semibold uppercase tracking-[0.14em] text-tangent-gold-ink">
                01 · Three Structural Systems
              </p>
              <h2 data-enter="up-left" className="mt-2 font-display text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.05] text-ink">
                Expand a bay to inspect it.
              </h2>
            </div>
            <p data-enter="right" className="max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
              Hover or tap any panel across StackPark, GridPark, and ParkingTower to open its photography, capacity ratio, and live 3D controls.
            </p>
          </div>

          {/* Desktop Expanding Shutter Slats / Mobile Clean Stack */}
          <div
            data-no-scroll-zoom
            data-scale-reveal
            className="flex flex-col gap-3.5 lg:h-[580px] lg:flex-row"
          >
            {PARKING_SYSTEMS.map((sys) => {
              const isOpen = activeShutterId === sys.id;
              return (
                <article
                  key={sys.id}
                  onMouseEnter={() => {
                    if (activeShutterId !== sys.id) {
                      setActiveShutterId(sys.id);
                    }
                  }}
                  onClick={() => {
                    if (activeShutterId !== sys.id) {
                      setActiveShutterId(sys.id);
                    }
                  }}
                  className={`depth-bay-shadow group relative flex cursor-pointer flex-col justify-between overflow-hidden border bg-[#101318] text-white transition-[flex-grow,min-height,border-color,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-0 ${
                    isOpen
                      ? 'min-h-[340px] border-[#FCCC00]/45 lg:flex-[3.2]'
                      : 'min-h-[124px] border-white/10 lg:flex-[1]'
                  }`}
                >
                  <img
                    src={sys.image}
                    alt={sys.imageAlt}
                    referrerPolicy="no-referrer"
                    className={`absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen
                        ? 'scale-100 opacity-75'
                        : 'scale-108 opacity-38 group-hover:scale-104 group-hover:opacity-55'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen
                        ? 'bg-gradient-to-t from-[#0B121E]/96 via-[#0B121E]/52 to-[#0B121E]/25 opacity-100'
                        : 'bg-[#0B121E]/72 opacity-100'
                    }`}
                  />

                  {/* Top index line */}
                  <div className="relative z-10 flex items-center justify-between p-5 sm:p-8">
                    <span
                      className={`font-display text-3xl tabular-nums transition-colors duration-500 ${
                        isOpen ? 'text-[#FCCC00]' : 'text-white/65'
                      }`}
                    >
                      {sys.index}
                    </span>
                    <span
                      className={`text-xs font-semibold uppercase tracking-[0.12em] text-[#FCCC00] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen
                          ? 'translate-y-0 opacity-100'
                          : 'pointer-events-none -translate-y-1 opacity-0'
                      }`}
                    >
                      {sys.capacityLabel}
                    </span>
                  </div>

                  {/* Bottom content with smooth expand/collapse */}
                  <div className="relative z-10 p-5 pt-0 sm:p-8 sm:pt-0">
                    <h3
                      className={`font-display leading-none text-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen
                          ? 'text-4xl sm:text-5xl'
                          : 'text-2xl lg:text-3xl'
                      }`}
                    >
                      {sys.name}
                    </h3>

                    {/* Collapsed subtitle fades cleanly out */}
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
                      }`}
                    >
                      <p className="overflow-hidden pt-2 text-xs font-medium text-[#EEEDE8]/72">
                        {sys.capacityLabel}
                      </p>
                    </div>

                    {/* Expanded details & CTAs glide smoothly open */}
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'pointer-events-none grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div
                          className={`mt-4 max-w-xl space-y-5 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isOpen ? 'translate-y-0' : 'translate-y-4'
                          }`}
                        >
                          <p className="text-sm leading-relaxed text-[#F7F6F2]/88 sm:text-base">
                            {sys.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 pb-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleInspectInStage(sys.id);
                              }}
                              className="btn-kinetic btn-kinetic-accent min-h-[44px] gap-2 rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-[0.06em]"
                            >
                              <Play className="h-3.5 w-3.5" />
                              <span>Inspect in 3D</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenWalkthrough(sys.id);
                              }}
                              className="btn-kinetic btn-kinetic-outline-light min-h-[44px] rounded-full px-5 py-2.5 text-xs font-semibold"
                            >
                              Fullscreen 3D
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRequestQuote(sys.name);
                              }}
                              className="link-kinetic min-h-[40px] px-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#FCCC00]"
                            >
                              Request Quote
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Daylight Interactive 3D Engineering Stage — Recessed Theater Pit */}
      <section
        id="interactive-3d-stage"
        className="depth-well relative scroll-mt-20 overflow-hidden text-[#F2EFE9]"
      >
        <div
          aria-hidden="true"
          data-parallax="-38"
          className="pointer-events-none absolute -top-8 left-6 select-none font-display text-[clamp(8rem,19vw,16rem)] leading-none font-medium text-white/[0.025] lg:left-14"
        >
          02
        </div>
        <div className="relative z-10 mx-auto max-w-[1440px] px-5 pt-20 pb-10 sm:px-8 lg:px-12 lg:pt-28">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-3">
              <p data-enter="drop" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FCCC00]">
                Interactive 3D Stage
              </p>
              <h2 className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.06] text-white">
                <span data-enter="left" className="block">Explore every mechanical platform</span>
                <span data-enter="right" className="block">in daylight 3D.</span>
              </h2>
            </div>

            <p data-enter="up-right" className="max-w-md text-sm leading-relaxed text-[#A6B4C8] sm:text-base">
              Switch instantaneously between StackPark, GridPark, and ParkingTower. Drag to orbit, toggle numbered notes, or click Lock Zoom to scroll-zoom freely.
            </p>
          </div>
        </div>

        <div data-scale-reveal className="relative z-10 mx-auto max-w-[1440px] px-0 pb-20 sm:px-8 lg:px-12 lg:pb-28">
          <div className="depth-frame overflow-hidden border border-white/10 bg-[#0D1624] sm:rounded-xl">
            <Suspense
              fallback={
                <div className="flex h-[540px] w-full flex-col items-center justify-center bg-[#0D1624] text-[#A6B4C8]">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#FCCC00] border-t-transparent" />
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em]">
                    Initializing 3D engineering scene
                  </p>
                </div>
              }
            >
              <ProductSceneController
                activeSystem={stageSystemId}
                onSystemChange={setStageSystemId}
                variant="stage"
                onRequestQuote={onRequestQuote}
              />
            </Suspense>
          </div>
        </div>
      </section>

      {/* L5. Interactive Drag-to-Compare Plot Blueprint — Elevated Midnight Navy Drafting Deck */}
      <section
        id="plot-compare"
        className="depth-slab relative scroll-mt-20 overflow-hidden border-y border-line bg-[#111B2E]"
      >
        <div aria-hidden="true" className="depth-grid-bg pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          data-parallax="-48"
          className="pointer-events-none absolute -top-10 right-6 select-none font-display text-[clamp(8rem,19vw,16rem)] leading-none font-medium text-white/[0.03] lg:right-14"
        >
          03
        </div>
        <div data-reveal className="relative z-10 mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <BeforeAfterBlueprint />
        </div>
      </section>

      {/* Brutalist Typographic Ledger for Services & Fabrication — Recessed Workshop Vault */}
      <section className="depth-well relative overflow-hidden text-[#F4F1EA]">
        <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="flex flex-col justify-between gap-8 lg:col-span-5">
              <div>
                <p data-enter="left" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FCCC00]">
                  Thane Fabrication Unit
                </p>
                <h2 data-enter="drop" className="mt-2 font-display text-[clamp(2.1rem,4vw,3.4rem)] leading-[1.08] text-white">
                  Built in Kausa, not outsourced.
                </h2>
              </div>

              <div data-image-shutter className="depth-frame aspect-[16/11] overflow-hidden border border-white/10 bg-[#0D1624]">
                <img
                  src={MEDIA.facility}
                  alt={MEDIA.facilityAlt}
                  referrerPolicy="no-referrer"
                  data-parallax="26"
                  className="h-[112%] -mt-[6%] w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>

              <p data-enter="up-left" className="text-sm leading-relaxed text-[#A6B4C8]">
                Plot No. 3, Ahad Industrial Estate, Kausa, Mumbra, Thane. Click any service to read how we handle it.
              </p>
            </div>

            <div className="flex flex-col justify-center lg:col-span-7">
              <div className="divide-y divide-white/15 border-y border-white/15">
                {SERVICES.map((service, idx) => {
                  const isOpen = idx === openServiceIdx;
                  const slideDir = idx % 2 === 0 ? 'right' : 'left';
                  return (
                    <div
                      key={service.id}
                      data-enter={slideDir}
                      className={`transition-colors duration-250 ${
                        isOpen
                          ? 'bg-[#0F1828] px-4 -mx-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_-1px_0_rgba(2,6,14,0.55)] sm:px-6 sm:-mx-6'
                          : 'hover:bg-white/[0.025]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenServiceIdx((prev) => (prev === idx ? null : idx))
                        }
                        className={`group flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left transition-all duration-200 hover:translate-x-1 sm:py-7 ${
                          isOpen
                            ? 'text-[#FCCC00]'
                            : 'text-white/85 hover:text-white'
                        }`}
                      >
                        <div className="flex items-baseline gap-5 sm:gap-6">
                          <span className="text-xs font-semibold tabular-nums text-[#FCCC00]/75">
                            0{idx + 1}
                          </span>
                          <span className="font-display text-2xl sm:text-4xl">
                            {service.title}
                          </span>
                        </div>
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            isOpen
                              ? 'border-[#FCCC00] bg-[#FCCC00] text-[#181818]'
                              : 'border-white/25 text-white/70 group-hover:border-white group-hover:text-white'
                          }`}
                        >
                          {isOpen ? (
                            <Minus className="h-4 w-4" />
                          ) : (
                            <Plus className="h-4 w-4" />
                          )}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="photo-fade space-y-4 pb-7 pl-9 sm:pl-11 pr-2">
                          <p className="max-w-xl text-sm leading-relaxed text-[#EEEDE8]/82 sm:text-base">
                            {service.description}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              idx === 3
                                ? onNavigate('contact')
                                : onNavigate('products-services')
                            }
                            className="link-kinetic text-xs font-semibold uppercase tracking-[0.08em] text-[#FCCC00]"
                          >
                            {idx === 3
                              ? 'Contact our Thane office →'
                              : 'See details →'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-8">
                <button
                  type="button"
                  data-magnetic="0.2"
                  onClick={() => onNavigate('products-services')}
                  className="btn-kinetic btn-kinetic-accent min-h-[48px] rounded-full px-7 py-3 text-sm font-bold uppercase tracking-[0.06em]"
                >
                  Explore Full Scope
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* L6. Delivery Sequence — Elevated Midnight Navy Stepped Plinth Cards */}
      <section
        id="delivery-sequence"
        className="depth-slab relative scroll-mt-20 overflow-hidden border-y border-line bg-[#111B2E]"
      >
        <div aria-hidden="true" className="depth-grid-bg pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          data-parallax="-46"
          className="pointer-events-none absolute -top-10 left-6 select-none font-display text-[clamp(8rem,19vw,16rem)] leading-none font-medium text-white/[0.03] lg:left-14"
        >
          04
        </div>
        <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p data-enter="left" className="text-xs font-semibold uppercase tracking-[0.14em] text-tangent-gold-ink">
                Delivery Sequence
              </p>
              <h2 data-enter="up-left" className="mt-2 font-display text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] text-ink">
                From site plan to Occupancy Certificate readiness.
              </h2>
            </div>

            <button
              type="button"
              data-enter="right"
              data-magnetic="0.16"
              onClick={() => onNavigate('how-it-works')}
              className="btn-kinetic btn-kinetic-outline w-fit rounded-full px-6 py-2.5 text-sm font-semibold whitespace-nowrap"
            >
              Read full process &amp; FAQ
            </button>
          </div>

          {/* Animated ScrollTrigger rail spanning across all 4 steps */}
          <div className="relative mb-10 hidden h-[3px] w-full overflow-hidden bg-ink/15 lg:block">
            <div data-step-rail className="h-full w-full bg-[#FCCC00]" />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
            {PROCESS_STEPS.map((step, i) => {
              const cardDirs = ['left', 'drop', 'up-right', 'right'] as const;
              return (
                <article
                  key={step.title}
                  data-enter={cardDirs[i % cardDirs.length]}
                  className={`card-kinetic flex flex-col justify-between gap-6 border border-[#24344D] bg-[#162338] p-7 sm:p-8 ${
                    i % 2 === 1 ? 'lg:mt-8' : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="font-display text-5xl leading-none text-tangent-gold-ink tabular-nums">
                      {step.index}
                    </div>
                    <h3 className="font-display text-2xl leading-tight text-ink">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                      {step.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Stacked Client Review Deck + Architectural Scale Note */}
      <section
        id="reviews"
        className="depth-well relative overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 60% 55% at 72% 45%, rgba(252,204,0,0.05), transparent 72%), linear-gradient(180deg, rgba(2,6,14,0.45) 0%, rgba(2,6,14,0) 20%, rgba(2,6,14,0.55) 100%)',
        }}
      >
        <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div data-enter="right">
            <ReviewDeck reviews={CLIENT_REVIEWS} />
          </div>
          <div className="mt-20 flex flex-col justify-between gap-8 border-t border-ink/15 pt-10 lg:flex-row lg:items-end">
            <p data-enter="left" className="max-w-xl font-display text-2xl leading-snug text-ink sm:text-3xl">
              {COMPANY.scaleNote}
            </p>
            <blockquote data-enter="right" className="max-w-md text-sm leading-relaxed text-ink-muted">
              “{COMPANY.quote.text}” —{' '}
              <span className="font-semibold text-ink">
                {COMPANY.quote.author}, {COMPANY.quote.year}
              </span>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Final High-Impact Gold CTA Band with subtle directional metallic sheen */}
      <section
        data-header-tone="light"
        className="relative overflow-hidden bg-[#FCCC00] text-[#0B121E] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-18px_36px_-18px_rgba(140,104,0,0.45)]"
        style={{
          backgroundImage:
            'linear-gradient(135deg, #FFD624 0%, #FCCC00 52%, #E5B400 100%)',
        }}
      >
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-10 px-5 py-20 sm:px-8 lg:flex-row lg:items-end lg:px-12 lg:py-24">
          <div className="max-w-3xl space-y-4">
            <p data-enter="drop" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0B121E]/75">
              Start a Project
            </p>
            <h2 data-enter="left" className="font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.04] text-[#0B121E]">
              Send your site plan. Get a custom layout.
            </h2>
            <p data-enter="up-left" className="max-w-xl text-base leading-relaxed text-[#0B121E]/80">
              Talk directly with our Thane engineering team about StackPark, GridPark, or ParkingTower against your column grid and TMC timeline.
            </p>
          </div>

          <div data-enter="right" className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center lg:shrink-0">
            <button
              type="button"
              data-magnetic="0.22"
              onClick={() => onNavigate('contact')}
              className="btn-kinetic btn-kinetic-support min-h-[52px] rounded-full px-8 py-3.5 text-sm font-bold uppercase tracking-[0.06em] whitespace-nowrap"
            >
              Request Custom Quote
            </button>
            <a
              href={COMPANY.phoneHref}
              data-magnetic="0.16"
              className="btn-kinetic min-h-[52px] gap-2 rounded-full border border-[#0B121E]/45 px-6 py-3.5 text-sm font-semibold text-[#0B121E] hover:border-[#0B121E] hover:bg-[#0B121E] hover:text-[#FCCC00] whitespace-nowrap tabular-nums"
            >
              <Phone className="h-4 w-4 shrink-0" />
              <span>{COMPANY.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
