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
  useNavigationType,
} from 'react-router-dom';
import { AboutSection } from './components/AboutSection';
import { AchievementsSection } from './components/AchievementsSection';
import { CertificationsSection } from './components/CertificationsSection';
import { Footer } from './components/Footer';
import { JourneySection } from './components/JourneySection';
import { Loader } from './components/Loader';
import { Navbar } from './components/Navbar';
import { OpeningSection } from './components/OpeningSection';
import { PhotoHero } from './components/PhotoHero';
import { ProjectPage } from './components/ProjectPage';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillPage } from './components/SkillPage';
import { SiteCursor } from './components/SiteCursor';
import { SkillsSection } from './components/SkillsSection';
import {
  homeScrollStorageKey,
  readHomeScrollPosition,
  saveHomeScrollPosition,
} from './utils/homeScroll';
import { prefersReducedMotion } from './utils/motion';
import { useSiteMotion } from './utils/useSiteMotion';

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

    const overlay = transitionOverlayRef.current;
    if (!overlay || prefersReducedMotion()) {
      navigate(`/projects/${slug}`, {
        state: { [projectTransitionKey]: false },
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
          state: { [projectTransitionKey]: true },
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
    const overlay = transitionOverlayRef.current;
    if (!overlay || prefersReducedMotion()) {
      navigate(`/skills/${slug}`, {
        state: { [projectTransitionKey]: false },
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
          state: { [projectTransitionKey]: true },
        });
      },
    });
  };

  const handleAllProjectsNavigate = (
    event: MouseEvent<HTMLAnchorElement>,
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
    navigate('/', { state: { scrollToSection: 'projects' } });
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
      <div
        className="app-page-wrapper min-h-screen overflow-x-clip bg-bg text-text"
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
                onAllProjectsNavigate={handleAllProjectsNavigate}
                onTalkNavigate={handleTalkNavigate}
                onEntranceComplete={handleHeroEntranceComplete}
                overlayRef={transitionOverlayRef}
                onTransitionComplete={handleTransitionComplete}
                menuOpen={menuOpen}
                transitioning={transitioning}
                pointerEffectsEnabled={heroEntranceComplete}
                photoHeroEnabled={!loaderVisible}
              />
            }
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
          className={`fixed inset-0 z-[200] bg-[#141414]/45 opacity-0 ${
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
  onAllProjectsNavigate: (
    event: MouseEvent<HTMLAnchorElement>,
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
  photoHeroEnabled: boolean;
}

function HomePage({
  onProjectNavigate,
  onSkillNavigate,
  onAllProjectsNavigate,
  onTalkNavigate,
  onEntranceComplete,
  overlayRef,
  onTransitionComplete,
  menuOpen,
  transitioning,
  pointerEffectsEnabled,
  photoHeroEnabled,
}: HomePageProps) {
  const homeRef = useRef<HTMLDivElement>(null);
  const cleanupFrameRef = useRef<number | null>(null);
  const location = useLocation();
  const navigationType = useNavigationType();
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
        }
      | null;
    if (state?.scrollToY !== undefined && Number.isFinite(state.scrollToY)) {
      scrollTo(state.scrollToY);
      sessionStorage.removeItem(homeScrollStorageKey);
    } else if (state?.scrollToSection) {
      const target = document.getElementById(state.scrollToSection);
      if (target) {
        scrollTo(target);
      }
    } else if (navigationType === 'POP') {
      const savedPosition = readHomeScrollPosition();
      if (savedPosition?.locationKey === location.key) {
        scrollTo(savedPosition.scrollY);
        sessionStorage.removeItem(homeScrollStorageKey);
      }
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
    navigationType,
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
        <PhotoHero animationsEnabled={photoHeroEnabled} />
        <AboutSection />
        <ProjectsSection
          onProjectNavigate={onProjectNavigate}
          onAllProjectsNavigate={onAllProjectsNavigate}
          menuOpen={menuOpen}
          transitioning={transitioning}
        />
        <SkillsSection onSkillNavigate={onSkillNavigate} />
        <JourneySection />
        <AchievementsSection />
        <CertificationsSection />
      </main>
      <Footer />
      <SiteCursor />
    </div>
  );
}

function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page not found | Daniyal Aziz';
  }, []);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-5 text-center">
      <h1 className="text-4xl font-medium">Page not found</h1>
      <a
        href="/"
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#EFECE6] px-6 text-sm font-medium text-[#141414] hover:opacity-80"
      >
        Back home
      </a>
    </main>
  );
}

export default App;
