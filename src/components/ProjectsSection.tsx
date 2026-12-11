import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Images } from 'lucide-react';
import { cvData } from '../data/cv';
import type { ProjectItem } from '../data/cv';
import { toExternalUrl } from '../utils/links';
import { prefersReducedMotion } from '../utils/motion';
import { ProjectGalleryModal } from './ProjectGalleryModal';
import { GitHubIcon } from './SocialIcons';

gsap.registerPlugin(ScrollTrigger);

interface ActiveViewerState {
  project: ProjectItem;
  originRect: DOMRect | null;
}

interface ProjectCoverProps {
  project: ProjectItem;
  coverRef: (el: HTMLDivElement | null) => void;
}

function ProjectCover({ project, coverRef }: ProjectCoverProps) {
  if (project.coverImage) {
    return (
      <div ref={coverRef} className="h-full w-full overflow-hidden bg-[#111111]">
        <img
          src={project.coverImage.src}
          alt={project.coverImage.alt}
          loading="lazy"
          decoding="async"
          className="project-cover-img h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover/card:scale-105 motion-reduce:transition-none motion-reduce:group-hover/card:scale-100"
        />
      </div>
    );
  }

  // Intentional dark-theme placeholder card when a project has no images
  return (
    <div
      ref={coverRef}
      className="project-cover-img relative flex h-full w-full items-center justify-center overflow-hidden bg-[#111111] px-4 pt-14 pb-6 sm:px-6"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, #262626 1px, transparent 1px), linear-gradient(to bottom, #262626 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[90px]"
      />

      <div className="relative z-10 flex max-w-3xl flex-col items-center pt-4 text-center transition-transform duration-700 ease-out group-hover/card:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100">
        <h3 className="text-xl font-bold leading-tight tracking-tight text-text sm:text-3xl lg:text-4xl">
          {project.title}
        </h3>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:mt-5">
          {project.techStack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-accent/30 bg-bg/85 px-2.5 py-1 font-mono text-xs text-accent"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const coverRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeViewer, setActiveViewer] = useState<ActiveViewerState | null>(
    null,
  );

  const totalCount = cvData.projects.length;
  const headingWords = ['Featured', 'Projects'];

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const mm = gsap.matchMedia();

    // 1. Scroll reveals for section title, cards, and cover images (transform + opacity only)
    const revealCtx = gsap.context(() => {
      const titleWords = gsap.utils.toArray<HTMLElement>('.projects-title-word');
      if (titleWords.length > 0) {
        gsap.from(
          titleWords,
          reduced
            ? {
                opacity: 0,
                duration: 0.35,
                ease: 'power1.out',
                clearProps: 'opacity',
                scrollTrigger: {
                  trigger: '.projects-heading-wrap',
                  start: 'top 90%',
                  once: true,
                },
              }
            : {
                yPercent: 110,
                opacity: 0,
                duration: 0.65,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                  trigger: '.projects-heading-wrap',
                  start: 'top 90%',
                  once: true,
                },
              },
        );
      }

      const cards = gsap.utils.toArray<HTMLElement>('.featured-project-card');
      if (cards.length > 0) {
        gsap.from(
          cards,
          reduced
            ? {
                opacity: 0,
                duration: 0.35,
                stagger: 0.1,
                ease: 'power1.out',
                clearProps: 'opacity',
                scrollTrigger: {
                  trigger: '.projects-list',
                  start: 'top 90%',
                  once: true,
                },
              }
            : {
                y: 40,
                opacity: 0,
                duration: 0.75,
                stagger: 0.16,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                  trigger: '.projects-list',
                  start: 'top 90%',
                  once: true,
                },
              },
        );
      }

      const covers = gsap.utils.toArray<HTMLElement>('.project-cover-img');
      covers.forEach((cover) => {
        gsap.from(
          cover,
          reduced
            ? {
                opacity: 0,
                duration: 0.35,
                ease: 'power1.out',
                clearProps: 'opacity',
                scrollTrigger: {
                  trigger: cover,
                  start: 'top 92%',
                  once: true,
                },
              }
            : {
                scale: 1.07,
                opacity: 0,
                duration: 0.9,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                  trigger: cover,
                  start: 'top 92%',
                  once: true,
                },
              },
        );
      });
    }, sectionRef);

    // 2. Mouse-only interactions: gentle 3D tilt, lift, glow, and round "View" cursor
    mm.add('(hover: hover) and (pointer: fine) and (min-width: 768px)', () => {
      if (reduced) return;

      const cursorEl = cursorRef.current;
      const cursorX = cursorEl
        ? gsap.quickTo(cursorEl, 'x', { duration: 0.22, ease: 'power3.out' })
        : null;
      const cursorY = cursorEl
        ? gsap.quickTo(cursorEl, 'y', { duration: 0.22, ease: 'power3.out' })
        : null;

      if (cursorEl) {
        gsap.set(cursorEl, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 });
      }

      const showCursor = () => {
        if (!cursorEl) return;
        gsap.to(cursorEl, {
          scale: 1,
          opacity: 1,
          duration: 0.22,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      const hideCursor = () => {
        if (!cursorEl) return;
        gsap.to(cursorEl, {
          scale: 0,
          opacity: 0,
          duration: 0.18,
          ease: 'power2.in',
          overwrite: 'auto',
        });
      };

      const cleanups: (() => void)[] = [];

      cardRefs.current.forEach((card) => {
        if (!card) return;
        const glowEl = card.querySelector<HTMLElement>('.card-accent-glow');

        gsap.set(card, { transformPerspective: 1200 });

        const tiltX = gsap.quickTo(card, 'rotationX', {
          duration: 0.45,
          ease: 'power3.out',
        });
        const tiltY = gsap.quickTo(card, 'rotationY', {
          duration: 0.45,
          ease: 'power3.out',
        });
        const liftY = gsap.quickTo(card, 'y', {
          duration: 0.35,
          ease: 'power3.out',
        });

        const handlePointerEnter = () => {
          liftY(-6);
          if (glowEl) {
            gsap.to(glowEl, { opacity: 1, duration: 0.35, ease: 'power2.out' });
          }
          showCursor();
        };

        const handlePointerMove = (e: globalThis.PointerEvent) => {
          const rect = card.getBoundingClientRect();
          const normX = (e.clientX - rect.left) / rect.width - 0.5;
          const normY = (e.clientY - rect.top) / rect.height - 0.5;

          // Keep 3D tilt small and smooth
          tiltY(normX * 7);
          tiltX(-normY * 5);

          if (cursorX && cursorY) {
            cursorX(e.clientX);
            cursorY(e.clientY);

            const target = e.target as HTMLElement | null;
            if (target?.closest('a, button')) {
              hideCursor();
            } else {
              showCursor();
            }
          }
        };

        const handlePointerLeave = () => {
          tiltX(0);
          tiltY(0);
          liftY(0);
          if (glowEl) {
            gsap.to(glowEl, { opacity: 0, duration: 0.35, ease: 'power2.out' });
          }
          hideCursor();
        };

        card.addEventListener('pointerenter', handlePointerEnter);
        card.addEventListener('pointermove', handlePointerMove);
        card.addEventListener('pointerleave', handlePointerLeave);

        cleanups.push(() => {
          card.removeEventListener('pointerenter', handlePointerEnter);
          card.removeEventListener('pointermove', handlePointerMove);
          card.removeEventListener('pointerleave', handlePointerLeave);
        });
      });

      return () => {
        cleanups.forEach((fn) => fn());
        hideCursor();
      };
    });

    return () => {
      mm.revert();
      revealCtx.revert();
    };
  }, []);

  function openViewer(project: ProjectItem, index: number) {
    const coverEl = coverRefs.current[index];
    const originRect = coverEl ? coverEl.getBoundingClientRect() : null;
    setActiveViewer({
      project,
      originRect,
    });
  }

  function handleCoverKeyDown(
    e: KeyboardEvent<HTMLElement>,
    project: ProjectItem,
    index: number,
  ) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openViewer(project, index);
    }
  }

  function stopCardClick(e: MouseEvent<HTMLAnchorElement>) {
    e.stopPropagation();
  }

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="mx-auto max-w-5xl border-t border-border px-4 py-16 sm:px-6 sm:py-24"
    >
      {/* Floating round "View" custom cursor for mouse devices */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 hidden h-16 w-16 items-center justify-center rounded-full bg-accent font-mono text-xs font-bold uppercase tracking-wider text-bg shadow-lg md:flex"
      >
        View
      </div>

      {/* Animated Section Title */}
      <div className="projects-heading-wrap mb-10">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          02 / Projects
        </p>
        <h2 className="mt-2 flex flex-wrap gap-x-3 text-2xl font-bold tracking-tight text-text sm:text-3xl">
          {headingWords.map((word) => (
            <span key={word} className="inline-block overflow-hidden">
              <span className="projects-title-word inline-block">{word}</span>
            </span>
          ))}
        </h2>
      </div>

      <div className="projects-list space-y-12">
        {cvData.projects.map((project, index) => {
          const projectNumber = String(index + 1).padStart(2, '0');
          const galleryCount = project.gallery?.length ?? 0;
          const githubHref =
            project.githubUrl?.toLowerCase() === 'none'
              ? null
              : toExternalUrl(project.githubUrl || cvData.github);

          return (
            <article
              key={project.title}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              onClick={() => openViewer(project, index)}
              className="featured-project-card group/card relative cursor-pointer border border-border bg-surface hover:border-accent/60"
            >
              {/* Soft accent glow layer (animated with opacity only) */}
              <div
                aria-hidden="true"
                className="card-accent-glow pointer-events-none absolute -inset-px z-0 opacity-0"
                style={{
                  boxShadow:
                    '0 0 42px -4px rgba(16, 185, 129, 0.28), inset 0 0 24px rgba(16, 185, 129, 0.08)',
                }}
              />

              {/* Showcase media panel (keyboard-accessible trigger) */}
              <div
                role="button"
                tabIndex={0}
                aria-label={`Open full details for ${project.title}`}
                onKeyDown={(e) => handleCoverKeyDown(e, project, index)}
                className="relative z-10 h-[300px] w-full overflow-hidden border-b border-border focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:h-[400px]"
              >
                <ProjectCover
                  project={project}
                  coverRef={(el) => {
                    coverRefs.current[index] = el;
                  }}
                />

                {project.coverImage && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg via-bg/55 to-transparent"
                    />
                    <div className="absolute right-4 bottom-5 left-4 sm:right-6 sm:bottom-6 sm:left-6">
                      <h3 className="max-w-4xl text-2xl font-bold leading-tight tracking-tight text-text sm:text-4xl lg:text-5xl">
                        {project.title}
                      </h3>
                    </div>
                  </>
                )}

                {/* Top corner metadata */}
                <div className="pointer-events-none absolute top-4 right-4 left-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-widest sm:top-5 sm:right-6 sm:left-6 sm:text-xs">
                  <span className="border border-border bg-bg/85 px-2.5 py-1 text-accent backdrop-blur-sm">
                    {projectNumber} / Featured
                  </span>

                  <div className="flex items-center gap-2">
                    {galleryCount > 0 && (
                      <span className="inline-flex items-center gap-1.5 border border-accent/40 bg-bg/85 px-2.5 py-1 text-accent backdrop-blur-sm">
                        <Images className="h-3.5 w-3.5" />
                        <span>{galleryCount} Photos</span>
                      </span>
                    )}
                    <span className="border border-border bg-bg/85 px-2.5 py-1 text-muted backdrop-blur-sm">
                      {index + 1} / {totalCount}
                    </span>
                  </div>
                </div>
              </div>

              {/* Details, tech stack & action links */}
              <div className="relative z-10 p-5 sm:p-8">
                <p className="max-w-3xl text-sm leading-relaxed text-text sm:text-lg">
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

                {/* Tech used + GitHub / Live Demo buttons (min 44px height) */}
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

                  <div className="flex shrink-0 flex-wrap items-center gap-3">
                    {githubHref && (
                      <a
                        href={githubHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={stopCardClick}
                        className="group/btn inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-bg px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-text transition-[transform,opacity] duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:border-accent hover:text-accent active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:transform-none"
                      >
                        <GitHubIcon className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover/btn:transform-none" />
                      </a>
                    )}

                    {project.liveUrl &&
                      project.liveUrl.toLowerCase() !== 'none' && (
                      <a
                        href={toExternalUrl(project.liveUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={stopCardClick}
                        className="group/btn inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-bg transition-[transform,opacity] duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:opacity-90 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:transform-none"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover/btn:transform-none" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {activeViewer && (
        <ProjectGalleryModal
          project={activeViewer.project}
          originRect={activeViewer.originRect}
          onClose={() => setActiveViewer(null)}
        />
      )}
    </section>
  );
}
