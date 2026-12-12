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
import {
  LOADER_DONE_EVENT,
  LOADER_DIVE_START_EVENT,
  Loader,
} from './components/Loader';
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

export function App() {
  const transitionOverlayRef = useRef<HTMLDivElement>(null);
  const pageWrapperRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [loaderVisible, setLoaderVisible] = useState(true);
  const [loaderDone, setLoaderDone] = useState(false);
  const [heroEntranceComplete, setHeroEntranceComplete] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useLayoutEffect(() => {
    const pageWrapper = pageWrapperRef.current;
    if (!pageWrapper) return;

    const context = gsap.context(() => {
      gsap.set(
        pageWrapper.querySelectorAll<HTMLElement>('.hero-line-content'),
        { yPercent: 110 },
      );
    }, pageWrapper);
    let entranceStarted = false;

    context.add('runEntrance', () => {
      const name = pageWrapper.querySelector<HTMLElement>('.hero-name');
      const menu = pageWrapper.querySelector<HTMLElement>('.menu-pill');
      const talk = pageWrapper.querySelector<HTMLElement>('.lets-talk');
      const lineWrappers = Array.from(
        pageWrapper.querySelectorAll<HTMLElement>('.hero-line'),
      );
      const lineContents = Array.from(
        pageWrapper.querySelectorAll<HTMLElement>('.hero-line-content'),
      );

      if (!name || !menu || !talk || lineContents.length !== 3) {
        setHeroEntranceComplete(true);
        return;
      }

      const reducedMotion = prefersReducedMotion();
      if (reducedMotion) {
        gsap.set([name, menu, talk], {
          clearProps: 'transform,opacity',
        });
        gsap.set(lineContents, { clearProps: 'transform' });
        lineWrappers.forEach((line) =>
          line.classList.add('headline-line-loaded'),
        );
        setHeroEntranceComplete(true);
        return;
      }

      const timeline = gsap.timeline({
        onComplete: () => {
          lineWrappers.forEach((line) =>
            line.classList.add('headline-line-loaded'),
          );
          setHeroEntranceComplete(true);
        },
      });

      timeline.fromTo(
        name,
        { opacity: 0, immediateRender: false },
        {
          opacity: 1,
          duration: 0.6,
          ease: 'power1.out',
          clearProps: 'opacity',
        },
        0,
      );
      timeline.fromTo(
        [menu, talk],
        { scale: 0.85, opacity: 0, immediateRender: false },
        {
          scale: 1,
          opacity: 1,
          duration: 0.6,
          ease: 'back.out(1.7)',
          stagger: 0.1,
          clearProps: 'transform,opacity',
        },
        0.6,
      );
      timeline.fromTo(
        lineContents,
        { yPercent: 110, immediateRender: false },
        {
          yPercent: 0,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.12,
          clearProps: 'transform',
        },
        1.2,
      );
    });

    const handleDiveStart = () => {
      if (entranceStarted) return;
      entranceStarted = true;
      context.runEntrance();
    };
    const handleLoaderDone = () => setLoaderDone(true);

    window.addEventListener(LOADER_DIVE_START_EVENT, handleDiveStart);
    window.addEventListener(LOADER_DONE_EVENT, handleLoaderDone);
    return () => {
      window.removeEventListener(LOADER_DIVE_START_EVENT, handleDiveStart);
      window.removeEventListener(LOADER_DONE_EVENT, handleLoaderDone);
      context.revert();
    };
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
        ref={pageWrapperRef}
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
                menuOpen={menuOpen}
                transitioning={transitioning}
                pointerEffectsEnabled={heroEntranceComplete}
                photoHeroEnabled={loaderDone && !loaderVisible}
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
      {loaderVisible && (
        <Loader
          pageWrapperRef={pageWrapperRef}
          onComplete={() => setLoaderVisible(false)}
        />
      )}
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
  menuOpen: boolean;
  transitioning: boolean;
  pointerEffectsEnabled: boolean;
  photoHeroEnabled: boolean;
}

function HomePage({
  onProjectNavigate,
  onAllProjectsNavigate,
  onTalkNavigate,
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
      if (state?.scrollToSection) {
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
