import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cvData } from '../data/cv';
import { toExternalUrl } from '../utils/links';
import { prefersReducedMotion } from '../utils/motion';
import { scrollToSection, siteNavLinks } from '../utils/navigation';
import { useSiteMotion } from '../utils/useSiteMotion';

gsap.registerPlugin(ScrollTrigger);

const footerNavIds = new Set(['home', 'about', 'projects', 'contact']);

export function Footer() {
  const { scrollTo } = useSiteMotion();
  const footerRef = useRef<HTMLElement>(null);
  const stage2BackgroundRef = useRef<HTMLDivElement>(null);
  const stage3BackgroundRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const underlineRef = useRef<HTMLSpanElement>(null);
  const footerLinksRef = useRef<HTMLElement>(null);
  const nameRef = useRef<SVGSVGElement>(null);
  const floatingCardRef = useRef<HTMLElement>(null);
  const cardFaceRef = useRef<HTMLDivElement>(null);

  const nextSteps = [
    {
      label: 'SAY HELLO',
      text: 'Send me an email',
      href: `mailto:${cvData.email}`,
      external: false,
    },
    {
      label: 'EXTRA STEP',
      text: 'Check my LinkedIn',
      href: toExternalUrl(cvData.linkedin),
      external: true,
    },
    {
      label: 'NEXT STEP',
      text: 'See my GitHub',
      href: toExternalUrl(cvData.github),
      external: true,
    },
  ];

  const footerNavLinks = siteNavLinks.filter(({ id }) => footerNavIds.has(id));
  const socialLinks = [
    {
      label: cvData.email.toUpperCase(),
      href: `mailto:${cvData.email}`,
      external: false,
    },
    {
      label: 'GitHub',
      href: toExternalUrl(cvData.github),
      external: true,
    },
    {
      label: 'LinkedIn',
      href: toExternalUrl(cvData.linkedin),
      external: true,
    },
  ];

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const cardFace = cardFaceRef.current;
    if (prefersReducedMotion()) return;

    const styles = getComputedStyle(footer);
    const stage2Text = styles.getPropertyValue('--footer-stage-2-text').trim();
    const stage3Text = styles.getPropertyValue('--footer-stage-3-text').trim();
    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches;
    const hoverAnimations = new Map<HTMLElement, gsap.core.Tween>();

    function animateHover(element: HTMLElement, vars: gsap.TweenVars) {
      hoverAnimations.get(element)?.kill();
      hoverAnimations.set(
        element,
        gsap.to(element, { ...vars, overwrite: 'auto' }),
      );
    }

    const ctx = gsap.context(() => {
      gsap.set(footer, {
        '--footer-current-text': styles
          .getPropertyValue('--footer-stage-1-text')
          .trim(),
      });

      const scrollTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: footer,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      scrollTimeline
        .fromTo(
          stage2BackgroundRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.5, ease: 'none' },
          0,
        )
        .fromTo(
          footer,
          { '--footer-current-text': styles
            .getPropertyValue('--footer-stage-1-text')
            .trim() },
          { '--footer-current-text': stage2Text, duration: 0.5, ease: 'none' },
          0,
        )
        .fromTo(
          stage3BackgroundRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.5, ease: 'none' },
          0.5,
        )
        .to(
          footer,
          { '--footer-current-text': stage3Text, duration: 0.5, ease: 'none' },
          0.5,
        );

      if (finePointer) {
        if (headlineRef.current) {
          scrollTimeline.fromTo(
            headlineRef.current,
            { y: 90, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.45, ease: 'none' },
            0,
          );
        }

        if (underlineRef.current) {
          scrollTimeline.fromTo(
            underlineRef.current,
            { scaleX: 0 },
            { scaleX: 1, duration: 0.34, ease: 'none' },
            0.16,
          );
        }

        if (footerLinksRef.current) {
          scrollTimeline.fromTo(
            footerLinksRef.current,
            { y: 36, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.34, ease: 'none' },
            0.42,
          );
        }

        if (nameRef.current) {
          scrollTimeline.fromTo(
            nameRef.current,
            { yPercent: 70, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.35, ease: 'none' },
            0.65,
          );
        }

        if (floatingCardRef.current) {
          gsap.to(floatingCardRef.current, {
            y: -6,
            rotation: -1,
            duration: 2.4,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          });
        }
      }
    }, footerRef);

    const handleLinkPointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      animateHover(event.currentTarget as HTMLElement, {
        scaleX: 1.06,
        scaleY: 1.06,
        rotation: 4,
        y: -1,
        duration: 0.42,
        ease: 'back.out(2.5)',
      });
    };

    const handleLinkPointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      animateHover(event.currentTarget as HTMLElement, {
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        y: 0,
        duration: 0.42,
        ease: 'elastic.out(1, 0.65)',
      });
    };

    const handleCardPointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !cardFace) return;
      animateHover(cardFace, {
        scaleX: 1.035,
        scaleY: 1.035,
        rotation: -2,
        duration: 0.35,
        ease: 'back.out(2)',
      });
    };

    const handleCardPointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !cardFace) return;
      animateHover(cardFace, {
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        duration: 0.4,
        ease: 'power2.out',
      });
    };

    const links = Array.from(footer.querySelectorAll<HTMLAnchorElement>('a'));

    if (finePointer) {
      links.forEach((link) => {
        link.addEventListener('pointerenter', handleLinkPointerEnter);
        link.addEventListener('pointerleave', handleLinkPointerLeave);
      });
      cardFace?.addEventListener(
        'pointerenter',
        handleCardPointerEnter,
      );
      cardFace?.addEventListener(
        'pointerleave',
        handleCardPointerLeave,
      );
    }

    return () => {
      ctx.revert();
      links.forEach((link) => {
        link.removeEventListener('pointerenter', handleLinkPointerEnter);
        link.removeEventListener('pointerleave', handleLinkPointerLeave);
      });
      cardFace?.removeEventListener(
        'pointerenter',
        handleCardPointerEnter,
      );
      cardFace?.removeEventListener(
        'pointerleave',
        handleCardPointerLeave,
      );
      hoverAnimations.forEach((animation) => animation.kill());
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      id="contact"
      data-theme="dark"
      className="footer-color-scroll footer-custom-cursor-zone relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      <div
        ref={stage2BackgroundRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-0"
        style={{ backgroundColor: 'var(--footer-stage-2-background)' }}
      />
      <div
        ref={stage3BackgroundRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-0"
        style={{ backgroundColor: 'var(--footer-stage-3-background)' }}
      />
      <div className="relative z-10 mx-auto flex w-full max-w-[1800px] flex-1 flex-col px-5 pt-6 sm:px-8 sm:pt-10 lg:px-12">
        <section aria-labelledby="next-steps-heading">
          <h2
            id="next-steps-heading"
            className="font-footer-mono text-[10px] font-bold uppercase tracking-[0.18em] sm:text-xs"
          >
            Next steps
          </h2>
          <ul className="mt-3 border-y border-dotted border-current/50">
            {nextSteps.map((step, index) => (
              <li
                key={step.label}
                className={`flex flex-col gap-1.5 py-3 font-footer-mono text-[10px] font-bold uppercase tracking-[0.1em] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-3.5 sm:text-xs ${
                  index < nextSteps.length - 1
                    ? 'border-b border-dotted border-current/50'
                    : ''
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 bg-current"
                  />
                  {step.label}
                </span>
                <a
                  href={step.href}
                  target={step.external ? '_blank' : undefined}
                  rel={step.external ? 'noopener noreferrer' : undefined}
                  className="inline-flex min-h-8 items-center self-end underline decoration-1 underline-offset-4 sm:self-auto"
                >
                  {step.text}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <h1
          ref={headlineRef}
          className="mt-10 font-display text-[clamp(1.65rem,10vw,12rem)] leading-[0.91] tracking-[-0.025em] sm:mt-14"
        >
          <span className="block whitespace-nowrap">YOU REACHED THE END.</span>
          <span className="mt-1 block whitespace-nowrap">
            <span className="relative inline-block">
              LET&apos;S WORK TOGETHER.
              <span
                ref={underlineRef}
                aria-hidden="true"
                className="absolute -bottom-[0.11em] left-0 h-[0.075em] w-full origin-left bg-current"
              />
            </span>
          </span>
        </h1>

        <nav
          ref={footerLinksRef}
          aria-label="Footer"
          className="mt-10 flex flex-col gap-4 border-t border-current/40 pt-4 font-footer-mono text-[10px] font-bold uppercase tracking-[0.08em] sm:mt-14 sm:flex-row sm:items-center sm:justify-between sm:text-xs"
        >
          <ul className="flex flex-wrap items-center gap-x-2 gap-y-2">
            {footerNavLinks.map((link, index) => (
              <li key={link.id} className="inline-flex items-center gap-2">
                <a
                  href={`#${link.id}`}
                  onClick={(event) =>
                    scrollToSection(event, link.id, scrollTo)
                  }
                  className="inline-flex min-h-8 items-center underline-offset-4 hover:underline"
                >
                  {link.label}
                </a>
                {index < footerNavLinks.length - 1 && (
                  <span aria-hidden="true">·</span>
                )}
              </li>
            ))}
          </ul>

          <ul className="flex flex-wrap items-center gap-x-2 gap-y-2 sm:justify-end">
            {socialLinks.map((link, index) => (
              <li key={link.label} className="inline-flex items-center gap-2">
                <a
                  href={link.href}
                  target={link.external ? '_blank' : undefined}
                  rel={link.external ? 'noopener noreferrer' : undefined}
                  className="inline-flex min-h-8 items-center underline-offset-4 hover:underline"
                >
                  {link.label}
                </a>
                {index < socialLinks.length - 1 && (
                  <span aria-hidden="true">·</span>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div
          aria-hidden="true"
          className="mt-auto h-[clamp(6.75rem,19vw,18rem)] shrink-0"
        />
      </div>

      <div
        aria-hidden="true"
        className="footer-name-window pointer-events-none absolute inset-x-0 bottom-0 h-[clamp(6.75rem,19vw,18rem)] overflow-hidden"
      >
        <svg
          ref={nameRef}
          viewBox="0 0 1200 260"
          preserveAspectRatio="none"
          className="absolute bottom-[-42%] left-0 h-[142%] w-full"
        >
          <text
            x="0"
            y="255"
            textLength="1200"
            lengthAdjust="spacingAndGlyphs"
            fontFamily="Anton, sans-serif"
            fontSize="300"
            fill="currentColor"
          >
            DANIYAL
          </text>
        </svg>
      </div>

      <aside
        ref={floatingCardRef}
        className="absolute right-[-0.65rem] bottom-[-0.8rem] z-20 will-change-transform sm:right-[-0.5rem]"
      >
        <div
          ref={cardFaceRef}
          className="rotate-[-6deg] bg-[var(--footer-stage-3-text)] px-4 py-3 font-footer-mono text-[10px] font-bold leading-relaxed text-[var(--footer-stage-3-background)] shadow-lg sm:px-6 sm:py-4 sm:text-xs"
        >
          <p>{cvData.name}</p>
          <p>Open to work · {cvData.location}</p>
        </div>
      </aside>
    </footer>
  );
}
