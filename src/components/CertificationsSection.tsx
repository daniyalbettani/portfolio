import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BadgeCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { cvData } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { SectionHeading } from './SectionHeading';

gsap.registerPlugin(ScrollTrigger);

export function CertificationsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('.cert-card', {
        x: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 92%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  function scrollTrack(direction: 'left' | 'right') {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.min(420, el.clientWidth * 0.8);
    el.scrollBy({
      left: direction === 'right' ? distance : -distance,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }

  return (
    <section
      id="certifications"
      ref={sectionRef}
      className="mx-auto max-w-5xl border-t border-border px-6 py-20 sm:py-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          label="06 / Certifications & Training"
          title="Certifications & Training"
        />

        {/* Sideways scroll buttons */}
        <div className="mb-8 flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollTrack('left')}
            aria-label="Scroll certifications left"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border bg-surface p-2.5 text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack('right')}
            aria-label="Scroll certifications right"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border bg-surface p-2.5 text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontally scrollable row of cards */}
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-color:#262626_#0d0d0d] [scrollbar-width:thin]"
      >
        {cvData.certifications.map((cert, index) => {
          const certNumber = String(index + 1).padStart(2, '0');

          return (
            <article
              key={cert.title}
              className="cert-card flex w-[85%] shrink-0 snap-start flex-col justify-between rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-accent/50 sm:w-[440px] sm:p-7 lg:w-[520px]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-accent">
                    <BadgeCheck className="h-5 w-5" />
                    <span className="font-mono text-xs uppercase tracking-wider">
                      Certified
                    </span>
                  </div>
                  <span className="font-mono text-xs text-muted">
                    {certNumber}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-text sm:text-xl">
                  {cert.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  {cert.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
