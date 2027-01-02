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
          <div className="max-w-3xl space-y-4">
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.1] text-ink">
              <span className="mask-line">
                <span data-text-mask="hero" className="block">
                  Products &amp; Services
                </span>
              </span>
            </h1>
            <p data-hero-reveal className="text-base sm:text-lg text-ink-muted leading-relaxed">
              Mechanical and automated multiparking systems paired with custom site-plan design, fabrication, and end-to-end execution in Thane.
            </p>
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-22">
        <div className="mb-10">
          <h2 className="font-display text-4xl sm:text-5xl text-ink">
            <span className="mask-line">
              <span data-text-mask className="block">
                Our Products
              </span>
            </span>
          </h2>
        </div>

        <div data-stagger className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PARKING_SYSTEMS.map((system) => (
            <article
              key={system.id}
              data-stagger-item
              className="card-kinetic bg-surface rounded-2xl border border-line overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden media-kinetic bg-surface-subtle">
                  <img
                    src={system.image}
                    alt={system.imageAlt}
                    referrerPolicy="no-referrer"
                    data-image-shutter
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-tangent-gold-ink">
                    {system.capacityLabel}
                  </p>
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
                  data-magnetic="0.2"
                  onClick={() => onRequestQuote(system.name)}
                  className="btn-kinetic btn-kinetic-accent w-full sm:w-auto min-h-[46px] rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
                >
                  Request Quote
                </button>
                <button
                  type="button"
                  data-magnetic="0.18"
                  onClick={() => onOpenWalkthrough(system.id)}
                  className="btn-kinetic btn-kinetic-outline gap-2 w-full sm:w-auto min-h-[46px] rounded-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 shrink-0" />
                  <span>Interactive 3D View</span>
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
            <div className="mb-8">
              <h2 className="font-display text-4xl sm:text-5xl text-ink">
                <span className="mask-line">
                  <span data-text-mask className="block">
                    Our Services
                  </span>
                </span>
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
                data-magnetic="0.2"
                onClick={() => onRequestQuote('Custom Site-Plan Design')}
                className="btn-kinetic btn-kinetic-accent w-full sm:w-auto min-h-[48px] px-7 py-3 text-sm font-semibold rounded-full whitespace-nowrap"
              >
                Request Custom Quote
              </button>
            </div>
          </div>

          <div
            data-reveal
            className="lg:col-span-6 rounded-2xl overflow-hidden media-kinetic border border-line bg-surface-subtle min-h-[280px] sm:min-h-[380px]"
          >
            <img
              src={MEDIA.facility}
              alt={MEDIA.facilityAlt}
              referrerPolicy="no-referrer"
              data-image-shutter
              data-parallax="24"
              className="w-full h-full object-cover scale-105"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
