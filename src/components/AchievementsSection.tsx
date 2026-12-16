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
      data-theme="dark"
      ref={sectionRef}
      className="theme-full-bleed-section mx-auto max-w-[1400px] bg-bg px-6 py-[clamp(88px,12vw,160px)] text-text"
    >
      <SectionHeading label="05 / Achievements" title="Achievements" />

      <ul className="space-y-4">
        {cvData.achievements.map((achievement, index) => {
          const itemNumber = String(index + 1).padStart(2, '0');

          return (
            <li
              key={achievement}
              className="award-row theme-card-hover group relative flex flex-col gap-4 rounded-3xl border border-border bg-surface px-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <span
                aria-hidden="true"
                className="absolute top-0 bottom-0 left-0 w-1 scale-y-0 bg-accent transition-transform duration-300 group-hover:scale-y-100"
              />

              <div className="flex items-start gap-4 sm:items-center">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-muted group-hover:border-accent group-hover:text-accent sm:mt-0">
                  <Award className="h-4 w-4" />
                </div>

                <div className="min-w-0">
                  <span className="mb-1 block font-sans text-sm font-semibold tracking-[0.18em] text-accent uppercase">
                    Achievement
                  </span>
                  <p className="text-[17px] leading-relaxed font-medium text-text sm:text-lg">
                    {achievement}
                  </p>
                </div>
              </div>

              <span className="shrink-0 self-start font-sans text-sm uppercase tracking-widest text-muted group-hover:text-accent sm:self-center">
                Award {itemNumber}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
