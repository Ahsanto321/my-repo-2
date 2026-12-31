import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { MEDIA, type RouteId } from '../data/tangent';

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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pointer-events-none">
      {/* Backdrop overlay when mobile menu is open */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="md:hidden fixed inset-0 bg-ink/30 backdrop-blur-[2px] -z-10 pointer-events-auto"
        />
      )}

      <div className="max-w-5xl mx-auto pointer-events-auto">
        <div
          className={`flex items-center justify-between gap-3 sm:gap-8 rounded-full px-3 sm:pl-5 sm:pr-2.5 h-[54px] sm:h-[60px] transition-all duration-300 ${
            scrolled
              ? 'bg-[#F7F6F2]/95 backdrop-blur-lg border border-ink/12 shadow-[0_8px_30px_rgba(24,24,24,0.08)]'
              : 'bg-[#F7F6F2]/90 backdrop-blur-md border border-white/60 shadow-[0_6px_24px_rgba(24,24,24,0.12)]'
          }`}
        >
          {/* Zone 1: Real Tangent Multiparking logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            aria-label="Tangent Multiparking Home"
            className="flex items-center shrink-0 pl-1"
          >
            <img
              src={MEDIA.logo}
              alt={MEDIA.logoAlt}
              className="h-7 sm:h-8 w-auto max-w-[140px] object-contain select-none"
            />
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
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
                  className={`relative py-1 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-tangent-gold transition-transform duration-200 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Rounded-full primary CTA button + mobile menu trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('contact');
              }}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-[13px] font-semibold text-ink bg-tangent-gold hover:bg-tangent-gold-hover active:scale-[0.98] rounded-full transition-all duration-150 whitespace-nowrap shrink-0"
            >
              Get a Quote
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-ink hover:bg-ink/8 transition-colors cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile rounded dropdown drawer */}
        {menuOpen && (
          <div className="md:hidden mt-2 bg-[#F7F6F2]/98 backdrop-blur-xl border border-ink/10 rounded-2xl shadow-xl overflow-y-auto max-h-[calc(100svh-88px)]">
            <nav aria-label="Mobile navigation" className="p-3 flex flex-col gap-1">
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('home');
                }}
                aria-current={activeRoute === 'home' ? 'page' : undefined}
                className={`flex items-center min-h-[48px] px-4 rounded-xl text-base font-medium transition-colors ${
                  activeRoute === 'home'
                    ? 'bg-accent-soft text-ink font-semibold'
                    : 'text-ink-muted hover:bg-surface-subtle hover:text-ink'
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
                    className={`flex items-center min-h-[48px] px-4 rounded-xl text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-accent-soft text-ink font-semibold'
                        : 'text-ink-muted hover:bg-surface-subtle hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('contact');
                }}
                className="mt-2 flex items-center justify-center min-h-[48px] px-4 rounded-full text-base font-semibold text-ink bg-tangent-gold hover:bg-tangent-gold-hover transition-colors"
              >
                Get a Quote
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
