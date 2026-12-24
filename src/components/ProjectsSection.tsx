import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cvData } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { useMagnetic } from '../utils/useMagnetic';
import { createScrollAwareHover, pointer } from '../lib/scrollAwareHover';
import { saveHomeScrollPosition } from '../utils/homeScroll';
import { useTransitionNavigate } from '../utils/TransitionProvider';

gsap.registerPlugin(ScrollTrigger);

interface ProjectsSectionProps {
  onProjectNavigate: (
    event: MouseEvent<HTMLAnchorElement>,
    slug: string,
  ) => void;
  menuOpen: boolean;
  transitioning: boolean;
}

export function ProjectsSection({
  onProjectNavigate,
  menuOpen,
  transitioning,
}: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const rowsWrapperRef = useRef<HTMLDivElement>(null);
  const allProjectsRef = useRef<HTMLAnchorElement>(null);
  const allProjectsLabelRef = useRef<HTMLSpanElement>(null);
  const moveCardXRef = useRef<((value: number) => void) | null>(null);
  const moveCardYRef = useRef<((value: number) => void) | null>(null);
  const resetCardTweensRef = useRef<(() => void) | null>(null);
  const rowRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const previewImageRefs = useRef<(HTMLImageElement | null)[]>([]);
  const activePreviewIndexRef = useRef<number | null>(null);
  const [previewAssetsReady, setPreviewAssetsReady] = useState(false);
  const [activePreviewIndex, setActivePreviewIndex] = useState<number | null>(
    null,
  );
  const location = useLocation();
  const transitions = useTransitionNavigate();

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
    gsap.killTweensOf(card, 'opacity,scale');
    gsap.set(card, {
      scale: 0.8,
      opacity: 0,
      pointerEvents: 'none',
    });
    resetCardTweensRef.current?.();
  }

  useEffect(() => {
    const section = sectionRef.current;
    const rowsWrapper = rowsWrapperRef.current;
    const card = cardRef.current;
    if (!section || !rowsWrapper) return;

    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches;
    const reducedMotion = prefersReducedMotion();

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
      if (card) {
        gsap.set(card, {
          scale: reducedMotion ? 1 : 0.35,
          opacity: 0,
        });
      }
    }, section);

    const resetCardTweens = () => {
      if (!card) return;
      moveCardXRef.current = gsap.quickTo(card, 'x', {
        duration: reducedMotion ? 0 : 0.5,
        ease: 'power3.out',
        force3D: true,
      });
      moveCardYRef.current = gsap.quickTo(card, 'y', {
        duration: reducedMotion ? 0 : 0.5,
        ease: 'power3.out',
        force3D: true,
      });
    };
    resetCardTweens();
    resetCardTweensRef.current = resetCardTweens;

    const showCard = () => {
      if (!card || menuOpen || transitioning) return;
      const wasHidden = !section.classList.contains(
        'project-list-cursor-visible',
      );
      if (wasHidden) {
        gsap.set(card, {
          x: pointer.x - card.offsetWidth / 2,
          y: pointer.y - card.offsetHeight / 2,
        });
        resetCardTweens();
      }
      section.classList.add('project-list-cursor-visible');
      gsap.to(card, {
        scale: 1,
        opacity: 1,
        duration: reducedMotion ? 0 : 0.6,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    let activeIndex: number | null = null;
    let frame = 0;
    const followPointer = () => {
      frame = window.requestAnimationFrame(followPointer);
      if (
        !pointer.inside ||
        menuOpen ||
        transitioning ||
        activeIndex === null ||
        !section.getClientRects().length
      ) {
        if (section.classList.contains('project-list-cursor-visible')) hideCard();
        return;
      }
      const sectionRect = section.getBoundingClientRect();
      if (sectionRect.bottom <= 0 || sectionRect.top >= window.innerHeight) {
        if (section.classList.contains('project-list-cursor-visible')) hideCard();
        return;
      }
      const elementAtPointer = document.elementFromPoint(pointer.x, pointer.y);
      if (
        elementAtPointer?.closest('.menu-pill, .action-pill-projects')
      ) {
        if (section.classList.contains('project-list-cursor-visible')) hideCard();
        return;
      }
      const row = rowsWrapper.querySelectorAll<HTMLElement>('.project-list-row')[activeIndex];
      if (!row) return;
      const rowRect = row.getBoundingClientRect();
      if (
        pointer.y < rowRect.top ||
        pointer.y >= rowRect.bottom ||
        pointer.x < rowRect.left ||
        pointer.x >= rowRect.right
      ) {
        if (section.classList.contains('project-list-cursor-visible')) hideCard();
        return;
      }
      moveCardXRef.current?.(pointer.x - (card?.offsetWidth ?? 0) / 2);
      moveCardYRef.current?.(pointer.y - (card?.offsetHeight ?? 0) / 2);
    };
    const hoverWithTracking = createScrollAwareHover(
      rowsWrapper,
      '.project-list-row',
      (index) => {
        activeIndex = index;
        if (!finePointer || menuOpen || transitioning || index === null) {
          hideCard();
          return;
        }
        changeActivePreview(index);
        moveCardXRef.current?.(pointer.x - (card?.offsetWidth ?? 0) / 2);
        moveCardYRef.current?.(pointer.y - (card?.offsetHeight ?? 0) / 2);
        showCard();
      },
    );
    frame = window.requestAnimationFrame(followPointer);

    const handleScrollPosition = () => {
      if (!pointer.inside) return;
      moveCardXRef.current?.(pointer.x - (card?.offsetWidth ?? 0) / 2);
      moveCardYRef.current?.(pointer.y - (card?.offsetHeight ?? 0) / 2);
    };
    window.addEventListener('scroll', handleScrollPosition, { passive: true });
    window.addEventListener('lenis-scroll', handleScrollPosition);

    const sectionTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: hoverWithTracking.schedule,
    });

    if (menuOpen || transitioning) hideCard();

    return () => {
      window.cancelAnimationFrame(frame);
      hoverWithTracking.destroy();
      sectionTrigger.kill();
      window.removeEventListener('scroll', handleScrollPosition);
      window.removeEventListener('lenis-scroll', handleScrollPosition);
      changeActivePreview(null);
      section.classList.remove('project-list-cursor-visible');
      context.revert();
      if (card) gsap.killTweensOf(card, 'opacity,scale');
      resetCardTweens();
      resetCardTweensRef.current = null;
    };
  }, [menuOpen, transitioning]);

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
        >
          {cvData.projects.map((project, index) => {
            const number = String(index + 1).padStart(2, '0');
            const numberFirst = index % 2 === 0;

            return (
              <a
                key={project.slug}
                id={`project-${project.slug}`}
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
                  className="order-3 mt-4 aspect-[3/4] w-full rounded-3xl object-cover object-top md:hidden"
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
          <Link
            ref={allProjectsRef}
            to="/projects"
            aria-label="View all projects in the portfolio"
            data-theme="light"
            onClick={(event) => {
              event.preventDefault();
              saveHomeScrollPosition(location.key, window.scrollY, 'projects');
              transitions.navigate('/projects', 'All projects');
            }}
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
            className="action-pill action-pill-projects relative z-[9600]"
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
          </Link>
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
