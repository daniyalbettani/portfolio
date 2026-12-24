import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type PropsWithChildren,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { prefersReducedMotion } from './motion';

interface TransitionValue {
  navigate: (
    to: string,
    label?: string,
    options?: { replace?: boolean; state?: unknown },
  ) => void;
}

const TransitionContext = createContext<TransitionValue | null>(null);

export function TransitionProvider({ children }: PropsWithChildren) {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();
  const curtainRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const previousPathRef = useRef(location.pathname);

  useEffect(() => {
    if (navigationType !== 'POP') return;
    if (prefersReducedMotion()) return;
    const curtain = curtainRef.current;
    if (!curtain) return;
    gsap.set(curtain, { clipPath: 'inset(0 0 0 0)', opacity: 0.35, visibility: 'visible' });
    gsap.to(curtain, {
      opacity: 0,
      duration: 0.25,
      ease: 'power2.out',
      onComplete: () => gsap.set(curtain, { visibility: 'hidden', clipPath: 'inset(100% 0 0 0)' }),
    });
  }, [location.key, navigationType]);

  useEffect(() => {
    previousPathRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    const progress = progressRef.current;
    if (!progress) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (document.documentElement.classList.contains('is-loading')) {
        progress.style.transform = 'scaleX(0)';
        return;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('lenis-scroll', schedule);
    update();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('lenis-scroll', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const runNavigate = (
    to: string,
    label?: string,
    options?: { replace?: boolean; state?: unknown },
  ) => {
    if (prefersReducedMotion()) {
      navigate(to, { replace: options?.replace, state: options?.state });
      return;
    }
    const curtain = curtainRef.current;
    const labelElement = labelRef.current;
    if (!curtain) {
      navigate(to, { replace: options?.replace, state: options?.state });
      return;
    }
    gsap.killTweensOf([curtain, labelElement]);
    gsap.set(curtain, { clipPath: 'inset(100% 0 0 0)', opacity: 1, visibility: 'visible' });
    gsap.set(labelElement, { opacity: 0, y: 8 });
    if (labelElement) labelElement.textContent = label ?? '';
    let navigated = false;
    let fallbackTimer = 0;
    const doNavigate = () => {
      if (navigated) return;
      navigated = true;
      navigate(to, { replace: options?.replace, state: options?.state });
    };
    fallbackTimer = window.setTimeout(() => {
      doNavigate();
      gsap.set(curtain, { clipPath: 'inset(100% 0 0 0)', visibility: 'hidden', opacity: 0 });
    }, 1500);
    try {
      gsap
        .timeline({
          onComplete: () => {
            window.clearTimeout(fallbackTimer);
            gsap.set(curtain, { clipPath: 'inset(100% 0 0 0)', visibility: 'hidden', opacity: 0 });
          },
        })
        .to(curtain, { clipPath: 'inset(0 0 0 0)', duration: 0.55, ease: 'power3.inOut' })
        .to(labelElement, { opacity: 1, y: 0, duration: 0.2 }, '-=0.15')
        .call(() => {
          doNavigate();
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              ScrollTrigger.refresh();
              document.fonts?.ready.then(() => ScrollTrigger.refresh());
            });
          });
        })
        .to({}, { duration: (typeof to === 'string' && to === '/' && options?.state && (options.state as { homeTargetId?: string }).homeTargetId) ? 0.5 : 0 })
        .to(labelElement, { opacity: 0, y: -8, duration: 0.18 })
        .to(curtain, { clipPath: 'inset(0 0 100% 0)', duration: 0.55, ease: 'power3.inOut' }, '-=0.05');
    } catch {
      window.clearTimeout(fallbackTimer);
      gsap.set(curtain, { clipPath: 'inset(100% 0 0 0)', visibility: 'hidden', opacity: 0 });
      doNavigate();
    }
  };

  return (
    <TransitionContext.Provider value={{ navigate: runNavigate }}>
      {children}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[9500] h-[2px] origin-left bg-[var(--coral)]"
        style={{ transform: 'scaleX(0)' }}
      />
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9000] flex items-center justify-center bg-[var(--charcoal)] opacity-0"
        style={{ clipPath: 'inset(100% 0 0 0)', visibility: 'hidden' }}
      >
        <span ref={labelRef} className="text-sm text-[var(--cream)]">
          &nbsp;
        </span>
      </div>
    </TransitionContext.Provider>
  );
}

export function useTransitionNavigate() {
  const value = useContext(TransitionContext);
  if (!value) throw new Error('useTransitionNavigate must be used inside TransitionProvider');
  return value;
}
