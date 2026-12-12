import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { HELLO_PATH, HELLO_VIEWBOX } from './helloPath';
import { prefersReducedMotion } from '../utils/motion';
import { useSiteMotion } from '../utils/useSiteMotion';
import './Loader.css';

interface LoaderProps {
  onComplete: () => void;
}

export function Loader({ onComplete }: LoaderProps) {
  const loaderRef = useRef<HTMLDivElement>(null);
  const helloRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const barFillRef = useRef<HTMLElement>(null);
  const digitWindowRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const digitColumnRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const onCompleteRef = useRef(onComplete);
  const [counterValue, setCounterValue] = useState(0);
  const { pauseScroll } = useSiteMotion();

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useLayoutEffect(() => {
    const loader = loaderRef.current;
    const hello = helloRef.current;
    const world = worldRef.current;
    const bar = barRef.current;
    const barFill = barFillRef.current;
    if (!loader || !hello || !world || !bar || !barFill) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    const syncLoaderBounds = () => {
      loader.style.width = `${window.innerWidth}px`;
      loader.style.height = `${window.innerHeight}px`;
    };
    syncLoaderBounds();
    window.addEventListener('resize', syncLoaderBounds);
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    pauseScroll(true);

    const reducedMotion = prefersReducedMotion();
    const context = gsap.context(() => {}, loader);
    const progress = { value: 0 };
    const lastDigits = [-1, -1, -1];
    let active = true;
    let windowLoaded = document.readyState === 'complete';
    let fontsReady = false;
    let assetsReady = false;
    let progressReady = false;
    let writingComplete = false;
    let finalProgressStarted = false;
    let hardStopTimer = 0;
    let creepTimer = 0;
    let finishDelayTimer = 0;
    let windowLoadHandler: (() => void) | null = null;

    const restoreScroll = () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
      pauseScroll(false);
    };

    const finishLoader = () => {
      if (!active) return;
      active = false;
      restoreScroll();
      onCompleteRef.current();
    };

    context.add('fadeLoader', () => {
      gsap.to(loader, {
        opacity: 0,
        duration: 0.5,
        ease: 'power1.out',
        onComplete: finishLoader,
      });
    });
    const fadeLoader = () => context.fadeLoader();

    const digitParts = (value: number) => [
      Math.floor(value / 100) % 10,
      Math.floor(value / 10) % 10,
      value % 10,
    ];

    context.add('renderProgress', (value: number) => {
      gsap.set(barFill, {
        scaleX: value / 100,
        transformOrigin: 'left center',
      });

      const displayedValue = Math.floor(value);
      setCounterValue(displayedValue);
      digitParts(displayedValue).forEach((digit, index) => {
        if (lastDigits[index] === digit) return;
        lastDigits[index] = digit;

        const digitWindow = digitWindowRefs.current[index];
        const column = digitColumnRefs.current[index];
        if (!digitWindow || !column) return;

        const digitHeight = digitWindow.getBoundingClientRect().height;
        gsap.to(column, {
          y: -digit * digitHeight,
          duration: reducedMotion ? 0 : 0.35,
          ease: 'power2.out',
          overwrite: true,
        });
      });
    });

    const renderProgress = (value: number) => {
      context.renderProgress(value);
    };

    const startFinalProgress = () => {
      if (!active || finalProgressStarted) return;
      finalProgressStarted = true;
      if (hardStopTimer) window.clearTimeout(hardStopTimer);
      if (creepTimer) window.clearInterval(creepTimer);

      gsap.to(progress, {
        value: 100,
        duration: reducedMotion ? 0 : 0.8,
        ease: 'power1.inOut',
        onUpdate: () => renderProgress(progress.value),
        onComplete: () => {
          renderProgress(100);
          finishDelayTimer = window.setTimeout(
            fadeLoader,
            reducedMotion ? 500 : 350,
          );
        },
      });
    };

    const maybeFinishProgress = () => {
      if (
        active &&
        progressReady &&
        assetsReady &&
        writingComplete &&
        !finalProgressStarted
      ) {
        startFinalProgress();
      }
    };

    const updateAssetsReady = () => {
      assetsReady = windowLoaded && fontsReady;
      maybeFinishProgress();
    };

    context.add('startReducedMotion', () => {
      writingComplete = true;
      progressReady = true;
      assetsReady = true;
      gsap.set(hello, { clipPath: 'inset(-10% 0% -10% 0%)' });
      gsap.set([world, bar], { opacity: 1, y: 0 });
      progress.value = 100;
      renderProgress(100);
      finishDelayTimer = window.setTimeout(fadeLoader, 500);
    });

    context.add('startAnimations', () => {
      gsap.set(world, { opacity: 0, y: 16 });
      gsap.set(bar, { opacity: 0, y: 16 });

      const timeline = gsap.timeline({
        onComplete: () => {
          writingComplete = true;
          maybeFinishProgress();
        },
      });

      timeline.fromTo(
        hello,
        { clipPath: 'inset(-10% 100% -10% 0%)' },
        {
          clipPath: 'inset(-10% 0% -10% 0%)',
          duration: 2.4,
          ease: 'power1.inOut',
        },
        0.3,
      );
      timeline.to(
        [world, bar],
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
        },
        0.3 + 2.4 * 0.7,
      );
    });

    context.add('startProgress', () => {
      gsap.to(progress, {
        value: 90,
        duration: 2.8,
        ease: 'power1.inOut',
        onUpdate: () => renderProgress(progress.value),
        onComplete: () => {
          progressReady = true;
          if (!assetsReady || !writingComplete) {
            creepTimer = window.setInterval(() => {
              if (!active || finalProgressStarted) return;
              progress.value = Math.min(99, progress.value + 1);
              renderProgress(progress.value);
            }, 250);
          }
          maybeFinishProgress();
        },
      });
    });

    const handleWindowLoad = () => {
      windowLoaded = true;
      updateAssetsReady();
    };

    renderProgress(0);

    if (reducedMotion) {
      context.startReducedMotion();
    } else {
      context.startAnimations();
      context.startProgress();

      if (!windowLoaded) {
        window.addEventListener('load', handleWindowLoad, { once: true });
        windowLoadHandler = handleWindowLoad;
      }
      document.fonts.ready.then(() => {
        if (!active) return;
        fontsReady = true;
        updateAssetsReady();
      });
      if (windowLoaded) updateAssetsReady();

      hardStopTimer = window.setTimeout(() => {
        if (!active || finalProgressStarted) return;
        assetsReady = true;
        writingComplete = true;
        progressReady = true;
        startFinalProgress();
      }, 6200);
    }

    return () => {
      active = false;
      if (hardStopTimer) window.clearTimeout(hardStopTimer);
      if (creepTimer) window.clearInterval(creepTimer);
      if (finishDelayTimer) window.clearTimeout(finishDelayTimer);
      if (windowLoadHandler) {
        window.removeEventListener('load', windowLoadHandler);
      }
      window.removeEventListener('resize', syncLoaderBounds);
      context.revert();
      restoreScroll();
    };
  }, [pauseScroll]);

  const counterDigits = String(counterValue).padStart(3, '0');

  return (
    <div
      ref={loaderRef}
      className="loader"
      role="status"
      aria-label={`Loading portfolio, ${counterDigits} percent`}
    >
      <div className="loader-center">
        <div ref={helloRef} className="loader-hello">
          <svg
            aria-hidden="true"
            viewBox={HELLO_VIEWBOX}
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d={HELLO_PATH} fill="#EDE8DF" />
          </svg>
        </div>
        <div ref={worldRef} className="loader-world">
          WORLD
        </div>
        <div ref={barRef} className="loader-bar" aria-hidden="true">
          <i ref={barFillRef} className="loader-bar-fill" />
        </div>
      </div>
      <div className="loader-counter" aria-hidden="true">
        {[100, 10, 1].map((place, index) => (
          <span
            className="loader-digit"
            key={place}
            ref={(element) => {
              digitWindowRefs.current[index] = element;
            }}
          >
            <span
              className="loader-digit-column"
              ref={(element) => {
                digitColumnRefs.current[index] = element;
              }}
            >
              {Array.from({ length: 10 }, (_, digit) => (
                <span className="loader-digit-number" key={digit}>
                  {digit}
                </span>
              ))}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
