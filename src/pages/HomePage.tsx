import { useRef, useState } from 'react';
import { Play, Building2, Layers, MessageSquare, HelpCircle } from 'lucide-react';
import {
  COMPANY,
  MEDIA,
  PARKING_SYSTEMS,
  PILLARS,
  CLIENT_REVIEWS,
  type ParkingSystem,
  type RouteId,
} from '../data/tangent';
import { usePageAnimations, scrollToElement } from '../lib/motion';

interface HomePageProps {
  onNavigate: (route: RouteId, system?: ParkingSystem['id']) => void;
  onRequestQuote: (systemName: string) => void;
  onOpenWalkthrough: (systemId: ParkingSystem['id']) => void;
}

export function HomePage({ onNavigate, onRequestQuote, onOpenWalkthrough }: HomePageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeSystemId, setActiveSystemId] = useState<ParkingSystem['id']>('stackpark');
  usePageAnimations(containerRef, 'home');

  const activeSystem =
    PARKING_SYSTEMS.find((s) => s.id === activeSystemId) ?? PARKING_SYSTEMS[0];

  const quickTopics = [
    {
      label: 'Products & Services',
      icon: Layers,
      action: () => onNavigate('products-services'),
    },
    {
      label: 'About Company',
      icon: Building2,
      action: () => onNavigate('about'),
    },
    {
      label: 'Read Reviews',
      icon: MessageSquare,
      action: () => scrollToElement('reviews'),
    },
    {
      label: 'How It Works',
      icon: HelpCircle,
      action: () => onNavigate('how-it-works'),
    },
  ];

  const proofMetrics = [
    { value: '1,000+', label: 'Clients using our systems daily in Thane' },
    { value: '2 Cars', label: 'Stacked per single StackPark bay' },
    { value: '8 in 3', label: 'Vehicles accommodated by GridPark' },
    { value: '14 in 5', label: 'High-density GridPark matrix ratio' },
  ];

  return (
    <div ref={containerRef}>
      {/* Full-bleed centered hero with integrated architectural split card */}
      <section className="relative overflow-hidden bg-[#181818]">
        <img
          src={MEDIA.hero}
          alt={MEDIA.heroAlt}
          referrerPolicy="no-referrer"
          data-parallax="48"
          className="absolute inset-0 w-full h-[112%] -top-[6%] object-cover object-center"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#181818]/48 via-[#181818]/58 to-[#F7F6F2]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(24,24,24,0.18)_0%,rgba(24,24,24,0.52)_75%)]"
        />

        {/* Hero Headline Stack */}
        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 pt-24 sm:pt-36 pb-10 sm:pb-16 text-center flex flex-col items-center">
          <h1
            data-hero-reveal
            className="font-display text-[clamp(2.35rem,6vw,5rem)] leading-[1.08] text-white"
          >
            Save space,
            <br />
            energy, and time.
          </h1>

          <p
            data-hero-reveal
            className="mt-4 sm:mt-6 text-[15px] sm:text-lg leading-relaxed text-[#F7F6F2]/92 max-w-xl"
          >
            {COMPANY.heroSubline}
          </p>

          <div
            data-hero-reveal
            className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto max-w-xs sm:max-w-none"
          >
            <button
              type="button"
              onClick={() => onNavigate('products-services')}
              className="inline-flex items-center justify-center min-h-[48px] px-8 py-3 text-base font-semibold text-ink bg-tangent-gold hover:bg-tangent-gold-hover active:scale-[0.98] rounded-full transition-all shadow-[0_8px_28px_rgba(252,204,0,0.28)] cursor-pointer whitespace-nowrap"
            >
              Explore our systems
            </button>

            <button
              type="button"
              onClick={() => onOpenWalkthrough(activeSystem.id)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-white hover:text-tangent-gold transition-colors cursor-pointer whitespace-nowrap underline underline-offset-4 decoration-white/40 hover:decoration-tangent-gold"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Watch system walkthrough</span>
            </button>
          </div>
        </div>

        {/* Clean Split Showcase Design elevated right into the Hero fold */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pb-12 sm:pb-16 lg:pb-20">
          {/* Interactive System Switcher — single crisp row on mobile phones */}
          <div data-hero-reveal className="flex justify-center mb-4 sm:mb-5">
            <div
              className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto items-center gap-1 p-1 sm:p-1.5 rounded-full bg-[#F7F6F2]/92 backdrop-blur-md border border-ink/10 shadow-sm"
              role="tablist"
              aria-label="Featured parking system"
            >
              {PARKING_SYSTEMS.map((sys) => {
                const selected = sys.id === activeSystemId;
                return (
                  <button
                    key={sys.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveSystemId(sys.id)}
                    className={`min-h-[42px] px-2 sm:px-5 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all whitespace-nowrap text-center cursor-pointer ${
                      selected
                        ? 'bg-ink text-white shadow-sm'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {sys.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Featured Split Card (photo left + clean editorial right, no arrows/numbers/extra grey captions) */}
          <article
            data-hero-reveal
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch bg-surface rounded-2xl border border-line shadow-[0_20px_50px_rgba(24,24,24,0.08)] p-5 sm:p-8"
          >
            <div className="lg:col-span-6 rounded-xl overflow-hidden bg-surface-subtle aspect-[4/3] lg:aspect-auto lg:min-h-[360px]">
              <img
                key={activeSystem.id}
                src={activeSystem.image}
                alt={activeSystem.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-opacity duration-300"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between gap-6 py-1 sm:py-2">
              <div className="space-y-4">
                <h2 className="font-display text-4xl sm:text-5xl text-ink leading-none">
                  {activeSystem.name}
                </h2>
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                  {activeSystem.description}
                </p>

                <ul className="pt-2 space-y-2.5 text-sm sm:text-base text-ink">
                  {activeSystem.keyPoints.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-line flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onRequestQuote(activeSystem.name)}
                  className="inline-flex items-center justify-center w-full sm:w-auto min-h-[46px] px-6 py-3 text-sm font-semibold text-ink bg-tangent-gold hover:bg-tangent-gold-hover active:scale-[0.98] rounded-full transition-all cursor-pointer whitespace-nowrap"
                >
                  Request Quote
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWalkthrough(activeSystem.id)}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[46px] px-5 py-3 text-sm font-semibold text-ink border border-line-strong bg-canvas hover:bg-surface-subtle rounded-full transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 text-ink" />
                  <span>Motion Diagram</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('solutions', activeSystem.id)}
                  className="sm:ml-auto min-h-[40px] text-center sm:text-left text-sm font-semibold text-ink hover:text-tangent-gold-ink transition-colors cursor-pointer underline underline-offset-4 whitespace-nowrap"
                >
                  View details
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Factual proof strip */}
      <section className="bg-surface border-y border-line">
        <div
          data-stagger
          className="max-w-7xl mx-auto px-5 sm:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
        >
          {proofMetrics.map((metric) => (
            <div key={metric.label} data-stagger-item className="space-y-1">
              <div className="font-display text-4xl sm:text-5xl text-ink tabular-nums leading-none">
                {metric.value}
              </div>
              <p className="text-xs sm:text-sm text-ink-muted leading-snug">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick topic strip — compact 2x2 thumb grid on phones */}
      <section className="border-b border-line bg-canvas">
        <div
          data-stagger
          className="max-w-7xl mx-auto px-4 sm:px-8 py-5 sm:py-6 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3"
        >
          {quickTopics.map((topic) => {
            const Icon = topic.icon;
            return (
              <button
                key={topic.label}
                type="button"
                data-stagger-item
                onClick={topic.action}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-3.5 min-h-[56px] px-3.5 sm:px-4 py-3 rounded-xl border border-line bg-surface hover:border-ink/30 active:scale-[0.99] transition-all text-left cursor-pointer group"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-surface-subtle flex items-center justify-center shrink-0 text-ink group-hover:bg-tangent-gold transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-ink leading-snug">
                  {topic.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* About / Design Approach split */}
      <section className="bg-surface py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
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

          <div className="lg:col-span-6 flex flex-col justify-center">
            <div data-reveal className="mb-8">
              <h2 className="font-display text-3xl sm:text-5xl text-ink leading-[1.12]">
                Precise design, custom-fitted to every site plan.
              </h2>
            </div>

            <div data-stagger className="divide-y divide-line border-t border-line">
              {PILLARS.map((pillar) => (
                <div key={pillar.title} data-stagger-item className="py-5 space-y-1">
                  <h3 className="font-display text-2xl sm:text-3xl text-ink">
                    {pillar.title}
                  </h3>
                  <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>

            <div data-reveal className="mt-8 pt-6 border-t border-line">
              <blockquote className="text-base sm:text-lg text-ink leading-relaxed">
                “{COMPANY.quote.text}”
              </blockquote>
              <p className="mt-2 text-sm text-ink-muted">
                {COMPANY.quote.author}, {COMPANY.quote.year}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Client reviews */}
      <section id="reviews" className="border-t border-line max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28">
        <div data-reveal className="max-w-2xl mb-12">
          <h2 className="font-display text-3xl sm:text-5xl text-ink leading-[1.12]">
            {COMPANY.scaleNote}
          </h2>
        </div>

        <div data-stagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CLIENT_REVIEWS.map((review) => (
            <figure
              key={review.id}
              data-stagger-item
              className="p-7 rounded-2xl bg-surface border border-line flex flex-col justify-between gap-6"
            >
              <blockquote className="text-sm sm:text-base leading-relaxed text-ink">
                “{review.quote}”
              </blockquote>
              <figcaption className="pt-4 border-t border-line">
                <div className="font-display text-2xl text-ink">
                  {review.author}
                </div>
                {review.organization && (
                  <div className="text-sm text-ink-muted mt-0.5">
                    {review.organization}
                  </div>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
