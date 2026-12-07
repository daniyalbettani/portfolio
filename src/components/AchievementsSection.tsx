import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award } from 'lucide-react';
import { cvData } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { SectionHeading } from './SectionHeading';

gsap.registerPlugin(ScrollTrigger);

export function AchievementsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('.award-row', {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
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

  return (
    <section
      id="achievements"
      ref={sectionRef}
      className="mx-auto max-w-5xl border-t border-border px-6 py-20 sm:py-24"
    >
      <SectionHeading label="05 / Achievements" title="Achievements" />

      <ul className="divide-y divide-border border-y border-border">
        {cvData.achievements.map((achievement, index) => {
          const itemNumber = String(index + 1).padStart(2, '0');

          return (
            <li
              key={achievement}
              className="award-row group relative flex flex-col gap-4 px-4 py-7 transition-all duration-300 hover:bg-surface sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              {/* Accent left indicator on hover */}
              <span
                aria-hidden="true"
                className="absolute top-0 bottom-0 left-0 w-1 scale-y-0 bg-accent transition-transform duration-300 group-hover:scale-y-100"
              />

              <div className="flex items-start gap-4 sm:items-center">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg text-muted transition-colors duration-300 group-hover:border-accent group-hover:bg-accent/10 group-hover:text-accent sm:mt-0">
                  <Award className="h-4 w-4" />
                </div>

                <p className="text-base leading-relaxed font-medium text-text transition-transform duration-300 group-hover:translate-x-1 sm:text-lg">
                  {achievement}
                </p>
              </div>

              <span className="shrink-0 self-start font-mono text-xs uppercase tracking-widest text-muted transition-colors duration-300 group-hover:text-accent sm:self-center">
                Award {itemNumber}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
