import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import gsap from 'gsap';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  X,
} from 'lucide-react';
import { cvData } from '../data/cv';
import type { ProjectItem } from '../data/cv';
import { toExternalUrl } from '../utils/links';
import { prefersReducedMotion } from '../utils/motion';
import { GitHubIcon } from './SocialIcons';

interface ProjectGalleryModalProps {
  project: ProjectItem;
  originRect: DOMRect | null;
  onClose: () => void;
}

export function ProjectGalleryModal({
  project,
  originRect,
  onClose,
}: ProjectGalleryModalProps) {
  const images = project.gallery ?? [];
  const hasImages = images.length > 0;
  const total = images.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const mediaBoxRef = useRef<HTMLDivElement>(null);
  const slideImgRef = useRef<HTMLImageElement>(null);
  const isClosingRef = useRef(false);
  const hasAnimatedOpenRef = useRef(false);
  const touchStartXRef = useRef<number | null>(null);

  const currentImage = hasImages ? images[activeIndex] : null;
  const overviewText = project.overview ?? project.description;
  const featuresList = project.features ?? [];
  const stepsList = project.howItWorks ?? [];
  const githubHref =
    project.githubUrl?.toLowerCase() === 'none'
      ? null
      : toExternalUrl(project.githubUrl || cvData.github);

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const reduced = prefersReducedMotion();
    const tl = gsap.timeline({ onComplete: onClose });

    if (backdropRef.current) {
      tl.to(
        backdropRef.current,
        { opacity: 0, duration: reduced ? 0.16 : 0.24, ease: 'power2.in' },
        0,
      );
    }

    if (panelRef.current) {
      tl.to(
        panelRef.current,
        reduced
          ? { opacity: 0, duration: 0.16, ease: 'power2.in' }
          : {
              opacity: 0,
              scale: 0.97,
              duration: 0.24,
              ease: 'power2.in',
            },
        0,
      );
    }
  }, [onClose]);

  const goTo = useCallback(
    (nextIndex: number, dir: 1 | -1) => {
      if (total <= 1) return;
      setDirection(dir);
      setActiveIndex((nextIndex + total) % total);
    },
    [total],
  );

  // Lock background page scroll while viewer is open, and listen for Escape + Arrow keys
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight' && total > 1) {
        goTo(activeIndex + 1, 1);
      } else if (e.key === 'ArrowLeft' && total > 1) {
        goTo(activeIndex - 1, -1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, goTo, handleClose, total]);

  // Open animation: fade viewer in, expand cover image into viewer, stagger details parts
  useEffect(() => {
    if (hasAnimatedOpenRef.current) return;
    hasAnimatedOpenRef.current = true;

    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: reduced ? 0.2 : 0.34, ease: 'power2.out' },
        );
      }

      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { opacity: 0 },
          {
            opacity: 1,
            duration: reduced ? 0.2 : 0.32,
            ease: 'power2.out',
            clearProps: 'opacity',
          },
        );
      }

      if (mediaBoxRef.current) {
        if (reduced || !originRect) {
          gsap.fromTo(
            mediaBoxRef.current,
            { opacity: 0, scale: reduced ? 1 : 0.95 },
            {
              opacity: 1,
              scale: 1,
              duration: reduced ? 0.2 : 0.4,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
          );
        } else {
          const targetRect = mediaBoxRef.current.getBoundingClientRect();
          const originCenterX = originRect.left + originRect.width / 2;
          const originCenterY = originRect.top + originRect.height / 2;
          const targetCenterX = targetRect.left + targetRect.width / 2;
          const targetCenterY = targetRect.top + targetRect.height / 2;

          const deltaX = originCenterX - targetCenterX;
          const deltaY = originCenterY - targetCenterY;
          const startScale = Math.max(
            0.35,
            Math.min(0.95, originRect.width / Math.max(1, targetRect.width)),
          );

          gsap.fromTo(
            mediaBoxRef.current,
            {
              x: deltaX,
              y: deltaY,
              scale: startScale,
              opacity: 0.4,
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.48,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
          );
        }
      }

      const detailParts = gsap.utils.toArray<HTMLElement>('.viewer-stagger');
      if (detailParts.length > 0) {
        gsap.fromTo(
          detailParts,
          reduced ? { opacity: 0 } : { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: reduced ? 0.22 : 0.42,
            stagger: reduced ? 0.03 : 0.07,
            delay: reduced ? 0.05 : 0.14,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }
    }, panelRef);

    return () => ctx.revert();
  }, [originRect]);

  // Smooth slide transition on image switch (transform + opacity only)
  useEffect(() => {
    if (!slideImgRef.current || !hasImages) return;
    const reduced = prefersReducedMotion();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        slideImgRef.current,
        reduced
          ? { opacity: 0 }
          : { opacity: 0, x: direction * 24, scale: 0.985 },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: reduced ? 0.18 : 0.3,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );
    });

    return () => ctx.revert();
  }, [activeIndex, direction, hasImages]);

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: TouchEvent<HTMLDivElement>) {
    if (touchStartXRef.current === null || total <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        goTo(activeIndex + 1, 1);
      } else {
        goTo(activeIndex - 1, -1);
      }
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} project viewer`}
      className="fixed inset-0 z-[100] flex items-center justify-center md:p-4 lg:p-6"
    >
      {/* Clickable dark backdrop */}
      <div
        ref={backdropRef}
        onClick={handleClose}
        className="absolute inset-0 bg-[#0D0D0D]/92 backdrop-blur-md"
      />

      {/* Full-screen viewer frame (1-column scrollable page on mobile, 2-column split on tablet/desktop) */}
      <div
        ref={panelRef}
        className="relative z-10 flex h-full w-full flex-col overflow-y-auto bg-bg md:h-[92vh] md:max-h-[860px] md:max-w-7xl md:flex-row md:overflow-hidden md:rounded-2xl md:border md:border-border md:shadow-2xl"
      >
        {/* Sticky top header bar on phone so Close button stays visible */}
        <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-bg/95 px-4 py-3 backdrop-blur-md md:hidden">
          <p className="truncate font-mono text-xs uppercase tracking-wider text-accent">
            {project.title}
          </p>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close project viewer"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text transition-[transform,opacity] duration-200 active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Desktop/Tablet Close button pinned top-right */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close project viewer"
          className="hidden md:inline-flex md:absolute md:top-4 md:right-4 md:z-30 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border bg-bg/90 text-text backdrop-blur-sm transition-[transform,opacity] duration-200 hover:scale-105 hover:border-accent hover:text-accent"
        >
          <X className="h-5 w-5" />
        </button>

        {/* ==================== LEFT SIDE: IMAGE VIEWER (60% desktop, 64% tablet) ==================== */}
        <div className="flex shrink-0 flex-col justify-between bg-[#0A0A0A] p-4 sm:p-6 md:h-full md:w-[64%] md:overflow-y-auto lg:w-[60%]">
          {hasImages && currentImage ? (
            <div className="flex flex-1 flex-col justify-center gap-4">
              {/* Main image stage */}
              <div
                ref={mediaBoxRef}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-surface select-none md:aspect-[16/11]"
              >
                <img
                  ref={slideImgRef}
                  src={currentImage.src}
                  alt={currentImage.alt}
                  decoding="async"
                  className="max-h-full max-w-full object-contain"
                />

                {total > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => goTo(activeIndex - 1, -1)}
                      aria-label="Previous image"
                      className="absolute left-2.5 top-1/2 hidden min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full border border-border bg-bg/85 text-text backdrop-blur-sm transition-[transform,opacity] duration-200 hover:scale-105 hover:border-accent hover:text-accent sm:inline-flex"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => goTo(activeIndex + 1, 1)}
                      aria-label="Next image"
                      className="absolute right-2.5 top-1/2 hidden min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full border border-border bg-bg/85 text-text backdrop-blur-sm transition-[transform,opacity] duration-200 hover:scale-105 hover:border-accent hover:text-accent sm:inline-flex"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                {/* Counter badge ("2 / 5") */}
                <span className="absolute right-3 bottom-3 rounded-full border border-border bg-bg/85 px-3 py-1 font-mono text-xs text-accent backdrop-blur-sm">
                  {activeIndex + 1} / {total}
                </span>
              </div>

              {/* Mobile dots + caption under the picture */}
              <div className="flex flex-col items-center gap-2 text-center">
                {total > 1 && (
                  <div className="flex items-center gap-2 md:hidden">
                    {images.map((img, idx) => (
                      <button
                        key={img.src}
                        type="button"
                        onClick={() => goTo(idx, idx > activeIndex ? 1 : -1)}
                        aria-label={`Go to image ${idx + 1}`}
                        className={`h-2 rounded-full transition-[transform,opacity] duration-200 ${
                          idx === activeIndex
                            ? 'w-5 bg-accent opacity-100'
                            : 'w-2 bg-muted opacity-40'
                        }`}
                      />
                    ))}
                  </div>
                )}

                <p className="max-w-2xl text-xs leading-relaxed text-muted sm:text-sm">
                  {currentImage.caption}
                </p>
              </div>

              {/* Thumbnails strip (lazy-loaded) */}
              {total > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1 md:justify-center">
                  {images.map((img, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={img.src}
                        type="button"
                        onClick={() => goTo(idx, idx > activeIndex ? 1 : -1)}
                        aria-label={`View screenshot ${idx + 1}: ${img.alt}`}
                        aria-current={isActive ? 'true' : undefined}
                        className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition-[transform,opacity] duration-200 sm:h-16 sm:w-24 ${
                          isActive
                            ? 'scale-105 border-accent opacity-100 ring-1 ring-accent'
                            : 'border-border opacity-55 hover:opacity-90'
                        }`}
                      >
                        <img
                          src={img.src}
                          alt={img.alt}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* Nice placeholder when a project has no images */
            <div
              ref={mediaBoxRef}
              className="relative flex min-h-[240px] flex-1 flex-col items-center justify-center overflow-hidden rounded-xl border border-border bg-[#111111] p-6 text-center md:min-h-[360px]"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #262626 1px, transparent 1px), linear-gradient(to bottom, #262626 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute top-1/2 left-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[80px]"
              />

              <div className="relative z-10 flex max-w-md flex-col items-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                  <Layers className="h-6 w-6" />
                </div>
                <p className="mt-4 text-lg font-bold text-text sm:text-2xl">
                  {project.title}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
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
          )}
        </div>

        {/* ==================== RIGHT SIDE: SCROLLABLE DETAILS PANEL (40% desktop, 36% tablet) ==================== */}
        <div className="flex flex-1 flex-col justify-between border-t border-border bg-surface md:h-full md:w-[36%] md:border-t-0 md:border-l lg:w-[40%]">
          <div className="space-y-6 p-5 pb-28 sm:p-6 sm:pb-28 md:flex-1 md:overflow-y-auto md:p-6 md:pr-14 lg:p-8 lg:pr-16">
            {/* 1. Title + small tech tags */}
            <div className="viewer-stagger">
              <h2 className="text-2xl font-bold leading-tight tracking-tight text-text lg:text-3xl">
                {project.title}
              </h2>

              {project.techStack.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.techStack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[11px] text-accent"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* 2. Overview */}
            {overviewText && (
              <div className="viewer-stagger border-t border-border pt-5">
                <h3 className="font-mono text-xs uppercase tracking-widest text-accent">
                  Overview
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-text sm:text-base">
                  {overviewText}
                </p>
              </div>
            )}

            {/* 3. Key Features */}
            {featuresList.length > 0 && (
              <div className="viewer-stagger border-t border-border pt-5">
                <h3 className="font-mono text-xs uppercase tracking-widest text-accent">
                  Key Features
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {featuresList.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-muted"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 4. How It Works */}
            {stepsList.length > 0 && (
              <div className="viewer-stagger border-t border-border pt-5">
                <h3 className="font-mono text-xs uppercase tracking-widest text-accent">
                  How It Works
                </h3>
                <ol className="mt-3 space-y-2.5">
                  {stepsList.map((step, idx) => (
                    <li
                      key={step}
                      className="flex items-start gap-3 text-sm leading-relaxed text-text"
                    >
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/10 font-mono text-[11px] font-semibold text-accent">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* 5. Tech Stack */}
            {project.techStack.length > 0 && (
              <div className="viewer-stagger border-t border-border pt-5">
                <h3 className="font-mono text-xs uppercase tracking-widest text-accent">
                  Tech Stack
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-border bg-bg px-2.5 py-1 font-mono text-xs text-text"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 6. Fixed bottom buttons on phone; anchored bottom bar on tablet/desktop */}
          <div className="viewer-stagger fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-border bg-bg/95 px-4 py-3 backdrop-blur-md md:static md:bg-surface md:px-6 md:py-4 lg:px-8">
            {project.liveUrl &&
              project.liveUrl.toLowerCase() !== 'none' && (
              <a
                href={toExternalUrl(project.liveUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="group/btn inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-bg transition-[transform,opacity] duration-200 hover:-translate-y-0.5 hover:opacity-90 active:scale-[0.98]"
              >
                <span>Live Demo</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
              </a>
            )}

            {githubHref && (
              <a
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group/btn inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-border bg-bg px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-text transition-[transform,opacity] duration-200 hover:-translate-y-0.5 hover:border-accent hover:text-accent active:scale-[0.98]"
              >
                <GitHubIcon className="h-4 w-4" />
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
