import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return () => {};
  }

  if (activeLenis) {
    return () => {};
  }

  const lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.5,
  });

  activeLenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);

  tickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  return () => {
    if (tickerCallback) {
      gsap.ticker.remove(tickerCallback);
      tickerCallback = null;
    }
    lenis.destroy();
    activeLenis = null;
  };
}

export function scrollToTop(instant = true): void {
  if (typeof window === 'undefined') return;
  if (activeLenis) {
    activeLenis.scrollTo(0, { immediate: instant });
  } else {
    window.scrollTo({ top: 0, behavior: instant ? 'auto' : 'smooth' });
  }
}

export function scrollToElement(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  if (activeLenis) {
    activeLenis.scrollTo(el, { offset: -88 });
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

export function usePageAnimations(
  containerRef: RefObject<HTMLElement | null>,
  routeKey: string
): void {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    if (prefersReducedMotion()) {
      return;
    }

    const ctx = gsap.context(() => {
      // Hero / immediate above-the-fold staggered entrance
      const heroItems = root.querySelectorAll('[data-hero-reveal]');
      if (heroItems.length > 0) {
        gsap.fromTo(
          heroItems,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
      }

      // Single scroll-triggered reveal blocks
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // Staggered grid / list reveals
      root.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
        const items = group.querySelectorAll('[data-stagger-item]');
        if (items.length === 0) return;
        gsap.fromTo(
          items,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.09,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 85%',
              once: true,
            },
          }
        );
      });

      // Subtle architectural image parallax on tablet/desktop only for smooth mobile touch scroll
      const parallaxEls = root.querySelectorAll<HTMLElement>('[data-parallax]');
      if (parallaxEls.length > 0) {
        const mmParallax = gsap.matchMedia();
        mmParallax.add('(min-width: 768px)', () => {
          parallaxEls.forEach((el) => {
            const strength = Number(el.dataset.parallax || 32);
            gsap.fromTo(
              el,
              { y: -strength * 0.5 },
              {
                y: strength * 0.5,
                ease: 'none',
                scrollTrigger: {
                  trigger: el.parentElement || el,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.5,
                },
              }
            );
          });
        });
      }

      // Pinned horizontal showcase on desktop only
      const pinTrack = root.querySelector<HTMLElement>('[data-horizontal-track]');
      const pinWrapper = root.querySelector<HTMLElement>('[data-horizontal-wrapper]');
      if (pinTrack && pinWrapper) {
        const mm = gsap.matchMedia();
        mm.add('(min-width: 1024px)', () => {
          const getDistance = () => Math.max(0, pinTrack.scrollWidth - pinWrapper.clientWidth);
          if (getDistance() <= 16) return;
          gsap.to(pinTrack, {
            x: () => -getDistance(),
            ease: 'none',
            scrollTrigger: {
              trigger: pinWrapper,
              pin: true,
              scrub: 0.6,
              start: 'top 96px',
              end: () => `+=${getDistance() + 180}`,
              invalidateOnRefresh: true,
            },
          });
        });
      }
    }, root);

    // Refresh after layout settles (images, fonts)
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => {
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, [containerRef, routeKey]);
}
