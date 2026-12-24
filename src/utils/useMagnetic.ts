import { useEffect } from 'react';
import type { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './motion';
import { useSiteMotion } from './useSiteMotion';

interface MagneticOptions {
  radius?: number;
  strength?: number;
  maxOffset?: number;
  duration?: number;
}

export function useMagnetic<T extends HTMLElement>(
  elementRef: RefObject<T | null>,
  enabled = true,
  options: MagneticOptions = {},
) {
  const { pointer, subscribe } = useSiteMotion();
  const {
    radius = 80,
    strength = 0.125,
    maxOffset = 10,
    duration = 0.35,
  } = options;

  useEffect(() => {
    const element = elementRef.current;
    if (
      !element ||
      !enabled ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      prefersReducedMotion()
    ) {
      return;
    }

    let bounds = new DOMRect();
    const refreshBounds = () => {
      const rect = element.getBoundingClientRect();
      bounds = new DOMRect(
        rect.left + window.scrollX,
        rect.top + window.scrollY,
        rect.width,
        rect.height,
      );
    };
    refreshBounds();
    const quickToOptions = {
      duration,
      ease: 'power3.out',
      overwrite: 'auto' as const,
    };
    const moveX = gsap.quickTo(element, 'x', quickToOptions);
    const moveY = gsap.quickTo(element, 'y', quickToOptions);
    const scaleX = gsap.quickTo(element, 'scaleX', quickToOptions);
    const scaleY = gsap.quickTo(element, 'scaleY', quickToOptions);

    const handlePointer = (position: typeof pointer.current) => {
      if (!position.inside) {
        moveX(0);
        moveY(0);
        scaleX(1);
        scaleY(1);
        return;
      }

      const pointerX = position.x + window.scrollX;
      const pointerY = position.y + window.scrollY;
      const outsideX =
        pointerX < bounds.left
          ? bounds.left - pointerX
          : pointerX > bounds.right
            ? pointerX - bounds.right
            : 0;
      const outsideY =
        pointerY < bounds.top
          ? bounds.top - pointerY
          : pointerY > bounds.bottom
            ? pointerY - bounds.bottom
            : 0;

      if (Math.hypot(outsideX, outsideY) > radius) {
        moveX(0);
        moveY(0);
        scaleX(1);
        scaleY(1);
        return;
      }

      const centerX = bounds.left + bounds.width / 2;
      const centerY = bounds.top + bounds.height / 2;
      moveX(
        gsap.utils.clamp(
          -maxOffset,
          maxOffset,
          (pointerX - centerX) * strength,
        ),
      );
      moveY(
        gsap.utils.clamp(
          -maxOffset,
          maxOffset,
          (pointerY - centerY) * strength,
        ),
      );
      scaleX(1);
      scaleY(1);
    };

    const unsubscribe = subscribe(handlePointer);

    const reset = () => {
      moveX(0);
      moveY(0);
      scaleX(1);
      scaleY(1);
    };
    element.addEventListener('pointerleave', reset);

    window.addEventListener('resize', refreshBounds);
    ScrollTrigger.addEventListener('refresh', refreshBounds);

    return () => {
      unsubscribe();
      element.removeEventListener('pointerleave', reset);
      window.removeEventListener('resize', refreshBounds);
      ScrollTrigger.removeEventListener('refresh', refreshBounds);
      gsap.killTweensOf(element);
      gsap.set(element, { clearProps: 'transform' });
    };
  }, [
    elementRef,
    enabled,
    maxOffset,
    duration,
    pointer,
    radius,
    strength,
    subscribe,
  ]);
}
