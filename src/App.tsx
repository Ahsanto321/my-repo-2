import { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SystemWalkthroughModal } from './components/SystemWalkthroughModal';
import { HomePage } from './pages/HomePage';
import { ProductsServicesPage } from './pages/ProductsServicesPage';
import { SolutionsPage } from './pages/SolutionsPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { initSmoothScroll, scrollToTop } from './lib/motion';
import type { ParkingSystem, RouteId } from './data/tangent';

const VALID_ROUTES: RouteId[] = ['home', 'products-services', 'solutions', 'how-it-works', 'about', 'contact'];
const VALID_SYSTEMS: ParkingSystem['id'][] = ['stackpark', 'gridpark', 'parkingtower'];

function parseHash(): { route: RouteId; systemFilter: ParkingSystem['id'] | 'all' } {
  if (typeof window === 'undefined') {
    return { route: 'home', systemFilter: 'all' };
  }
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!raw) return { route: 'home', systemFilter: 'all' };

  const [segment, sub] = raw.split('/');
  if (segment === 'reviews') {
    return { route: 'home', systemFilter: 'all' };
  }
  if (VALID_ROUTES.includes(segment as RouteId)) {
    const systemFilter =
      segment === 'solutions' && VALID_SYSTEMS.includes(sub as ParkingSystem['id'])
        ? (sub as ParkingSystem['id'])
        : 'all';
    return { route: segment as RouteId, systemFilter };
  }
  return { route: 'home', systemFilter: 'all' };
}

export default function App() {
  const [{ route, systemFilter }, setRouteState] = useState(parseHash);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);
  const [walkthroughSystem, setWalkthroughSystem] = useState<ParkingSystem['id']>('stackpark');
  const [quoteSystem, setQuoteSystem] = useState<string | undefined>(undefined);

  useEffect(() => {
    const cleanupLenis = initSmoothScroll();
    return cleanupLenis;
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setRouteState(parseHash());
      scrollToTop(true);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((nextRoute: RouteId, system?: ParkingSystem['id']) => {
    const nextHash =
      nextRoute === 'solutions' && system
        ? `#solutions/${system}`
        : `#${nextRoute}`;

    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRouteState({
        route: nextRoute,
        systemFilter: nextRoute === 'solutions' && system ? system : 'all',
      });
      scrollToTop(false);
    }
  }, []);

  const handleOpenWalkthrough = useCallback((systemId: ParkingSystem['id']) => {
    setWalkthroughSystem(systemId);
    setWalkthroughOpen(true);
  }, []);

  const handleRequestQuote = useCallback(
    (systemName: string) => {
      setQuoteSystem(systemName);
      navigate('contact');
    },
    [navigate]
  );

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Navbar activeRoute={route} onNavigate={(r) => navigate(r)} />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            onNavigate={navigate}
            onRequestQuote={handleRequestQuote}
            onOpenWalkthrough={handleOpenWalkthrough}
          />
        )}
        {route === 'products-services' && (
          <ProductsServicesPage
            onRequestQuote={handleRequestQuote}
            onOpenWalkthrough={handleOpenWalkthrough}
          />
        )}
        {route === 'solutions' && (
          <SolutionsPage
            initialFilter={systemFilter}
            onNavigate={(r) => navigate(r)}
            onRequestQuote={handleRequestQuote}
            onOpenWalkthrough={handleOpenWalkthrough}
          />
        )}
        {route === 'how-it-works' && (
          <HowItWorksPage
            onNavigate={(r) => navigate(r)}
            onOpenWalkthrough={handleOpenWalkthrough}
          />
        )}
        {route === 'about' && (
          <AboutPage onNavigate={(r) => navigate(r)} />
        )}
        {route === 'contact' && (
          <ContactPage preselectedSystem={quoteSystem} />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <SystemWalkthroughModal
        isOpen={walkthroughOpen}
        initialSystemId={walkthroughSystem}
        onClose={() => setWalkthroughOpen(false)}
        onRequestQuote={handleRequestQuote}
      />
    </div>
  );
}
