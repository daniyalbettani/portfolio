import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../utils/motion';
import { useSiteMotion } from '../utils/useSiteMotion';

export function SiteCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const { subscribe } = useSiteMotion();

  useEffect(() => {
    const cursor = cursorRef.current;
    const footer = document.querySelector<HTMLElement>(
      '.footer-custom-cursor-zone',
    );
    if (
      !cursor ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      prefersReducedMotion()
    ) {
      return;
    }

    const context = gsap.context(() => {
      gsap.set(cursor, { opacity: 0, scaleX: 1, scaleY: 1 });
    }, cursor);
    const options = { duration: 0.35, ease: 'power3.out' };
    const moveX = gsap.quickTo(cursor, 'x', options);
    const moveY = gsap.quickTo(cursor, 'y', options);
    const scaleX = gsap.quickTo(cursor, 'scaleX', {
      duration: 0.2,
      ease: 'power2.out',
    });
    const scaleY = gsap.quickTo(cursor, 'scaleY', {
      duration: 0.2,
      ease: 'power2.out',
    });
    const opacity = gsap.quickTo(cursor, 'opacity', {
      duration: 0.15,
      ease: 'power1.out',
    });

    const unsubscribe = subscribe((position) => {
      opacity(position.inside ? 1 : 0);
      if (!position.inside) return;

      moveX(position.x + 7);
      moveY(position.y + 9);
      const target = document.elementFromPoint(position.x, position.y);
      const inFooter =
        target?.closest('.footer-custom-cursor-zone') !== null &&
        target !== null;
      const overFooterLink =
        inFooter && target?.closest('a, button') !== null;

      const wasInFooter = cursor.classList.contains('site-cursor--footer');
      cursor.classList.toggle('site-cursor--footer', inFooter);
      if (inFooter !== wasInFooter && footer) {
        cursor.style.color = getComputedStyle(footer).color;
      }
      scaleX(overFooterLink ? 1.65 : 1);
      scaleY(overFooterLink ? 1.65 : 1);
    });

    return () => {
      unsubscribe();
      context.revert();
      gsap.killTweensOf(cursor);
      gsap.set(cursor, { clearProps: 'transform,opacity' });
      cursor.classList.remove('site-cursor--footer');
      cursor.style.removeProperty('color');
    };
  }, [subscribe]);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="site-cursor pointer-events-none fixed left-0 top-0 z-[100] h-3 w-3 rounded-full opacity-0 will-change-transform"
    />
  );
}
