import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cvData } from '../data/cv';
import { createScrollAwareHover } from '../lib/scrollAwareHover';
import { toExternalUrl } from '../utils/links';
import { prefersReducedMotion } from '../utils/motion';
import { scrollToSection, siteNavLinks } from '../utils/navigation';
import { useSiteMotion } from '../utils/useSiteMotion';

gsap.registerPlugin(ScrollTrigger);

const footerNavIds = new Set(['home', 'about', 'projects', 'contact']);

export function Footer() {
  const { scrollTo } = useSiteMotion();
  const footerRef = useRef<HTMLElement>(null);
  const wipeRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const headlineMeasureRef = useRef<HTMLSpanElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const nameMeasureRef = useRef<HTMLSpanElement>(null);
  const floatingCardRef = useRef<HTMLDivElement>(null);
  const cardFaceRef = useRef<HTMLDivElement>(null);
  const nextStepsRef = useRef<HTMLUListElement>(null);

  const nextSteps = [
    { label: 'EMAIL', text: 'SEND ME A MESSAGE', href: `mailto:${cvData.email}`, external: false },
    { label: 'LINKEDIN', text: 'CONNECT WITH ME', href: toExternalUrl(cvData.linkedin), external: true },
    { label: 'GITHUB', text: 'SEE MY CODE', href: toExternalUrl(cvData.github), external: true },
  ];

  const footerNavLinks = siteNavLinks.filter(({ id }) => footerNavIds.has(id));
  const socialLinks = [
    { label: cvData.email.toUpperCase(), href: `mailto:${cvData.email}`, external: false },
    { label: 'GitHub', href: toExternalUrl(cvData.github), external: true },
    { label: 'LinkedIn', href: toExternalUrl(cvData.linkedin), external: true },
  ];

  useEffect(() => {
    const headline = headlineRef.current;
    const headlineMeasure = headlineMeasureRef.current;
    const name = nameRef.current;
    const nameMeasure = nameMeasureRef.current;
    if (!headline || !headlineMeasure || !name || !nameMeasure) return;

    let disposed = false;
    let resizeTimer = 0;

    const fitText = (element: HTMLElement, measure: HTMLElement, availableWidth: number, candidates: string[]) => {
      if (availableWidth <= 0) return;
      measure.style.fontSize = '100px';
      let measuredWidth = 0;
      candidates.forEach((candidate) => {
        measure.textContent = candidate;
        measuredWidth = Math.max(measuredWidth, measure.getBoundingClientRect().width);
      });
      if (measuredWidth <= 0) return;
      let fontSize = (availableWidth / measuredWidth) * 100;
      element.style.fontSize = `${fontSize}px`;
      while (element.scrollWidth > availableWidth + 1 && fontSize > 1) {
        fontSize -= 1;
        element.style.fontSize = `${fontSize}px`;
      }
      element.style.fontSize = `${fontSize * 0.98}px`;
    };

    const fitFooterText = () => {
      if (disposed) return;
      fitText(headline, headlineMeasure, headline.clientWidth, ['YOU REACHED THE END.', "LET'S WORK TOGETHER."]);
      fitText(name, nameMeasure, name.parentElement?.clientWidth ?? 0, ['DANIYAL']);
    };
    const scheduleFit = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(fitFooterText, 150);
    };

    const resizeObserver = new ResizeObserver(scheduleFit);
    if (headline.parentElement) resizeObserver.observe(headline.parentElement);
    if (name.parentElement) resizeObserver.observe(name.parentElement);
    void document.fonts.ready.then(() => !disposed && fitFooterText());
    window.addEventListener('resize', scheduleFit);
    ScrollTrigger.addEventListener('refresh', scheduleFit);
    fitFooterText();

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

    if (prefersReducedMotion()) {
      footer.querySelectorAll<HTMLElement>('[data-footer-hidden]').forEach((element) => {
        element.style.opacity = '1';
        element.style.transform = 'none';
      });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(wipeRef.current,
        { clipPath: 'inset(100% 0 0 0)' },
        {
          clipPath: 'inset(0% 0 0 0)',
          ease: 'none',
          scrollTrigger: {
            trigger: footer,
            start: 'top bottom',
            end: 'top 35%',
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              footer.style.color = self.progress > 0.5 ? 'var(--charcoal)' : 'var(--cream)';
            },
          },
        },
      );

      footer.querySelectorAll<HTMLElement>('[data-footer-headline-line]').forEach((line, index) => {
        gsap.fromTo(line,
          { yPercent: 100 },
          {
            yPercent: 0,
            duration: 0.9,
            ease: 'power3.out',
            delay: index * 0.08,
            scrollTrigger: { trigger: headlineRef.current, start: 'top 78%', once: true },
          },
        );
      });

      gsap.fromTo(footer.querySelectorAll<HTMLElement>('[data-footer-name-letter]'),
        { yPercent: 100 },
        {
          yPercent: 0,
          stagger: 0.05,
          ease: 'power4.out',
          duration: 0.9,
          scrollTrigger: { trigger: footer, start: 'top 78%', once: true },
        },
      );

      if (floatingCardRef.current) {
        gsap.to(floatingCardRef.current, {
          y: -6,
          duration: 2,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      }
    }, footer);

    const card = cardFaceRef.current;
    const xTo = card ? gsap.quickTo(card, 'x', { duration: 0.35, ease: 'power3.out' }) : null;
    const yTo = card ? gsap.quickTo(card, 'y', { duration: 0.35, ease: 'power3.out' }) : null;
    const handleCardPointerMove = (event: PointerEvent) => {
      if (!card) return;
      const bounds = card.getBoundingClientRect();
      const x = ((event.clientX - (bounds.left + bounds.width / 2)) / bounds.width) * 20;
      const y = ((event.clientY - (bounds.top + bounds.height / 2)) / bounds.height) * 20;
      xTo?.(Math.max(-10, Math.min(10, x)));
      yTo?.(Math.max(-10, Math.min(10, y)));
    };
    const handleCardPointerLeave = () => {
      xTo?.(0);
      yTo?.(0);
    };
    card?.addEventListener('pointermove', handleCardPointerMove);
    card?.addEventListener('pointerleave', handleCardPointerLeave);

    let hover: ReturnType<typeof createScrollAwareHover> | null = null;
    if (nextStepsRef.current) {
      hover = createScrollAwareHover(nextStepsRef.current, '[data-footer-next-row]', () => {});
    }

    return () => {
      hover?.destroy();
      card?.removeEventListener('pointermove', handleCardPointerMove);
      card?.removeEventListener('pointerleave', handleCardPointerLeave);
      ctx.revert();
      if (card) gsap.killTweensOf(card);
    };
  }, []);

  return (
    <footer ref={footerRef} id="contact" data-theme="light" className="footer-theme relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <div ref={wipeRef} aria-hidden="true" className="footer-wipe pointer-events-none absolute inset-0 z-0 bg-[var(--cream)]" />
      <div className="relative z-10 mx-auto flex w-full max-w-[1800px] flex-1 flex-col px-9 pt-6 sm:pt-10">
        <span ref={headlineMeasureRef} aria-hidden="true" className="footer-fit-measure footer-headline-fit" />
        <span ref={nameMeasureRef} aria-hidden="true" className="footer-fit-measure footer-name-fit" />

        <section aria-labelledby="next-steps-heading" className="footer-next-steps relative px-[36px] pb-14 pt-28">
          <h2 id="next-steps-heading" className="font-sans text-sm font-semibold uppercase tracking-[0.18em]">
            Next steps
          </h2>
          <div className="footer-next-steps-grid mt-3">
            <ul ref={nextStepsRef} className="footer-next-list max-w-[640px] border-y border-[var(--line-on-light)]">
              {nextSteps.map((step, index) => (
                <li key={step.label} data-footer-next-row className={`footer-next-row relative overflow-hidden ${index < nextSteps.length - 1 ? 'border-b border-[var(--line-on-light)]' : ''}`}>
                  <span className="footer-row-fill absolute inset-0 origin-bottom bg-[var(--charcoal)]" aria-hidden="true" />
                  <a href={step.href} target={step.external ? '_blank' : undefined} rel={step.external ? 'noopener noreferrer' : undefined} className="footer-next-link relative z-10 flex min-h-14 items-center justify-between gap-4 px-3 font-sans text-sm font-semibold uppercase tracking-[0.1em]">
                    <span className="inline-flex items-center gap-2.5">
                      <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[var(--coral)]" />
                      {step.label}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span>{step.text}</span>
                      <span aria-hidden="true" className="footer-next-arrow">→</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <aside className="footer-floating-card" aria-label="Availability status">
              <div ref={floatingCardRef} className="will-change-transform">
                <div ref={cardFaceRef} className="rounded-[20px] border border-[var(--line-on-dark)] bg-[var(--charcoal)] px-6 py-3 font-sans text-sm font-semibold leading-normal text-[var(--cream)] shadow-[0_14px_40px_rgba(22,21,19,0.18)] will-change-transform">
                  <p>{cvData.name}</p>
                  <p className="flex items-center gap-2">
                    <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[var(--coral)]" />
                    Open to work · {cvData.location}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <h1 ref={headlineRef} className="footer-headline mt-10 font-sans font-medium uppercase tracking-[-0.02em] sm:mt-14">
          <span className="footer-headline-window block overflow-hidden">
            <span data-footer-headline-line className="block whitespace-nowrap">YOU REACHED THE END.</span>
          </span>
          <span className="footer-headline-window mt-1 block overflow-hidden">
            <span data-footer-headline-line className="block whitespace-nowrap">LET&apos;S WORK TOGETHER.</span>
          </span>
        </h1>

        <nav aria-label="Footer" className="mt-10 flex flex-col gap-4 border-t border-[var(--line-on-light)] pt-4 font-sans text-sm font-semibold uppercase tracking-[0.08em] sm:mt-4 sm:flex-row sm:items-center sm:justify-between">
          <ul className="flex flex-wrap items-center gap-x-2 gap-y-2">
            {footerNavLinks.map((link, index) => (
              <li key={link.id} className="inline-flex items-center gap-2">
                <a href={`#${link.id}`} onClick={(event) => scrollToSection(event, link.id, scrollTo)} className="footer-link-underline inline-flex min-h-8 items-center">{link.label}</a>
                {index < footerNavLinks.length - 1 && <span aria-hidden="true">·</span>}
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap items-center gap-x-2 gap-y-2 sm:justify-end">
            {socialLinks.map((link, index) => (
              <li key={link.label} className="inline-flex items-center gap-2">
                <a href={link.href} target={link.external ? '_blank' : undefined} rel={link.external ? 'noopener noreferrer' : undefined} className="footer-link-underline inline-flex min-h-8 items-center">{link.label}</a>
                {index < socialLinks.length - 1 && <span aria-hidden="true">·</span>}
              </li>
            ))}
          </ul>
        </nav>
        <div aria-hidden="true" className="mt-auto h-[clamp(6.75rem,11vw,13rem)] shrink-0" />
      </div>

      <div className="footer-name-window pointer-events-none absolute bottom-0 h-[clamp(6.75rem,11vw,13rem)] overflow-hidden">
        <span ref={nameRef} className="footer-name-fit footer-name-oversized absolute left-0 block whitespace-nowrap">
          {'DANIYAL'.split('').map((letter, index) => (
            <span key={`${letter}-${index}`} className="footer-name-letter inline-block overflow-hidden">
              <span data-footer-name-letter className="inline-block">{letter}</span>
            </span>
          ))}
        </span>
      </div>
    </footer>
  );
}
