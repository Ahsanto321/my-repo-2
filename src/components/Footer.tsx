import { useRef } from 'react';
import { Mail, Phone, Clock, MapPin } from 'lucide-react';
import { COMPANY, PARKING_SYSTEMS, type ParkingSystem, type RouteId } from '../data/tangent';
import { useMagneticInteraction } from '../lib/motion';
import { TangentLogo } from './TangentLogo';

interface FooterProps {
  onNavigate: (route: RouteId, system?: ParkingSystem['id']) => void;
}

const FOOTER_LINKS: { id: RouteId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'products-services', label: 'Products & Services' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export function Footer({ onNavigate }: FooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  useMagneticInteraction(footerRef, 'footer');

  return (
    <footer
      ref={footerRef}
      className="relative bg-[#060B13] text-[#F4F1EA] border-t border-tangent-gold/25"
    >
      {/* Top CTA Band */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-9 pb-7 lg:pt-12 lg:pb-10 border-b border-white/10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-4xl leading-[1.1] text-white">
              Ready to amplify your parking space?
            </h2>
            <p className="text-sm text-[#B5B5B0] leading-relaxed max-w-xl">
              Share your site plan with our Mumbra, Thane team for a custom quotation on StackPark, GridPark, or ParkingTower.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto shrink-0">
            <button
              type="button"
              data-magnetic="0.22"
              onClick={() => onNavigate('contact')}
              className="btn-kinetic btn-kinetic-accent w-full sm:w-auto min-h-[44px] px-7 py-2.5 text-sm font-semibold rounded-full whitespace-nowrap"
            >
              Request a Quote
            </button>
            <a
              href={COMPANY.phoneHref}
              data-magnetic="0.18"
              className="btn-kinetic btn-kinetic-outline-light gap-2 w-full sm:w-auto min-h-[44px] px-5 py-2.5 text-sm font-medium rounded-full whitespace-nowrap tabular-nums"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>{COMPANY.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Directory Grid */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 lg:py-11">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-7 lg:gap-7">
          <div className="lg:col-span-4 space-y-4">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              aria-label="Tangent Multiparking Home"
              className="inline-flex items-center transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
            >
              <TangentLogo tone="light" className="h-10 sm:h-11 w-auto" />
            </a>
            <p className="text-sm leading-relaxed text-[#B5B5B0] max-w-xs">
              {COMPANY.positioning} {COMPANY.tagline}
            </p>
            <p className="text-xs text-[#8A8A85]">
              {COMPANY.domain}
            </p>
          </div>

          <div className="lg:col-span-2 grid grid-cols-2 lg:grid-cols-1 gap-6 sm:gap-8">
            <div className="space-y-3">
              <h3 className="font-display text-lg sm:text-xl text-tangent-gold">
                Company
              </h3>
              <nav aria-label="Footer navigation" className="flex flex-col gap-2">
                {FOOTER_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.id);
                    }}
                    className="link-kinetic text-sm text-[#D1D1CC] hover:text-tangent-gold transition-colors w-fit"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="space-y-3 lg:pt-2">
              <h3 className="font-display text-lg sm:text-xl text-tangent-gold">
                Systems
              </h3>
              <nav aria-label="Systems navigation" className="flex flex-col gap-2">
                {PARKING_SYSTEMS.map((sys) => (
                  <a
                    key={sys.id}
                    href={`#solutions/${sys.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('solutions', sys.id);
                    }}
                    className="link-kinetic text-sm text-[#D1D1CC] hover:text-tangent-gold transition-colors w-fit"
                  >
                    {sys.name}
                  </a>
                ))}
              </nav>
            </div>
          </div>

          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5 sm:gap-6">
            <div className="space-y-1.5">
              <h3 className="flex items-center gap-2 font-display text-lg sm:text-xl text-tangent-gold">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Office</span>
              </h3>
              <p className="text-sm leading-relaxed text-[#C4C4BE] break-words">
                {COMPANY.officeAddress}
              </p>
            </div>
            <div className="space-y-1.5 sm:pt-0 pt-3 sm:border-t-0 border-t border-white/10 lg:pt-3 lg:border-t">
              <h3 className="flex items-center gap-2 font-display text-lg sm:text-xl text-tangent-gold">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Factory</span>
              </h3>
              <p className="text-sm leading-relaxed text-[#C4C4BE] break-words">
                {COMPANY.factoryAddress}
              </p>
            </div>
          </div>

          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5 sm:gap-6">
            <div className="space-y-2.5">
              <h3 className="font-display text-lg sm:text-xl text-tangent-gold">
                Direct Contact
              </h3>
              <div className="space-y-2 text-sm">
                <a
                  href={COMPANY.phoneHref}
                  className="link-kinetic gap-2.5 text-white hover:text-tangent-gold transition-colors tabular-nums w-fit"
                >
                  <Phone className="w-4 h-4 shrink-0 text-tangent-gold" />
                  <span>{COMPANY.phoneDisplay}</span>
                </a>
                <a
                  href={COMPANY.emailHref}
                  className="link-kinetic gap-2.5 text-white hover:text-tangent-gold transition-colors break-all w-fit"
                >
                  <Mail className="w-4 h-4 shrink-0 text-tangent-gold" />
                  <span>{COMPANY.email}</span>
                </a>
              </div>
            </div>

            <div className="space-y-1.5 sm:pt-0 pt-3 sm:border-t-0 border-t border-white/10 lg:pt-3 lg:border-t">
              <h3 className="flex items-center gap-2 font-display text-lg sm:text-xl text-tangent-gold">
                <Clock className="w-4 h-4 shrink-0" />
                <span>Working Hours</span>
              </h3>
              <p className="text-sm text-[#C4C4BE] tabular-nums">{COMPANY.hours.openDays}</p>
              <p className="text-sm text-[#9C9C96]">{COMPANY.hours.closedDay}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs text-[#8E8E88]">
          <p>© {new Date().getFullYear()} {COMPANY.name}. All rights reserved.</p>
          <p>Mumbra, Thane · Maharashtra, India</p>
        </div>
      </div>
    </footer>
  );
}
