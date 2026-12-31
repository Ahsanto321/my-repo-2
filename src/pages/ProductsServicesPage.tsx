import { useRef } from 'react';
import { Play } from 'lucide-react';
import {
  MEDIA,
  PARKING_SYSTEMS,
  SERVICES,
  type ParkingSystem,
} from '../data/tangent';
import { usePageAnimations } from '../lib/motion';

interface ProductsServicesPageProps {
  onRequestQuote: (systemName: string) => void;
  onOpenWalkthrough: (systemId: ParkingSystem['id']) => void;
}

export function ProductsServicesPage({
  onRequestQuote,
  onOpenWalkthrough,
}: ProductsServicesPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  usePageAnimations(containerRef, 'products-services');

  return (
    <div ref={containerRef} className="pt-24 sm:pt-28">
      {/* Page Header */}
      <section className="border-b border-line bg-surface">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
          <div data-hero-reveal className="max-w-3xl space-y-4">
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.1] text-ink">
              Products &amp; Services
            </h1>
            <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
              Mechanical and automated multiparking systems paired with custom site-plan design, fabrication, and end-to-end execution in Thane.
            </p>
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-22">
        <div data-reveal className="mb-10">
          <h2 className="font-display text-4xl sm:text-5xl text-ink">
            Our Products
          </h2>
        </div>

        <div data-stagger className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {PARKING_SYSTEMS.map((system) => (
            <article
              key={system.id}
              data-stagger-item
              className="bg-surface rounded-2xl border border-line overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden bg-surface-subtle">
                  <img
                    src={system.image}
                    alt={system.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="font-display text-3xl text-ink">
                    {system.name}
                  </h3>
                  <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                    {system.description}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4 border-t border-line flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => onRequestQuote(system.name)}
                  className="inline-flex items-center justify-center w-full sm:w-auto min-h-[46px] px-5 py-2.5 text-sm font-semibold text-ink bg-tangent-gold hover:bg-tangent-gold-hover active:scale-[0.98] rounded-full transition-all cursor-pointer whitespace-nowrap"
                >
                  Request Quote
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWalkthrough(system.id)}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[46px] px-4 py-2.5 text-sm font-semibold text-ink border border-line-strong bg-canvas hover:bg-surface-subtle rounded-full transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Motion Diagram</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="border-t border-line bg-surface py-16 lg:py-22">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div data-reveal className="mb-8">
              <h2 className="font-display text-4xl sm:text-5xl text-ink">
                Our Services
              </h2>
            </div>

            <div data-stagger className="divide-y divide-line border-t border-line">
              {SERVICES.map((service) => (
                <div key={service.id} data-stagger-item className="py-5 space-y-1.5">
                  <h3 className="font-display text-2xl sm:text-3xl text-ink">
                    {service.title}
                  </h3>
                  <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                    {service.description}
                  </p>
                </div>
              ))}
            </div>

            <div data-reveal className="mt-8">
              <button
                type="button"
                onClick={() => onRequestQuote('Custom Site-Plan Design')}
                className="inline-flex items-center justify-center w-full sm:w-auto min-h-[48px] px-7 py-3 text-sm font-semibold text-ink bg-tangent-gold hover:bg-tangent-gold-hover active:scale-[0.98] rounded-full transition-all cursor-pointer"
              >
                Request Custom Quote
              </button>
            </div>
          </div>

          <div
            data-reveal
            className="lg:col-span-6 rounded-2xl overflow-hidden border border-line bg-surface-subtle min-h-[280px] sm:min-h-[380px]"
          >
            <img
              src={MEDIA.facility}
              alt={MEDIA.facilityAlt}
              referrerPolicy="no-referrer"
              data-parallax="24"
              className="w-full h-full object-cover scale-105"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
