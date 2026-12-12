import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { HELLO_PATH, HELLO_VIEWBOX } from './helloPath';
import { prefersReducedMotion } from '../utils/motion';
import { useSiteMotion } from '../utils/useSiteMotion';
import './Loader.css';

interface LoaderProps {
  onComplete: () => void;
}

const HARD_STOP_MS = 6200;
const DIGIT_COLUMN_LENGTHS = [2, 11, 101] as const;

export function Loader({ onComplete }: LoaderProps) {
  const loaderRef = useRef<HTMLDivElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const helloRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const barFillRef = useRef<HTMLElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const digitWindowRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const digitColumnRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const onCompleteRef = useRef(onComplete);
  const lastProgressRef = useRef(0);
  const [counterValue, setCounterValue] = useState(0);
  const { pauseScroll } = useSiteMotion();

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useLayoutEffect(() => {
    const loader = loaderRef.current;
    const background = backgroundRef.current;
    const center = centerRef.current;
    const hello = helloRef.current;
    const world = worldRef.current;
    const bar = barRef.current;
    const barFill = barFillRef.current;
    const counter = counterRef.current;

    if (
      !loader ||
      !background ||
      !center ||
      !hello ||
      !world ||
      !bar ||
      !barFill ||
      !counter
    ) {
      return;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    let active = true;
    let scrollLocked = false;
    let loaderDoneSent = false;
    let windowLoaded = document.readyState === 'complete';
    let fontsReady = false;
    let writingComplete = false;
    let progressReady = false;
    let finalProgressStarted = false;
    let hardStopTimer = 0;
    let creepTimer = 0;
    let openingDelayTimer = 0;
    let windowLoadHandler: (() => void) | null = null;
    const reducedMotion = prefersReducedMotion();
    const context = gsap.context(() => {});
    const progress = { value: 0 };
    const lastDigits = [-1, -1, -1];

    const lockScroll = () => {
      pauseScroll(true);
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      scrollLocked = true;
    };

    const restoreScroll = () => {
      if (!scrollLocked) return;
      scrollLocked = false;
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
      pauseScroll(false);
    };

    const finishLoader = () => {
      if (!active) return;
      active = false;
      loader.classList.add('loader--finished');
      document.body.classList.remove('loader-mounted');
      restoreScroll();
      releaseHero();
      onCompleteRef.current();
    };

    const releaseHero = () => {
      if (loaderDoneSent) return;
      loaderDoneSent = true;
      document.documentElement.classList.remove('is-loading');
      queueMicrotask(() => window.dispatchEvent(new Event('loader:done')));
    };

    const digitPositions = (value: number) => [
      Math.floor(value / 100),
      Math.floor(value / 10),
      value,
    ];

    context.add('renderProgress', (value: number) => {
      if (!active) return;
      const boundedValue = Math.max(
        lastProgressRef.current,
        Math.min(100, Math.max(0, value)),
      );
      lastProgressRef.current = boundedValue;
      gsap.set(barFill, {
        scaleX: boundedValue / 100,
        transformOrigin: 'left center',
      });

      const displayedValue = Math.floor(boundedValue);
      setCounterValue(displayedValue);
      digitPositions(displayedValue).forEach((position, index) => {
        if (lastDigits[index] === position) return;
        lastDigits[index] = position;

        const digitWindow = digitWindowRefs.current[index];
        const column = digitColumnRefs.current[index];
        if (!digitWindow || !column) return;
        const digitHeight = digitWindow.offsetHeight;
        if (digitHeight <= 0) {
          throw new Error('Unable to measure a loader counter digit.');
        }

        gsap.to(column, {
          y: -(position * digitHeight),
          duration: reducedMotion ? 0 : 0.04,
          ease: 'power1.out',
          overwrite: true,
        });
      });
    });

    const renderProgress = (value: number) => {
      context.renderProgress(value);
    };

    context.add('markReducedMotionDone', () => {
      progress.value = 100;
      renderProgress(100);
      gsap.set(hello, { clipPath: 'inset(-10% 0% -10% 0%)' });
      gsap.set([world, bar], { opacity: 1, y: 0 });
      gsap.to(loader, {
        opacity: 0,
        duration: 1,
        ease: 'power1.out',
        clearProps: 'opacity',
        onComplete: finishLoader,
      });
    });

    context.add('beginOpening', () => {
      const oLetter = document.querySelector<HTMLElement>('.o-letter');
      if (!oLetter) {
        throw new Error('Unable to find the O letter for the loader opening.');
      }

      const initialOBounds = oLetter.getBoundingClientRect();
      if (initialOBounds.width <= 0 || initialOBounds.height <= 0) {
        throw new Error('Unable to measure the O letter for the loader opening.');
      }

      const radius = { value: 0 };
      const openingProgress = { value: 0 };
      const updateOpening = (r: number) => {
        const oBounds = oLetter.getBoundingClientRect();
        const letterSpacing =
          Number.parseFloat(getComputedStyle(oLetter).letterSpacing) || 0;
        // The text box includes trailing letter-spacing; center the glyph instead.
        const glyphWidth = Math.max(0, oBounds.width - letterSpacing);
        const cx = oBounds.left + glyphWidth / 2;
        const cy = oBounds.top + oBounds.height / 2;
        const gradient =
          `radial-gradient(circle at ${cx}px ${cy}px, ` +
          `transparent ${r}px, #000 ${r + 1}px)`;
        background.style.setProperty('mask-image', gradient);
        background.style.setProperty('-webkit-mask-image', gradient);
        background.style.setProperty('mask-repeat', 'no-repeat');
        background.style.setProperty('-webkit-mask-repeat', 'no-repeat');
        background.style.setProperty('mask-size', '100% 100%');
        background.style.setProperty('-webkit-mask-size', '100% 100%');
        center.style.setProperty('mask-image', gradient);
        center.style.setProperty('-webkit-mask-image', gradient);
        center.style.setProperty('mask-repeat', 'no-repeat');
        center.style.setProperty('-webkit-mask-repeat', 'no-repeat');
        center.style.setProperty('mask-size', '100% 100%');
        center.style.setProperty('-webkit-mask-size', '100% 100%');
      };

      updateOpening(0);
      const secondTweenStart = 0.45;
      const opening = gsap.timeline({
        onComplete: () => {
          finishLoader();
        },
      });

      opening.to(
        [bar, counter],
        {
          opacity: 0,
          duration: 0.4,
          ease: 'power1.out',
        },
        0,
      );
      opening.to(
        radius,
        {
          value: initialOBounds.height * 0.3,
          duration: 0.45,
          ease: 'power2.out',
          onUpdate: () => updateOpening(radius.value),
        },
        0,
      );
      opening.to(
        openingProgress,
        {
          value: 1,
          duration: 1.7,
          ease: 'power3.inOut',
          onUpdate: () => {
            const oBounds = oLetter.getBoundingClientRect();
            const initialRadius = oBounds.height * 0.3;
            const finalRadius =
              Math.hypot(window.innerWidth, window.innerHeight) * 1.05;
            radius.value =
              initialRadius +
              (finalRadius - initialRadius) * openingProgress.value;
            updateOpening(radius.value);
          },
        },
        secondTweenStart,
      );
      opening.call(releaseHero, [], secondTweenStart + 1.7 * 0.35);
      opening.call(() => {
        loader.style.pointerEvents = 'none';
      });
    });

    context.add('startFinalProgress', () => {
      if (!active || finalProgressStarted) return;
      finalProgressStarted = true;
      if (hardStopTimer) window.clearTimeout(hardStopTimer);
      if (creepTimer) window.clearInterval(creepTimer);

      if (reducedMotion) {
        context.markReducedMotionDone();
        return;
      }

      gsap.to(progress, {
        value: 100,
        duration: 0.8,
        ease: 'power1.inOut',
        onUpdate: () => renderProgress(progress.value),
        onComplete: () => {
          renderProgress(100);
          openingDelayTimer = window.setTimeout(() => {
            if (active) context.beginOpening();
          }, 300);
        },
      });
    });

    const maybeFinishProgress = () => {
      if (
        active &&
        progressReady &&
        windowLoaded &&
        fontsReady &&
        writingComplete &&
        !finalProgressStarted
      ) {
        context.startFinalProgress();
      }
    };

    context.add('startWriting', () => {
      gsap.set(hello, { clipPath: 'inset(-10% 100% -10% 0%)' });
      gsap.set([world, bar], { opacity: 0, y: 14 });

      const revealStart = 0.3 + 2.4 * 0.7;
      const writing = gsap.timeline({
        onComplete: () => {
          writingComplete = true;
          maybeFinishProgress();
        },
      });

      writing.to(
        hello,
        {
          clipPath: 'inset(-10% 0% -10% 0%)',
          duration: 2.4,
          ease: 'power1.inOut',
        },
        0.3,
      );
      writing.to(
        [world, bar],
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
        },
        revealStart,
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
          if (!windowLoaded || !fontsReady || !writingComplete) {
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
      maybeFinishProgress();
    };

    document.documentElement.classList.add('is-loading');
    document.body.classList.add('loader-mounted');
    lockScroll();
    renderProgress(0);

    if (reducedMotion) {
      context.markReducedMotionDone();
    } else {
      context.startWriting();
      context.startProgress();

      if (!windowLoaded) {
        window.addEventListener('load', handleWindowLoad, { once: true });
        windowLoadHandler = handleWindowLoad;
      }
      document.fonts.ready.then(() => {
        if (!active) return;
        fontsReady = true;
        maybeFinishProgress();
      });
      if (windowLoaded) maybeFinishProgress();

      hardStopTimer = window.setTimeout(() => {
        if (!active || finalProgressStarted) return;
        windowLoaded = true;
        fontsReady = true;
        writingComplete = true;
        progressReady = true;
        context.startFinalProgress();
      }, HARD_STOP_MS);
    }

    return () => {
      active = false;
      if (hardStopTimer) window.clearTimeout(hardStopTimer);
      if (creepTimer) window.clearInterval(creepTimer);
      if (openingDelayTimer) window.clearTimeout(openingDelayTimer);
      if (windowLoadHandler) {
        window.removeEventListener('load', windowLoadHandler);
      }
      context.revert();
      document.body.classList.remove('loader-mounted');
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
      if (scrollLocked) pauseScroll(false);
    };
  }, [pauseScroll]);

  const counterDigits = String(counterValue).padStart(3, '0');

  return (
    <div
      ref={loaderRef}
      className="loader"
      role="status"
      aria-label="Loading portfolio"
    >
      <div ref={backgroundRef} className="loader-bg" aria-hidden="true" />
      <div ref={centerRef} className="loader-center">
        <div ref={helloRef} className="hello">
          <svg
            aria-hidden="true"
            viewBox={HELLO_VIEWBOX}
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d={HELLO_PATH} fill="#EDE8DF" />
          </svg>
        </div>
        <div ref={worldRef} className="world">
          <span>W</span>
          <span className="o-letter">O</span>
          <span>R</span>
          <span>L</span>
          <span>D</span>
        </div>
        <div ref={barRef} className="bar" aria-hidden="true">
          <i ref={barFillRef} />
        </div>
      </div>
      <div
        ref={counterRef}
        className="counter"
        aria-label={`Loading ${counterDigits} percent`}
      >
        {[100, 10, 1].map((place, index) => (
          <span
            className="counter-digit"
            key={place}
            ref={(element) => {
              digitWindowRefs.current[index] = element;
            }}
          >
            <span
              className="counter-column"
              ref={(element) => {
                digitColumnRefs.current[index] = element;
              }}
            >
              {Array.from(
                { length: DIGIT_COLUMN_LENGTHS[index] },
                (_, position) => (
                  <span className="counter-number" key={position}>
                    {index === 0 ? position : position % 10}
                  </span>
                ),
              )}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
