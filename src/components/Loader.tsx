import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import gsap from 'gsap';
import { HELLO_PATH, HELLO_VIEWBOX } from './helloPath';
import { prefersReducedMotion } from '../utils/motion';
import { useSiteMotion } from '../utils/useSiteMotion';
import './Loader.css';

export const LOADER_DONE_EVENT = 'portfolio:loader-done';
export const LOADER_DIVE_START_EVENT = 'portfolio:loader-dive-start';

interface LoaderProps {
  pageWrapperRef: RefObject<HTMLDivElement | null>;
  onComplete: () => void;
}

interface Viewport {
  width: number;
  height: number;
}

const HARD_STOP_MS = 6200;
const DIGIT_COUNT = 10;
const [HELLO_MIN_X, HELLO_MIN_Y, HELLO_VIEWBOX_WIDTH, HELLO_VIEWBOX_HEIGHT] =
  HELLO_VIEWBOX.split(/[,\s]+/).map(Number);

export function Loader({ pageWrapperRef, onComplete }: LoaderProps) {
  const loaderRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const helloRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const barFillRef = useRef<HTMLElement>(null);
  const transitionSvgRef = useRef<SVGSVGElement>(null);
  const charcoalRectRef = useRef<SVGRectElement>(null);
  const cutoutRef = useRef<SVGGElement>(null);
  const maskHelloRef = useRef<SVGPathElement>(null);
  const maskWorldRef = useRef<SVGTextElement>(null);
  const worldORef = useRef<SVGTSpanElement>(null);
  const digitWindowRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const digitColumnRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const onCompleteRef = useRef(onComplete);
  const [counterValue, setCounterValue] = useState(0);
  const [viewport, setViewport] = useState<Viewport>(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  const { pauseScroll } = useSiteMotion();

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useLayoutEffect(() => {
    const loader = loaderRef.current;
    const screen = screenRef.current;
    const hello = helloRef.current;
    const world = worldRef.current;
    const bar = barRef.current;
    const counter = counterRef.current;
    const barFill = barFillRef.current;
    const transitionSvg = transitionSvgRef.current;
    const charcoalRect = charcoalRectRef.current;
    const cutout = cutoutRef.current;
    const maskHello = maskHelloRef.current;
    const maskWorld = maskWorldRef.current;
    const worldO = worldORef.current;
    const pageWrapper = pageWrapperRef.current;
    if (
      !loader ||
      !screen ||
      !hello ||
      !world ||
      !bar ||
      !counter ||
      !barFill ||
      !transitionSvg ||
      !charcoalRect ||
      !cutout ||
      !maskHello ||
      !maskWorld ||
      !worldO ||
      !pageWrapper
    ) {
      return;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    let scrollLocked = false;
    let loaderDoneSent = false;
    let active = true;
    let windowLoaded = document.readyState === 'complete';
    let fontsReady = false;
    let assetsReady = false;
    let progressReady = false;
    let writingComplete = false;
    let finalProgressStarted = false;
    let transitionStarted = false;
    let hardStopTimer = 0;
    let creepTimer = 0;
    let windowLoadHandler: (() => void) | null = null;
    const reducedMotion = prefersReducedMotion();
    const context = gsap.context(() => {}, loader);
    const progress = { value: 0 };
    const lastDigits = [-1, -1, -1];

    const syncLoaderBounds = () => {
      const nextViewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
      loader.style.width = `${nextViewport.width}px`;
      loader.style.height = `${nextViewport.height}px`;
      transitionSvg.setAttribute(
        'viewBox',
        `0 0 ${nextViewport.width} ${nextViewport.height}`,
      );
      transitionSvg.setAttribute('width', String(nextViewport.width));
      transitionSvg.setAttribute('height', String(nextViewport.height));
      charcoalRect.setAttribute('width', String(nextViewport.width));
      charcoalRect.setAttribute('height', String(nextViewport.height));
      setViewport(nextViewport);
    };

    const lockScroll = () => {
      if (window.location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      pauseScroll(true);
      scrollLocked = true;
    };

    const restoreScroll = () => {
      if (!scrollLocked) return;
      scrollLocked = false;
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
      pauseScroll(false);
    };

    const markLoaderDone = () => {
      if (loaderDoneSent) return;
      loaderDoneSent = true;
      document.documentElement.classList.remove('is-loading');
      restoreScroll();
      window.dispatchEvent(new Event(LOADER_DONE_EVENT));
    };

    const finishLoader = () => {
      if (!active) return;
      active = false;
      restoreScroll();
      onCompleteRef.current();
    };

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

        gsap.to(column, {
          y: -digit * digitWindow.getBoundingClientRect().height,
          duration: reducedMotion ? 0 : 0.35,
          ease: 'power2.out',
          overwrite: true,
        });
      });
    });

    const renderProgress = (value: number) => {
      context.renderProgress(value);
    };

    context.add('startReducedMotion', () => {
      progress.value = 100;
      renderProgress(100);
      markLoaderDone();
      window.dispatchEvent(new Event(LOADER_DIVE_START_EVENT));
      gsap.to(loader, {
        opacity: 0,
        duration: 0.5,
        ease: 'power1.out',
        onComplete: finishLoader,
      });
    });

    context.add('beginTransition', () => {
      if (transitionStarted) return;
      transitionStarted = true;

      const helloBounds = hello.getBoundingClientRect();
      const worldBounds = world.getBoundingClientRect();
      const currentViewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
      if (
        helloBounds.width <= 0 ||
        helloBounds.height <= 0 ||
        worldBounds.width <= 0 ||
        worldBounds.height <= 0
      ) {
        throw new Error('Unable to measure loader words for the reveal mask.');
      }

      transitionSvg.setAttribute(
        'viewBox',
        `0 0 ${currentViewport.width} ${currentViewport.height}`,
      );
      transitionSvg.setAttribute('width', String(currentViewport.width));
      transitionSvg.setAttribute('height', String(currentViewport.height));
      charcoalRect.setAttribute('width', String(currentViewport.width));
      charcoalRect.setAttribute('height', String(currentViewport.height));

      const helloScaleX = helloBounds.width / HELLO_VIEWBOX_WIDTH;
      const helloScaleY = helloBounds.height / HELLO_VIEWBOX_HEIGHT;
      maskHello.setAttribute(
        'transform',
        `translate(${helloBounds.left} ${helloBounds.top}) ` +
          `scale(${helloScaleX} ${helloScaleY}) ` +
          `translate(${-HELLO_MIN_X} ${-HELLO_MIN_Y})`,
      );

      const worldStyle = window.getComputedStyle(world);
      const fontSize = Number.parseFloat(worldStyle.fontSize);
      const paddingLeft = Number.parseFloat(worldStyle.paddingLeft) || 0;
      const textWidth = Math.max(0, worldBounds.width - paddingLeft);
      maskWorld.setAttribute('x', String(worldBounds.left + paddingLeft));
      maskWorld.setAttribute(
        'y',
        String(worldBounds.top + fontSize * 0.82),
      );
      maskWorld.setAttribute('font-size', worldStyle.fontSize);
      maskWorld.setAttribute('font-family', worldStyle.fontFamily);
      maskWorld.setAttribute('font-weight', worldStyle.fontWeight);
      maskWorld.setAttribute('letter-spacing', worldStyle.letterSpacing);
      maskWorld.setAttribute('textLength', String(textWidth));
      maskWorld.setAttribute('lengthAdjust', 'spacing');

      const oBounds = worldO.getBBox();
      if (oBounds.width <= 0 || oBounds.height <= 0) {
        throw new Error('Unable to measure the O for the loader dive.');
      }

      const origin = {
        x: oBounds.x + oBounds.width * 0.08,
        y: oBounds.y + oBounds.height / 2,
      };
      const strokeThickness = oBounds.width * 0.16;
      const diveScale =
        (Math.max(currentViewport.width, currentViewport.height) * 2.2) /
        strokeThickness;
      const dive = { scale: 1, rotation: 0 };
      const updateCutoutTransform = () => {
        cutout.setAttribute(
          'transform',
          `translate(${origin.x} ${origin.y}) ` +
            `rotate(${dive.rotation}) scale(${dive.scale}) ` +
            `translate(${-origin.x} ${-origin.y})`,
        );
      };

      loader.classList.add('is-transitioning');
      loader.style.pointerEvents = 'auto';
      gsap.set([transitionSvg, charcoalRect], { opacity: 1 });
      gsap.set([hello, world], { opacity: 0 });

      const diveStart = 0.65;
      const timeline = gsap.timeline({
        onComplete: () => {
          gsap.set(pageWrapper, { clearProps: 'transform,opacity' });
          finishLoader();
        },
      });
      timeline.to(
        [bar, counter],
        {
          opacity: 0,
          duration: 0.35,
          ease: 'power1.out',
        },
        0,
      );
      timeline.call(
        () => {
          loader.style.pointerEvents = 'none';
          window.setTimeout(
            () => window.dispatchEvent(new Event(LOADER_DIVE_START_EVENT)),
            0,
          );
        },
        [],
        diveStart,
      );
      timeline.fromTo(
        dive,
        { scale: 1, rotation: 0 },
        {
          scale: diveScale,
          rotation: 6,
          duration: 1.6,
          ease: 'expo.inOut',
          onUpdate: updateCutoutTransform,
        },
        diveStart,
      );
      timeline.fromTo(
        pageWrapper,
        { scale: 1.06, opacity: 0.85 },
        {
          scale: 1,
          opacity: 1,
          duration: 1.6,
          ease: 'power1.inOut',
          clearProps: 'transform,opacity',
        },
        diveStart,
      );
      timeline.to(
        charcoalRect,
        {
          opacity: 0,
          duration: 0.56,
          ease: 'power1.out',
        },
        diveStart + 1.04,
      );
      timeline.call(markLoaderDone, [], diveStart + 0.88);
    });

    const startFinalProgress = () => {
      if (!active || finalProgressStarted) return;
      finalProgressStarted = true;
      if (hardStopTimer) window.clearTimeout(hardStopTimer);
      if (creepTimer) window.clearInterval(creepTimer);

      if (reducedMotion) {
        context.startReducedMotion();
        return;
      }

      gsap.to(progress, {
        value: 100,
        duration: 0.8,
        ease: 'power1.inOut',
        onUpdate: () => renderProgress(progress.value),
        onComplete: () => {
          renderProgress(100);
          context.beginTransition();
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

    context.add('startWriting', () => {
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

    document.documentElement.classList.add('is-loading');
    syncLoaderBounds();
    window.addEventListener('resize', syncLoaderBounds);
    lockScroll();
    renderProgress(0);

    if (reducedMotion) {
      context.startReducedMotion();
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
        updateAssetsReady();
      });
      if (windowLoaded) updateAssetsReady();

      hardStopTimer = window.setTimeout(() => {
        if (!active || finalProgressStarted) return;
        assetsReady = true;
        writingComplete = true;
        progressReady = true;
        startFinalProgress();
      }, HARD_STOP_MS);
    }

    return () => {
      active = false;
      if (hardStopTimer) window.clearTimeout(hardStopTimer);
      if (creepTimer) window.clearInterval(creepTimer);
      if (windowLoadHandler) {
        window.removeEventListener('load', windowLoadHandler);
      }
      window.removeEventListener('resize', syncLoaderBounds);
      context.revert();
      restoreScroll();
    };
  }, [pageWrapperRef, pauseScroll]);

  const counterDigits = String(counterValue).padStart(3, '0');

  return (
    <div ref={loaderRef} className="loader" role="status" aria-label="Loading portfolio">
      <svg
        ref={transitionSvgRef}
        className="loader-transition-svg"
        width={viewport.width}
        height={viewport.height}
        viewBox={`0 0 ${viewport.width} ${viewport.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <mask
            id="loader-reveal"
            x="-5000"
            y="-5000"
            width="10000"
            height="10000"
            maskUnits="userSpaceOnUse"
            maskContentUnits="userSpaceOnUse"
            style={{ maskType: 'luminance' }}
          >
            <rect
              x="-5000"
              y="-5000"
              width="10000"
              height="10000"
              fill="white"
            />
            <g ref={cutoutRef} id="cutout">
              <path
                ref={maskHelloRef}
                d={HELLO_PATH}
                fill="black"
                fillRule="evenodd"
              />
              <text ref={maskWorldRef} fill="black" textAnchor="start">
                <tspan>W</tspan>
                <tspan ref={worldORef}>O</tspan>
                <tspan>R</tspan>
                <tspan>L</tspan>
                <tspan>D</tspan>
              </text>
            </g>
          </mask>
        </defs>
        <rect
          ref={charcoalRectRef}
          x="0"
          y="0"
          width={viewport.width}
          height={viewport.height}
          fill="#161513"
          mask="url(#loader-reveal)"
        />
      </svg>
      <div ref={screenRef} className="loader-screen">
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
        <div
          ref={counterRef}
          className="loader-counter"
          aria-label={`Loading ${counterDigits} percent`}
        >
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
                {Array.from({ length: DIGIT_COUNT }, (_, digit) => (
                  <span className="loader-digit-number" key={digit}>
                    {digit}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
