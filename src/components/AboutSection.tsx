import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail, MapPin } from 'lucide-react';
import { cvData } from '../data/cv';
import { toExternalUrl } from '../utils/links';
import { prefersReducedMotion } from '../utils/motion';
import { LinkedInIcon } from './SocialIcons';

gsap.registerPlugin(ScrollTrigger);

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const summaryWords = cvData.summary.split(/\s+/);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('.about-header-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 92%',
          once: true,
        },
      });

      // Words appear progressively as the user scrolls through the About section
      gsap.fromTo(
        '.about-word',
        { opacity: 0.16, y: 8 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: {
            trigger: '.about-summary-wrap',
            start: 'top 88%',
            end: 'center 52%',
            scrub: 0.5,
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="mx-auto max-w-5xl px-6 py-20 sm:py-28"
    >
      <div className="about-header-reveal flex flex-wrap items-center justify-between gap-4">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          01 / About
        </p>

        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-muted">
          <MapPin className="h-3.5 w-3.5 text-accent" />
          <span>{cvData.location}</span>
        </div>
      </div>

      <h2 className="about-header-reveal mt-4 text-4xl font-bold tracking-tight text-text sm:text-5xl lg:text-6xl">
        About Me<span className="text-accent">.</span>
      </h2>

      <div className="about-summary-wrap mt-8 rounded-2xl border border-border bg-surface p-6 sm:p-10">
        <p className="text-xl leading-relaxed font-medium text-text sm:text-2xl sm:leading-relaxed">
          {summaryWords.map((word, index) => (
            <span
              key={`${word}-${index}`}
              className="about-word mr-[0.3em] inline-block will-change-[opacity,transform]"
            >
              {word}
            </span>
          ))}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6">
          <a
            href={`mailto:${cvData.email}`}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90"
          >
            <Mail className="h-4 w-4" />
            Email Me
          </a>

          <a
            href={toExternalUrl(cvData.linkedin)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-bg px-4 py-2 text-sm font-medium text-text transition-colors hover:border-accent hover:text-accent"
          >
            <LinkedInIcon className="h-4 w-4" />
            LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
}
