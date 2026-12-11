import type { MouseEvent } from 'react';
import { cvData } from '../data/cv';
import { prefersReducedMotion } from './motion';

export const siteNavLinks = cvData.opening.menuItems;

type ScrollTo = (target: HTMLElement | string | number) => void;

export function scrollToSection(
  e: MouseEvent<HTMLAnchorElement>,
  id: string,
  scrollTo?: ScrollTo,
  onAfterNavigate?: () => void,
) {
  const target = document.getElementById(id);
  if (target) {
    e.preventDefault();
    if (scrollTo) scrollTo(target);
    else {
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
    window.history.replaceState(null, '', `#${id}`);
  }
  onAfterNavigate?.();
}
