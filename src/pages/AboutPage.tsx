import { useRef } from 'react';
import { COMPANY, MEDIA, PILLARS, CLIENT_REVIEWS, type RouteId } from '../data/tangent';
import { usePageAnimations } from '../lib/motion';

interface AboutPageProps {
  onNavigate: (route: RouteId) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  usePageAnimations(containerRef, 'about');

  return (
    <div ref={containerRef} className="pt-24 sm:pt-28">
      <section className="border-b border-line bg-surface">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.1] text-ink">
              <span className="mask-line">
                <span data-text-mask="hero" className="block">
                  {COMPANY.positioning}
                </span>
              </span>
            </h1>
            <p data-hero-reveal className="text-base sm:text-lg text-ink-muted leading-relaxed">
              Based in Mumbra, Thane, Tangent Multiparking delivers custom mechanical and automated parking systems engineered specifically for each building’s site plan. {COMPANY.scaleNote}
            </p>
          </div>

          <div
            data-hero-reveal
            className="lg:col-span-6 rounded-2xl overflow-hidden media-kinetic border border-line bg-surface-subtle min-h-[260px] sm:min-h-[340px]"
          >
            <img
              src={MEDIA.facility}
              alt={MEDIA.facilityAlt}
              referrerPolicy="no-referrer"
              data-image-shutter
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Core Principles */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
        <div data-stagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              data-stagger-item
              className="card-kinetic p-5 sm:p-7 rounded-2xl bg-surface border border-line space-y-2.5"
            >
              <h2 className="font-display text-2xl sm:text-3xl text-ink">
                {pillar.title}
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

        {/* Architectural quote + Leadership */}
        <div
          data-reveal
          className="card-kinetic mt-12 sm:mt-14 rounded-2xl bg-surface border border-line p-6 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center"
        >
          <div className="lg:col-span-8 space-y-4">
            <blockquote className="text-base sm:text-xl leading-relaxed text-ink">
              “{COMPANY.quote.text}”
            </blockquote>
            <p className="text-sm text-ink-muted">
              {COMPANY.quote.author}, {COMPANY.quote.year}
            </p>
          </div>
          <div className="lg:col-span-4 border-t border-line pt-5 lg:border-t-0 lg:pt-0 lg:border-l lg:pl-8 space-y-1">
            <div className="font-display text-2xl sm:text-3xl text-ink">
              {COMPANY.ceo.name}
            </div>
            <div className="text-sm text-ink-muted">
              {COMPANY.ceo.title}
            </div>
          </div>
        </div>
      </section>

      {/* Office & Factory Locations */}
      <section className="border-t border-line bg-surface py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div data-reveal className="card-kinetic p-5 sm:p-7 rounded-2xl bg-canvas border border-line space-y-2.5">
            <h2 className="font-display text-2xl sm:text-3xl text-ink">Office Location</h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {COMPANY.officeAddress}
            </p>
          </div>
          <div data-reveal className="card-kinetic p-5 sm:p-7 rounded-2xl bg-canvas border border-line space-y-2.5">
            <h2 className="font-display text-2xl sm:text-3xl text-ink">Manufacturing Factory</h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {COMPANY.factoryAddress}
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 mt-12">
          <div data-stagger className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CLIENT_REVIEWS.map((review) => (
              <figure key={review.id} data-stagger-item className="pt-5 border-t border-line space-y-2">
                <blockquote className="text-sm sm:text-base text-ink leading-relaxed">
                  “{review.quote}”
                </blockquote>
                <figcaption className="text-sm text-ink-muted">
                  <span className="font-semibold text-ink">{review.author}</span>
                  {review.organization ? ` · ${review.organization}` : ''}
                </figcaption>
              </figure>
            ))}
          </div>

          <div data-reveal className="mt-10 sm:mt-12 flex justify-start">
            <button
              type="button"
              data-magnetic="0.2"
              onClick={() => onNavigate('contact')}
              className="btn-kinetic btn-kinetic-accent w-full sm:w-auto min-h-[48px] px-6 py-3.5 text-sm font-semibold rounded-full whitespace-nowrap"
            >
              Contact our Thane team
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
