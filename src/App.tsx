import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { MouseEvent, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { CertificationsSection } from './components/CertificationsSection';
import { Footer } from './components/Footer';
import { JourneySection } from './components/JourneySection';
import { Loader } from './components/Loader';
import { Navbar } from './components/Navbar';
import { OpeningSection } from './components/OpeningSection';
import { ProfileStory } from './components/ProfileStory';
import { ProjectPage } from './components/ProjectPage';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillPage } from './components/SkillPage';
import { SiteCursor } from './components/SiteCursor';
import { SkillsSection } from './components/SkillsSection';
import { AllProjects } from './pages/AllProjects';
import {
  homeScrollStorageKey,
  saveHomeScrollPosition,
} from './utils/homeScroll';
import { prefersReducedMotion } from './utils/motion';
import { useSiteMotion } from './utils/useSiteMotion';
import { useTransitionNavigate } from './utils/TransitionProvider';
import { saveOrigin } from './utils/origin';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const projectTransitionKey = 'transitionFromHome';

export function App() {
  const transitionOverlayRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [loaderVisible, setLoaderVisible] = useState(true);
  const [heroEntranceComplete, setHeroEntranceComplete] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLoaderComplete = useCallback(() => {
    setLoaderVisible(false);
  }, []);
  const handleHeroEntranceComplete = useCallback(() => {
    setHeroEntranceComplete(true);
  }, []);

  useEffect(() => {
    const refreshTriggers = () => ScrollTrigger.refresh();
    let active = true;
    const rafId = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    window.addEventListener('load', refreshTriggers);
    document.fonts?.ready.then(() => {
      if (active) refreshTriggers();
    });

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('load', refreshTriggers);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (loaderVisible) return;

    const frameId = window.requestAnimationFrame(() =>
      ScrollTrigger.refresh(),
    );
    return () => window.cancelAnimationFrame(frameId);
  }, [loaderVisible]);

  const handleProjectNavigate = (
    event: MouseEvent<HTMLAnchorElement>,
    slug: string,
  ) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    saveHomeScrollPosition(location.key, window.scrollY, 'projects');
    saveOrigin({ page: 'home', section: 'projects', slug, scrollY: window.scrollY });

    const overlay = transitionOverlayRef.current;
    if (!overlay || prefersReducedMotion()) {
      navigate(`/projects/${slug}`, {
        state: { [projectTransitionKey]: false, from: 'home', slug },
      });
      return;
    }

    gsap.killTweensOf(overlay);
    overlay.style.pointerEvents = 'auto';
    setTransitioning(true);
    gsap.to(overlay, {
      opacity: 1,
      duration: 0.4,
      ease: 'power1.out',
      onComplete: () => {
        navigate(`/projects/${slug}`, {
          state: { [projectTransitionKey]: true, from: 'home', slug },
        });
      },
    });
  };

  const handleSkillNavigate = (
    event: MouseEvent<HTMLAnchorElement>,
    slug: string,
  ) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    saveHomeScrollPosition(location.key, window.scrollY, 'skills');
    saveOrigin({ page: 'home', section: 'skills', slug, scrollY: window.scrollY });
    const overlay = transitionOverlayRef.current;
    if (!overlay || prefersReducedMotion()) {
      navigate(`/skills/${slug}`, {
        state: { [projectTransitionKey]: false, from: 'home', slug },
      });
      return;
    }

    gsap.killTweensOf(overlay);
    overlay.style.pointerEvents = 'auto';
    setTransitioning(true);
    gsap.to(overlay, {
      opacity: 1,
      duration: 0.4,
      ease: 'power1.out',
      onComplete: () => {
        navigate(`/skills/${slug}`, {
          state: { [projectTransitionKey]: true, from: 'home', slug },
        });
      },
    });
  };

  const handleTransitionComplete = useCallback(() => {
    const overlay = transitionOverlayRef.current;
    if (overlay) overlay.style.pointerEvents = 'none';
    setTransitioning(false);
  }, []);

  const handleTalkNavigate = (
    event: MouseEvent<HTMLAnchorElement>,
    scrollTo: (target: HTMLElement | string | number) => void,
  ) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const overlay = transitionOverlayRef.current;
    const footer = document.getElementById('contact');
    if (!overlay || !footer) return;

    event.preventDefault();
    gsap.killTweensOf(overlay);
    overlay.style.pointerEvents = 'none';
    const reducedMotion = prefersReducedMotion();

    gsap.to(overlay, {
      opacity: 0.45,
      duration: reducedMotion ? 0.15 : 0.35,
      ease: 'power1.out',
      onComplete: () => {
        scrollTo(footer);
        window.history.replaceState(window.history.state, '', '#contact');
        gsap.to(overlay, {
          opacity: 0,
          duration: reducedMotion ? 0.15 : 0.6,
          ease: 'power1.out',
        });
      },
    });
  };

  return (
    <div className="min-h-screen overflow-x-clip">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[9800] -translate-y-24 rounded-full bg-[var(--coral)] px-4 py-3 text-sm font-medium text-[var(--charcoal)] focus:translate-y-0"
      >
        Skip to content
      </a>
      <div
        className="app-page-wrapper min-h-screen overflow-x-clip bg-bg text-text"
        id="main-content"
      >
        <Navbar
          overlayRef={transitionOverlayRef}
          onMenuOpenChange={setMenuOpen}
        />
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onProjectNavigate={handleProjectNavigate}
                onSkillNavigate={handleSkillNavigate}
                onTalkNavigate={handleTalkNavigate}
                onEntranceComplete={handleHeroEntranceComplete}
                overlayRef={transitionOverlayRef}
                onTransitionComplete={handleTransitionComplete}
                menuOpen={menuOpen}
                transitioning={transitioning}
                pointerEffectsEnabled={heroEntranceComplete}
                loaderVisible={loaderVisible}
              />
            }
          />
          <Route
            path="/projects"
            element={<AllProjects />}
          />
          <Route
            path="/projects/:slug"
            element={
              <ProjectPage
                overlayRef={transitionOverlayRef}
                onTransitionComplete={handleTransitionComplete}
              />
            }
          />
          <Route
            path="/skills/:slug"
            element={
              <SkillPage
                overlayRef={transitionOverlayRef}
                onTransitionComplete={handleTransitionComplete}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <div
          ref={transitionOverlayRef}
          aria-hidden="true"
          className={`fixed inset-0 z-[200] bg-charcoal/45 opacity-0 ${
            transitioning ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        />
      </div>
      {loaderVisible && <Loader onComplete={handleLoaderComplete} />}
    </div>
  );
}

interface HomePageProps {
  onProjectNavigate: (
    event: MouseEvent<HTMLAnchorElement>,
    slug: string,
  ) => void;
  onSkillNavigate: (
    event: MouseEvent<HTMLAnchorElement>,
    slug: string,
  ) => void;
  onTalkNavigate: (
    event: MouseEvent<HTMLAnchorElement>,
    scrollTo: (target: HTMLElement | string | number) => void,
  ) => void;
  onEntranceComplete: () => void;
  overlayRef: RefObject<HTMLDivElement | null>;
  onTransitionComplete: () => void;
  menuOpen: boolean;
  transitioning: boolean;
  pointerEffectsEnabled: boolean;
  loaderVisible: boolean;
}

function HomePage({
  onProjectNavigate,
  onSkillNavigate,
  onTalkNavigate,
  onEntranceComplete,
  overlayRef,
  onTransitionComplete,
  menuOpen,
  transitioning,
  pointerEffectsEnabled,
  loaderVisible,
}: HomePageProps) {
  const homeRef = useRef<HTMLDivElement>(null);
  const cleanupFrameRef = useRef<number | null>(null);
  const location = useLocation();
  const { scrollTo } = useSiteMotion();

  useEffect(() => {
    document.title = 'Daniyal Aziz | Software Engineer';
  }, []);

  useLayoutEffect(() => {
    const state = location.state as
      | {
          scrollToSection?: string;
          scrollToY?: number;
          transitionFromSkill?: boolean;
          homeTargetId?: string;
          homeScrollFallback?: number;
        }
      | null;
    if (state?.homeTargetId) {
      if (loaderVisible) return;
      let cancelled = false;
      let retry = 0;
      const scrollToTarget = () => {
        if (cancelled) return;
        ScrollTrigger.refresh();
        const target = document.getElementById(state.homeTargetId!);
        if (target) {
          scrollTo(target, { immediate: true, offset: -80 });
          ScrollTrigger.update();
          if (retry === 0) {
            retry = 1;
            window.setTimeout(scrollToTarget, 300);
          }
          return;
        }
        if (Number.isFinite(state.homeScrollFallback)) {
          scrollTo(state.homeScrollFallback!, { immediate: true });
        }
      };
      document.fonts?.ready.then(scrollToTarget);
      void Promise.all(
        Array.from(document.images)
          .filter((image) => !image.complete)
          .map(
            (image) =>
              new Promise<void>((resolve) => {
                image.addEventListener('load', () => resolve(), { once: true });
                image.addEventListener('error', () => resolve(), { once: true });
              }),
          ),
      ).then(scrollToTarget);
      return () => {
        cancelled = true;
      };
    }
    if (state?.scrollToY !== undefined && Number.isFinite(state.scrollToY)) {
      scrollTo(state.scrollToY);
      sessionStorage.removeItem(homeScrollStorageKey);
    } else if (state?.scrollToSection) {
      const target = document.getElementById(state.scrollToSection);
      if (target) {
        scrollTo(target);
      }
    } else if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) scrollTo(target);
    }

    const frameId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();

      if (state?.transitionFromSkill) {
        const overlay = overlayRef.current;
        if (!overlay) return;
        overlay.style.pointerEvents = 'auto';
        gsap.set(overlay, { opacity: 1 });
        if (prefersReducedMotion()) {
          gsap.set(overlay, { opacity: 0 });
          onTransitionComplete();
          return;
        }
        gsap.to(overlay, {
          opacity: 0,
          duration: 0.65,
          ease: 'power1.out',
          onComplete: onTransitionComplete,
        });
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [
    location.key,
    location.state,
    loaderVisible,
    onTransitionComplete,
    overlayRef,
    scrollTo,
  ]);

  useEffect(() => {
    if (cleanupFrameRef.current !== null) {
      window.cancelAnimationFrame(cleanupFrameRef.current);
      cleanupFrameRef.current = null;
    }

    const home = homeRef.current;
    if (!home) return;

    return () => {
      cleanupFrameRef.current = window.requestAnimationFrame(() => {
        cleanupFrameRef.current = null;
        ScrollTrigger.getAll().forEach((trigger) => {
          const triggerElement = trigger.trigger;
          if (
            triggerElement instanceof Element &&
            home.contains(triggerElement)
          ) {
            trigger.kill();
          }
        });
        gsap.killTweensOf(home);
        home.querySelectorAll<HTMLElement>('*').forEach((element) => {
          gsap.killTweensOf(element);
        });
      });
    };
  }, []);

  return (
    <div
      ref={homeRef}
      className="min-h-screen overflow-x-clip bg-bg text-text"
    >
      <main>
        <OpeningSection
          onTalk={(event) => onTalkNavigate(event, scrollTo)}
          onEntranceComplete={onEntranceComplete}
          menuOpen={menuOpen}
          pointerEffectsEnabled={pointerEffectsEnabled}
        />
        <ProfileStory />
        <ProjectsSection
          onProjectNavigate={onProjectNavigate}
          menuOpen={menuOpen}
          transitioning={transitioning}
        />
        <SkillsSection onSkillNavigate={onSkillNavigate} />
        <JourneySection />
        <CertificationsSection />
      </main>
      <Footer />
      <SiteCursor />
    </div>
  );
}

function NotFoundPage() {
  const transitions = useTransitionNavigate();
  useEffect(() => {
    document.title = 'Page not found | Daniyal Aziz';
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[var(--cream)] px-5 text-center text-[var(--charcoal)]">
      <h1 className="text-[clamp(96px,22vw,280px)] leading-none text-transparent [-webkit-text-stroke:2px_var(--charcoal)]">
        404
      </h1>
      <p className="text-xl">This page does not exist.</p>
      <a
        href="/"
        onClick={(event) => {
          event.preventDefault();
          transitions.navigate('/', 'Home');
        }}
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--coral)] px-6 text-sm font-medium text-[var(--charcoal)]"
      >
        Back to home
      </a>
    </main>
  );
}

export default App;
