import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BadgeCheck } from 'lucide-react';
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

  return (
    <section
      id="recognition"
      data-theme="light"
      ref={sectionRef}
      className="theme-full-bleed-section mx-auto max-w-[1400px] bg-bg px-6 py-[clamp(88px,12vw,160px)] text-text"
    >
      <SectionHeading
        label="05 / RECOGNITION"
        title="Achievements & Certifications"
      />

      <article className="mb-6 rounded-3xl border border-border bg-surface p-7 sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">Achievement</p>
        <p className="mt-5 max-w-5xl text-[clamp(28px,4vw,40px)] leading-[1.05] font-medium">
          {cvData.achievements[0]}
        </p>
      </article>

      <div ref={trackRef} className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {cvData.certifications.map((cert, index) => {
          const certNumber = String(index + 1).padStart(2, '0');

          return (
            <article
              key={cert.title}
              className="cert-card theme-card-hover flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-accent">
                    <BadgeCheck className="h-5 w-5" />
                    <span className="font-sans text-sm uppercase tracking-wider">
                      Certified
                    </span>
                  </div>
                  <span className="font-sans text-sm text-muted">
                    {certNumber}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-text sm:text-xl">
                  {cert.title}
                </h3>

                <p className="mt-3 text-[17px] leading-relaxed text-muted sm:text-lg">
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
