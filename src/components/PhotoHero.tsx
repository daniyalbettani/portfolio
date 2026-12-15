import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { cvData } from '../data/cv';
import { toExternalUrl } from '../utils/links';
import { prefersReducedMotion } from '../utils/motion';
import { useMagnetic } from '../utils/useMagnetic';
import { useSiteMotion } from '../utils/useSiteMotion';

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_TEXT = `${cvData.name.toUpperCase()} — FULL STACK ENGINEER — `;
const PROFILE_PORTRAIT_IMAGE = '/profile.webp';

function refreshScrollTriggers() {
  ScrollTrigger.refresh();
}

interface PhotoHeroProps {
  animationsEnabled: boolean;
}

export function PhotoHero({ animationsEnabled }: PhotoHeroProps) {
  const { scrollTo } = useSiteMotion();
  const rootRef = useRef<HTMLElement>(null);
  const portraitFrameRef = useRef<HTMLDivElement>(null);
  const portraitImageRef = useRef<HTMLImageElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bentoRef = useRef<HTMLDivElement>(null);
  const projectsButtonRef = useRef<HTMLAnchorElement>(null);

  useMagnetic(projectsButtonRef, animationsEnabled, {
    maxOffset: 5,
    duration: 0.4,
  });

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

    const ctx = gsap.context(() => {
      const root = rootRef.current;
      const frame = portraitFrameRef.current;
      const marquee = marqueeTrackRef.current;
      const headline = headlineRef.current;
      const bento = bentoRef.current;

      if (!root || !frame || !marquee || !headline || !bento) return;

      const headlineLines = Array.from(
        headline.querySelectorAll<HTMLElement>('[data-headline-line]'),
      );
      const bentoCards = Array.from(bento.children);
      const entranceTargets = [frame, ...headlineLines, ...bentoCards];

      gsap.fromTo(
        entranceTargets,
        { y: 24, opacity: 0, immediateRender: false },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: root,
            start: 'top 80%',
            once: true,
          },
        },
      );

      gsap.to(marquee, {
        xPercent: -50,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [animationsEnabled]);

  return (
    <section
      data-theme="light"
      ref={rootRef}
      id="about"
      className="relative isolate overflow-clip border-y border-[#141414]/[0.12] bg-bg"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_44%,rgba(214,209,199,0.34)_0%,rgba(244,241,234,0.12)_44%,rgba(239,236,230,0)_76%)]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-0 -translate-y-1/2 overflow-clip select-none"
      >
        <div
          ref={marqueeTrackRef}
          className="photo-hero-gpu-layer flex w-max whitespace-nowrap font-sans text-[5.5rem] font-bold leading-none tracking-tighter text-[#141414]/[0.035] uppercase md:text-[8.5rem]"
        >
          <span>{MARQUEE_TEXT}</span>
          <span>{MARQUEE_TEXT}</span>
        </div>
      </div>

      <div className="relative z-10 mx-auto grid max-w-[1220px] grid-cols-1 items-center gap-12 px-6 py-24 md:px-12 md:py-32 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="mb-3 flex justify-between text-[11px] font-mono uppercase tracking-[0.18em] text-[#6E6A63]">
            <span>FIG. 01 / PROFILE</span>
            <span>LAHORE, PK</span>
          </div>

          <div
            ref={portraitFrameRef}
            className="group relative aspect-[4/5] w-full max-w-[380px] overflow-hidden rounded-2xl border border-[#141414]/15 bg-[#E5E0D8] shadow-[0_24px_60px_rgba(20,20,20,0.10)]"
          >
            <img
              ref={portraitImageRef}
              src={PROFILE_PORTRAIT_IMAGE}
              alt={cvData.name}
              width={864}
              height={1152}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              onLoad={refreshScrollTriggers}
              className="block h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />

            <span
              aria-hidden="true"
              className="absolute top-3 left-3 font-mono text-[10px] text-[#141414]/40"
            >
              +
            </span>
            <span
              aria-hidden="true"
              className="absolute top-3 right-3 font-mono text-[10px] text-[#141414]/40"
            >
              +
            </span>

            <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-[#141414]/90 px-3.5 py-1.5 text-xs tracking-wide text-[#EFECE6] backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-2 w-2 animate-pulse rounded-full bg-emerald-400"
              />
              Open to Opportunities
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-7">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#6E6A63]">
            01 / About Me
          </p>

          <h2
            ref={headlineRef}
            className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#141414] sm:text-5xl md:text-[3.5rem]"
          >
            <span className="block" data-headline-line>
              Engineering resilient
            </span>
            <span className="block" data-headline-line>
              full-stack systems &amp;
            </span>
            <span className="block" data-headline-line>
              AI-driven web experiences.
            </span>
          </h2>

          <p className="mt-6 max-w-2xl text-base leading-[1.75] text-[#33312E] md:text-[17px]">
            I’m Daniyal Aziz, a Software Engineer specializing in end-to-end web
            architecture—from clean, responsive React &amp; TypeScript interfaces
            to production-grade Node.js, Express, and MongoDB backends integrated
            with generative AI.
          </p>

          <div
            ref={bentoRef}
            className="mt-8 grid grid-cols-1 gap-3.5 border-t border-[#141414]/[0.12] pt-8 sm:grid-cols-3"
          >
            <div className="group rounded-xl border border-[#141414]/[0.12] bg-[#F6F4EF]/70 p-4 transition-colors duration-300 hover:bg-[#141414] hover:text-[#EFECE6]">
              <p className="text-[10px] font-mono tracking-widest text-[#6E6A63] transition-colors duration-300 group-hover:text-[#A8A49D]">
                DEPLOYED WORK
              </p>
              <p className="mt-1 text-sm font-semibold text-[#141414] transition-colors duration-300 group-hover:text-[#EFECE6]">
                VoiceBite AI &amp; SaaS
              </p>
            </div>

            <div className="group rounded-xl border border-[#141414]/[0.12] bg-[#F6F4EF]/70 p-4 transition-colors duration-300 hover:bg-[#141414] hover:text-[#EFECE6]">
              <p className="text-[10px] font-mono tracking-widest text-[#6E6A63] transition-colors duration-300 group-hover:text-[#A8A49D]">
                CORE STACK
              </p>
              <p className="mt-1 text-sm font-semibold text-[#141414] transition-colors duration-300 group-hover:text-[#EFECE6]">
                React · Node · TS · Mongo
              </p>
            </div>

            <div className="group rounded-xl border border-[#141414]/[0.12] bg-[#F6F4EF]/70 p-4 transition-colors duration-300 hover:bg-[#141414] hover:text-[#EFECE6]">
              <p className="text-[10px] font-mono tracking-widest text-[#6E6A63] transition-colors duration-300 group-hover:text-[#A8A49D]">
                FOCUS
              </p>
              <p className="mt-1 text-sm font-semibold text-[#141414] transition-colors duration-300 group-hover:text-[#EFECE6]">
                Clean Architecture &amp; UI
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              ref={projectsButtonRef}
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
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#141414] px-7 py-3.5 text-sm font-medium text-[#EFECE6] transition-transform hover:scale-[1.02]"
            >
              View Selected Work
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>

            <a
              href={toExternalUrl(cvData.github)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#141414]/30 px-7 py-3.5 text-sm font-medium text-[#141414] transition-colors hover:bg-[#141414] hover:text-[#EFECE6]"
            >
              GitHub Profile
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>

            <a
              href={`mailto:${cvData.email}`}
              className="group relative px-1 py-1 text-sm font-medium text-[#141414]"
            >
              Let&apos;s Connect →
              <span className="absolute right-0 bottom-0 left-0 h-px w-0 bg-current transition-[width] duration-300 group-hover:w-full" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
