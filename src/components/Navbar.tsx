import { useState, useEffect, useRef } from 'react';
import { Menu, X } from 'lucide-react';
import { type RouteId } from '../data/tangent';
import { useMagneticInteraction } from '../lib/motion';
import { TangentLogo } from './TangentLogo';

interface NavbarProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
}

const NAV_ITEMS: { id: RouteId; label: string }[] = [
  { id: 'products-services', label: 'Products & Services' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ activeRoute, onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [onLightBg, setOnLightBg] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useMagneticInteraction(headerRef, `navbar-${activeRoute}`);

  useEffect(() => {
    const checkHeader = () => {
      setScrolled(window.scrollY > 28);
      const lightSections = document.querySelectorAll<HTMLElement>('[data-header-tone="light"]');
      let hitLight = false;
      const sampleY = 36;
      lightSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= sampleY && rect.bottom >= sampleY) {
          hitLight = true;
        }
      });
      setOnLightBg(hitLight);
    };
    checkHeader();
    window.addEventListener('scroll', checkHeader, { passive: true });
    window.addEventListener('resize', checkHeader, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkHeader);
      window.removeEventListener('resize', checkHeader);
    };
  }, [activeRoute]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (route: RouteId) => {
    setMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 right-0 left-0 z-50 pt-[env(safe-area-inset-top)] transition-colors duration-300 ${
        onLightBg
          ? 'bg-[#FCCC00]/96 border-b border-[#0B121E]/18'
          : scrolled
            ? 'bg-[#0B121E]/96 border-b border-line-strong shadow-[0_10px_28px_-14px_rgba(2,6,14,0.85)]'
            : 'bg-gradient-to-b from-[#0B121E]/85 to-transparent border-b border-white/8'
      }`}
    >
      {/* Mobile backdrop overlay */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="md:hidden fixed inset-0 bg-[#141414]/45 backdrop-blur-[2px] -z-10"
        />
      )}

      <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:h-[72px] sm:px-8 lg:px-12">
        {/* Transparent adaptive SVG logo — ZERO white box, crisp on dark or light grounds */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          data-magnetic="0.16"
          aria-label="Tangent Multiparking Home"
          className="flex shrink-0 items-center transition-transform duration-200 hover:scale-[1.03] active:scale-95"
        >
          <TangentLogo
            tone={onLightBg ? 'dark' : 'light'}
            className="h-9 w-auto select-none sm:h-10"
          />
        </a>

        {/* Single-line architectural nav links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                data-magnetic="0.14"
                className={`link-kinetic shrink-0 whitespace-nowrap py-1 text-[13px] font-semibold tracking-[0.02em] transition-colors ${
                  onLightBg
                    ? isActive
                      ? 'text-[#14161A]'
                      : 'text-[#14161A]/75 hover:text-[#14161A]'
                    : isActive
                      ? 'text-ink'
                      : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Rounded primary CTA + Mobile drawer button */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('contact');
            }}
            data-magnetic="0.22"
            className={`btn-kinetic hidden shrink-0 whitespace-nowrap rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-[0.08em] sm:inline-flex ${
              onLightBg ? 'btn-kinetic-support' : 'btn-kinetic-accent'
            }`}
          >
            Get a Quote
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-colors md:hidden ${
              onLightBg
                ? 'text-[#14161A] hover:bg-[#14161A]/10'
                : 'text-ink hover:bg-ink/8'
            }`}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile full-width drawer */}
      {menuOpen && (
        <div className="drawer-reveal max-h-[calc(100svh-64px)] overflow-y-auto border-t border-line bg-[#0B121E] md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-line px-5 py-2">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('home');
              }}
              aria-current={activeRoute === 'home' ? 'page' : undefined}
              className={`flex min-h-[50px] items-center text-base font-medium transition-colors ${
                activeRoute === 'home' ? 'text-tangent-gold-ink font-semibold' : 'text-ink'
              }`}
            >
              Home
            </a>
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[50px] items-center text-base font-medium transition-colors ${
                    isActive ? 'text-tangent-gold-ink font-semibold' : 'text-ink'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="py-4">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('contact');
                }}
                className="btn-kinetic btn-kinetic-accent min-h-[48px] w-full rounded-full px-5 text-sm font-bold uppercase tracking-[0.06em]"
              >
                Get a Quote
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
