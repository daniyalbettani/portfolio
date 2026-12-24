import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import '@fontsource/inter-tight/latin-300.css';
import '@fontsource/inter-tight/latin-400.css';
import '@fontsource/inter-tight/latin-500.css';
import './ProfileStory.css';
import { cvData } from '../data/cv';
import { useSiteMotion } from '../utils/useSiteMotion';

gsap.registerPlugin(ScrollTrigger);

const PROFILE_PORTRAIT_IMAGE = '/profile.webp';
const STATEMENT =
  'I BUILD WEB APPS THAT LISTEN, THINK AND SCALE — FROM VOICE TO DATABASE.';
const STATEMENT_WORDS = STATEMENT.split(' ');
const FULL_MOTION_QUERY =
  '(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const UNFILLED_STATEMENT_COLOR = 'rgba(237, 232, 223, 0.2)';
const CORAL = '#E58A66';
const CREAM = '#EDE8DF';

interface TrailPoint {
  x: number;
  y: number;
  createdAt: number;
}

const skillNames = new Set(
  cvData.skills.flatMap((category) =>
    category.items.map((skill) => skill.toUpperCase()),
  ),
);
const stack = [
  { names: ['REACT.JS', 'REACT'], label: 'REACT' },
  { names: ['NODE.JS'], label: 'NODE.JS' },
  { names: ['EXPRESS.JS', 'EXPRESS'], label: 'EXPRESS' },
  { names: ['MONGODB'], label: 'MONGODB' },
  { names: ['SOCKET.IO'], label: 'SOCKET.IO' },
]
  .filter(({ names }) => names.some((name) => skillNames.has(name)))
  .map(({ label }) => label)
  .join(' · ');

const firstEducation = cvData.education[0];
const education = firstEducation
  ? `${firstEducation.degree.includes('Computer Science') ? 'BS Computer Science' : firstEducation.degree}, ${
      firstEducation.institution.includes('Qurtuba University')
        ? 'Qurtuba University'
        : firstEducation.institution
    }`.toUpperCase()
  : 'BS Computer Science, Qurtuba University';

function accentOs(text: string): ReactNode[] {
  return Array.from(text).map((character, index) =>
    /[Oo]/.test(character) ? (
      <span className="o-accent" key={`${character}-${index}`}>
        {character}
      </span>
    ) : (
      character
    ),
  );
}

function getKarachiTime() {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date());
}

export function ProfileStory() {
  const { scrollTo } = useSiteMotion();
  const [karachiTime, setKarachiTime] = useState(getKarachiTime);
  const [fullMotionEnabled, setFullMotionEnabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia(FULL_MOTION_QUERY).matches,
  );
  const [reducedMotionEnabled, setReducedMotionEnabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const rootRef = useRef<HTMLElement>(null);
  const transitionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const portraitParallaxRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const portraitImageRef = useRef<HTMLImageElement>(null);
  const portraitPlaceholderRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const nameMeasureRef = useRef<HTMLSpanElement>(null);
  const sparkleRef = useRef<SVGSVGElement>(null);
  const aboutLabelRef = useRef<HTMLHeadingElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const workButtonRef = useRef<HTMLAnchorElement>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const summaryRef = useRef<HTMLParagraphElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [givenName, familyName] = cvData.name.toUpperCase().split(/\s+/);
  const location = cvData.location
    .replace(/,?\s*Pakistan/i, ', PK')
    .toUpperCase();

  useLayoutEffect(() => {
    const name = nameRef.current;
    const measure = nameMeasureRef.current;
    const stage = name?.closest<HTMLElement>('.profile-story-stage');
    if (!name || !measure || !stage) return;

    let active = true;
    let fontsReady = false;
    let resizeTimeout = 0;
    const fitName = () => {
      if (!active || !fontsReady) return;

      if (window.innerWidth < 768) {
        name.style.removeProperty('font-size');
        return;
      }

      const measuredWidth = measure.getBoundingClientRect().width;
      const containerWidth = stage.clientWidth - 48;
      if (measuredWidth > 0) {
        let fontSize = Math.max(
          64,
          (containerWidth / measuredWidth) * 100,
        );
        name.style.fontSize = `${fontSize}px`;
        while (name.scrollWidth > containerWidth && fontSize > 64) {
          fontSize -= 1;
          name.style.fontSize = `${fontSize}px`;
        }
        name.style.fontSize = `${fontSize * 0.985}px`;
      }
    };

    const scheduleResizeFit = () => {
      window.clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(fitName, 150);
    };
    const fitAfterRefresh = () => fitName();
    const stageResizeObserver = new ResizeObserver(scheduleResizeFit);
    stageResizeObserver.observe(stage);

    void document.fonts.ready.then(() => {
      if (!active) return;
      fontsReady = true;
      fitName();
    });
    window.addEventListener('resize', scheduleResizeFit);
    ScrollTrigger.addEventListener('refresh', fitAfterRefresh);

    return () => {
      active = false;
      window.clearTimeout(resizeTimeout);
      stageResizeObserver.disconnect();
      window.removeEventListener('resize', scheduleResizeFit);
      ScrollTrigger.removeEventListener('refresh', fitAfterRefresh);
    };
  }, []);

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setKarachiTime(getKarachiTime());
    }, 30_000);

    return () => window.clearInterval(timerId);
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia(FULL_MOTION_QUERY);
    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );
    const updateMotionMode = () => {
      setFullMotionEnabled(motionQuery.matches);
      setReducedMotionEnabled(reducedMotionQuery.matches);
    };
    motionQuery.addEventListener('change', updateMotionMode);
    reducedMotionQuery.addEventListener('change', updateMotionMode);
    window.addEventListener('resize', updateMotionMode);
    updateMotionMode();

    return () => {
      motionQuery.removeEventListener('change', updateMotionMode);
      reducedMotionQuery.removeEventListener('change', updateMotionMode);
      window.removeEventListener('resize', updateMotionMode);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const image = portraitImageRef.current;
    const refresh = () => ScrollTrigger.refresh();
    const refreshAfterFonts = document.fonts?.ready;

    image?.addEventListener('load', refresh);
    if (image?.complete) refresh();
    refreshAfterFonts?.then(() => {
      if (active) refresh();
    });

    return () => {
      active = false;
      image?.removeEventListener('load', refresh);
    };
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const transition = transitionRef.current;
    const portrait = portraitRef.current;
    const portraitParallax = portraitParallaxRef.current;
    const placeholder = portraitPlaceholderRef.current;
    const name = nameRef.current;
    const statement = statementRef.current;
    const summary = summaryRef.current;

    if (
      !root ||
      !transition ||
      !portrait ||
      !portraitParallax ||
      !placeholder ||
      !name ||
      !statement ||
      !summary
    ) {
      return;
    }

    let removePointerTracking = () => {};
    const context = gsap.context(() => {
      const statementCharacters =
        statement.querySelectorAll<HTMLElement>('.ch');
      const reducedMotion = reducedMotionEnabled;

      if (fullMotionEnabled) {
        const header = headerRef.current;
        const rule = ruleRef.current;
        const sparkle = sparkleRef.current;
        const aboutLabel = aboutLabelRef.current;
        const rowsContainer = rowsRef.current;
        const workButton = workButtonRef.current;
        const rowElements = rowsContainer
          ? Array.from(rowsContainer.children)
          : [];
        const rowRules = Array.from(
          root.querySelectorAll<HTMLElement>('.profile-story-row-rule'),
        );
        const nameLines = Array.from(
          name.querySelectorAll<HTMLElement>('[data-name-line]'),
        );
        let storyProgress = 0;
        let parallaxFrozen = false;
        const movePortraitX = gsap.quickTo(portraitParallax, 'x', {
          duration: 0.8,
          ease: 'power2.out',
        });
        const movePortraitY = gsap.quickTo(portraitParallax, 'y', {
          duration: 0.8,
          ease: 'power2.out',
        });

        if (
          header &&
          rule &&
          sparkle &&
          aboutLabel &&
          rowsContainer &&
          workButton
        ) {
          const flight = { x: 0, y: 0, scale: 1 };
          const measureFlight = () => {
            gsap.set(portraitParallax, { x: 0, y: 0 });
            gsap.set(portrait, { x: 0, y: 0, scale: 1 });
            const from = portrait.getBoundingClientRect();
            const to = placeholder.getBoundingClientRect();

            flight.x = to.left + to.width / 2 - (from.left + from.width / 2);
            flight.y = to.top + to.height / 2 - (from.top + from.height / 2);
            flight.scale = to.width / from.width;
          };

          gsap.set(aboutLabel, { autoAlpha: 0, x: -20 });
          gsap.set(rowsContainer, { autoAlpha: 0 });
          gsap.set(rowElements, { autoAlpha: 0, y: 24 });
          gsap.set(rowRules, {
            autoAlpha: 0,
            scaleX: 0,
            transformOrigin: 'left center',
          });
          gsap.set(workButton, { autoAlpha: 0, y: 20 });
          gsap.set(portraitParallax, { xPercent: -50 });
          measureFlight();

          const storyTimeline = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: transition,
              start: 'top top',
              end: '+=220%',
              pin: transition,
              scrub: 0.8,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onRefreshInit: measureFlight,
            },
          });
          storyTimeline.eventCallback('onUpdate', () => {
            storyProgress = storyTimeline.progress();
            if (storyProgress >= 0.55 && !parallaxFrozen) {
              parallaxFrozen = true;
              movePortraitX(0);
              movePortraitY(0);
            } else if (storyProgress < 0.55) {
              parallaxFrozen = false;
            }
          });

          storyTimeline.to({}, { duration: 1.2 }, 0);
          storyTimeline.to(
            nameLines,
            {
              y: '-45vh',
              opacity: 0,
              duration: 0.42,
              ease: 'power2.inOut',
            },
            0,
          );
          storyTimeline.to(
            [header, rule],
            { opacity: 0, duration: 0.42, ease: 'power2.inOut' },
            0,
          );
          storyTimeline.to(
            sparkle,
            {
              rotation: 90,
              opacity: 0,
              transformOrigin: 'center center',
              duration: 0.42,
              ease: 'power2.inOut',
            },
            0,
          );
          storyTimeline.to(
            portrait,
            {
              x: () => flight.x,
              y: () => flight.y,
              scale: () => flight.scale,
              duration: 0.54,
              ease: 'power2.inOut',
            },
            0.12,
          );
          storyTimeline.fromTo(
            aboutLabel,
            { autoAlpha: 0, x: -20 },
            {
              autoAlpha: 1,
              x: 0,
              duration: 0.12,
              ease: 'power2.inOut',
            },
            0.42,
          );
          storyTimeline.fromTo(
            rowsContainer,
            { autoAlpha: 0 },
            {
              autoAlpha: 1,
              duration: 0.12,
              ease: 'power2.inOut',
            },
            0.54,
          );
          storyTimeline.fromTo(
            rowElements,
            { autoAlpha: 0, y: 24 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.12,
              stagger: { each: 0.12, from: 'start' },
              ease: 'power2.inOut',
            },
            0.54,
          );
          storyTimeline.fromTo(
            rowRules,
            { autoAlpha: 0, scaleX: 0 },
            {
              autoAlpha: 1,
              scaleX: 1,
              duration: 0.12,
              stagger: { each: 0.12, from: 'start' },
              ease: 'power2.inOut',
            },
            0.54,
          );
          storyTimeline.fromTo(
            workButton,
            { autoAlpha: 0, y: 20 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.06,
              ease: 'power2.inOut',
            },
            1.14,
          );
        }

        const canvas = canvasRef.current;
        const drawingContext = canvas?.getContext('2d');

        if (canvas && drawingContext) {
          const points: TrailPoint[] = [];
          let pointerInside = false;
          let frameId = 0;
          let pixelRatio = 1;
          let lastPointAt = 0;
          let sectionBounds = {
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
          };

          const measureSection = () => {
            const bounds = root.getBoundingClientRect();
            sectionBounds = {
              left: bounds.left,
              top: bounds.top,
              right: bounds.right,
              bottom: bounds.bottom,
            };
          };

          const resizeCanvas = () => {
            pixelRatio = window.devicePixelRatio || 1;
            canvas.width = Math.round(window.innerWidth * pixelRatio);
            canvas.height = Math.round(window.innerHeight * pixelRatio);
            drawingContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            measureSection();
          };

          const renderTrail = () => {
            frameId = 0;
            measureSection();
            const now = performance.now();
            while (
              points.length > 0 &&
              now - points[0].createdAt > 350
            ) {
              points.shift();
            }

            drawingContext.clearRect(
              0,
              0,
              canvas.width / pixelRatio,
              canvas.height / pixelRatio,
            );

            if (points.length > 0) {
              drawingContext.save();
              drawingContext.beginPath();
              drawingContext.rect(
                Math.max(0, sectionBounds.left),
                Math.max(0, sectionBounds.top),
                Math.max(
                  0,
                  Math.min(window.innerWidth, sectionBounds.right) -
                    Math.max(0, sectionBounds.left),
                ),
                Math.max(
                  0,
                  Math.min(window.innerHeight, sectionBounds.bottom) -
                    Math.max(0, sectionBounds.top),
                ),
              );
              drawingContext.clip();
              drawingContext.strokeStyle = CORAL;
              drawingContext.lineCap = 'round';
              drawingContext.lineJoin = 'round';
              drawingContext.shadowBlur = 10;
              drawingContext.shadowColor = CORAL;

              for (let index = 0; index < points.length - 1; index += 1) {
                const progress =
                  (index + 1) / Math.max(1, points.length - 1);
                drawingContext.globalAlpha = progress * 0.9;
                drawingContext.lineWidth = 0.5 + progress * 3.5;
                drawingContext.beginPath();
                drawingContext.moveTo(points[index].x, points[index].y);
                drawingContext.lineTo(
                  points[index + 1].x,
                  points[index + 1].y,
                );
                drawingContext.stroke();
              }

              const head = points[points.length - 1];
              drawingContext.globalAlpha =
                Math.max(0, 1 - (now - head.createdAt) / 350) * 0.9;
              drawingContext.beginPath();
              drawingContext.arc(head.x, head.y, 2, 0, Math.PI * 2);
              drawingContext.fillStyle = CORAL;
              drawingContext.fill();
              drawingContext.restore();
            }

            if (now - lastPointAt > 350) pointerInside = false;
            if (pointerInside || points.length > 0) {
              frameId = window.requestAnimationFrame(renderTrail);
            }
          };

          const requestTrailFrame = () => {
            if (!frameId) frameId = window.requestAnimationFrame(renderTrail);
          };

          const handlePointerMove = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') return;
            pointerInside = true;
            lastPointAt = performance.now();
            measureSection();

            const previous = points[points.length - 1];
            const point = {
              x: previous
                ? previous.x + (event.clientX - previous.x) * 0.35
                : event.clientX,
              y: previous
                ? previous.y + (event.clientY - previous.y) * 0.35
                : event.clientY,
              createdAt: performance.now(),
            };
            points.push(point);
            if (points.length > 10) points.shift();

            const horizontalOffset =
              ((event.clientX - sectionBounds.left) /
                Math.max(1, sectionBounds.right - sectionBounds.left) -
                0.5) *
              20;
            const verticalOffset =
              ((event.clientY - sectionBounds.top) /
                Math.max(1, sectionBounds.bottom - sectionBounds.top) -
                0.5) *
              20;
            movePortraitX(storyProgress < 0.55 ? -horizontalOffset : 0);
            movePortraitY(storyProgress < 0.55 ? -verticalOffset : 0);
            requestTrailFrame();
          };

          const handlePointerLeave = () => {
            pointerInside = false;
            movePortraitX(0);
            movePortraitY(0);
            requestTrailFrame();
          };

          resizeCanvas();
          root.addEventListener('pointermove', handlePointerMove, { passive: true });
          root.addEventListener('pointerleave', handlePointerLeave);
          window.addEventListener('resize', resizeCanvas);
          ScrollTrigger.addEventListener('refresh', measureSection);

          removePointerTracking = () => {
            root.removeEventListener('pointermove', handlePointerMove);
            root.removeEventListener('pointerleave', handlePointerLeave);
            window.removeEventListener('resize', resizeCanvas);
            ScrollTrigger.removeEventListener('refresh', measureSection);
            if (frameId) window.cancelAnimationFrame(frameId);
            drawingContext.clearRect(
              0,
              0,
              canvas.width / pixelRatio,
              canvas.height / pixelRatio,
            );
          };
        }
      } else {
        const simpleBlocks = [
          portraitParallax,
          name,
          aboutLabelRef.current,
          rowsRef.current,
          ...(rowsRef.current
            ? Array.from(
                rowsRef.current.querySelectorAll<HTMLElement>(
                  '.profile-story-row, .profile-story-row-rule',
                ),
              )
            : []),
          workButtonRef.current,
          statement,
        ];

        simpleBlocks.forEach((element) => {
          if (!element) return;
          gsap.fromTo(
            element,
            { autoAlpha: 0, y: 30 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: element,
                start: 'top 85%',
                once: true,
              },
            },
          );
        });
      }

      if (reducedMotion) {
        gsap.set(statementCharacters, { color: CREAM });
        gsap.fromTo(
          summary,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: summary,
              start: 'top 85%',
              once: true,
            },
          },
        );
      } else {
        const statementTimeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: statement,
            start: 'top 80%',
            end: 'bottom 45%',
            scrub: true,
          },
        });
        statementTimeline.fromTo(
          statementCharacters,
          { color: UNFILLED_STATEMENT_COLOR },
          {
            keyframes: [
              { color: CORAL, duration: 0.15, ease: 'none' },
              { color: CREAM, duration: 0.25, ease: 'none' },
            ],
            duration: 0.4,
            stagger: { each: 0.1, from: 'start' },
            ease: 'none',
          },
          0,
        );
        const fillDuration =
          0.4 + Math.max(0, statementCharacters.length - 1) * 0.1;
        statementTimeline.fromTo(
          summary,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: fillDuration * 0.2,
            ease: 'none',
          },
          fillDuration * 0.8,
        );
      }
    }, root);

    return () => {
      removePointerTracking();
      context.revert();
    };
  }, [fullMotionEnabled, reducedMotionEnabled]);

  const aboutRows = [
    {
      label: 'SERVICES',
      value:
        'FULL-STACK WEB DEVELOPMENT, AI-POWERED APPS, REST APIS & REAL-TIME SYSTEMS',
    },
    {
      label: 'STACK',
      value: stack || 'REACT · NODE.JS · EXPRESS · MONGODB · SOCKET.IO',
    },
    { label: 'EDUCATION', value: education },
    { label: 'TIMEZONE', value: `${location} · ${karachiTime}` },
    {
      label: 'AVAILABILITY',
      value: 'OPEN TO FULL-TIME ROLES · LAHORE / REMOTE',
    },
  ];

  const handleViewWork = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const projectsSection = document.getElementById('projects');
    if (projectsSection) scrollTo(projectsSection);
  };

  return (
    <section className="profile-story" id="profile" ref={rootRef}>
      <div className="profile-story-transition" ref={transitionRef}>
        <div className="profile-story-stage">
          <header className="profile-story-header" ref={headerRef}>
            <div className="profile-story-heading-lines">
              <p>{cvData.name.toUpperCase()}</p>
              <p>HELLO THERE</p>
            </div>
            <div className="profile-story-header-right">
              <p>PORTFOLIO 2026</p>
              <p className="profile-story-tagline">
                Software engineer from Lahore. Clean code, sharp interfaces,
                real products.
              </p>
            </div>
          </header>
          <div className="profile-story-rule" ref={ruleRef} />

          <div className="profile-story-visual">
            <div className="profile-story-parallax" ref={portraitParallaxRef}>
              <div
                className="profile-story-portrait profile-story-stage-portrait"
                ref={portraitRef}
              >
                <img
                  ref={portraitImageRef}
                  src={PROFILE_PORTRAIT_IMAGE}
                  alt={cvData.name}
                  width={864}
                  height={1152}
                  loading="eager"
                  decoding="sync"
                />
              </div>
            </div>

            <svg
              aria-hidden="true"
              className="profile-story-sparkle"
              ref={sparkleRef}
              viewBox="0 0 28 28"
              fill="none"
            >
              <path
                d="M14 0C15.9 9.1 18.9 12.1 28 14C18.9 15.9 15.9 18.9 14 28C12.1 18.9 9.1 15.9 0 14C9.1 12.1 12.1 9.1 14 0Z"
                fill="currentColor"
              />
            </svg>

            <h1
              className="profile-story-name"
              aria-label={cvData.name}
              ref={nameRef}
            >
              <span className="profile-story-name-measure" aria-hidden="true" ref={nameMeasureRef}>
                {givenName}
              </span>
              <span data-name-line>{accentOs(givenName)}</span>
              <span data-name-line>
                {familyName ? <>.{accentOs(familyName)}</> : ''}
              </span>
            </h1>
          </div>
        </div>

        <div className="profile-story-about">
          <div className="profile-story-about-left">
            <h2 ref={aboutLabelRef}>{accentOs('ABOUT')}</h2>
            <div
              aria-hidden="true"
              className="profile-story-about-portrait-placeholder"
              ref={portraitPlaceholderRef}
            />
          </div>

          <div className="profile-story-about-content">
            <div className="profile-story-rows" ref={rowsRef}>
              {aboutRows.map(({ label, value }) => (
                <div className="profile-story-row" key={label}>
                  <p>{label}</p>
                  <p>{value}</p>
                  <span
                    className="profile-story-row-rule"
                    aria-hidden="true"
                  />
                </div>
              ))}
            </div>
            <a
              className="profile-story-work-button"
              href="#projects"
              ref={workButtonRef}
              onClick={handleViewWork}
            >
              <span>VIEW WORK</span>
              <span className="profile-story-button-dot" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="profile-story-statement-wrap">
        <p
          className="profile-story-statement"
          aria-label={STATEMENT}
          ref={statementRef}
        >
          <span aria-hidden="true">
            {STATEMENT_WORDS.map((word, wordIndex) => (
              <span className="word" key={`${word}-${wordIndex}`}>
                {Array.from(word).map((character, characterIndex) => (
                  <span
                    className={`ch${/[Oo]/.test(character) ? ' o-accent' : ''}`}
                    key={`${character}-${characterIndex}`}
                  >
                    {character}
                  </span>
                ))}
              </span>
            ))}
          </span>
        </p>
        <p className="profile-story-summary" ref={summaryRef}>
          {cvData.summary}
        </p>
      </div>

      {fullMotionEnabled && (
        <canvas
          aria-hidden="true"
          className="profile-story-comet"
          ref={canvasRef}
        />
      )}
    </section>
  );
}
