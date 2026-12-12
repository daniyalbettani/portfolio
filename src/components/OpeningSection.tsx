import { useRef } from 'react';
import gsap from 'gsap';
import { cvData } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { useMagnetic } from '../utils/useMagnetic';
import { AnimatedHeadline } from './AnimatedHeadline';

interface OpeningSectionProps {
  onTalk: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  menuOpen: boolean;
  animationsEnabled: boolean;
  loaderActive: boolean;
}

export function OpeningSection({
  onTalk,
  menuOpen,
  animationsEnabled,
  loaderActive,
}: OpeningSectionProps) {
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
      id="home"
      data-theme="light"
      className="opening-screen relative h-[100svh] min-h-[100svh] max-h-[100svh] bg-[#EDE8DF] text-[#161513]"
    >
      <p
        ref={nameRef}
        data-loader-name
        style={loaderActive ? { opacity: 0 } : undefined}
        className="absolute top-6 left-6 text-lg font-medium sm:top-7 sm:left-14"
      >
        {cvData.opening.name}
      </p>

      <AnimatedHeadline
        lines={cvData.opening.headlineLines}
        menuOpen={menuOpen}
        animationsEnabled={animationsEnabled}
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
        data-loader-talk
        style={
          loaderActive
            ? {
                opacity: 0,
                transform: 'scale(0.8)',
                transformOrigin: 'left bottom',
              }
            : undefined
        }
        className="action-pill action-pill-talk absolute bottom-6 left-6 md:left-14"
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
