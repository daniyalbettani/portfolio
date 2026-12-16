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
  const coralBackgroundRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const headlineMeasureRef = useRef<HTMLSpanElement>(null);
  const underlineRef = useRef<HTMLSpanElement>(null);
  const footerLinksRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const nameMeasureRef = useRef<HTMLSpanElement>(null);
  const floatingCardRef = useRef<HTMLDivElement>(null);
  const cardFaceRef = useRef<HTMLDivElement>(null);

  const nextSteps = [
    {
      label: 'EMAIL',
      text: 'SEND ME A MESSAGE',
      href: `mailto:${cvData.email}`,
      external: false,
    },
    {
      label: 'LINKEDIN',
      text: 'CONNECT WITH ME',
      href: toExternalUrl(cvData.linkedin),
      external: true,
    },
    {
      label: 'GITHUB',
      text: 'SEE MY CODE',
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
    const headline = headlineRef.current;
    const headlineMeasure = headlineMeasureRef.current;
    const name = nameRef.current;
    const nameMeasure = nameMeasureRef.current;
    if (!headline || !headlineMeasure || !name || !nameMeasure) return;

    let disposed = false;
    let resizeTimer = 0;

    const fitText = (
      element: HTMLElement,
      measure: HTMLElement,
      availableWidth: number,
      candidates: string[],
    ) => {
      if (availableWidth <= 0) return;

      measure.style.fontSize = '100px';
      let measuredWidth = 0;
      candidates.forEach((candidate) => {
        measure.textContent = candidate;
        measuredWidth = Math.max(
          measuredWidth,
          measure.getBoundingClientRect().width,
        );
      });
      if (measuredWidth <= 0) return;

      let fontSize = (availableWidth / measuredWidth) * 100;
      element.style.fontSize = `${fontSize}px`;
      while (element.scrollWidth > availableWidth && fontSize > 1) {
        fontSize -= 1;
        element.style.fontSize = `${fontSize}px`;
      }
      element.style.fontSize = `${fontSize * 0.98}px`;
    };

    const fitFooterText = () => {
      if (disposed) return;
      const headlineWidth = headline.clientWidth;
      const nameWidth = name.parentElement?.clientWidth ?? 0;
      fitText(
        headline,
        headlineMeasure,
        headlineWidth,
        ['YOU REACHED THE END.', "LET'S WORK TOGETHER."],
      );
      fitText(name, nameMeasure, nameWidth, ['DANIYAL']);
    };

    const scheduleFit = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(fitFooterText, 150);
    };

    const resizeObserver = new ResizeObserver(scheduleFit);
    if (headline.parentElement) resizeObserver.observe(headline.parentElement);
    if (name.parentElement) resizeObserver.observe(name.parentElement);
    void document.fonts.ready.then(() => {
      if (disposed) return;
      fitFooterText();
    });
    window.addEventListener('resize', scheduleFit);
    ScrollTrigger.addEventListener('refresh', scheduleFit);

    return () => {
      disposed = true;
      window.clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      window.removeEventListener('resize', scheduleFit);
      ScrollTrigger.removeEventListener('refresh', scheduleFit);
    };
  }, []);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const cardFace = cardFaceRef.current;
    if (prefersReducedMotion()) return;

    const styles = getComputedStyle(footer);
    const cream = styles.getPropertyValue('--cream').trim();
    const charcoal = styles.getPropertyValue('--charcoal').trim();
    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches;
    const hoverAnimations = new Map<HTMLElement, gsap.core.Tween>();
    const textBlocks = Array.from(
      footer.querySelectorAll<HTMLElement>('[data-footer-text-block]'),
    );

    const updateTextColors = (progress: number) => {
      const footerBounds = footer.getBoundingClientRect();
      const wipeEdge = footerBounds.height * (1 - progress);
      textBlocks.forEach((block) => {
        const bounds = block.getBoundingClientRect();
        const clippingWindow = block.closest<HTMLElement>(
          '.footer-name-window',
        );
        const clippingBounds = clippingWindow?.getBoundingClientRect();
        const visibleTop = clippingBounds
          ? Math.max(bounds.top, clippingBounds.top)
          : bounds.top;
        const visibleBottom = clippingBounds
          ? Math.min(bounds.bottom, clippingBounds.bottom)
          : bounds.bottom;
        const center =
          (visibleTop + Math.max(visibleTop, visibleBottom)) / 2 -
          footerBounds.top;
        block.style.color = center >= wipeEdge ? charcoal : cream;
      });
    };

    function animateHover(element: HTMLElement, vars: gsap.TweenVars) {
      hoverAnimations.get(element)?.kill();
      hoverAnimations.set(
        element,
        gsap.to(element, { ...vars, overwrite: 'auto' }),
      );
    }

    const ctx = gsap.context(() => {
      const scrollTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: footer,
          start: 'top bottom',
          end: () =>
            `+=${Math.max(
              footer.offsetHeight - window.innerHeight,
              window.innerHeight * 0.75,
            )}`,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => updateTextColors(self.progress),
          onRefresh: (self) => updateTextColors(self.progress),
        },
      });

      scrollTimeline
        .fromTo(
          coralBackgroundRef.current,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1,
            ease: 'none',
          },
        );
      updateTextColors(scrollTimeline.scrollTrigger?.progress ?? 0);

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
        ref={coralBackgroundRef}
        aria-hidden="true"
        className="footer-coral-wipe pointer-events-none absolute inset-0 z-0"
      />
      <div className="relative z-10 mx-auto flex w-full max-w-[1800px] flex-1 flex-col px-9 pt-6 sm:pt-10">
        <span
          ref={headlineMeasureRef}
          aria-hidden="true"
          className="footer-fit-measure font-sans font-medium uppercase tracking-[-0.02em]"
        />
        <span
          ref={nameMeasureRef}
          aria-hidden="true"
          className="footer-fit-measure footer-name-fit"
        />
        <section data-footer-text-block aria-labelledby="next-steps-heading">
          <h2
            id="next-steps-heading"
            className="font-sans text-sm font-semibold uppercase tracking-[0.18em]"
          >
            Next steps
          </h2>
          <ul className="mt-3 border-y border-dotted border-current/50">
            {nextSteps.map((step, index) => (
              <li
                key={step.label}
                className={`flex flex-col gap-1.5 py-3 font-sans text-sm font-semibold uppercase tracking-[0.1em] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-3.5 ${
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
                  className="footer-link-underline inline-flex min-h-8 items-center gap-2 self-end sm:self-auto"
                >
                  <span>{step.text}</span>
                  <span aria-hidden="true" className="footer-next-arrow">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <h1
          ref={headlineRef}
          data-footer-text-block
          className="mt-10 pt-[0.16em] font-sans font-medium uppercase leading-[0.95] tracking-[-0.02em] sm:mt-14"
        >
          <span className="block whitespace-nowrap">YOU REACHED THE END.</span>
          <span className="mt-1 block whitespace-nowrap">
            <span className="relative inline-block">
              LET&apos;S WORK TOGETHER.
              <span
                ref={underlineRef}
                aria-hidden="true"
                className="footer-stage-one-underline absolute -bottom-[0.11em] left-0 h-[0.075em] w-full origin-left"
              />
            </span>
          </span>
        </h1>

        <nav
          ref={footerLinksRef}
          data-footer-text-block
          aria-label="Footer"
          className="mt-10 flex flex-col gap-4 border-t border-current/40 pt-4 font-sans text-sm font-semibold uppercase tracking-[0.08em] sm:mt-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <ul className="flex flex-wrap items-center gap-x-2 gap-y-2">
            {footerNavLinks.map((link, index) => (
              <li key={link.id} className="inline-flex items-center gap-2">
                <a
                  href={`#${link.id}`}
                  onClick={(event) =>
                    scrollToSection(event, link.id, scrollTo)
                  }
                  className="footer-link-underline inline-flex min-h-8 items-center"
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
                  className="footer-link-underline inline-flex min-h-8 items-center"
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
          className="mt-auto h-[clamp(6.75rem,11vw,13rem)] shrink-0"
        />
      </div>

      <div
        className="footer-name-window pointer-events-none absolute bottom-0 h-[clamp(6.75rem,11vw,13rem)] overflow-hidden"
      >
        <span
          ref={nameRef}
          data-footer-text-block
          className="footer-name-fit footer-name-oversized absolute left-0 block whitespace-nowrap"
        >
          DANIYAL
        </span>
      </div>

      <aside
        className="footer-floating-card absolute z-20 w-max max-w-[260px]"
      >
        <div ref={floatingCardRef} className="will-change-transform">
          <div
            ref={cardFaceRef}
            className="rotate-[-6deg] rounded-3xl border border-[var(--line-on-light)] bg-cream px-4 py-2 font-sans text-sm font-semibold leading-normal text-charcoal sm:px-6 sm:py-3"
          >
            <p>{cvData.name}</p>
            <p className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-charcoal"
              />
              Open to work · {cvData.location}
            </p>
          </div>
        </div>
      </aside>
    </footer>
  );
}
