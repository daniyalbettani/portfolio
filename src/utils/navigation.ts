import type { MouseEvent } from 'react';
import { prefersReducedMotion } from './motion';

export const siteNavLinks = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Projects', id: 'projects' },
  { label: 'Skills', id: 'skills' },
  { label: 'Journey', id: 'journey' },
  { label: 'Contact', id: 'contact' },
] as const;

export function scrollToSection(
  e: MouseEvent<HTMLAnchorElement>,
  id: string,
  onAfterNavigate?: () => void,
) {
  const target = document.getElementById(id);
  if (target) {
    e.preventDefault();
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
    window.history.replaceState(null, '', `#${id}`);
  }
  onAfterNavigate?.();
}
