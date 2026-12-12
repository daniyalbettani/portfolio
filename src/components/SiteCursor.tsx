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
    const options = {
      duration: 0.09,
      ease: 'power2.out',
      overwrite: 'auto' as const,
    };
    const moveX = gsap.quickTo(cursor, 'x', options);
    const moveY = gsap.quickTo(cursor, 'y', options);
    const scaleX = gsap.quickTo(cursor, 'scaleX', {
      duration: 0.14,
      ease: 'power2.out',
    });
    const scaleY = gsap.quickTo(cursor, 'scaleY', {
      duration: 0.14,
      ease: 'power2.out',
    });
    const opacity = gsap.quickTo(cursor, 'opacity', {
      duration: 0.12,
      ease: 'power1.out',
    });

    const unsubscribe = subscribe((position) => {
      opacity(position.inside ? 1 : 0);
      if (!position.inside) {
        scaleX(1);
        scaleY(1);
        cursor.classList.remove('site-cursor--hover');
        cursor.classList.remove('site-cursor--heading');
        return;
      }

      moveX(position.x + 7);
      moveY(position.y + 9);
      const target = document.elementFromPoint(position.x, position.y);
      const inFooter =
        target?.closest('.footer-custom-cursor-zone') !== null &&
        target !== null;
      const overFooterLink =
        inFooter && target?.closest('a, button') !== null;
      const overHeadline = Boolean(target?.closest('.opening-headline'));
      const overHeroTarget = Boolean(
        target?.closest('.opening-headline, .menu-pill, .lets-talk'),
      );

      const wasInFooter = cursor.classList.contains('site-cursor--footer');
      cursor.classList.toggle('site-cursor--footer', inFooter);
      cursor.classList.toggle(
        'site-cursor--hover',
        overFooterLink || overHeroTarget,
      );
      cursor.classList.toggle('site-cursor--heading', overHeadline);
      if (inFooter !== wasInFooter && footer) {
        cursor.style.color = getComputedStyle(footer).color;
      }
      const hoverScale = overFooterLink || overHeroTarget ? 1.5 : 1;
      scaleX(hoverScale);
      scaleY(hoverScale);
    });

    return () => {
      unsubscribe();
      context.revert();
      gsap.killTweensOf(cursor);
      gsap.set(cursor, { clearProps: 'transform,opacity' });
      cursor.classList.remove('site-cursor--footer');
      cursor.classList.remove('site-cursor--hover');
      cursor.classList.remove('site-cursor--heading');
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
