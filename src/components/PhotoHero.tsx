import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight } from 'lucide-react';
import { cvData } from '../data/cv';
import { toExternalUrl } from '../utils/links';
import { prefersReducedMotion } from '../utils/motion';
import { useSiteMotion } from '../utils/useSiteMotion';
import { GitHubIcon } from './SocialIcons';

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_TEXT = `${cvData.name.toUpperCase()} • ${cvData.title.toUpperCase()} • `;
const PROFILE_PORTRAIT_IMAGE = '/me.webp';

function refreshScrollTriggers() {
  ScrollTrigger.refresh();
}

interface HeroBioProps {
  variant: 'desktop' | 'mobile';
}

function HeroBio({ variant }: HeroBioProps) {
  const { scrollTo } = useSiteMotion();
  const isDesktop = variant === 'desktop';
  const animClass = isDesktop ? 'photo-hero-enter' : 'mobile-hero-enter';

  return (
    <div
      className={
        isDesktop
          ? 'flex w-full max-w-5xl flex-col items-center justify-between gap-6 text-center lg:flex-row lg:items-end lg:text-left'
          : 'flex flex-col items-center text-center'
      }
    >
      <div>
        <h2
          className={`${animClass} font-bold leading-none tracking-tight text-text ${
            isDesktop
              ? 'text-5xl lg:text-7xl xl:text-[5.25rem]'
              : 'text-4xl sm:text-5xl'
          }`}
        >
          {cvData.name}
          <span className="text-accent">.</span>
        </h2>

        <p
          className={`${animClass} mt-2.5 font-mono font-medium tracking-wide text-accent ${
            isDesktop ? 'text-sm lg:text-base' : 'text-xs sm:text-sm'
          }`}
        >
          {cvData.title}
        </p>
      </div>

      <div
        className={`${animClass} flex flex-wrap items-center justify-center gap-3 ${
          isDesktop ? 'lg:justify-end' : 'mt-5'
        }`}
      >
        <a
          href="#projects"
          onClick={(event) => {
            event.preventDefault();
            scrollTo('#projects');
            window.history.replaceState(
              window.history.state,
              '',
              '#projects',
            );
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-bg transition-opacity hover:opacity-90"
        >
          View Projects
          <ArrowDownRight className="h-4 w-4" />
        </a>

        <a
          href={toExternalUrl(cvData.github)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-surface/90 px-5 py-2.5 text-sm font-medium text-text backdrop-blur-sm hover:border-accent hover:text-accent"
        >
          <GitHubIcon className="h-4 w-4" />
          GitHub
        </a>
      </div>
    </div>
  );
}

interface PhotoHeroProps {
  animationsEnabled: boolean;
}

export function PhotoHero({ animationsEnabled }: PhotoHeroProps) {
  const { subscribe } = useSiteMotion();
  const rootRef = useRef<HTMLElement>(null);
  const desktopStageRef = useRef<HTMLDivElement>(null);
  const desktopBioRef = useRef<HTMLDivElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const mobileStageRef = useRef<HTMLDivElement>(null);
  const mobileBioRef = useRef<HTMLDivElement>(null);
  const mobilePortraitRef = useRef<HTMLDivElement>(null);
  const mobileMarqueeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const image = new Image();
    image.fetchPriority = 'high';
    image.src = PROFILE_PORTRAIT_IMAGE;
    void image.decode().then(refreshScrollTriggers).catch((error: unknown) => {
      console.error('Unable to decode the profile portrait image.', error);
    });
  }, []);

  useLayoutEffect(() => {
    if (!animationsEnabled || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();
    const portrait = portraitWrapRef.current;
    const portraitX = portrait
      ? gsap.quickTo(portrait, 'x', {
          duration: 0.6,
          ease: 'power3.out',
        })
      : null;
    const portraitRotateY = portrait
      ? gsap.quickTo(portrait, 'rotationY', {
          duration: 0.6,
          ease: 'power3.out',
        })
      : null;
    const portraitRotateX = portrait
      ? gsap.quickTo(portrait, 'rotationX', {
          duration: 0.6,
          ease: 'power3.out',
        })
      : null;

    // Desktop: big cutout portrait, giant marquee behind, subtle mouse tilt & scroll parallax
    mm.add('(min-width: 768px)', () => {
      const ctx = gsap.context(() => {
        gsap.from(portraitWrapRef.current, {
          scale: 0.96,
          opacity: 0,
          duration: 0.95,
          ease: 'power3.out',
          clearProps: 'opacity,scale',
          scrollTrigger: {
            trigger: desktopStageRef.current,
            start: 'top 80%',
            once: true,
          },
        });

        gsap.from('.photo-hero-enter', {
          opacity: 0,
          duration: 0.8,
          stagger: 0.08,
          delay: 0.15,
          ease: 'power3.out',
          clearProps: 'opacity',
          scrollTrigger: {
            trigger: desktopBioRef.current,
            start: 'top 90%',
            once: true,
          },
        });

        // Scrub the background text across the stage without moving the portrait.
        if (marqueeTrackRef.current) {
          gsap.to(marqueeTrackRef.current, {
            xPercent: -50,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: desktopStageRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        }
      }, rootRef);

      const stage = desktopStageRef.current;
      if (!stage || !portrait) {
        return () => ctx.revert();
      }

      gsap.set(portrait, { transformPerspective: 1000 });

      let stageBounds = new DOMRect();
      const refreshStageBounds = () => {
        const bounds = stage.getBoundingClientRect();
        stageBounds = new DOMRect(
          bounds.left + window.scrollX,
          bounds.top + window.scrollY,
          bounds.width,
          bounds.height,
        );
      };
      refreshStageBounds();
      const handlePointer = (position: {
        x: number;
        y: number;
        inside: boolean;
      }) => {
        const pointerX = position.x + window.scrollX;
        const pointerY = position.y + window.scrollY;
        if (
          !position.inside ||
          pointerX < stageBounds.left ||
          pointerX > stageBounds.right ||
          pointerY < stageBounds.top ||
          pointerY > stageBounds.bottom
        ) {
          portraitX?.(0);
          portraitRotateY?.(0);
          portraitRotateX?.(0);
          return;
        }

        const normX = (pointerX - stageBounds.left) / stageBounds.width - 0.5;
        const normY = (pointerY - stageBounds.top) / stageBounds.height - 0.5;

        portraitX?.(normX * 12);
        portraitRotateY?.(normX * 6);
        portraitRotateX?.(-normY * 4);
      };

      const unsubscribe = subscribe(handlePointer);
      window.addEventListener('resize', refreshStageBounds);
      ScrollTrigger.addEventListener('refresh', refreshStageBounds);

      return () => {
        unsubscribe();
        window.removeEventListener('resize', refreshStageBounds);
        ScrollTrigger.removeEventListener('refresh', refreshStageBounds);
        ctx.revert();
      };
    });

    // Mobile: compact top-balanced layout with giant marquee behind portrait & smooth scroll motion
    mm.add('(max-width: 767px)', () => {
      const ctx = gsap.context(() => {
        gsap.from(mobilePortraitRef.current, {
          scale: 0.96,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'opacity,scale',
          scrollTrigger: {
            trigger: mobileStageRef.current,
            start: 'top 80%',
            once: true,
          },
        });

        gsap.from('.mobile-hero-enter', {
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          delay: 0.1,
          ease: 'power2.out',
          clearProps: 'opacity',
          scrollTrigger: {
            trigger: mobileBioRef.current,
            start: 'top 90%',
            once: true,
          },
        });

        if (mobileMarqueeRef.current) {
          gsap.to(mobileMarqueeRef.current, {
            xPercent: -50,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: mobileStageRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        }
      }, rootRef);

      return () => ctx.revert();
    });

    return () => {
      mm.revert();
      if (portrait) gsap.killTweensOf(portrait);
    };
  }, [animationsEnabled, subscribe]);

  return (
    <section
      data-theme="light"
      ref={rootRef}
      className="relative overflow-clip border-b border-border bg-bg"
    >
      {/* ==================== DESKTOP VERSION ==================== */}
      <div
        ref={desktopStageRef}
        className="relative hidden min-h-[min(100svh,820px)] flex-col justify-center pt-6 pb-8 md:flex"
      >
        {/* Soft warm backdrop behind the portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(214,209,199,0.55)_0%,rgba(244,241,234,0.3)_42%,rgba(239,236,230,0)_72%)]"
        />

        {/* Portrait stage with scrolling text anchored directly behind head/shoulders */}
        <div className="relative flex w-full items-end justify-center">
          {/* Giant white scrolling text passing BEHIND the cutout portrait (z-0) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[58%] right-0 left-0 z-0 -translate-y-1/2 overflow-hidden select-none"
          >
            <div
              ref={marqueeTrackRef}
              className="photo-hero-gpu-layer flex w-max whitespace-nowrap text-[7.5rem] font-bold leading-none tracking-tight text-text/90 uppercase lg:text-[10.5rem] xl:text-[12.5rem]"
            >
              <span>{MARQUEE_TEXT}</span>
              <span>{MARQUEE_TEXT}</span>
            </div>
          </div>

          {/* Big Centered Cutout Portrait (z-10) */}
          <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-5xl items-end justify-center px-6">
            <div className="[perspective:1100px]">
              <div
                ref={portraitWrapRef}
                className="photo-hero-gpu-layer relative mx-auto aspect-[600/768] w-[370px] [transform-style:preserve-3d] lg:w-[430px] xl:w-[470px]"
              >
                <picture>
                  <source srcSet={PROFILE_PORTRAIT_IMAGE} type="image/webp" />
                  <img
                    src="/me.png"
                    alt={cvData.name}
                    width={600}
                    height={768}
                    loading="eager"
                    decoding="sync"
                    fetchPriority="high"
                    onLoad={refreshScrollTriggers}
                    className="h-full w-full object-contain object-bottom brightness-100 contrast-105 [mask-image:radial-gradient(ellipse_92%_90%_at_50%_42%,black_62%,transparent_100%)] drop-shadow-[0_24px_45px_rgba(20,20,20,0.2)]"
                  />
                </picture>
              </div>
            </div>
          </div>
        </div>

        {/* Smooth dark bottom dissolve + Large Name, Title & Buttons (z-30) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-48 bg-gradient-to-t from-bg via-bg/85 to-transparent"
        />

        <div
          ref={desktopBioRef}
          className="relative z-30 mx-auto -mt-12 w-full max-w-5xl px-6 lg:-mt-16"
        >
          <HeroBio variant="desktop" />
        </div>
      </div>

      {/* ==================== COMPACT MOBILE VERSION ==================== */}
      <div
        ref={mobileStageRef}
        className="relative flex flex-col items-center pt-4 pb-10 md:hidden"
      >
        {/* Soft warm backdrop centered on the portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_32%,rgba(214,209,199,0.5)_0%,rgba(244,241,234,0.28)_44%,rgba(239,236,230,0)_74%)]"
        />

        {/* Portrait stage with scrolling text anchored directly behind neck/shoulders */}
        <div className="relative flex w-full items-end justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[62%] right-0 left-0 z-0 -translate-y-1/2 overflow-hidden select-none"
          >
            <div
              ref={mobileMarqueeRef}
              className="photo-hero-gpu-layer flex w-max whitespace-nowrap text-6xl font-bold leading-none tracking-tight text-text/90 uppercase"
            >
              <span>{MARQUEE_TEXT}</span>
              <span>{MARQUEE_TEXT}</span>
            </div>
          </div>

          <div className="pointer-events-none relative z-10 mx-auto flex items-end justify-center px-6">
            <div
              ref={mobilePortraitRef}
              className="photo-hero-gpu-layer relative aspect-[600/768] w-[76vw] max-w-[320px]"
            >
              <picture>
                <source srcSet={PROFILE_PORTRAIT_IMAGE} type="image/webp" />
                <img
                  src="/me.png"
                  alt={cvData.name}
                  width={600}
                  height={768}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  onLoad={refreshScrollTriggers}
                  className="h-full w-full object-contain object-bottom brightness-100 contrast-105 [mask-image:radial-gradient(ellipse_90%_88%_at_50%_42%,black_60%,transparent_100%)] drop-shadow-[0_16px_32px_rgba(20,20,20,0.2)]"
                />
              </picture>
            </div>
          </div>
        </div>

        {/* Bottom dissolve + Name, Title & Buttons */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-44 bg-gradient-to-t from-bg via-bg/90 to-transparent"
        />

        <div
          ref={mobileBioRef}
          className="relative z-30 mx-auto -mt-12 w-full max-w-xl px-6"
        >
          <HeroBio variant="mobile" />
        </div>
      </div>
    </section>
  );
}
