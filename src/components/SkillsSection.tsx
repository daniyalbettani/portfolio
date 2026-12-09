import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cvData } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { SectionHeading } from './SectionHeading';

gsap.registerPlugin(ScrollTrigger);

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>('.skill-row');
      rows.forEach((row) => {
        const pills = row.querySelectorAll('.skill-pill');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: 'top 92%',
            once: true,
          },
        });

        tl.from(row, {
          y: 28,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        if (pills.length > 0) {
          tl.from(
            pills,
            {
              y: 12,
              opacity: 0,
              duration: 0.4,
              stagger: 0.04,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            },
            '-=0.35',
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="mx-auto max-w-5xl border-t border-border px-4 py-16 sm:px-6 sm:py-24"
    >
      <SectionHeading label="03 / Skills" title="Skills & Expertise" />

      <div className="divide-y divide-border border-y border-border">
        {cvData.skills.map((group, index) => {
          const rowNumber = String(index + 1).padStart(2, '0');

          return (
            <div
              key={group.category}
              className="skill-row group grid gap-6 py-8 transition-colors hover:bg-surface/60 sm:px-4 md:grid-cols-12 md:items-center"
            >
              <div className="flex items-baseline gap-4 md:col-span-5">
                <span className="font-mono text-sm font-medium text-accent">
                  {rowNumber}
                </span>
                <h3 className="text-xl font-bold tracking-tight text-text transition-colors group-hover:text-accent sm:text-2xl lg:text-3xl">
                  {group.category}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2.5 md:col-span-7 md:justify-end">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="skill-pill rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-text transition-colors group-hover:border-accent/40"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
