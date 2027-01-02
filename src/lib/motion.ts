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

export function initScrollProgressBar(barRef: RefObject<HTMLDivElement | null>): () => void {
  const bar = barRef.current;
  if (!bar || typeof window === 'undefined' || prefersReducedMotion()) {
    return () => {};
  }

  const ctx = gsap.context(() => {
    gsap.fromTo(
      bar,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.15,
        },
      }
    );
  });

  return () => ctx.revert();
}

export function setLenisPaused(paused: boolean): void {
  if (!activeLenis) return;
  if (paused) activeLenis.stop();
  else activeLenis.start();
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
    activeLenis.scrollTo(el, { offset: -96 });
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

/**
 * Global magnetic pointer attraction on desktop for all [data-magnetic] buttons/links.
 * Runs pure GPU transform via gsap.quickTo — zero React re-renders.
 */
export function useMagneticInteraction(containerRef: RefObject<HTMLElement | null>, key: string): void {
  useEffect(() => {
    const root = containerRef.current;
    if (!root || typeof window === 'undefined' || prefersReducedMotion()) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-magnetic]'));
    const cleanups: (() => void)[] = [];

    els.forEach((el) => {
      const strength = Number(el.dataset.magnetic || 0.24);
      const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

      const onMove = (e: MouseEvent) => {
        const rect = el.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        xTo(Math.max(-10, Math.min(10, dx * strength)));
        yTo(Math.max(-8, Math.min(8, dy * strength)));
      };

      const onLeave = () => {
        xTo(0);
        yTo(0);
      };

      el.addEventListener('mousemove', onMove);
      el.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        el.removeEventListener('mousemove', onMove);
        el.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [containerRef, key]);
}

export function usePageAnimations(
  containerRef: RefObject<HTMLElement | null>,
  routeKey: string
): void {
  useMagneticInteraction(containerRef, routeKey);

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
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            stagger: 0.13,
            ease: 'power2.out',
            clearProps: 'transform',
          }
        );
      }

      // Scroll-driven seamless merging transition as rising sheet glides OVER the sticky hero
      const heroStage = root.querySelector<HTMLElement>('#hero-stage');
      const heroCurtain = heroStage?.nextElementSibling as HTMLElement | null;
      if (heroStage && heroCurtain) {
        const mergeBg = heroStage.querySelector<HTMLElement>('[data-hero-merge-bg]');
        const mergeVeil = heroStage.querySelector<HTMLElement>('[data-hero-merge-veil]');
        const mergeCopy = heroStage.querySelector<HTMLElement>('[data-hero-merge-copy]');
        const mergeSeam = heroStage.querySelector<HTMLElement>('[data-hero-merge-seam]');

        const mergeTl = gsap.timeline({
          scrollTrigger: {
            trigger: heroCurtain,
            start: 'top bottom',
            end: 'top top',
            scrub: 0.4,
          },
        });

        if (mergeBg) {
          mergeTl.to(
            mergeBg,
            { scale: 1.12, yPercent: 16, opacity: 0.14, ease: 'none' },
            0
          );
        }
        if (mergeVeil) {
          mergeTl.to(
            mergeVeil,
            { opacity: 0.92, ease: 'none' },
            0
          );
        }
        if (mergeCopy) {
          mergeTl.to(
            mergeCopy,
            { y: -58, opacity: 0, ease: 'none' },
            0
          );
        }
        if (mergeSeam) {
          mergeTl.to(
            mergeSeam,
            { scaleX: 1.25, opacity: 0.18, ease: 'none' },
            0
          );
        }
      }

      // Masked headline lines sliding cleanly upward
      root.querySelectorAll<HTMLElement>('[data-text-mask]').forEach((el) => {
        const isImmediate = el.dataset.textMask === 'hero';
        gsap.fromTo(
          el,
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.25,
            ease: 'power3.out',
            clearProps: 'transform',
            ...(isImmediate
              ? {}
              : {
                  scrollTrigger: {
                    trigger: el,
                    start: 'top 90%',
                    once: true,
                  },
                }),
          }
        );
      });

      // Architectural image shutter reveal
      root.querySelectorAll<HTMLElement>('[data-image-shutter]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.06 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            duration: 0.9,
            ease: 'power3.inOut',
            clearProps: 'clipPath,transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // Hairline divider horizontal wipe draw
      root.querySelectorAll<HTMLElement>('[data-line-draw]').forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          {
            scaleX: 1,
            transformOrigin: 'left center',
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      // Single scroll-triggered reveal blocks
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.15,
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
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.05,
            stagger: 0.12,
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

      // Animated numeric count-up proof metrics
      root.querySelectorAll<HTMLElement>('[data-count-up]').forEach((el) => {
        const target = Number(el.dataset.countUp || 0);
        const suffix = el.dataset.countSuffix || '';
        const formatComma = el.dataset.countComma === 'true';
        const state = { val: 0 };

        gsap.to(state, {
          val: target,
          duration: 1.35,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
          onUpdate: () => {
            const rounded = Math.round(state.val);
            el.textContent = (formatComma ? rounded.toLocaleString('en-US') : String(rounded)) + suffix;
          },
        });
      });

      // Multi-directional entrance choreography for text, headlines, cards & panels
      const directionMap: Record<string, gsap.TweenVars> = {
        left: { x: -58, y: 0, scale: 1 },
        right: { x: 58, y: 0, scale: 1 },
        'up-left': { x: -38, y: 34, scale: 1 },
        'up-right': { x: 38, y: 34, scale: 1 },
        drop: { x: 0, y: -36, scale: 1 },
        up: { x: 0, y: 38, scale: 1 },
        'zoom-in': { x: 0, y: 20, scale: 0.92 },
      };

      // Above-the-fold hero directional entrances (play immediately on load)
      root.querySelectorAll<HTMLElement>('[data-hero-enter]').forEach((el, idx) => {
        const dir = el.dataset.heroEnter || 'left';
        const fromOffset = directionMap[dir] || directionMap.left;
        gsap.fromTo(
          el,
          { ...fromOffset, opacity: 0 },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 1.35,
            delay: 0.1 + idx * 0.14,
            ease: 'power2.out',
            clearProps: 'transform',
          }
        );
      });

      // Scroll-triggered directional entrances assembling the page from left, right, top & diagonals
      root.querySelectorAll<HTMLElement>('[data-enter]').forEach((el) => {
        const dir = el.dataset.enter || 'left';
        const fromOffset = directionMap[dir] || directionMap.left;
        gsap.fromTo(
          el,
          { ...fromOffset, opacity: 0 },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 1.32,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      // Subtle architectural parallax on tablet/desktop only for smooth mobile touch scroll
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

      // Scroll-linked horizontal marquee/ribbon drift for Products & Services banner
      root.querySelectorAll<HTMLElement>('[data-scroll-drift]').forEach((el) => {
        const dist = Number(el.dataset.scrollDrift || -120);
        gsap.fromTo(
          el,
          { x: dist < 0 ? 0 : -dist },
          {
            x: dist < 0 ? dist : 0,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.45,
            },
          }
        );
      });

      // Scale + fade reveal for architectural feature media & cards
      root.querySelectorAll<HTMLElement>('[data-scale-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 0.94, opacity: 0, y: 24 },
          {
            scale: 1,
            opacity: 1,
            y: 0,
            duration: 1.18,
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

      // Continuous animated scroll progress rail (for Delivery Sequence 01 -> 04)
      root.querySelectorAll<HTMLElement>('[data-step-rail]').forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          {
            scaleX: 1,
            transformOrigin: 'left center',
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top 82%',
              end: 'center 52%',
              scrub: 0.4,
            },
          }
        );
      });

      // Continuous subtle float/glide on headings and images as you scroll
      root.querySelectorAll<HTMLElement>('section h2').forEach((el) => {
        if (el.closest('#interactive-3d-stage')) return;
        gsap.fromTo(
          el,
          { y: 18 },
          {
            y: -18,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.55,
            },
          }
        );
      });

      root.querySelectorAll<HTMLElement>('section article img').forEach((img) => {
        if (img.closest('[data-no-scroll-zoom]')) return;
        gsap.fromTo(
          img,
          { scale: 1.09, y: -14 },
          {
            scale: 1.0,
            y: 14,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement || img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.65,
            },
          }
        );
      });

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
              end: () => `+=${getDistance() + 192}`,
              invalidateOnRefresh: true,
            },
          });
        });
      }
    }, root);

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 160);

    return () => {
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, [containerRef, routeKey]);
}
