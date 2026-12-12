import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { MouseEvent } from 'react';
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
import { SiteCursor } from './components/SiteCursor';
import { SkillsSection } from './components/SkillsSection';
import { prefersReducedMotion } from './utils/motion';
import { useSiteMotion } from './utils/useSiteMotion';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const homeScrollStorageKey = 'portfolio-home-scroll-position';
const projectTransitionKey = 'transitionFromHome';
const isDocumentReload =
  (
    performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined
  )?.type === 'reload';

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
    sessionStorage.setItem(
      homeScrollStorageKey,
      `${location.key}|${window.scrollY}`,
    );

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
                onAllProjectsNavigate={handleAllProjectsNavigate}
                onTalkNavigate={handleTalkNavigate}
                onEntranceComplete={handleHeroEntranceComplete}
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
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <div
          ref={transitionOverlayRef}
          aria-hidden="true"
          className={`fixed inset-0 z-[200] bg-[#161513]/45 opacity-0 ${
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
  onTalkNavigate: (
    event: MouseEvent<HTMLAnchorElement>,
    scrollTo: (target: HTMLElement | string | number) => void,
  ) => void;
  onEntranceComplete: () => void;
  menuOpen: boolean;
  transitioning: boolean;
  pointerEffectsEnabled: boolean;
  photoHeroEnabled: boolean;
}

function HomePage({
  onProjectNavigate,
  onAllProjectsNavigate,
  onTalkNavigate,
  onEntranceComplete,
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
    const frameId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();

      const state = location.state as { scrollToSection?: string } | null;
      if (isDocumentReload) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else if (state?.scrollToSection) {
        const target = document.getElementById(state.scrollToSection);
        if (target) {
          scrollTo(target);
        }
      } else if (navigationType === 'POP') {
        const savedPosition = sessionStorage.getItem(homeScrollStorageKey);
        if (savedPosition) {
          const separatorIndex = savedPosition.indexOf('|');
          const savedKey = savedPosition.slice(0, separatorIndex);
          const savedScrollY = Number(savedPosition.slice(separatorIndex + 1));
          if (savedKey === location.key && Number.isFinite(savedScrollY)) {
            scrollTo(savedScrollY);
          }
          sessionStorage.removeItem(homeScrollStorageKey);
        }
      }

      ScrollTrigger.refresh();
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [location.key, location.state, navigationType, scrollTo]);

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
        <SkillsSection />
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
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#EDE8DF] px-6 text-sm font-medium text-[#161513] hover:opacity-80"
      >
        Back home
      </a>
    </main>
  );
}

export default App;
