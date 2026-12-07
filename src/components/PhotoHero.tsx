import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight } from 'lucide-react';
import { cvData } from '../data/cv';
import { toExternalUrl } from '../utils/links';
import { prefersReducedMotion } from '../utils/motion';
import { GitHubIcon } from './SocialIcons';

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_TEXT = `${cvData.name.toUpperCase()} • ${cvData.title.toUpperCase()} • `;

interface HeroBioProps {
  variant: 'desktop' | 'mobile';
}

function HeroBio({ variant }: HeroBioProps) {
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
        <h1
          className={`${animClass} font-bold leading-none tracking-tight text-text ${
            isDesktop
              ? 'text-5xl lg:text-7xl xl:text-[5.25rem]'
              : 'text-4xl sm:text-5xl'
          }`}
        >
          {cvData.name}
          <span className="text-accent">.</span>
        </h1>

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
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-bg transition-opacity hover:opacity-90"
        >
          View Projects
          <ArrowDownRight className="h-4 w-4" />
        </a>

        <a
          href={toExternalUrl(cvData.github)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface/90 px-5 py-2.5 text-sm font-medium text-text backdrop-blur-sm transition-colors hover:border-accent hover:text-accent"
        >
          <GitHubIcon className="h-4 w-4" />
          GitHub
        </a>
      </div>
    </div>
  );
}

export function PhotoHero() {
  const rootRef = useRef<HTMLElement>(null);
  const desktopStageRef = useRef<HTMLDivElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const mobileStageRef = useRef<HTMLDivElement>(null);
  const mobilePortraitRef = useRef<HTMLDivElement>(null);
  const mobileMarqueeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    // Desktop: big cutout portrait, giant marquee behind, subtle mouse tilt & scroll parallax
    mm.add('(min-width: 768px)', () => {
      const ctx = gsap.context(() => {
        gsap.from(portraitWrapRef.current, {
          y: 28,
          scale: 0.96,
          opacity: 0,
          duration: 0.95,
          ease: 'power3.out',
          clearProps: 'opacity,scale,y',
        });

        gsap.from('.photo-hero-enter', {
          y: 24,
          opacity: 0,
          duration: 0.8,
          stagger: 0.08,
          delay: 0.15,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        // Giant scrolling background text behind the portrait
        if (marqueeTrackRef.current) {
          gsap.to(marqueeTrackRef.current, {
            xPercent: -50,
            duration: 24,
            ease: 'none',
            repeat: -1,
            force3D: true,
          });
        }

        if (portraitWrapRef.current && desktopStageRef.current) {
          gsap.to(portraitWrapRef.current, {
            y: 30,
            ease: 'none',
            scrollTrigger: {
              trigger: desktopStageRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8,
            },
          });
        }
      }, rootRef);

      const stage = desktopStageRef.current;
      const portrait = portraitWrapRef.current;
      if (!stage || !portrait) {
        return () => ctx.revert();
      }

      gsap.set(portrait, { transformPerspective: 1000 });

      const portraitX = gsap.quickTo(portrait, 'x', {
        duration: 0.6,
        ease: 'power3.out',
      });
      const portraitRotateY = gsap.quickTo(portrait, 'rotationY', {
        duration: 0.6,
        ease: 'power3.out',
      });
      const portraitRotateX = gsap.quickTo(portrait, 'rotationX', {
        duration: 0.6,
        ease: 'power3.out',
      });

      const handlePointerMove = (e: PointerEvent) => {
        const rect = stage.getBoundingClientRect();
        const normX = (e.clientX - rect.left) / rect.width - 0.5;
        const normY = (e.clientY - rect.top) / rect.height - 0.5;

        portraitX(normX * 12);
        portraitRotateY(normX * 6);
        portraitRotateX(-normY * 4);
      };

      const handlePointerLeave = () => {
        portraitX(0);
        portraitRotateY(0);
        portraitRotateX(0);
      };

      stage.addEventListener('pointermove', handlePointerMove);
      stage.addEventListener('pointerleave', handlePointerLeave);

      return () => {
        stage.removeEventListener('pointermove', handlePointerMove);
        stage.removeEventListener('pointerleave', handlePointerLeave);
        ctx.revert();
      };
    });

    // Mobile: simpler layout (no mouse 3D tilt), keeping giant marquee behind portrait & smooth scroll motion
    mm.add('(max-width: 767px)', () => {
      const ctx = gsap.context(() => {
        gsap.from(mobilePortraitRef.current, {
          y: 20,
          scale: 0.96,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'opacity,scale,y',
        });

        gsap.from('.mobile-hero-enter', {
          y: 16,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          delay: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });

        if (mobileMarqueeRef.current) {
          gsap.to(mobileMarqueeRef.current, {
            xPercent: -50,
            duration: 20,
            ease: 'none',
            repeat: -1,
            force3D: true,
          });
        }

        if (mobilePortraitRef.current && mobileStageRef.current) {
          gsap.to(mobilePortraitRef.current, {
            y: 18,
            ease: 'none',
            scrollTrigger: {
              trigger: mobileStageRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        }
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="home"
      ref={rootRef}
      className="relative overflow-hidden border-b border-border bg-bg"
    >
      {/* ==================== DESKTOP VERSION ==================== */}
      <div
        ref={desktopStageRef}
        className="relative hidden min-h-[calc(100svh-4rem)] flex-col justify-end md:flex"
      >
        {/* Studio radial emerald backdrop glow behind portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(16,185,129,0.28)_0%,rgba(16,185,129,0.08)_42%,rgba(13,13,13,0)_72%)]"
        />

        {/* Giant white scrolling text passing BEHIND the cutout portrait (z-0) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[44%] right-0 left-0 z-0 -translate-y-1/2 overflow-hidden select-none"
        >
          <div
            ref={marqueeTrackRef}
            className="flex w-max whitespace-nowrap text-[7.5rem] font-bold leading-none tracking-tight text-text/90 uppercase lg:text-[10.5rem] xl:text-[12.5rem]"
          >
            <span>{MARQUEE_TEXT}</span>
            <span>{MARQUEE_TEXT}</span>
          </div>
        </div>

        {/* Big Centered Cutout Portrait (z-10) */}
        <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-end justify-center px-6 pt-6">
          <div className="[perspective:1100px]">
            <div
              ref={portraitWrapRef}
              className="relative mx-auto aspect-[600/768] w-[370px] [transform-style:preserve-3d] lg:w-[440px] xl:w-[490px]"
            >
              <picture>
                <source srcSet="/me.webp" type="image/webp" />
                <img
                  src="/me.png"
                  alt={cvData.name}
                  width={600}
                  height={768}
                  decoding="async"
                  className="h-full w-full object-contain object-bottom brightness-95 contrast-105 drop-shadow-[0_24px_45px_rgba(0,0,0,0.85)]"
                />
              </picture>
            </div>
          </div>
        </div>

        {/* Smooth dark bottom dissolve + Large Name, Title & Buttons (z-30) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-56 bg-gradient-to-t from-bg via-bg/85 to-transparent"
        />

        <div className="relative z-30 mx-auto -mt-12 w-full max-w-5xl px-6 pb-8 lg:-mt-16">
          <HeroBio variant="desktop" />
        </div>
      </div>

      {/* ==================== SIMPLER MOBILE VERSION ==================== */}
      <div
        ref={mobileStageRef}
        className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-end pt-6 pb-10 md:hidden"
      >
        {/* Subtle emerald backdrop glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(16,185,129,0.24)_0%,rgba(16,185,129,0.06)_45%,rgba(13,13,13,0)_75%)]"
        />

        {/* Scrolling background text behind the mobile portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[38%] right-0 left-0 z-0 -translate-y-1/2 overflow-hidden select-none"
        >
          <div
            ref={mobileMarqueeRef}
            className="flex w-max whitespace-nowrap text-6xl font-bold leading-none tracking-tight text-text/85 uppercase"
          >
            <span>{MARQUEE_TEXT}</span>
            <span>{MARQUEE_TEXT}</span>
          </div>
        </div>

        {/* Cutout portrait (z-10) */}
        <div className="pointer-events-none relative z-10 mx-auto flex flex-1 items-end justify-center px-6">
          <div
            ref={mobilePortraitRef}
            className="relative w-64 aspect-[600/768] sm:w-72"
          >
            <picture>
              <source srcSet="/me.webp" type="image/webp" />
              <img
                src="/me.png"
                alt={cvData.name}
                width={600}
                height={768}
                decoding="async"
                className="h-full w-full object-contain object-bottom brightness-95 contrast-105 drop-shadow-[0_16px_32px_rgba(0,0,0,0.85)]"
              />
            </picture>
          </div>
        </div>

        {/* Bottom dissolve + Name, Title & Buttons */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-44 bg-gradient-to-t from-bg via-bg/85 to-transparent"
        />

        <div className="relative z-30 mx-auto -mt-8 w-full max-w-xl px-6">
          <HeroBio variant="mobile" />
        </div>
      </div>
    </section>
  );
}
