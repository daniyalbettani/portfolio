import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GraduationCap } from 'lucide-react';
import { cvData } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { SectionHeading } from './SectionHeading';

gsap.registerPlugin(ScrollTrigger);

export function JourneySection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const steps = gsap.utils.toArray<HTMLElement>('.journey-step');
      steps.forEach((step) => {
        gsap.from(step, {
          y: 30,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: step,
            start: 'top 92%',
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="journey"
      data-theme="light"
      ref={sectionRef}
      className="theme-full-bleed-section mx-auto max-w-[1400px] bg-bg px-6 pt-[clamp(88px,12vw,160px)] pb-[clamp(72px,9vw,120px)] text-text"
    >
      <SectionHeading label="04 / Journey" title="Education Journey" />

      <div className="space-y-6">
        {cvData.education.map((edu, index) => {
          const stepNumber = String(index + 1).padStart(2, '0');

          return (
            <div
              key={`${edu.degree}-${edu.period}`}
              className="journey-step theme-card-hover group relative grid gap-5 rounded-3xl border border-border bg-surface p-5 sm:grid-cols-12 sm:items-center sm:p-6"
            >
              <div className="flex items-center justify-between sm:col-span-3 sm:block">
                <span className="font-sans text-5xl font-bold tracking-tighter text-transparent [-webkit-text-stroke:1px_var(--coral)] sm:text-7xl">
                  {stepNumber}
                </span>
                <span className="rounded-full border border-accent px-[18px] py-[10px] font-sans text-[15px] text-text transition-colors hover:bg-accent hover:text-charcoal sm:hidden">
                  {edu.period}
                </span>
              </div>

              <div className="journey-timeline border-t border-border pt-5 sm:col-span-9 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 font-sans text-sm uppercase tracking-wider text-muted">
                    <GraduationCap className="h-4 w-4 text-accent" />
                    <span>Step {stepNumber}</span>
                  </div>
                  <span className="hidden rounded-full border border-accent px-[18px] py-[10px] font-sans text-[15px] text-text transition-colors hover:bg-accent hover:text-charcoal sm:inline-block">
                    {edu.period}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-bold tracking-[-0.02em] text-text sm:text-2xl">
                  {edu.degree}
                </h3>

                <p className="mt-1.5 text-[17px] text-muted sm:text-lg">
                  {edu.institution}
                </p>

                <div className="mt-4 inline-flex items-center rounded-full border border-accent px-[18px] py-[10px] font-sans text-[15px] font-medium text-text transition-colors hover:bg-accent hover:text-charcoal">
                  {edu.cgpa}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
