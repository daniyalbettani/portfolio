import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  useLocation,
  useNavigate,
  useNavigationType,
} from 'react-router-dom';
import { useSiteMotion } from './useSiteMotion';
import { readHomeScrollPosition } from './homeScroll';

export interface NavigationEntry {
  path: string;
  key: string;
  scrollY: number;
}

interface NavigationHistoryValue {
  entries: NavigationEntry[];
  previousEntry: NavigationEntry | null;
  back: () => void;
}

const NavigationHistoryContext = createContext<NavigationHistoryValue | null>(null);
const storageKey = 'portfolio-navigation-history';

export function NavigationHistoryProvider({ children }: PropsWithChildren) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();
  const { scrollTo } = useSiteMotion();
  const entriesRef = useRef<NavigationEntry[]>([]);
  const indexRef = useRef(0);
  const initialRef = useRef(true);
  const [entries, setEntries] = useState<NavigationEntry[]>([]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const index = indexRef.current;
      if (!entriesRef.current[index]) return;
      entriesRef.current[index].scrollY = window.scrollY;
      sessionStorage.setItem(storageKey, JSON.stringify(entriesRef.current));
      setEntries([...entriesRef.current]);
    }, 100);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let timer = 0;
    const savePosition = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const index = indexRef.current;
        if (!entriesRef.current[index]) return;
        entriesRef.current[index].scrollY = window.scrollY;
        sessionStorage.setItem(storageKey, JSON.stringify(entriesRef.current));
        setEntries([...entriesRef.current]);
      }, 100);
    };
    window.addEventListener('scroll', savePosition, { passive: true });
    window.addEventListener('lenis-scroll', savePosition);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', savePosition);
      window.removeEventListener('lenis-scroll', savePosition);
    };
  }, []);

  useEffect(() => {
    const saveOnLeave = () => {
      const index = indexRef.current;
      if (!entriesRef.current[index]) return;
      entriesRef.current[index].scrollY = window.scrollY;
      sessionStorage.setItem(storageKey, JSON.stringify(entriesRef.current));
    };
    window.addEventListener('pagehide', saveOnLeave);
    return () => {
      saveOnLeave();
      window.removeEventListener('pagehide', saveOnLeave);
    };
  }, [location.key]);

  useLayoutEffect(() => {
    if (initialRef.current) {
      initialRef.current = false;
      entriesRef.current = [{
        path: `${location.pathname}${location.search}${location.hash}`,
        key: location.key,
        scrollY: 0,
      }];
      indexRef.current = 0;
      setEntries([...entriesRef.current]);
      sessionStorage.setItem(storageKey, JSON.stringify(entriesRef.current));
      scrollTo(0);
      return;
    }

    const path = `${location.pathname}${location.search}${location.hash}`;
    let index = entriesRef.current.findIndex((entry) => entry.key === location.key);

    if (navigationType === 'PUSH' && index === -1) {
      entriesRef.current = [
        ...entriesRef.current.slice(0, indexRef.current + 1),
        { path, key: location.key, scrollY: 0 },
      ];
      indexRef.current = entriesRef.current.length - 1;
    } else if (navigationType === 'REPLACE') {
      if (index === -1) {
        entriesRef.current[indexRef.current] = { path, key: location.key, scrollY: 0 };
        index = indexRef.current;
      } else {
        entriesRef.current[index] = { ...entriesRef.current[index], path, key: location.key };
      }
      indexRef.current = index;
    } else if (navigationType === 'POP') {
      if (index === -1) {
        entriesRef.current = [...entriesRef.current, { path, key: location.key, scrollY: 0 }];
        index = entriesRef.current.length - 1;
      }
      indexRef.current = index;
    }

    setEntries([...entriesRef.current]);
    sessionStorage.setItem(storageKey, JSON.stringify(entriesRef.current));
  }, [location.key, location.hash, location.pathname, location.search, navigationType, scrollTo]);

  useLayoutEffect(() => {
    const restore = () => {
      ScrollTrigger.refresh();
      const entry = entriesRef.current[indexRef.current];
      if (navigationType === 'POP') {
        const savedY =
          entry?.path === '/'
            ? readHomeScrollPosition()?.scrollY ?? entry?.scrollY ?? 0
            : entry?.scrollY ?? 0;
        scrollTo(savedY);
        window.setTimeout(() => {
          scrollTo(savedY);
          window.scrollTo({ top: savedY, behavior: 'instant' });
        }, 300);
      } else if (
        (navigationType === 'PUSH' || initialRef.current === false) &&
        !location.hash &&
        !(location.state as { scrollToSection?: string; homeTargetId?: string } | null)?.scrollToSection &&
        !(location.state as { homeTargetId?: string } | null)?.homeTargetId
      ) {
        scrollTo(0);
      }
    };
    document.fonts?.ready.then(() => {
      window.requestAnimationFrame(restore);
    });
  }, [location.key, location.hash, location.state, navigationType, scrollTo]);

  const previousEntry =
    indexRef.current > 0 ? entries[indexRef.current - 1] ?? entriesRef.current[indexRef.current - 1] ?? null : null;

  const back = () => {
    if (indexRef.current > 0) {
      navigate(-1);
      return;
    }

    const path = location.pathname;
    if (path.startsWith('/projects/') && path !== '/projects') navigate('/projects');
    else if (path === '/projects') navigate('/', { state: { scrollToSection: 'projects' } });
  };

  return (
    <NavigationHistoryContext.Provider value={{ entries, previousEntry, back }}>
      {children}
    </NavigationHistoryContext.Provider>
  );
}

export function useNavigationHistory() {
  const value = useContext(NavigationHistoryContext);
  if (!value) throw new Error('useNavigationHistory must be used inside NavigationHistoryProvider');
  return value;
}
