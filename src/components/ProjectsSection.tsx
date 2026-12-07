import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Mic } from 'lucide-react';
import { cvData } from '../data/cv';
import type { ProjectItem } from '../data/cv';
import { toExternalUrl } from '../utils/links';
import { prefersReducedMotion } from '../utils/motion';
import { SectionHeading } from './SectionHeading';
import { GitHubIcon } from './SocialIcons';

gsap.registerPlugin(ScrollTrigger);

interface ProjectMediaProps {
  project: ProjectItem;
}

function ProjectMedia({ project }: ProjectMediaProps) {
  if (project.image) {
    return (
      <img
        src={project.image}
        alt={project.title}
        className="project-media-inner h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
    );
  }

  // Original visual preview when no screenshot file is set in src/data/cv.ts
  return (
    <div className="project-media-inner relative flex h-full w-full items-center justify-center overflow-hidden bg-[#111111]">
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, #262626 1px, transparent 1px), linear-gradient(to bottom, #262626 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      {/* Emerald ambient spotlight */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[90px]"
      />

      {/* Stylized voice waveform + mic preview */}
      <div className="relative z-10 flex w-full flex-col items-center gap-4 px-6 pb-20 text-center sm:gap-5 sm:pb-24">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent shadow-[0_0_30px_rgba(16,185,129,0.2)] sm:h-16 sm:w-16">
          <Mic className="h-6 w-6 sm:h-7 sm:w-7" />
        </div>

        <svg
          viewBox="0 0 360 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-12 w-full max-w-[360px] sm:h-14"
        >
          {[
            16, 28, 42, 24, 52, 34, 58, 44, 26, 48, 60, 38, 50, 30, 44, 22, 36,
            18,
          ].map((barHeight, idx) => {
            const x = 12 + idx * 19;
            const y = (64 - barHeight) / 2;
            return (
              <rect
                key={idx}
                x={x}
                y={y}
                width="6"
                height={barHeight}
                rx="3"
                fill="#10B981"
                fillOpacity={idx % 2 === 0 ? '0.85' : '0.35'}
              />
            );
          })}
        </svg>

        <p className="font-mono text-xs tracking-wider text-muted uppercase">
          Real-Time Speech • WebSockets • Full-Stack
        </p>
      </div>
    </div>
  );
}

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const totalCount = cvData.projects.length;

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.featured-project-card');
      cards.forEach((card) => {
        gsap.from(card, {
          y: 36,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 84%',
            once: true,
          },
        });

        const media = card.querySelector('.project-media-inner');
        if (media) {
          gsap.fromTo(
            media,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            },
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="mx-auto max-w-5xl border-t border-border px-6 py-20 sm:py-24"
    >
      <SectionHeading label="03 / Projects" title="Featured Projects" />

      <div className="space-y-12">
        {cvData.projects.map((project, index) => {
          const projectNumber = String(index + 1).padStart(2, '0');
          const githubHref = project.githubUrl
            ? toExternalUrl(project.githubUrl)
            : toExternalUrl(cvData.github);

          return (
            <article
              key={project.title}
              className="featured-project-card group overflow-hidden border border-border bg-surface transition-colors hover:border-accent/50"
            >
              {/* Full-bleed showcase media panel with oversized title overlay */}
              <div className="relative h-[320px] w-full overflow-hidden border-b border-border sm:h-[400px]">
                <ProjectMedia project={project} />

                {/* Dark gradient scrim for crisp contrast */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg via-bg/45 to-transparent"
                />

                {/* Top corner metadata */}
                <div className="pointer-events-none absolute top-4 right-4 left-4 flex items-center justify-between font-mono text-xs uppercase tracking-widest sm:top-5 sm:right-6 sm:left-6">
                  <span className="border border-border bg-bg/85 px-2.5 py-1 text-accent backdrop-blur-sm">
                    {projectNumber} / Featured
                  </span>
                  <span className="border border-border bg-bg/85 px-2.5 py-1 text-muted backdrop-blur-sm">
                    {index + 1} / {totalCount}
                  </span>
                </div>

                {/* Big title anchored on bottom-left of visual */}
                <div className="absolute right-6 bottom-6 left-6">
                  <h3 className="max-w-4xl text-2xl font-bold leading-tight tracking-tight text-text sm:text-4xl lg:text-5xl">
                    {project.title}
                  </h3>
                </div>
              </div>

              {/* Details, tech stack & bottom pill action bar */}
              <div className="p-6 sm:p-8">
                <p className="max-w-3xl text-base leading-relaxed text-text sm:text-lg">
                  {project.description}
                </p>

                {project.highlights.length > 0 && (
                  <ul className="mt-5 space-y-2.5 border-t border-border pt-5">
                    {project.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-relaxed text-muted"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Tech used + GitHub / Live Demo pill links */}
                <div className="mt-7 flex flex-col gap-5 border-t border-border pt-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="border border-border bg-bg px-3 py-1 font-mono text-xs text-accent"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <a
                      href={githubHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-bg px-4 py-2 text-xs font-medium uppercase tracking-wider text-text transition-colors hover:border-accent hover:text-accent"
                    >
                      <GitHubIcon className="h-3.5 w-3.5" />
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>

                    {project.liveUrl ? (
                      <a
                        href={toExternalUrl(project.liveUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-bg transition-opacity hover:opacity-90"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span
                        title="Add liveUrl for this project in src/data/cv.ts"
                        aria-disabled="true"
                        className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-border bg-bg/50 px-4 py-2 text-xs font-medium uppercase tracking-wider text-muted opacity-60"
                      >
                        <span>Live Demo (Add URL in cv.ts)</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
