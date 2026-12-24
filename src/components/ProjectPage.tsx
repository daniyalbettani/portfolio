import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, MoveUpRight } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { cvData } from '../data/cv';
import type { ProjectItem, ProjectImage } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { useMagnetic } from '../utils/useMagnetic';
import { BackPill } from './BackPill';
import { Footer } from './Footer';
import { useTransitionNavigate } from '../utils/TransitionProvider';

gsap.registerPlugin(ScrollTrigger);

interface ProjectPageProps {
  overlayRef: RefObject<HTMLDivElement | null>;
  onTransitionComplete: () => void;
}

interface ProjectRouteState {
  transitionFromHome?: boolean;
  transitionFromProject?: boolean;
}

interface ProjectFeature {
  title: string;
  description: string;
  stack?: boolean;
}

interface ProjectProcess {
  title: string;
  description: string;
}

interface ProjectPresentation {
  tag: string;
  heroVisual: ProjectImage;
  secondVisual: ProjectImage;
  meta: { label: string; value: string }[];
  secondaryTitle: string;
  secondaryDescription: string;
  features: ProjectFeature[];
  process: ProjectProcess[];
}

function splitTitleIntoLines(title: string) {
  const words = title.split(/\s+/);
  const lineCount = Math.min(3, Math.max(2, Math.ceil(words.length / 3)));
  const lines: string[] = [];
  let wordIndex = 0;

  for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
    const remainingLines = lineCount - lineIndex;
    const remainingWords = words.length - wordIndex;
    const wordsForLine = Math.ceil(remainingWords / remainingLines);
    lines.push(words.slice(wordIndex, wordIndex + wordsForLine).join(' '));
    wordIndex += wordsForLine;
  }

  return lines;
}

function ProjectNotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-5 bg-bg px-5 text-center text-text">
      <h1 className="text-4xl font-medium">Project not found</h1>
      <Link
        to="/"
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-charcoal px-6 text-sm font-medium text-cream hover:bg-accent hover:text-charcoal"
      >
        Back home
      </Link>
    </main>
  );
}

function hasExternalUrl(url?: string) {
  return Boolean(url?.trim() && url.trim().toLowerCase() !== 'none');
}

function getProjectPresentation(project: ProjectItem): ProjectPresentation {
  const heroVisual = project.gallery[0] ?? project.cardImage;
  const secondVisual = project.gallery[1] ?? project.cardImage;
  return {
    tag: project.listTitle,
    heroVisual,
    secondVisual,
    meta: [
      { label: 'Role', value: project.meta.role },
      { label: 'Type', value: project.meta.type },
      { label: 'Focus', value: project.meta.focus },
    ],
    secondaryTitle: project.fullTitle,
    secondaryDescription: project.overview,
    features: project.details.slice(0, 3).map((description) => ({
      title: 'Project detail',
      description,
    })),
    process: project.details.slice(0, 3).map((description, index) => ({
      title: ['Architecture', 'Implementation', 'Details'][index] ?? 'Details',
      description,
    })),
  };
}

export function ProjectPage({
  overlayRef,
  onTransitionComplete,
}: ProjectPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const rootRef = useRef<HTMLElement>(null);
  const transitions = useTransitionNavigate();
  const liveDemoRef = useRef<HTMLAnchorElement>(null);
  const githubRef = useRef<HTMLAnchorElement>(null);
  const nextProjectRef = useRef<HTMLAnchorElement>(null);
  useMagnetic(liveDemoRef, true, {
    radius: 100,
    strength: 0.1,
    maxOffset: 8,
    duration: 0.4,
  });
  useMagnetic(githubRef, true, {
    radius: 100,
    strength: 0.1,
    maxOffset: 8,
    duration: 0.4,
  });
  useMagnetic(nextProjectRef, true, {
    radius: 140,
    strength: 0.08,
    maxOffset: 10,
    duration: 0.45,
  });

  const incomingTransition = useMemo(() => {
    const state = location.state as ProjectRouteState | null;
    return Boolean(state?.transitionFromHome || state?.transitionFromProject);
  }, [location.state]);
  const project = cvData.projects.find((item) => item.slug === slug);

  useEffect(() => {
    document.title = project
      ? `${project.fullTitle} | Daniyal Aziz`
      : 'Project not found | Daniyal Aziz';
  }, [project]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!project || !root) return;

    const context = gsap.context(() => {
      if (prefersReducedMotion()) return;

      const titleLines = gsap.utils.toArray<HTMLElement>(
        '.project-title-line',
      );
      const metaItems = gsap.utils.toArray<HTMLElement>(
        '.project-meta-item',
      );

      gsap.from(titleLines, {
        y: 44,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.project-hero-tag, .project-hero-actions', {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        delay: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from(metaItems, {
        y: 20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        delay: 0.25 + titleLines.length * 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils
        .toArray<HTMLElement>('.project-reveal')
        .forEach((element) => {
          const isImage = element.classList.contains(
            'project-reveal-image',
          );
          gsap.fromTo(
            element,
            {
              y: isImage ? 26 : 30,
              opacity: 0,
              ...(isImage ? { scale: 1.025 } : {}),
            },
            {
              y: 0,
              opacity: 1,
              ...(isImage ? { scale: 1 } : {}),
              duration: 0.8,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: element,
                start: 'top 88%',
                once: true,
              },
            },
          );
        });

      gsap.utils
        .toArray<HTMLElement>('.project-parallax')
        .forEach((image) => {
          const frame = image.closest<HTMLElement>('.project-parallax-frame');
          if (!frame) return;
          gsap.fromTo(image,
            { y: -15 },
            { y: 15,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          });
        });
    }, root);

    ScrollTrigger.refresh();

    return () => {
      context.revert();
    };
  }, [project]);

  useLayoutEffect(() => {
    if (!project) return;

    const overlay = overlayRef.current;
    const shouldFadeOverlay =
      incomingTransition && !prefersReducedMotion() && overlay !== null;
    const finishTransition = () => {
      onTransitionComplete();
      if (incomingTransition) {
        navigate(location.pathname, { replace: true, state: null });
      }
    };

    if (!overlay || !shouldFadeOverlay) {
      if (overlay) {
        gsap.set(overlay, { opacity: 0 });
        overlay.style.pointerEvents = 'none';
      }
      finishTransition();
      return;
    }

    gsap.set(overlay, { opacity: 1 });
    overlay.style.pointerEvents = 'auto';
    const overlayTween = gsap.to(overlay, {
      opacity: 0,
      duration: 0.65,
      ease: 'power1.out',
      onComplete: finishTransition,
    });

    return () => {
      overlayTween.kill();
      overlay.style.pointerEvents = 'none';
    };
  }, [
    incomingTransition,
    location.pathname,
    navigate,
    onTransitionComplete,
    overlayRef,
    project,
  ]);

  if (!project) return <ProjectNotFound />;

  const presentation = getProjectPresentation(project);
  const titleLines = splitTitleIntoLines(project.fullTitle);
  const nextProject = getNextProject(project);

  const handleImageLoad = () => ScrollTrigger.refresh();
  return (
    <>
    <main
      ref={rootRef}
      data-theme="light"
      className="project-page min-h-screen overflow-x-clip bg-bg text-text"
    >
      <BackPill theme="light" />
      <div className="mx-auto max-w-[1440px] px-5 pt-24 pb-20 sm:px-8 sm:pt-32 sm:pb-28 lg:px-12">
        <section className="project-hero pt-14 sm:pt-20 lg:pt-28">
          <p className="project-hero-tag inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 font-sans text-sm uppercase tracking-[0.16em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-charcoal" />
            {presentation.tag}
          </p>

          <h1 className="mt-8 max-w-[1220px] text-[clamp(3.2rem,9.3vw,9rem)] leading-[0.88] font-normal tracking-[-0.02em] [text-wrap:balance]">
            {titleLines.map((line, index) => (
              <span
                className="project-title-line block"
                key={`${index}-${line}`}
              >
                {line}
              </span>
            ))}
          </h1>

          <div className="mt-12 grid border-y border-border sm:mt-16 sm:grid-cols-2 md:grid-cols-3">
            {presentation.meta.map((item, index) => (
              <div
                className={`project-meta-item min-w-0 border-t border-border px-4 py-5 first:border-t-0 sm:px-5 sm:py-6 md:border-t-0 md:border-l md:first:border-l-0 md:first:pl-0 ${
                  index === 0 ? 'sm:border-t-0' : ''
                }`}
                key={item.label}
              >
                <p className="font-sans text-sm uppercase tracking-[0.15em] text-muted">
                  {item.label}
                </p>
                <p className="mt-3 max-w-[220px] text-base leading-snug sm:text-lg">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="project-hero-actions mt-8 flex flex-wrap gap-3 sm:mt-10">
            {hasExternalUrl(project.liveUrl) && (
              <a
                ref={liveDemoRef}
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-12 items-center gap-4 rounded-full bg-charcoal px-6 text-sm text-cream transition-[background-color,color,transform] duration-300 hover:-translate-y-1 hover:bg-accent hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                Live Demo
                <MoveUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
            {hasExternalUrl(project.githubUrl) && (
              <a
                ref={githubRef}
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-12 items-center gap-4 rounded-full border border-border bg-surface px-6 text-sm transition-colors duration-300 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                GitHub Source
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
          </div>
        </section>

        <figure className="project-reveal project-reveal-image project-parallax-frame mt-14 overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_20px_50px_rgba(22,21,19,0.16)] sm:mt-20">
          <div className="relative aspect-[16/9] overflow-hidden">
            <img
              src={presentation.heroVisual.src}
              alt={presentation.heroVisual.alt}
              width={presentation.heroVisual.width}
              height={presentation.heroVisual.height}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              onLoad={handleImageLoad}
              className="project-parallax absolute -top-[5%] block h-[110%] w-full object-cover object-top"
            />
          </div>
        </figure>

        <section className="project-reveal mt-16 grid gap-8 sm:mt-24 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] md:items-end md:gap-16">
          <div>
            <p className="font-sans text-sm uppercase tracking-[0.16em] text-muted">
              The experience
            </p>
            <h2 className="mt-4 max-w-xl text-[clamp(2rem,4.6vw,4.5rem)] leading-[0.95] tracking-[-0.02em]">
              {presentation.secondaryTitle}
            </h2>
          </div>
          <p className="max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
            {presentation.secondaryDescription}
          </p>
        </section>

        <section className="project-reveal project-reveal-image project-parallax-frame mt-10 grid gap-8 sm:mt-14 md:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)] md:items-center md:gap-12">
          <figure className="overflow-hidden rounded-3xl border border-border bg-surface">
            <div className="relative aspect-[16/10] overflow-hidden">
              <img
                src={presentation.secondVisual.src}
                alt={presentation.secondVisual.alt}
                width={presentation.secondVisual.width}
                height={presentation.secondVisual.height}
                loading="lazy"
                decoding="async"
                onLoad={handleImageLoad}
                className="project-parallax absolute -top-[5%] block h-[110%] w-full object-cover object-top"
              />
            </div>
            <figcaption className="border-t border-border px-4 py-3 font-sans text-sm uppercase tracking-[0.14em] text-muted sm:px-5 sm:py-4">
                {project.slug === 'voice-restaurant-ordering'
                  ? 'Admin dashboard'
                  : 'Analytics dashboard'}
            </figcaption>
          </figure>

          <div className="md:py-6">
            <h3 className="mt-4 text-2xl leading-tight tracking-[-0.02em] sm:text-3xl">
              {project.fullTitle}
            </h3>
            <p className="mt-5 max-w-lg leading-relaxed text-muted sm:text-lg">
              {project.overview}
            </p>
          </div>
        </section>

        <section className="mt-20 sm:mt-28">
          <div className="project-reveal border-t border-border pt-8 sm:pt-10">
            <p className="font-sans text-sm uppercase tracking-[0.16em] text-muted">
              02 / Process & Execution
            </p>
            <h2 className="mt-3 max-w-3xl text-[clamp(2rem,5vw,4.5rem)] leading-[0.95] tracking-[-0.02em]">
              {project.fullTitle}
            </h2>
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {presentation.process.map((item, index) => (
              <article
                className="project-process-card project-reveal min-h-[230px] rounded-3xl p-5 sm:p-7"
                key={item.title}
              >
                <p className="project-process-card-step font-sans text-sm uppercase tracking-[0.14em]">
                  Step {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-10 text-xl tracking-[-0.02em] sm:text-2xl">
                  {item.title}
                </h3>
                <p className="project-process-card-body mt-3 text-sm leading-relaxed sm:text-base">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>

      </div>
      <nav
        aria-label="Project navigation"
        className="project-reveal w-full"
      >
          <Link
            ref={nextProjectRef}
            to={`/projects/${nextProject.slug}`}
            onClick={(event) => {
              event.preventDefault();
              transitions.navigate(`/projects/${nextProject.slug}`, nextProject.fullTitle, {
                replace: true,
              });
            }}
            data-theme="dark"
            className="group flex min-h-[360px] w-full flex-col justify-between bg-charcoal px-9 pb-[120px] pt-[160px] text-cream sm:px-14"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="font-sans text-sm uppercase tracking-[0.17em] text-cream/70">
                NEXT PROJECT
              </span>
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/50 transition-colors duration-300 group-hover:bg-coral">
                <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45" />
              </span>
            </div>
            <div className="mt-16 flex items-end gap-5">
              <span
                aria-hidden="true"
                className="pb-2 text-[clamp(48px,8vw,96px)] leading-none text-transparent [-webkit-text-stroke:1px_var(--cream)]"
              >
                {String((cvData.projects.findIndex((item) => item.slug === nextProject.slug) + 1)).padStart(2, '0')}
              </span>
              <span className="project-next-title relative z-0 max-w-5xl text-[clamp(48px,9vw,140px)] leading-[0.88] font-medium tracking-[-0.02em] [text-wrap:balance]">
                {nextProject.fullTitle}
              </span>
            </div>
          </Link>
      </nav>
    </main>
    <Footer />
    </>
  );
}


function getNextProject(project: ProjectItem) {
  const currentIndex = cvData.projects.findIndex(
    (item) => item.slug === project.slug,
  );
  return cvData.projects[(currentIndex + 1) % cvData.projects.length];
}
