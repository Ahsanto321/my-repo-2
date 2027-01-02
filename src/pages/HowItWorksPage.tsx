import { useRef } from 'react';
import { Play } from 'lucide-react';
import {
  PROCESS_STEPS,
  PARKING_SYSTEMS,
  FAQS,
  type ParkingSystem,
  type RouteId,
} from '../data/tangent';
import { FaqAccordion } from '../components/FaqAccordion';
import { usePageAnimations } from '../lib/motion';

interface HowItWorksPageProps {
  onNavigate: (route: RouteId) => void;
  onOpenWalkthrough: (systemId: ParkingSystem['id']) => void;
}

export function HowItWorksPage({ onNavigate, onOpenWalkthrough }: HowItWorksPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  usePageAnimations(containerRef, 'how-it-works');

  return (
    <div ref={containerRef} className="pt-24 sm:pt-28">
      <section className="border-b border-line bg-surface">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
          <div className="max-w-3xl space-y-4">
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.1] text-ink">
              <span className="mask-line">
                <span data-text-mask="hero" className="block">
                  From site plan to installation and TMC Occupancy Certificate readiness.
                </span>
              </span>
            </h1>
            <p data-hero-reveal className="text-base sm:text-lg text-ink-muted leading-relaxed">
              Every project is managed end-to-end between our Mumbra office and Kausa manufacturing unit.
            </p>
          </div>
        </div>
      </section>

      {/* Execution sequence */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
        <div data-stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PROCESS_STEPS.map((step) => (
            <article
              key={step.title}
              data-stagger-item
              className="card-kinetic p-6 rounded-2xl bg-surface border border-line flex flex-col gap-3"
            >
              <h2 className="font-display text-2xl sm:text-3xl text-ink">
                {step.title}
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                {step.description}
              </p>
            </article>
          ))}
        </div>

        {/* Interactive 3D Walkthrough cards */}
        <div className="mt-16 pt-14 border-t border-line">
          <div className="max-w-2xl mb-8 space-y-2">
            <h2 className="font-display text-3xl sm:text-5xl text-ink">
              <span className="mask-line">
                <span data-text-mask className="block">
                  Interactive 3D demonstrations
                </span>
              </span>
            </h2>
            <p data-reveal className="text-sm sm:text-base text-ink-muted">
              Select a system to orbit, scrub, and inspect how platforms lift, shift, and retrieve vehicles in 3D.
            </p>
          </div>

          <div data-stagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PARKING_SYSTEMS.map((system) => (
              <button
                key={system.id}
                type="button"
                data-stagger-item
                data-magnetic="0.16"
                onClick={() => onOpenWalkthrough(system.id)}
                className="card-kinetic text-left p-6 bg-surface border border-line flex flex-col justify-between gap-5 cursor-pointer group"
              >
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl text-ink group-hover:text-tangent-gold-ink transition-colors">
                    {system.name}
                  </h3>
                  <p className="mt-1.5 text-sm sm:text-base text-ink-muted leading-relaxed">
                    {system.summary}
                  </p>
                </div>
                <div className="link-kinetic inline-flex items-center gap-2 text-sm font-semibold text-ink w-fit">
                  <Play className="w-4 h-4" />
                  <span>Open 3D view</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="border-t border-line bg-surface py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="mb-10">
            <h2 className="font-display text-3xl sm:text-5xl text-ink">
              <span className="mask-line">
                <span data-text-mask className="block">
                  Frequently Asked Questions
                </span>
              </span>
            </h2>
          </div>

          <div data-reveal>
            <FaqAccordion items={FAQS} />
          </div>

          <div data-reveal className="mt-12 pt-8 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm sm:text-base text-ink-muted">
              Have a specific site plan or clearance question?
            </p>
            <button
              type="button"
              data-magnetic="0.2"
              onClick={() => onNavigate('contact')}
              className="btn-kinetic btn-kinetic-accent w-full sm:w-auto min-h-[48px] px-6 py-3 text-sm font-semibold rounded-full whitespace-nowrap"
            >
              Talk to our team
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
