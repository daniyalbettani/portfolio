import { useEffect, useRef, useState } from 'react';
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
  const rowsWrapperRef = useRef<HTMLDivElement>(null);
  const allProjectsRef = useRef<HTMLAnchorElement>(null);
  const allProjectsLabelRef = useRef<HTMLSpanElement>(null);
  const rowRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const previewImageRefs = useRef<(HTMLImageElement | null)[]>([]);
  const activePreviewIndexRef = useRef<number | null>(null);
  const pointerWithinRowsRef = useRef(false);
  const { subscribe } = useSiteMotion();
  const [previewAssetsReady, setPreviewAssetsReady] = useState(false);
  const [activePreviewIndex, setActivePreviewIndex] = useState<number | null>(
    null,
  );

  useMagnetic(allProjectsRef);

  const changeActivePreview = (index: number | null) => {
    if (activePreviewIndexRef.current === index) return;
    activePreviewIndexRef.current = index;
    setActivePreviewIndex(index);
  };

  useEffect(() => {
    const images = previewImageRefs.current;
    const visibleIndex = images.findIndex(
      (image) =>
        image !== null &&
        Number.parseFloat(getComputedStyle(image).opacity) > 0.01,
    );
    const transition = gsap.timeline();

    images.forEach((image, index) => {
      if (!image) return;
      if (index !== visibleIndex && index !== activePreviewIndex) {
        gsap.set(image, { autoAlpha: 0, scale: 1.04 });
      }
    });

    if (
      visibleIndex !== -1 &&
      visibleIndex !== activePreviewIndex &&
      images[visibleIndex]
    ) {
      transition.to(images[visibleIndex], {
        autoAlpha: 0,
        duration: 0.35,
        ease: 'none',
      });
    }

    if (activePreviewIndex !== null && images[activePreviewIndex]) {
      const activeImage = images[activePreviewIndex];
      gsap.set(activeImage, { autoAlpha: 0, scale: 1.04 });
      transition.to(
        activeImage,
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.35,
          ease: 'power2.out',
        },
        visibleIndex !== -1 && visibleIndex !== activePreviewIndex
          ? '>'
          : 0,
      );
    }

    return () => {
      transition.kill();
    };
  }, [activePreviewIndex]);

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

  function hideCard() {
    changeActivePreview(null);
    const section = sectionRef.current;
    const wasVisible = section?.classList.contains(
      'project-list-cursor-visible',
    );
    section?.classList.remove('project-list-cursor-visible');
    const card = cardRef.current;
    if (!card || !wasVisible) return;
    gsap.killTweensOf(card);
    gsap.set(card, {
      scale: 0.8,
      opacity: 0,
      pointerEvents: 'none',
    });
  }

  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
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

    }, section);

    if (card && finePointer && !reducedMotion) {
      moveCardX = gsap.quickTo(card, 'x', {
        duration: 0.5,
        ease: 'power3.out',
        force3D: true,
      });
      moveCardY = gsap.quickTo(card, 'y', {
        duration: 0.5,
        ease: 'power3.out',
        force3D: true,
      });
    }

    const handlePointer = (position: {
      x: number;
      y: number;
      inside: boolean;
    }) => {
      const pointerX = position.x + window.scrollX;
      const pointerY = position.y + window.scrollY;
      const hoveredRowIndex = rowDocumentBounds.findIndex(
        (bounds) =>
          pointerX >= bounds.left &&
          pointerX <= bounds.right &&
          pointerY >= bounds.top &&
          pointerY < bounds.bottom - 1,
      );
      const overRow =
        pointerWithinRowsRef.current &&
        position.inside &&
        hoveredRowIndex !== -1;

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

      changeActivePreview(hoveredRowIndex);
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
    const unsubscribe = subscribe((position) => {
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
      changeActivePreview(null);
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
      className="project-list bg-bg py-[clamp(88px,12vw,160px)] text-text"
    >
      <div>
        <div className="mx-auto flex min-h-[52svh] max-w-[1440px] items-center px-5 sm:px-8 lg:px-12">
          <div className="section-title max-w-[820px]">
            <p className="section-title section-title-label">
              <span className="text-accent">02</span>
              <span className="text-muted"> / Selected Projects</span>
            </p>
            <h2 className="projects-intro-heading section-title section-title-heading">
              A closer look at my projects
            </h2>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div
          ref={rowsWrapperRef}
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') {
              pointerWithinRowsRef.current = true;
            }
          }}
          onPointerLeave={() => {
            pointerWithinRowsRef.current = false;
            hideCard();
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
                className={`project-list-row relative grid grid-cols-1 items-center gap-y-2 py-8 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:min-h-[60vh] md:gap-x-6 md:py-0 ${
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
                  loading="lazy"
                  decoding="async"
                  className="order-3 mt-4 aspect-[3/4] w-full rounded-3xl object-cover md:hidden"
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
        className="project-preview-card pointer-events-none fixed left-0 top-0 z-[60] aspect-[3/4] w-[clamp(220px,20vw,320px)] overflow-hidden rounded-[14px] border border-border opacity-0 will-change-transform"
      >
        {cvData.projects.map((project, index) => (
          <img
            key={project.slug}
            ref={(element) => {
              previewImageRefs.current[index] = element;
            }}
            src={previewAssetsReady ? project.cardImage.src : undefined}
            alt={project.cardImage.alt}
            width={project.cardImage.width}
            height={project.cardImage.height}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="project-preview-image absolute inset-0 h-full w-full object-cover object-top"
          />
        ))}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="project-preview-label rounded-full font-normal">
            View project
          </span>
        </span>
      </div>
    </section>
  );
}
