import { Fragment, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../utils/motion';
import { useSiteMotion } from '../utils/useSiteMotion';

interface AnimatedHeadlineProps {
  lines: [string, string, string];
  menuOpen: boolean;
  animationsEnabled: boolean;
}

interface LetterMotion {
  element: HTMLSpanElement;
  seed: number;
  centerX: number;
  centerY: number;
  x: (value: number) => void;
  y: (value: number) => void;
  rotation: (value: number) => void;
  scaleX: (value: number) => void;
  scaleY: (value: number) => void;
}

export function AnimatedHeadline({
  lines,
  menuOpen,
  animationsEnabled,
}: AnimatedHeadlineProps) {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const menuOpenRef = useRef(false);
  const resetPointerMotionRef = useRef<() => void>(() => {});
  const { pointer, subscribe } = useSiteMotion();

  useLayoutEffect(() => {
    if (!animationsEnabled) return;
    const headline = headlineRef.current;
    if (!headline) return;

    const letters = Array.from(
      headline.querySelectorAll<HTMLSpanElement>('[data-headline-letter]'),
    );
    const lineElements = Array.from(
      headline.querySelectorAll<HTMLElement>('[data-headline-line]'),
    );
    const lineContentElements = Array.from(
      headline.querySelectorAll<HTMLElement>(
        '[data-headline-line-content]',
      ),
    );
    if (prefersReducedMotion()) {
      lineElements.forEach((line) =>
        line.classList.add('headline-line-loaded'),
      );
      gsap.set(lineContentElements, { yPercent: 0 });
      return () => {
        lineElements.forEach((line) =>
          line.classList.remove('headline-line-loaded'),
        );
      };
    }

    const prefersDesktopMouse = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches;
    let pointerIsOverHeadline = false;
    let loadComplete = false;
    let headlineBounds = {
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
    };
    const motion: LetterMotion[] = [];
    const quickToOptions = {
      duration: 0.9,
      ease: 'power3.out',
      overwrite: 'auto' as const,
    };
    const createQuickTos = (letter: LetterMotion) => {
      letter.x = gsap.quickTo(letter.element, 'x', quickToOptions);
      letter.y = gsap.quickTo(letter.element, 'y', quickToOptions);
      letter.rotation = gsap.quickTo(
        letter.element,
        'rotation',
        quickToOptions,
      );
      letter.scaleX = gsap.quickTo(
        letter.element,
        'scaleX',
        quickToOptions,
      );
      letter.scaleY = gsap.quickTo(
        letter.element,
        'scaleY',
        quickToOptions,
      );
    };

    const refreshBounds = () => {
      const bounds = headline.getBoundingClientRect();
      headlineBounds = {
        left: bounds.left + window.scrollX,
        top: bounds.top + window.scrollY,
        right: bounds.right + window.scrollX,
        bottom: bounds.bottom + window.scrollY,
      };
      if (!loadComplete) return;

      motion.forEach((letter) => {
        const bounds = letter.element.getBoundingClientRect();
        letter.centerX =
          bounds.left +
          bounds.width / 2 -
          Number(gsap.getProperty(letter.element, 'x')) +
          window.scrollX;
        letter.centerY =
          bounds.top +
          bounds.height / 2 -
          Number(gsap.getProperty(letter.element, 'y')) +
          window.scrollY;
      });
    };

    if (prefersDesktopMouse) {
      letters.forEach((element) => {
        const letter: LetterMotion = {
          element,
          seed: Number(element.dataset.seed),
          centerX: 0,
          centerY: 0,
          x: () => {},
          y: () => {},
          rotation: () => {},
          scaleX: () => {},
          scaleY: () => {},
        };
        createQuickTos(letter);
        motion.push(letter);
      });
    }

    let needsFreshQuickTos = false;
    let pointerMotionActive = false;
    const restoreLetters = () => {
      if (!pointerIsOverHeadline) return;
      pointerIsOverHeadline = false;
      letters.forEach((letter) => {
        letter.style.willChange = '';
      });
      gsap.killTweensOf(letters);
      needsFreshQuickTos = true;
      gsap.to(letters, {
        x: 0,
        y: 0,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 1.2,
        ease: 'elastic.out(1, 0.6)',
        stagger: { each: 0.012, from: 'center' },
        overwrite: 'auto',
      });
    };
    const resetPointerMotion = () => {
      if (!pointerMotionActive) return;
      pointerMotionActive = false;
      pointerIsOverHeadline = false;
      letters.forEach((letter) => {
        letter.style.willChange = '';
      });
      if (!loadComplete) return;
      gsap.killTweensOf(letters);
      gsap.set(letters, {
        x: 0,
        y: 0,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
      });
      needsFreshQuickTos = true;
    };
    resetPointerMotionRef.current = resetPointerMotion;

    const context = gsap.context(() => {
      const loadTimeline = gsap.timeline({
        onComplete: () => {
          loadComplete = true;
          refreshBounds();
        },
      });
      lineElements.forEach((line, lineIndex) => {
        loadTimeline.fromTo(
          lineContentElements[lineIndex],
          { yPercent: 100 },
          {
            yPercent: 0,
            duration: 1,
            ease: 'expo.out',
            onComplete: () =>
              line.classList.add('headline-line-loaded'),
          },
          lineIndex * 0.12,
        );
      });
    }, headline);

    let removeListeners = () => {};
    if (prefersDesktopMouse) {
      refreshBounds();
      const handlePointer = (position: typeof pointer.current) => {
        if (!loadComplete) return;
        if (menuOpenRef.current) {
          resetPointerMotion();
          return;
        }

        const pointerX = position.x + window.scrollX;
        const pointerY = position.y + window.scrollY;
        const bounds = headlineBounds;
        const isOverHeadline =
          position.inside &&
          pointerX >= bounds.left &&
          pointerX <= bounds.right &&
          pointerY >= bounds.top &&
          pointerY <= bounds.bottom;

        if (!isOverHeadline) {
          restoreLetters();
          return;
        }

        if (!pointerIsOverHeadline) {
          if (needsFreshQuickTos) {
            gsap.killTweensOf(letters);
            motion.forEach(createQuickTos);
            needsFreshQuickTos = false;
          }
          pointerIsOverHeadline = true;
          pointerMotionActive = true;
          letters.forEach((letter) => {
            letter.style.willChange = 'transform';
          });
        }

        motion.forEach(
          ({
            seed,
            centerX,
            centerY,
            x,
            y,
            rotation,
            scaleX,
            scaleY,
          }) => {
            const vectorX = pointerX - centerX;
            const vectorY = pointerY - centerY;
            const distance = Math.hypot(vectorX, vectorY);
            const proximity = gsap.utils.clamp(
              0,
              1,
              1 - distance / 260,
            );
            const strength =
              proximity * proximity * (3 - 2 * proximity);
            const moveDistance = Math.min(30 * strength, distance);
            const moveScale = distance > 0 ? moveDistance / distance : 0;
            const rotationDirection =
              Math.sign(Math.sin(seed * 12.9898)) || 1;

            x(vectorX * moveScale);
            y(
              vectorY * moveScale +
                Math.sin(seed * 7.233) * 5 * strength,
            );
            rotation(rotationDirection * 4 * strength);
            scaleX(1 + 0.08 * strength);
            scaleY(1 + 0.08 * strength);
          },
        );
      };
      const handleScroll = () => handlePointer(pointer.current);
      const unsubscribe = subscribe(handlePointer);
      window.addEventListener('resize', refreshBounds);
      window.addEventListener('scroll', handleScroll, { passive: true });
      ScrollTrigger.addEventListener('refresh', refreshBounds);
      removeListeners = () => {
        unsubscribe();
        window.removeEventListener('resize', refreshBounds);
        window.removeEventListener('scroll', handleScroll);
        ScrollTrigger.removeEventListener('refresh', refreshBounds);
        pointerIsOverHeadline = false;
      };
    }

    return () => {
      removeListeners?.();
      resetPointerMotionRef.current = () => {};
      gsap.killTweensOf(letters);
      context.revert();
      letters.forEach((letter) => {
        letter.style.willChange = '';
      });
      lineElements.forEach((line) =>
        line.classList.remove('headline-line-loaded'),
      );
    };
  }, [animationsEnabled, pointer, subscribe]);

  useLayoutEffect(() => {
    menuOpenRef.current = menuOpen;
    if (menuOpen) resetPointerMotionRef.current();
  }, [menuOpen]);

  let nextSeed = 1;

  return (
    <h1
      ref={headlineRef}
      aria-label={lines.join(' ')}
      style={animationsEnabled ? undefined : { opacity: 0 }}
      className="opening-headline absolute inset-x-0 top-[22%] cursor-default select-none font-project-list leading-[0.95] font-normal tracking-[-0.03em]"
    >
      {lines.map((line, lineIndex) => {
        const lineClass =
          lineIndex === 0
            ? 'ml-[6vw] md:ml-[11vw]'
            : lineIndex === 1
              ? 'ml-[22vw] md:ml-[35vw]'
              : 'ml-[14vw] md:ml-[28vw]';

        return (
          <span
            key={`${lineIndex}-${line}`}
            data-headline-line
            className={`${lineClass} headline-line block overflow-hidden whitespace-nowrap`}
          >
            <span
              data-headline-line-content
              className="inline-block whitespace-nowrap"
            >
              {line.split(' ').map((word, wordIndex, words) => (
                <Fragment key={`${wordIndex}-${word}`}>
                  <span className="inline-block whitespace-nowrap">
                    {Array.from(word).map((letter, letterIndex) => {
                      const seed = nextSeed++;
                      const isItalicFirstLetter =
                        lineIndex === 1 &&
                        wordIndex === 0 &&
                        letterIndex === 0;

                      return (
                        <span
                          key={`${letterIndex}-${letter}`}
                          data-headline-letter
                          data-seed={seed}
                          aria-hidden="true"
                          className={`inline-block ${
                            isItalicFirstLetter ? 'italic' : ''
                          }`}
                        >
                          {letter}
                        </span>
                      );
                    })}
                  </span>
                  {wordIndex < words.length - 1 ? ' ' : null}
                </Fragment>
              ))}
            </span>
          </span>
        );
      })}
    </h1>
  );
}
