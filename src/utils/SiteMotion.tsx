import {
  useEffect,
  useMemo,
  useRef,
} from 'react';
import type { PropsWithChildren } from 'react';
import gsap from 'gsap';
import Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './motion';
import {
  SiteMotionContext,
  type PointerPosition,
  type PointerSubscriber,
  type SiteMotionValue,
} from './SiteMotionContext';

export function SiteMotionProvider({ children }: PropsWithChildren) {
  const pointer = useRef<PointerPosition>({ x: 0, y: 0, inside: false });
  const subscribers = useRef(new Set<PointerSubscriber>());
  const lenisRef = useRef<Lenis | null>(null);
  const scrollPaused = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({ duration: 1.2 });
    lenis.scrollTo(0, { immediate: true, force: true });
    lenisRef.current = lenis;
    if (scrollPaused.current) lenis.stop();
    const runLenisFrame = (time: number) => lenis.raf(time * 1000);
    const handleLenisScroll = () => {
      ScrollTrigger.update();
      window.dispatchEvent(new Event('lenis-scroll'));
    };
    lenis.on('scroll', handleLenisScroll);
    gsap.ticker.add(runLenisFrame);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off('scroll', handleLenisScroll);
      gsap.ticker.remove(runLenisFrame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    let frameId = 0;

    const notifySubscribers = () => {
      frameId = 0;
      subscribers.current.forEach((subscriber) =>
        subscriber(pointer.current),
      );
    };

    const scheduleNotification = () => {
      if (!frameId) frameId = window.requestAnimationFrame(notifySubscribers);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.current.x = event.clientX;
      pointer.current.y = event.clientY;
      pointer.current.inside = true;
      scheduleNotification();
    };

    const markPointerOutside = () => {
      pointer.current.inside = false;
      scheduleNotification();
    };
    const handlePointerOut = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.relatedTarget !== null) return;
      markPointerOutside();
    };

    window.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    window.addEventListener('pointerout', handlePointerOut);
    document.addEventListener('mouseleave', markPointerOutside);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerout', handlePointerOut);
      document.removeEventListener('mouseleave', markPointerOutside);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  const value = useMemo<SiteMotionValue>(
    () => ({
      pointer,
      subscribe: (subscriber) => {
        subscribers.current.add(subscriber);
        return () => subscribers.current.delete(subscriber);
      },
      scrollTo: (target, options) => {
        if (typeof target === 'number') {
          if (prefersReducedMotion() || !lenisRef.current) {
            window.scrollTo({ top: target + (options?.offset ?? 0), behavior: 'instant' });
          } else {
            lenisRef.current.resize();
            lenisRef.current.scrollTo(target + (options?.offset ?? 0), { immediate: options?.immediate ?? true });
          }
          return;
        }

        const element =
          typeof target === 'string'
            ? document.querySelector<HTMLElement>(target)
            : target;
        if (!element) return;
        if (prefersReducedMotion() || !lenisRef.current) {
          element.scrollIntoView({
            behavior: options?.immediate ? 'instant' : prefersReducedMotion() ? 'instant' : 'smooth',
          });
          if (options?.offset) window.scrollBy({ top: options.offset, behavior: 'instant' });
          return;
        }
        lenisRef.current.resize();
        lenisRef.current.scrollTo(element, {
          immediate: options?.immediate ?? false,
          offset: options?.offset ?? 0,
        });
      },
      pauseScroll: (paused) => {
        scrollPaused.current = paused;
        if (paused) lenisRef.current?.stop();
        else lenisRef.current?.start();
      },
    }),
    [],
  );

  return (
    <SiteMotionContext.Provider value={value}>
      {children}
    </SiteMotionContext.Provider>
  );
}
