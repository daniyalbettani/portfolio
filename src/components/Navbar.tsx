import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { MouseEvent, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLocation, useNavigate } from 'react-router-dom';
import { cvData } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { useMagnetic } from '../utils/useMagnetic';
import { useSiteMotion } from '../utils/useSiteMotion';
import { useTransitionNavigate } from '../utils/TransitionProvider';

gsap.registerPlugin(ScrollTrigger);

type Theme = 'light' | 'dark';

interface NavbarProps {
  overlayRef: RefObject<HTMLDivElement | null>;
  onMenuOpenChange: (open: boolean) => void;
}

export function Navbar({
  overlayRef,
  onMenuOpenChange,
}: NavbarProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuLabelTrackRef = useRef<HTMLSpanElement>(null);
  const menuNavRef = useRef<HTMLElement>(null);
  const menuLinksRef = useRef<HTMLAnchorElement[]>([]);
  const menuLinkContentRefs = useRef<HTMLSpanElement[]>([]);
  const menuTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const resetLinkMotionRef = useRef<() => void>(() => {});
  const desiredOpenRef = useRef(false);
  const restoreScrollRef = useRef<(() => void) | null>(null);
  const pendingSectionRef = useRef<string | null>(null);
  const [theme, setTheme] = useState<Theme>('light');
  const [isOpen, setIsOpen] = useState(false);
  const [activeLinkId, setActiveLinkId] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { pauseScroll, scrollTo, subscribe } = useSiteMotion();
  const transitions = useTransitionNavigate();

  useMagnetic(menuButtonRef, !isOpen);

  const lockPageScroll = useCallback(() => {
    if (restoreScrollRef.current) return;

    const bodyOverflow = document.body.style.overflow;
    const documentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    restoreScrollRef.current = () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = documentOverflow;
    };
  }, []);

  const unlockPageScroll = useCallback(() => {
    restoreScrollRef.current?.();
    restoreScrollRef.current = null;
  }, []);

  const openMenu = useCallback(() => {
    if (desiredOpenRef.current) return;

    const timeline = menuTimelineRef.current;
    const panel = panelRef.current;
    const nav = menuNavRef.current;
    const overlay = overlayRef.current;
    if (!timeline || !panel || !nav || !overlay) return;

    desiredOpenRef.current = true;
    if (menuButtonRef.current) {
      gsap.killTweensOf(menuButtonRef.current);
      gsap.set(menuButtonRef.current, { clearProps: 'transform' });
    }
    if (menuLabelTrackRef.current) {
      gsap.killTweensOf(menuLabelTrackRef.current);
    }
    lockPageScroll();
    pauseScroll(true);
    nav.inert = false;
    nav.setAttribute('aria-hidden', 'false');
    menuLinksRef.current.forEach((link) => {
      if (link) link.tabIndex = 0;
    });
    overlay.style.backgroundColor = 'var(--charcoal)';
    overlay.style.pointerEvents = 'auto';
    setIsOpen(true);
    onMenuOpenChange(true);

    timeline.pause();
    timeline.timeScale(1).play();
  }, [lockPageScroll, onMenuOpenChange, overlayRef, pauseScroll]);

  const closeMenu = useCallback(() => {
    if (!desiredOpenRef.current) return;

    const timeline = menuTimelineRef.current;
    const panel = panelRef.current;
    const nav = menuNavRef.current;
    if (!timeline || !panel || !nav) return;

    desiredOpenRef.current = false;
    resetLinkMotionRef.current();
    nav.inert = true;
    nav.setAttribute('aria-hidden', 'true');
    nav.style.pointerEvents = 'none';
    menuLinksRef.current.forEach((link) => {
      if (link) link.tabIndex = -1;
    });
    setActiveLinkId(null);
    menuButtonRef.current?.focus();

    timeline.pause();
    const duration = timeline.duration();
    timeline.timeScale(
      prefersReducedMotion() ? 1 : duration / 0.95,
    ).reverse();
  }, []);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-theme]'),
    );
    if (sections.length === 0) return;

    const sectionTheme = (section: HTMLElement): Theme =>
      section.dataset.theme === 'dark' ? 'dark' : 'light';

    const syncThemeAtMenu = () => {
      const menuCenterY = 48;
      const sectionUnderMenu = sections.find((section) => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= menuCenterY && bounds.bottom > menuCenterY;
      });

      if (sectionUnderMenu) setTheme(sectionTheme(sectionUnderMenu));
    };

    const context = gsap.context(() => {
      sections.forEach((section) => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top 48px',
          end: 'bottom 48px',
          onEnter: () => setTheme(sectionTheme(section)),
          onEnterBack: () => setTheme(sectionTheme(section)),
          onRefresh: syncThemeAtMenu,
        });
      });
    }, menuButtonRef);

    ScrollTrigger.refresh();
    return () => context.revert();
  }, [location.pathname]);

  useEffect(() => {
    return () => {
      unlockPageScroll();
      pauseScroll(false);
    };
  }, [pauseScroll, unlockPageScroll]);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!isOpen || !overlay) return;

    const handleOverlayClick = () => closeMenu();
    overlay.style.pointerEvents = 'auto';
    overlay.addEventListener('click', handleOverlayClick);

    return () => {
      overlay.removeEventListener('click', handleOverlayClick);
      overlay.style.pointerEvents = 'none';
    };
  }, [closeMenu, isOpen, overlayRef]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusableElements = [
        menuButtonRef.current,
        ...menuLinksRef.current.filter((link) => link?.tabIndex === 0),
      ].filter(
        (element): element is HTMLButtonElement | HTMLAnchorElement =>
          element !== null,
      );
      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [closeMenu, isOpen]);

  useEffect(() => {
    if (
      !isOpen ||
      prefersReducedMotion() ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }

    const links = menuLinksRef.current.filter(
      (link): link is HTMLAnchorElement => link !== null,
    );
    const contents = menuLinkContentRefs.current.filter(
      (content): content is HTMLSpanElement => content !== null,
    );
    const panel = panelRef.current;
    if (!panel) return;

    let panelBounds = { left: 0, top: 0, right: 0, bottom: 0 };
    const linkBounds = new Map<HTMLSpanElement, DOMRect>();
    const createMoveLinks = () =>
      contents.map((content) => ({
        moveY: gsap.quickTo(content, 'y', {
          duration: 0.6,
          ease: 'power3.out',
          overwrite: 'auto',
        }),
        scaleX: gsap.quickTo(content, 'scaleX', {
          duration: 0.6,
          ease: 'power3.out',
          overwrite: 'auto',
        }),
        scaleY: gsap.quickTo(content, 'scaleY', {
          duration: 0.6,
          ease: 'power3.out',
          overwrite: 'auto',
        }),
      }));
    let moveLinks = createMoveLinks();
    let needsFreshQuickTos = false;
    let pointerWasInPanel = false;

    const resetLinks = (spring: boolean) => {
      pointerWasInPanel = false;
      gsap.killTweensOf(contents);
      if (spring) {
        gsap.to(contents, {
          y: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 0.8,
          ease: 'elastic.out(1, 0.5)',
          stagger: { each: 0.015, from: 'center' },
          overwrite: 'auto',
        });
      } else {
        gsap.set(contents, { y: 0, scaleX: 1, scaleY: 1 });
      }
      needsFreshQuickTos = true;
    };

    resetLinkMotionRef.current = () => resetLinks(false);

    const cacheBounds = () => {
      const panelRect = panel.getBoundingClientRect();
      panelBounds = {
        left: panelRect.left + window.scrollX,
        top: panelRect.top + window.scrollY,
        right: panelRect.right + window.scrollX,
        bottom: panelRect.bottom + window.scrollY,
      };

      links.forEach((link, index) => {
        const content = menuLinkContentRefs.current[index];
        if (!content) return;
        const rect = content.getBoundingClientRect();
        linkBounds.set(
          content,
          new DOMRect(
            rect.left +
              window.scrollX -
              Number(gsap.getProperty(content, 'x')),
            rect.top +
              window.scrollY -
              Number(gsap.getProperty(link, 'y')) -
              Number(gsap.getProperty(content, 'y')),
            rect.width,
            rect.height,
          ),
        );
      });
    };
    cacheBounds();

    const unsubscribe = subscribe((position) => {
      const pointerX = position.x + window.scrollX;
      const pointerY = position.y + window.scrollY;
      const insidePanel =
        desiredOpenRef.current &&
        position.inside &&
        pointerX >= panelBounds.left &&
        pointerX <= panelBounds.right &&
        pointerY >= panelBounds.top &&
        pointerY <= panelBounds.bottom;

      if (!insidePanel) {
        if (pointerWasInPanel) resetLinks(true);
        return;
      }

      if (!pointerWasInPanel) {
        pointerWasInPanel = true;
        if (needsFreshQuickTos) {
          moveLinks = createMoveLinks();
          needsFreshQuickTos = false;
        }
      }
      let nearestIndex = -1;
      let nearestDistance = Number.POSITIVE_INFINITY;
      const distances = contents.map((content, index) => {
        const rect = linkBounds.get(content);
        const distance = rect
          ? Math.abs(pointerY - (rect.top + rect.height / 2))
          : Number.POSITIVE_INFINITY;
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
        return distance;
      });

      moveLinks.forEach(({ moveY, scaleX, scaleY }, index) => {
        const content = contents[index];
        const rect = linkBounds.get(content);
        const deltaY = rect
          ? pointerY - (rect.top + rect.height / 2)
          : 0;
        const distance = distances[index];
        const strength = distance < 140 ? 1 - distance / 140 : 0;
        const nearest = index === nearestIndex && nearestDistance < 140;
        moveY(deltaY * 0.28 * strength);
        scaleX(nearest ? 1.12 : 1);
        scaleY(nearest ? 1.12 : 1);
      });
    });
    window.addEventListener('resize', cacheBounds);
    ScrollTrigger.addEventListener('refresh', cacheBounds);

    return () => {
      unsubscribe();
      window.removeEventListener('resize', cacheBounds);
      ScrollTrigger.removeEventListener('refresh', cacheBounds);
      resetLinks(false);
      resetLinkMotionRef.current = () => {};
      gsap.killTweensOf(contents);
    };
  }, [isOpen, subscribe]);

  useEffect(() => {
    const panel = panelRef.current;
    const menuButton = menuButtonRef.current;
    const labelTrack = menuLabelTrackRef.current;
    const nav = menuNavRef.current;
    const overlay = overlayRef.current;
    if (!panel || !menuButton || !labelTrack || !nav || !overlay) {
      return;
    }

    const reducedMotion = prefersReducedMotion();
    const links = menuLinksRef.current.filter(
      (link): link is HTMLAnchorElement => link !== null,
    );

    gsap.set(labelTrack, { yPercent: 0 });
    nav.inert = true;
    nav.setAttribute('aria-hidden', 'true');
    links.forEach((link) => {
      link.tabIndex = -1;
    });

    const timeline = gsap.timeline({
      paused: true,
      onComplete: () => {
        desiredOpenRef.current = true;
        links[0]?.focus();
      },
      onReverseComplete: () => {
        desiredOpenRef.current = false;
        nav.inert = true;
        nav.setAttribute('aria-hidden', 'true');
        nav.style.removeProperty('pointer-events');
        nav.style.removeProperty('visibility');
        links.forEach((link) => {
          link.tabIndex = -1;
        });
        gsap.set(panel, { clearProps: 'clipPath,opacity' });
        overlay.style.pointerEvents = 'none';
        overlay.style.removeProperty('opacity');
        overlay.style.removeProperty('background-color');
        unlockPageScroll();
        pauseScroll(false);
        setIsOpen(false);

        const targetId = pendingSectionRef.current;
        pendingSectionRef.current = null;
        if (targetId) {
          if (targetId === 'all-projects') {
            transitions.navigate('/projects', 'All projects');
            onMenuOpenChange(false);
            return;
          }
          if (location.pathname !== '/') {
            transitions.navigate(targetId === 'home' ? '/' : `/#${targetId}`, cvData.opening.menuItems.find((item) => item.id === targetId)?.label);
            onMenuOpenChange(false);
            return;
          }
          const target = document.getElementById(targetId);
          if (target) {
            scrollTo(target);
            window.history.replaceState(
              window.history.state,
              '',
              `#${targetId}`,
            );
            if (!target.hasAttribute('tabindex')) {
              target.setAttribute('tabindex', '-1');
              target.addEventListener(
                'blur',
                () => target.removeAttribute('tabindex'),
                { once: true },
              );
            }
            target.focus({ preventScroll: true });
          }
          else {
            navigate('/', { state: { scrollToSection: targetId } });
          }
        } else {
          menuButton.focus();
        }
        onMenuOpenChange(false);
      },
    });

    if (reducedMotion) {
      timeline
        .fromTo(
          panel,
          { clipPath: 'circle(0px at calc(100% - 55px) 22px)' },
          {
            clipPath: 'circle(560px at calc(100% - 55px) 22px)',
            duration: 0,
          },
          0,
        )
        .fromTo(
          panel,
          { opacity: 0 },
          { opacity: 1, duration: 0.15, ease: 'power1.out' },
          0,
        )
        .fromTo(
          overlay,
          { opacity: 0 },
          { opacity: 0.55, duration: 0.15, ease: 'power1.out' },
          0,
        )
        .set(nav, { visibility: 'visible', pointerEvents: 'auto' }, 0)
        .fromTo(
          links,
          { opacity: 0, y: 0 },
          {
            opacity: 1,
            y: 0,
            duration: 0.15,
            stagger: 0,
            ease: 'power1.out',
          },
          0,
        );
    } else {
      timeline
        .fromTo(
          panel,
          { clipPath: 'circle(0px at calc(100% - 55px) 22px)' },
          {
            clipPath: 'circle(560px at calc(100% - 55px) 22px)',
            duration: 1.2,
            ease: 'power3.inOut',
          },
          0,
        )
        .fromTo(
          overlay,
          { opacity: 0 },
          { opacity: 0.22, duration: 0.5, ease: 'power1.out' },
          0,
        )
        .to(
          overlay,
          { opacity: 0.55, duration: 0.85, ease: 'power1.out' },
          0.5,
        )
        .set(nav, { visibility: 'visible', pointerEvents: 'auto' }, 0.9)
        .fromTo(
          links,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.12,
            ease: 'power3.out',
          },
          0.9,
        );
    }

    menuTimelineRef.current = timeline;

    return () => {
      timeline.kill();
      menuTimelineRef.current = null;
      gsap.killTweensOf(panel);
      gsap.set(panel, { clearProps: 'clipPath,opacity' });
    };
  }, [
    location.pathname,
    navigate,
    onMenuOpenChange,
    overlayRef,
    pauseScroll,
    scrollTo,
    unlockPageScroll,
  ]);

  const handleMenuLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) => {
    event.preventDefault();
    pendingSectionRef.current = sectionId;
    closeMenu();
  };

  const animateMenuLabel = (hovered: boolean) => {
    const labelTrack = menuLabelTrackRef.current;
    if (!labelTrack) return;

    const reducedMotion = prefersReducedMotion();
    gsap.to(labelTrack, {
      yPercent: hovered && !reducedMotion ? -50 : 0,
      duration: reducedMotion ? 0 : 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  return (
    <>
      <div
        ref={panelRef}
        id="site-menu-panel"
        role={isOpen ? 'dialog' : undefined}
        aria-modal={isOpen ? true : undefined}
        aria-label={isOpen ? 'Site navigation' : undefined}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`site-menu-panel ${isOpen ? 'is-open' : ''}`}
      >
        <nav
          ref={menuNavRef}
          aria-label="Site sections"
          aria-hidden={!isOpen}
          inert={!isOpen}
          className="site-menu-nav flex flex-col gap-[36px] text-[24px] leading-[1] font-normal text-cream"
        >
          {cvData.opening.menuItems.map((item, index) => (
            <a
              key={item.id}
              ref={(element) => {
                if (element) menuLinksRef.current[index] = element;
              }}
              href={`#${item.id}`}
              tabIndex={isOpen ? 0 : -1}
              onClick={(event) => handleMenuLinkClick(event, item.id)}
              onPointerEnter={() => setActiveLinkId(item.id)}
              onPointerLeave={() =>
                setActiveLinkId((current) =>
                  current === item.id ? null : current,
                )
              }
              onFocus={() => setActiveLinkId(item.id)}
              onBlur={() => setActiveLinkId(null)}
              className="relative w-fit whitespace-nowrap"
            >
              <span
                ref={(element) => {
                  if (element) menuLinkContentRefs.current[index] = element;
                }}
                className={`inline-block transition-opacity duration-500 ${
                  activeLinkId && activeLinkId !== item.id
                    ? 'opacity-40'
                    : 'opacity-100'
                }`}
              >
                {item.label}
              </span>
            </a>
          ))}
        </nav>
      </div>
      <button
        ref={menuButtonRef}
        type="button"
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isOpen}
        aria-controls="site-menu-panel"
        data-theme={theme}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') animateMenuLabel(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') animateMenuLabel(false);
        }}
        onFocus={() => animateMenuLabel(true)}
        onBlur={() => animateMenuLabel(false)}
        onClick={() => {
          if (desiredOpenRef.current) closeMenu();
          else openMenu();
        }}
        className={`menu-pill action-pill pointer-events-auto fixed top-7 right-7 z-[9600] ${
          isOpen ? 'is-open' : ''
        }`}
      >
        <span className="action-pill-label-window pointer-events-none" aria-hidden="true">
          <span ref={menuLabelTrackRef} className="action-pill-label-track pointer-events-none">
            <span>{isOpen ? 'Close' : cvData.opening.menuLabel}</span>
            <span>{isOpen ? 'Close' : cvData.opening.menuLabel}</span>
          </span>
        </span>
        <span className="action-pill-icon pointer-events-none" aria-hidden="true">
          <span className="menu-icon-mark" />
        </span>
      </button>
    </>
  );
}
