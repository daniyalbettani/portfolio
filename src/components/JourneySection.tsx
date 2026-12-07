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
            start: 'top 86%',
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
      ref={sectionRef}
      className="mx-auto max-w-5xl border-t border-border px-6 py-20 sm:py-24"
    >
      <SectionHeading label="04 / Journey" title="Education Journey" />

      <div className="space-y-6">
        {cvData.education.map((edu, index) => {
          const stepNumber = String(index + 1).padStart(2, '0');

          return (
            <div
              key={`${edu.degree}-${edu.period}`}
              className="journey-step group relative grid gap-6 rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-accent/50 sm:grid-cols-12 sm:items-center sm:p-8"
            >
              {/* Large Step Number */}
              <div className="flex items-center justify-between sm:col-span-3 sm:block">
                <span className="font-mono text-5xl font-bold tracking-tighter text-accent/35 transition-colors duration-300 group-hover:text-accent sm:text-7xl">
                  {stepNumber}
                </span>
                <span className="rounded-md border border-border bg-bg px-2.5 py-1 font-mono text-xs text-muted sm:hidden">
                  {edu.period}
                </span>
              </div>

              {/* Step Details */}
              <div className="border-t border-border pt-5 sm:col-span-9 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent">
                    <GraduationCap className="h-4 w-4" />
                    <span>Step {stepNumber}</span>
                  </div>
                  <span className="hidden rounded-md border border-border bg-bg px-2.5 py-1 font-mono text-xs text-muted sm:inline-block">
                    {edu.period}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-bold tracking-tight text-text sm:text-2xl">
                  {edu.degree}
                </h3>

                <p className="mt-1.5 text-sm text-muted sm:text-base">
                  {edu.institution}
                </p>

                <div className="mt-4 inline-flex items-center rounded-md border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-xs font-medium text-accent">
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
