import { useRef, useState, useEffect } from 'react';
import { Play } from 'lucide-react';
import {
  PARKING_SYSTEMS,
  PRICING_GUIDE_ITEMS,
  type ParkingSystem,
  type RouteId,
} from '../data/tangent';
import { usePageAnimations } from '../lib/motion';

interface SolutionsPageProps {
  initialFilter?: ParkingSystem['id'] | 'all';
  onNavigate: (route: RouteId) => void;
  onRequestQuote: (systemName: string) => void;
  onOpenWalkthrough: (systemId: ParkingSystem['id']) => void;
}

export function SolutionsPage({
  initialFilter = 'all',
  onRequestQuote,
  onOpenWalkthrough,
}: SolutionsPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<ParkingSystem['id'] | 'all'>(initialFilter);

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  usePageAnimations(containerRef, `solutions-${filter}`);

  const visibleSystems =
    filter === 'all'
      ? PARKING_SYSTEMS
      : PARKING_SYSTEMS.filter((s) => s.id === filter);

  return (
    <div ref={containerRef} className="pt-24 sm:pt-28">
      {/* Header & Interactive Filter Bar */}
      <section className="border-b border-line bg-surface">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
          <div data-hero-reveal className="max-w-3xl space-y-4">
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.1] text-ink">
              Custom-engineered multiparking systems for residential sites.
            </h1>
            <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
              Every configuration is designed around your plot layout, clearance requirements, and vehicle count.
            </p>
          </div>

          <div
            data-hero-reveal
            className="mt-7 grid grid-cols-2 sm:inline-flex w-full sm:w-auto items-center gap-1 p-1 bg-surface-subtle rounded-lg"
            role="tablist"
            aria-label="Filter parking systems"
          >
            {(['all', 'stackpark', 'gridpark', 'parkingtower'] as const).map((tab) => {
              const label =
                tab === 'all'
                  ? 'All Systems'
                  : PARKING_SYSTEMS.find((s) => s.id === tab)?.name ?? tab;
              const isActive = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab)}
                  className={`min-h-[44px] px-3 sm:px-4 py-2 text-sm font-semibold rounded-md transition-all whitespace-nowrap text-center cursor-pointer ${
                    isActive
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Detailed system entries — clean, no numbering, no grey extra metadata line, no arrows */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20 space-y-12">
        {visibleSystems.map((system, idx) => (
          <article
            key={system.id}
            data-reveal
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch bg-surface rounded-2xl border border-line p-5 sm:p-8"
          >
            <div
              className={`lg:col-span-6 rounded-xl overflow-hidden bg-surface-subtle min-h-[260px] sm:min-h-[340px] ${
                idx % 2 === 1 ? 'lg:order-2' : ''
              }`}
            >
              <img
                src={system.image}
                alt={system.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between gap-6 py-1">
              <div className="space-y-4">
                <h2 className="font-display text-4xl sm:text-5xl text-ink leading-none">
                  {system.name}
                </h2>
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                  {system.description}
                </p>

                <ul className="pt-2 space-y-2.5 text-sm sm:text-base text-ink">
                  {system.keyPoints.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-line flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onRequestQuote(system.name)}
                  className="inline-flex items-center justify-center w-full sm:w-auto min-h-[46px] px-6 py-3 text-sm font-semibold text-ink bg-tangent-gold hover:bg-tangent-gold-hover active:scale-[0.98] rounded-full transition-all cursor-pointer whitespace-nowrap"
                >
                  Request Quote
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWalkthrough(system.id)}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[46px] px-5 py-3 text-sm font-semibold text-ink border border-line-strong bg-canvas hover:bg-surface-subtle rounded-full transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 text-ink" />
                  <span>Motion Diagram</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Transparent Custom Pricing Comparison */}
      <section className="border-t border-line bg-surface py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div data-reveal className="max-w-2xl mb-10 space-y-2">
            <h2 className="font-display text-4xl sm:text-5xl text-ink">
              How quotes are scoped
            </h2>
            <p className="text-sm sm:text-base text-ink-muted">
              No generic flat rates—every installation is quoted directly against your architectural plan and required capacity.
            </p>
          </div>

          <div data-stagger className="border-t border-line divide-y divide-line">
            {PRICING_GUIDE_ITEMS.map((item) => (
              <div
                key={item.systemId}
                data-stagger-item
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
              >
                <div className="md:col-span-3">
                  <h3 className="font-display text-2xl sm:text-3xl text-ink">{item.name}</h3>
                </div>
                <p className="md:col-span-6 text-sm sm:text-base text-ink-muted leading-relaxed">
                  {item.scope}
                </p>
                <div className="md:col-span-3 md:text-right">
                  <button
                    type="button"
                    onClick={() => onRequestQuote(item.name)}
                    className="text-sm font-semibold text-ink hover:text-tangent-gold-ink transition-colors cursor-pointer underline underline-offset-4"
                  >
                    Get custom quote
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
