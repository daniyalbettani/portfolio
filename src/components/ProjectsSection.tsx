import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cvData } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { useMagnetic } from '../utils/useMagnetic';
import { useSiteMotion } from '../utils/useSiteMotion';

gsap.registerPlugin(ScrollTrigger);

interface ProjectsSectionProps {
  onProjectNavigate: (
    event: MouseEvent<HTMLAnchorElement>,
    slug: string,
  ) => void;
  onAllProjectsNavigate: (
    event: MouseEvent<HTMLAnchorElement>,
  ) => void;
  menuOpen: boolean;
  transitioning: boolean;
}

export function ProjectsSection({
  onProjectNavigate,
  onAllProjectsNavigate,
  menuOpen,
  transitioning,
}: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const rowsWrapperRef = useRef<HTMLDivElement>(null);
  const allProjectsRef = useRef<HTMLAnchorElement>(null);
  const allProjectsLabelRef = useRef<HTMLSpanElement>(null);
  const rowRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pointerWithinRowsRef = useRef(false);
  const movePreviewWithPointerRef = useRef(
    (_x: number, _y: number) => {},
  );
  const { subscribe } = useSiteMotion();

  useMagnetic(allProjectsRef);

  function hideCard() {
    const section = sectionRef.current;
    const wasVisible = section?.classList.contains(
      'project-list-cursor-visible',
    );
    section?.classList.remove('project-list-cursor-visible');
    const card = cardRef.current;
    if (prefersReducedMotion() || !card || !wasVisible) return;
    gsap.to(card, {
      scale: 0.35,
      opacity: 0,
      duration: 0.18,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }

  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    const strip = stripRef.current;
    if (!section) return;
    const rows = rowRefs.current.filter(
      (row): row is HTMLAnchorElement => row !== null,
    );
    const titles = rows.map((row) => row.querySelector('h3')).filter(
      (title): title is HTMLHeadingElement => title !== null,
    );
    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches;
    const reducedMotion = prefersReducedMotion();
    let lastActiveIndex = -1;
    let moveCardX: ((value: number) => void) | null = null;
    let moveCardY: ((value: number) => void) | null = null;
    let latestPointer = { x: 0, y: 0, inside: false };
    let rowDocumentBounds: DOMRect[] = [];

    const cacheRowBounds = () => {
      rowDocumentBounds = rows.map((row) => {
        const bounds = row.getBoundingClientRect();
        return new DOMRect(
          bounds.left + window.scrollX,
          bounds.top + window.scrollY,
          bounds.width,
          bounds.height,
        );
      });
    };
    cacheRowBounds();

    const updateActiveTitle = () => {
      if (!finePointer || titles.length === 0) return;

      const viewportCenter = window.scrollY + window.innerHeight / 2;
      let activeIndex = 0;
      let closestDistance = Number.POSITIVE_INFINITY;

      rowDocumentBounds.forEach((bounds, index) => {
        const distance = Math.abs(
          bounds.top + bounds.height / 2 - viewportCenter,
        );
        if (distance < closestDistance) {
          closestDistance = distance;
          activeIndex = index;
        }
      });

      const pointerX = latestPointer.x + window.scrollX;
      const pointerY = latestPointer.y + window.scrollY;
      const pointerOverRow =
        pointerWithinRowsRef.current &&
        latestPointer.inside &&
        rowDocumentBounds.some(
          (bounds) =>
            pointerX >= bounds.left &&
            pointerX <= bounds.right &&
            pointerY >= bounds.top &&
            pointerY < bounds.bottom - 1,
        );
      if (pointerOverRow && !menuOpen && !transitioning && !reducedMotion) {
        moveCardX?.(latestPointer.x);
        moveCardY?.(latestPointer.y);
      } else {
        hideCard();
      }

      if (activeIndex === lastActiveIndex) return;
      lastActiveIndex = activeIndex;

      titles.forEach((title, index) => {
        gsap.to(title, {
          opacity: index === activeIndex ? 1 : 0.35,
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });
    };

    const context = gsap.context(() => {
      const introHeading = section.querySelector<HTMLElement>(
        '.projects-intro-heading',
      );
      if (!reducedMotion && introHeading) {
        gsap.from(introHeading, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: introHeading,
            start: 'top 88%',
            once: true,
          },
        });
      }

      if (!finePointer || rows.length === 0) return;

      gsap.set(titles, { opacity: 0.35 });
      updateActiveTitle();

      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: updateActiveTitle,
        onRefresh: updateActiveTitle,
      });
      ScrollTrigger.create({
        trigger: rows[0],
        start: 'top bottom',
        endTrigger: rows[rows.length - 1],
        end: 'bottom top',
        onLeave: hideCard,
        onLeaveBack: hideCard,
      });
      cacheRowBounds();
      if (reducedMotion) return;

      if (card) {
        gsap.set(card, {
          xPercent: -50,
          yPercent: -50,
          scale: 0.35,
          opacity: 0,
        });
      }

      if (strip && rows.length > 1) {
        gsap.to(strip, {
          yPercent: -((rows.length - 1) / rows.length) * 100,
          ease: 'none',
          scrollTrigger: {
            trigger: rows[0],
            start: 'center center',
            endTrigger: rows[rows.length - 1],
            end: 'center center',
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      }
    }, section);

    if (card && finePointer && !reducedMotion) {
      moveCardX = gsap.quickTo(card, 'x', {
        duration: 0.5,
        ease: 'power3.out',
      });
      moveCardY = gsap.quickTo(card, 'y', {
        duration: 0.5,
        ease: 'power3.out',
      });
    }

    const handlePointer = (position: {
      x: number;
      y: number;
      inside: boolean;
    }) => {
      const pointerX = position.x + window.scrollX;
      const pointerY = position.y + window.scrollY;
      const overRow =
        pointerWithinRowsRef.current &&
        position.inside &&
        rowDocumentBounds.some(
          (bounds) =>
            pointerX >= bounds.left &&
            pointerX <= bounds.right &&
            pointerY >= bounds.top &&
            pointerY < bounds.bottom - 1,
        );

      if (
        !overRow ||
        menuOpen ||
        transitioning ||
        reducedMotion ||
        !finePointer ||
        !card
      ) {
        hideCard();
        return;
      }

      moveCardX?.(position.x);
      moveCardY?.(position.y);
      if (!section.classList.contains('project-list-cursor-visible')) {
        section.classList.add('project-list-cursor-visible');
        gsap.to(card, {
          scale: 1,
          opacity: 1,
          duration: 0.6,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    };
    movePreviewWithPointerRef.current = (x, y) => {
      handlePointer({ x, y, inside: true });
    };
    const unsubscribe = subscribe((position) => {
      latestPointer = position;
      handlePointer(position);
    });
    const refreshBounds = () => {
      cacheRowBounds();
      updateActiveTitle();
    };
    window.addEventListener('resize', refreshBounds);
    ScrollTrigger.addEventListener('refresh', refreshBounds);
    if (menuOpen || transitioning) hideCard();

    return () => {
      unsubscribe();
    pointerWithinRowsRef.current = false;
    movePreviewWithPointerRef.current = () => {};
      window.removeEventListener('resize', refreshBounds);
      ScrollTrigger.removeEventListener('refresh', refreshBounds);
      section.classList.remove('project-list-cursor-visible');
      context.revert();
      if (card) gsap.killTweensOf(card);
    };
  }, [menuOpen, transitioning, subscribe]);

  const animateAllProjectsLabel = (hovered: boolean) => {
    const label = allProjectsLabelRef.current;
    if (!label) return;

    const reducedMotion = prefersReducedMotion();
    gsap.to(label, {
      yPercent: hovered && !reducedMotion ? -50 : 0,
      duration: reducedMotion ? 0 : 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      data-theme="light"
      className="project-list bg-[#EFECE6] text-[#141414]"
    >
      <div className="bg-[#F4F1EA]">
        <div className="mx-auto flex min-h-[52svh] max-w-[1440px] items-center px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <h2 className="projects-intro-heading max-w-[820px] text-[clamp(2.75rem,6vw,5.25rem)] leading-[0.98] font-normal tracking-[-0.045em]">
            A closer look at my projects
          </h2>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="border-b border-[#141414]/15 pb-4">
          <h2 className="font-mono text-xs uppercase tracking-widest text-[#141414]/60">
            02 / Selected Projects
          </h2>
        </div>

        <div
          ref={rowsWrapperRef}
          onPointerEnter={() => {
            pointerWithinRowsRef.current = true;
          }}
          onPointerLeave={() => {
            pointerWithinRowsRef.current = false;
            hideCard();
          }}
          onPointerMove={(event) => {
            pointerWithinRowsRef.current = true;
            movePreviewWithPointerRef.current(event.clientX, event.clientY);
          }}
        >
          {cvData.projects.map((project, index) => {
            const number = String(index + 1).padStart(2, '0');
            const numberFirst = index % 2 === 0;

            return (
              <a
                key={project.slug}
                ref={(element) => {
                  rowRefs.current[index] = element;
                }}
                href={`/projects/${project.slug}`}
                aria-label={`Open ${project.fullTitle} project page`}
                onClick={(event) => onProjectNavigate(event, project.slug)}
                className={`project-list-row relative grid grid-cols-1 items-center gap-y-2 py-8 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] md:min-h-[60vh] md:gap-x-6 md:py-0 ${
                  numberFirst
                    ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,2.7fr)]'
                    : 'md:grid-cols-[minmax(0,2.7fr)_minmax(0,1fr)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`project-list-number order-1 font-normal leading-[0.8] md:leading-[0.75] ${
                    numberFirst
                      ? 'md:col-start-1 md:row-start-1'
                      : 'md:col-start-2 md:row-start-1 md:text-right'
                  }`}
                >
                  {number}
                </span>
                <h3
                  className={`order-2 whitespace-nowrap font-normal text-[clamp(2.5rem,12cqw,8.75rem)] leading-[0.9] tracking-[-0.02em] ${
                    numberFirst
                      ? 'md:col-start-2 md:row-start-1'
                      : 'md:col-start-1 md:row-start-1'
                  }`}
                >
                  {project.listTitle}
                </h3>
                <img
                  src={project.cardImage.src}
                  alt={project.cardImage.alt}
                  width={project.cardImage.width}
                  height={project.cardImage.height}
                  loading="eager"
                  decoding="async"
                  className="order-3 mt-4 aspect-[3/4] w-full rounded-2xl object-cover md:hidden"
                />
                <span
                  aria-hidden="true"
                  className="project-list-divider"
                />
              </a>
            );
          })}
        </div>

        <div className="flex justify-center pt-10 sm:pt-14">
          <a
            ref={allProjectsRef}
            href="/#projects"
            aria-label="View all projects in the portfolio"
            onClick={onAllProjectsNavigate}
            data-theme="light"
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') {
                hideCard();
                animateAllProjectsLabel(true);
              }
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse') {
                animateAllProjectsLabel(false);
              }
            }}
            onFocus={() => animateAllProjectsLabel(true)}
            onBlur={() => animateAllProjectsLabel(false)}
            className="action-pill action-pill-projects relative z-[70]"
          >
            <span className="action-pill-label-window" aria-hidden="true">
              <span
                ref={allProjectsLabelRef}
                className="action-pill-label-track"
              >
                <span>All projects</span>
                <span>All projects</span>
              </span>
            </span>
            <span className="action-pill-icon" aria-hidden="true">
              <svg
                className="projects-arrow"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3 11 11 3M4 3h7v7"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </a>
        </div>
      </div>

      <div
        ref={cardRef}
        aria-hidden="true"
        className="project-preview-card pointer-events-none fixed left-0 top-0 z-[60] aspect-[3/4] w-[clamp(260px,25vw,400px)] overflow-hidden rounded-[4px] opacity-0 will-change-transform"
      >
        <div
          ref={stripRef}
          className="project-preview-strip absolute left-0 top-0 flex w-full flex-col"
          style={{ height: `${cvData.projects.length * 100}%` }}
        >
          {cvData.projects.map((project) => (
            <div
              key={project.slug}
              className="relative w-full shrink-0"
              style={{ height: `${100 / cvData.projects.length}%` }}
            >
              <img
                src={project.cardImage.src}
                alt={project.cardImage.alt}
                width={project.cardImage.width}
                height={project.cardImage.height}
                loading="eager"
                decoding="async"
                draggable={false}
                className="h-full w-full object-cover object-top"
              />
            </div>
          ))}
        </div>
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="rounded-full bg-[#EFECE6]/90 px-[22px] py-[14px] text-base font-normal text-[#141414]">
            View project
          </span>
        </span>
      </div>
    </section>
  );
}
