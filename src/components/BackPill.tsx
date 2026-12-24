import { Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useTransitionNavigate } from '../utils/TransitionProvider';
import { readOrigin } from '../utils/origin';

interface BackPillProps {
  theme?: 'light' | 'dark';
}

export function BackPill({ theme = 'light' }: BackPillProps) {
  const transitions = useTransitionNavigate();
  const location = useLocation();
  const [sectionTheme, setSectionTheme] = useState<'light' | 'dark'>(theme);
  useEffect(() => {
    let frame = 0;
    const updateTheme = () => {
      frame = 0;
      const candidates = document.elementsFromPoint(window.innerWidth / 2, 12);
      const themed = candidates.find((element) => element.closest('[data-theme]') && !element.closest('.back-pill-fixed'));
      const parent = themed?.closest<HTMLElement>('[data-theme]');
      const nextTheme = parent?.dataset.theme;
      setSectionTheme(nextTheme === 'dark' ? 'dark' : 'light');
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(updateTheme);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('lenis-scroll', schedule);
    schedule();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('lenis-scroll', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  const origin = readOrigin();
  const skillMatch = location.pathname.match(/^\/skills\/([^/]+)$/);
  const projectMatch = location.pathname.match(/^\/projects\/([^/]+)$/);
  const isAllProjects = location.pathname === '/projects';

  const label = skillMatch
    ? 'Back to Skills'
    : projectMatch
      ? origin?.page === 'all-projects'
        ? 'Back to All projects'
        : 'Back to Projects'
      : isAllProjects
        ? 'Back to Home'
        : 'Back to Home';

  const handleBack = () => {
    if (skillMatch) {
      const slug = skillMatch[1];
      transitions.navigate('/', 'Back to Skills', {
        state: { homeTargetId: `skill-${slug}`, homeScrollFallback: origin?.scrollY },
      });
      return;
    }
    if (projectMatch) {
      const slug = projectMatch[1];
      if (origin?.page === 'all-projects') {
        transitions.navigate('/projects', 'Back to All projects', {
          state: { restoreProjectId: `project-card-${slug}`, scrollY: origin.scrollY },
        });
      } else {
        transitions.navigate('/', 'Back to Projects', {
          state: { homeTargetId: `project-${slug}`, homeScrollFallback: origin?.scrollY },
        });
      }
      return;
    }
    if (isAllProjects) {
      transitions.navigate('/', 'Back to Home', {
        state: { homeTargetId: 'projects' },
      });
    }
  };

  const colors = sectionTheme === 'dark'
    ? 'bg-cream text-charcoal'
    : 'bg-charcoal text-cream';

  return (
    <>
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 z-[9599] h-24 ${
          sectionTheme === 'dark'
            ? 'bg-gradient-to-b from-charcoal to-transparent'
            : 'bg-gradient-to-b from-cream to-transparent'
        }`}
      />
      <div className="back-pill-fixed fixed top-7 left-7 z-[9700] flex items-center gap-3">
        <button
          type="button"
          onClick={handleBack}
          className={`group inline-flex h-11 items-center rounded-full px-[18px] text-sm font-medium ${colors}`}
        >
          <span className="mr-2 transition-transform duration-300 group-hover:-translate-x-1">←</span>
          {label}
        </button>
        <Link
          to="/"
          onClick={(event) => {
            event.preventDefault();
            transitions.navigate('/', 'Home');
          }}
          className={`text-sm font-medium ${sectionTheme === 'dark' ? 'text-cream' : 'text-charcoal'}`}
        >
          Daniyal Aziz.
        </Link>
      </div>
    </>
  );
}
