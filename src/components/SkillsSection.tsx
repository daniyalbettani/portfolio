import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cvData } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { createScrollAwareHover } from '../lib/scrollAwareHover';
import { SectionHeading } from './SectionHeading';

gsap.registerPlugin(ScrollTrigger);

const skillVisuals = [
  {
    src: '/languages.webp',
    alt: 'JavaScript and Python development workspace',
  },
  {
    src: '/frameworks.webp',
    alt: 'React development dashboard',
  },
  {
    src: '/databases.webp',
    alt: 'Database servers and connected development tools',
  },
  {
    src: '/cs_fundamentals.webp',
    alt: 'Data structures, algorithms, and computer science diagrams',
  },
];

const skillSlugs: Record<string, string> = {
  Languages: 'languages',
  'Frameworks & Libraries': 'frameworks-libraries',
  'Databases & Tools': 'databases-tools',
  'CS Fundamentals': 'cs-fundamentals',
};

interface SkillsSectionProps {
  onSkillNavigate: (
    event: MouseEvent<HTMLAnchorElement>,
    slug: string,
  ) => void;
}

export function SkillsSection({ onSkillNavigate }: SkillsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [previewAssetsReady, setPreviewAssetsReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!('IntersectionObserver' in window)) {
      setPreviewAssetsReady(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPreviewAssetsReady(true);
        observer.disconnect();
      },
      { rootMargin: '900px 0px' },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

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

  useEffect(() => {
    const rows = rowsRef.current;
    if (!rows) return;
    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches;
    if (!finePointer) return;

    const hover = createScrollAwareHover(rows, '.skill-row', (index) => {
      setActiveIndex(index);
    });

    return () => hover.destroy();
  }, []);

  return (
    <section
      id="skills"
      data-theme="dark"
      ref={sectionRef}
      className="theme-full-bleed-section mx-auto max-w-[1400px] bg-bg px-4 py-[clamp(88px,12vw,160px)] text-text sm:px-6"
    >
      <SectionHeading label="03 / Skills" title="Skills & Expertise" />

      <div
        ref={rowsRef}
        className="skills-rows divide-y divide-border border-y border-border select-none"
      >
        {cvData.skills.map((group, index) => {
          const rowNumber = String(index + 1).padStart(2, '0');
          const slug = skillSlugs[group.category];
          const isActive = activeIndex === index;
          const dimRow = activeIndex !== null && activeIndex !== index;

          return (
            <Link
              key={group.category}
              to={`/skills/${slug}`}
              aria-label={`Explore ${group.category} skills`}
              onClick={(event) => onSkillNavigate(event, slug)}
              className={`skill-row group relative grid min-h-[108px] grid-cols-[minmax(0,1fr)_44px] items-center gap-x-4 px-3 py-6 transition-[background-color,opacity] duration-300 sm:px-5 md:grid-cols-[minmax(220px,0.9fr)_minmax(0,1.8fr)_44px] md:gap-6 md:py-7 ${
                isActive ? 'bg-surface' : ''
              } ${dimRow ? 'opacity-50' : 'opacity-100'} cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent`}
            >
              <div className="flex min-w-0 items-baseline gap-3 md:gap-4">
                <span className="shrink-0 font-sans text-sm font-medium text-muted">
                  {rowNumber} /
                </span>
                <h3
                  className={`skill-category-title text-[clamp(26px,2.8vw,42px)] font-medium tracking-[-0.02em] uppercase transition-colors duration-300 ${
                    isActive
                      ? 'text-accent'
                      : 'text-text group-focus-visible:text-accent'
                  }`}
                >
                  {group.category}
                </h3>
              </div>

              <div className="skill-chip-column col-span-2 min-w-0 md:col-span-1">
                <div className="skill-chips flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="skill-pill rounded-full border border-border bg-surface px-[18px] py-[10px] font-sans text-[15px] font-medium text-text transition-colors hover:border-accent hover:bg-accent hover:text-charcoal"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <span
                aria-hidden="true"
                className="row-arrow col-start-2 row-start-1 flex h-10 w-10 items-center justify-center rounded-full border border-border text-text transition-[background-color,color,transform] duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:bg-accent group-hover:text-charcoal md:col-start-3"
              >
                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-out group-hover:rotate-45" />
              </span>

              <div
                aria-hidden="true"
                className={`skill-preview-card pointer-events-none absolute z-20 overflow-hidden rounded-3xl border border-border bg-surface ${
                  isActive ? 'is-visible' : ''
                }`}
              >
                <img
                  src={previewAssetsReady ? skillVisuals[index].src : undefined}
                  alt={skillVisuals[index].alt}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent px-5 pt-14 pb-4 text-cream">
                  <span className="font-sans text-sm uppercase tracking-[0.18em]">
                    {rowNumber} / {group.category}
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
