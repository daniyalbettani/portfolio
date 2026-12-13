import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { cvData } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { useMagnetic } from '../utils/useMagnetic';
import { AnimatedHeadline } from './AnimatedHeadline';

interface OpeningSectionProps {
  onTalk: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  onEntranceComplete: () => void;
  menuOpen: boolean;
  pointerEffectsEnabled: boolean;
}

export function OpeningSection({
  onTalk,
  onEntranceComplete,
  menuOpen,
  pointerEffectsEnabled,
}: OpeningSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLParagraphElement>(null);
  const talkButtonRef = useRef<HTMLAnchorElement>(null);
  const talkLabelTrackRef = useRef<HTMLSpanElement>(null);
  useMagnetic(nameRef, true, {
    radius: 120,
    strength: 0.16,
    maxOffset: 16,
    duration: 0.55,
  });
  useMagnetic(talkButtonRef);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let entranceStarted = false;
    let safetyTimer = 0;
    let entranceTimeline: gsap.core.Timeline | null = null;
    let entranceTargets: HTMLElement[] = [];
    const animatedSelector =
      '.hero-line, .hero-line-content, .hero-name, .menu-pill, .lets-talk';

    const runEntrance = () => {
      if (entranceStarted) return;
      entranceStarted = true;

      const name = section.querySelector<HTMLElement>('.hero-name');
      const menu = document.querySelector<HTMLElement>('.menu-pill');
      const talk = section.querySelector<HTMLElement>('.lets-talk');
      const lineContents = Array.from(
        section.querySelectorAll<HTMLElement>('.hero-line-content'),
      );
      const targets = [name, menu, talk, ...lineContents].filter(
        (element): element is HTMLElement => element !== null,
      );
      entranceTargets = targets;
      const reducedMotion = prefersReducedMotion();

      if (!name || !menu || !talk || lineContents.length !== 3) {
        gsap.set(animatedSelector, {
          clearProps: 'opacity,visibility,transform',
        });
        onEntranceComplete();
        return;
      }

      if (reducedMotion) {
        gsap.set(targets, {
          clearProps: 'opacity,visibility,transform',
        });
        onEntranceComplete();
      } else {
        gsap.set(name, { y: 8, opacity: 0.7 });
        gsap.set([menu, talk], { scale: 0.94, opacity: 0.8 });
        gsap.set(lineContents, { yPercent: 32, opacity: 0.72 });
        entranceTimeline?.kill();
        entranceTimeline = gsap.timeline({
          paused: true,
          onComplete: () => {
            if (safetyTimer) window.clearTimeout(safetyTimer);
            safetyTimer = 0;
            onEntranceComplete();
          },
        });
        entranceTimeline.fromTo(
          name,
          { y: 8, opacity: 0.7, immediateRender: false },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'power1.out',
            clearProps: 'transform,opacity',
          },
          0,
        );
        entranceTimeline.fromTo(
          [menu, talk],
          { scale: 0.94, opacity: 0.8, immediateRender: false },
          {
            scale: 1,
            opacity: 1,
            duration: 0.6,
            ease: 'power1.out',
            stagger: 0.1,
            clearProps: 'transform,opacity',
          },
          0.1,
        );
        entranceTimeline.fromTo(
          lineContents,
          { yPercent: 24, opacity: 0.72, immediateRender: false },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            stagger: 0.1,
            clearProps: 'transform',
          },
          0.15,
        );
        entranceTimeline.play(0);
      }

      if (!reducedMotion) {
        safetyTimer = window.setTimeout(() => {
          gsap.set(animatedSelector, {
            clearProps: 'opacity,visibility,transform',
          });
          safetyTimer = 0;
        }, 3000);
      }
    };

    const handleLoaderDone = () => runEntrance();
    window.addEventListener('loader:done', handleLoaderDone);
    if (!document.documentElement.classList.contains('is-loading')) {
      runEntrance();
    }

    return () => {
      window.removeEventListener('loader:done', handleLoaderDone);
      if (safetyTimer) window.clearTimeout(safetyTimer);
      entranceTimeline?.kill();
      if (entranceTargets.length > 0) {
        gsap.killTweensOf(entranceTargets);
        gsap.set(entranceTargets, {
          clearProps: 'opacity,visibility,transform',
        });
      }
    };
  }, [onEntranceComplete]);

  const animateTalkLabel = (hovered: boolean) => {
    const labelTrack = talkLabelTrackRef.current;
    if (!labelTrack) return;

    const reducedMotion = prefersReducedMotion();
    gsap.to(labelTrack, {
      yPercent: hovered && !reducedMotion ? -50 : 0,
      duration: reducedMotion ? 0 : 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      data-theme="light"
      className="opening-screen relative h-[100svh] min-h-[100svh] max-h-[100svh] overflow-hidden bg-[#EFECE6] text-[#141414]"
    >
      <p
        ref={nameRef}
        className="hero-name absolute top-6 left-6 text-lg font-medium sm:top-7 sm:left-14"
      >
        {cvData.opening.name}
      </p>

      <AnimatedHeadline
        lines={cvData.opening.headlineLines}
        menuOpen={menuOpen}
        pointerEffectsEnabled={pointerEffectsEnabled}
      />

      <a
        ref={talkButtonRef}
        href="#contact"
        aria-label={cvData.opening.talkLabel}
        onClick={onTalk}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') animateTalkLabel(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') animateTalkLabel(false);
        }}
        onFocus={() => animateTalkLabel(true)}
        onBlur={() => animateTalkLabel(false)}
        data-theme="light"
        className="lets-talk action-pill action-pill-talk absolute bottom-6 left-6 md:left-14"
      >
        <span className="action-pill-label-window" aria-hidden="true">
          <span ref={talkLabelTrackRef} className="action-pill-label-track">
            <span>{cvData.opening.talkLabel}</span>
            <span>{cvData.opening.talkLabel}</span>
          </span>
        </span>
        <span className="action-pill-icon" aria-hidden="true">
          <svg
            className="talk-arrow"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M3 11 11 3M4 3h7v7"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </a>
    </section>
  );
}
