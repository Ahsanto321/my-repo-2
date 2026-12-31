import { Mail, Phone, Clock, MapPin } from 'lucide-react';
import { COMPANY, MEDIA, PARKING_SYSTEMS, type ParkingSystem, type RouteId } from '../data/tangent';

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
  return (
    <footer className="relative bg-[#141414] text-[#F2F1EC] border-t-2 border-tangent-gold">
      {/* Top CTA Band */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-14 lg:pt-20 lg:pb-16 border-b border-white/10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-3xl sm:text-5xl leading-[1.1] text-white">
              Ready to amplify your parking space?
            </h2>
            <p className="text-sm sm:text-base text-[#B5B5B0] leading-relaxed max-w-xl">
              Share your site plan with our Mumbra, Thane team for a custom quotation on StackPark, GridPark, or ParkingTower.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center justify-center w-full sm:w-auto min-h-[48px] px-8 py-3 text-sm font-semibold text-ink bg-tangent-gold hover:bg-tangent-gold-hover active:scale-[0.98] rounded-full transition-all cursor-pointer whitespace-nowrap"
            >
              Request a Quote
            </button>
            <a
              href={COMPANY.phoneHref}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[48px] px-6 py-3 text-sm font-medium text-white border border-white/25 hover:border-tangent-gold hover:text-tangent-gold rounded-full transition-colors whitespace-nowrap tabular-nums"
            >
              <Phone className="w-4 h-4" />
              <span>{COMPANY.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Directory Grid */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="lg:col-span-4 space-y-5">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              aria-label="Tangent Multiparking Home"
              className="inline-flex items-center bg-[#F7F6F2] rounded-xl px-4 py-2.5 shadow-sm hover:opacity-95 transition-opacity"
            >
              <img
                src={MEDIA.logo}
                alt={MEDIA.logoAlt}
                className="h-9 w-auto object-contain"
              />
            </a>
            <p className="text-sm leading-relaxed text-[#B5B5B0] max-w-xs">
              {COMPANY.positioning} {COMPANY.tagline}
            </p>
            <p className="text-xs text-[#8A8A85]">
              {COMPANY.domain}
            </p>
          </div>

          <div className="lg:col-span-2 grid grid-cols-2 lg:grid-cols-1 gap-8">
            <div className="space-y-3">
              <h3 className="font-display text-xl text-tangent-gold">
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
                    className="text-sm text-[#D1D1CC] hover:text-tangent-gold transition-colors w-fit"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="space-y-3 lg:pt-2">
              <h3 className="font-display text-xl text-tangent-gold">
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
                    className="text-sm text-[#D1D1CC] hover:text-tangent-gold transition-colors w-fit"
                  >
                    {sys.name}
                  </a>
                ))}
              </nav>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            <div className="space-y-2">
              <h3 className="flex items-center gap-2 font-display text-xl text-tangent-gold">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Office</span>
              </h3>
              <p className="text-sm leading-relaxed text-[#C4C4BE]">
                {COMPANY.officeAddress}
              </p>
            </div>
            <div className="space-y-2 pt-3 border-t border-white/10">
              <h3 className="flex items-center gap-2 font-display text-xl text-tangent-gold">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Factory</span>
              </h3>
              <p className="text-sm leading-relaxed text-[#C4C4BE]">
                {COMPANY.factoryAddress}
              </p>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            <div className="space-y-3">
              <h3 className="font-display text-xl text-tangent-gold">
                Direct Contact
              </h3>
              <div className="space-y-2.5 text-sm">
                <a
                  href={COMPANY.phoneHref}
                  className="flex items-center gap-2.5 text-white hover:text-tangent-gold transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 shrink-0 text-tangent-gold" />
                  <span>{COMPANY.phoneDisplay}</span>
                </a>
                <a
                  href={COMPANY.emailHref}
                  className="flex items-center gap-2.5 text-white hover:text-tangent-gold transition-colors break-all"
                >
                  <Mail className="w-4 h-4 shrink-0 text-tangent-gold" />
                  <span>{COMPANY.email}</span>
                </a>
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-white/10">
              <h3 className="flex items-center gap-2 font-display text-xl text-tangent-gold">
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
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#8E8E88]">
          <p>© {new Date().getFullYear()} {COMPANY.name}. All rights reserved.</p>
          <p>Mumbra, Thane · Maharashtra, India</p>
        </div>
      </div>
    </footer>
  );
}
