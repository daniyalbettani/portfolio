import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import type { MouseEvent, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownLeft, ArrowUpRight, MoveUpRight } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { cvData } from '../data/cv';
import type { ProjectItem, ProjectImage } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { getHomeReturnState } from '../utils/homeScroll';
import { useSiteMotion } from '../utils/useSiteMotion';
import { useMagnetic } from '../utils/useMagnetic';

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

const backToProjectsState = () => getHomeReturnState('projects');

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
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-5 bg-[#EFECE6] px-5 text-center text-[#141414]">
      <h1 className="text-4xl font-medium">Project not found</h1>
      <Link
        to="/"
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#141414] px-6 text-sm font-medium text-[#EFECE6] hover:opacity-80"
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
  const isVoiceProject = project.slug === 'voice-restaurant-ordering';
  const heroVisual: ProjectImage = isVoiceProject
    ? {
        src: '/voiceBite%20ai.webp',
        alt: 'VoiceBite customer voice-ordering interface across desktop and mobile',
        width: 1344,
        height: 768,
      }
    : {
        src: '/ai%20interview%20practice.webp',
        alt: 'AI Interview Practice speech session with an interactive audio waveform',
        width: 1344,
        height: 768,
      };
  const secondVisual: ProjectImage = isVoiceProject
    ? {
        src: '/voiceBite%20admin.webp',
        alt: 'VoiceBite live kitchen dispatch and restaurant admin dashboard',
        width: 1344,
        height: 768,
      }
    : {
        src: '/ai%20interview%20analytics.webp',
        alt: 'AI Interview Practice evaluation and performance analytics dashboard',
        width: 1344,
        height: 768,
      };

  if (isVoiceProject) {
    return {
      tag: 'AI-Powered Voice Application',
      heroVisual,
      secondVisual,
      meta: [
        { label: 'Role', value: 'Full Stack Developer' },
        { label: 'Type', value: 'Voice Web Application' },
        { label: 'Focus', value: 'Real-Time Speech Processing' },
        { label: 'Period', value: '2024' },
      ],
      secondaryTitle: 'From customer voice to kitchen dispatch.',
      secondaryDescription:
        'A voice-first ordering experience for customers, paired with a live operations view that keeps the restaurant team close to every order.',
      features: [
        {
          title: 'Real-Time Audio Streaming',
          description:
            'Socket.io carries bidirectional audio and session updates, with speech interaction designed for Roman Urdu and English.',
        },
        {
          title: 'Automated Fulfillment',
          description:
            'Orders move from the conversation into a structured workflow with live kitchen status and customer order tracking.',
        },
        {
          title: 'Technical Stack',
          description:
            'A focused set of tools supports the voice interface, API layer, realtime updates, and persistence.',
          stack: true,
        },
      ],
      process: [
        {
          title: 'Architecture',
          description:
            'A React client connects to Express REST endpoints and Socket.io sessions, with MongoDB and Mongoose managing structured order data.',
        },
        {
          title: 'Implementation',
          description:
            'The experience combines speech-led ordering, menu and cart management, authentication, and a restaurant dashboard for order operations.',
        },
        {
          title: 'Outcome',
          description:
            'Customers can place orders through voice interaction while the restaurant team follows the order lifecycle and kitchen status.',
        },
      ],
    };
  }

  return {
    tag: 'Intelligent Speech Evaluation',
    heroVisual,
    secondVisual,
    meta: [
      { label: 'Role', value: 'Full Stack Developer' },
      { label: 'Type', value: 'AI Interview Platform' },
      { label: 'Focus', value: 'Speech & AI Evaluation' },
      { label: 'Period', value: project.meta.year || '2026' },
    ],
    secondaryTitle: 'A practice session with a clear next step.',
    secondaryDescription:
      'A guided interview flow pairs spoken or typed answers with structured scoring, focused feedback, and a reviewable performance summary.',
    features: [
      {
        title: 'Interactive Speech Sessions',
        description:
          'Candidates can answer by speaking or typing, with questions read aloud and the session kept focused on the selected role and level.',
      },
      {
        title: 'AI Evaluation & Analytics',
        description:
          'Each answer receives a score and concise feedback, followed by a total score and AI-generated summary.',
      },
      {
        title: 'Technical Stack',
        description:
          'The platform combines a typed React experience, API services, AI generation, and interview history.',
        stack: true,
      },
    ],
    process: [
      {
        title: 'Architecture',
        description:
          'A React and TypeScript interface works with Node.js and Express services, Gemini-powered question generation, and MongoDB Atlas.',
      },
      {
        title: 'Implementation',
        description:
          'Each interview contains five role-aware questions and supports spoken or typed answers, per-answer scoring, and short feedback.',
      },
      {
        title: 'Outcome',
        description:
          'A completed session presents a score out of 50, an AI summary, and saved history so unfinished interviews can be continued.',
      },
    ],
  };
}

export function ProjectPage({
  overlayRef,
  onTransitionComplete,
}: ProjectPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { scrollTo } = useSiteMotion();
  const rootRef = useRef<HTMLElement>(null);
  const projectNameRef = useRef<HTMLAnchorElement>(null);
  const liveDemoRef = useRef<HTMLAnchorElement>(null);
  const githubRef = useRef<HTMLAnchorElement>(null);
  const nextProjectRef = useRef<HTMLAnchorElement>(null);
  useMagnetic(projectNameRef, true, {
    radius: 120,
    strength: 0.16,
    maxOffset: 16,
    duration: 0.55,
  });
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

    scrollTo(0);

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
          gsap.to(image, {
            yPercent: -5,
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
  }, [project, scrollTo]);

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
  const handleNextProjectNavigate = (
    event: MouseEvent<HTMLAnchorElement>,
  ) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    const destination = `/projects/${nextProject.slug}`;
    const overlay = overlayRef.current;

    if (!overlay || prefersReducedMotion()) {
      navigate(destination, {
        state: { transitionFromProject: false },
      });
      return;
    }

    gsap.killTweensOf(overlay);
    overlay.style.pointerEvents = 'auto';
    gsap.to(overlay, {
      opacity: 1,
      duration: 0.35,
      ease: 'power2.out',
      onComplete: () => {
        navigate(destination, {
          state: { transitionFromProject: true },
        });
      },
    });
  };

  return (
    <main
      ref={rootRef}
      data-theme="light"
      className="project-page min-h-screen overflow-x-clip bg-[#EFECE6] text-[#141414]"
    >
      <div className="mx-auto max-w-[1440px] px-5 pt-24 pb-20 sm:px-8 sm:pt-32 sm:pb-28 lg:px-12">
        <header className="flex items-center justify-between border-b border-[#D6D1C7] py-6 sm:py-8">
          <Link
            ref={projectNameRef}
            to="/"
            replace
            state={backToProjectsState()}
            className="inline-flex min-h-11 items-center text-lg font-medium tracking-[-0.04em]"
          >
            Daniyal Aziz.
          </Link>
          <Link
            to="/"
            replace
            state={backToProjectsState()}
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#141414]/65 transition-colors hover:text-[#141414] sm:text-xs"
          >
            <ArrowDownLeft className="h-4 w-4" />
            Back to projects
          </Link>
        </header>

        <section className="project-hero pt-14 sm:pt-20 lg:pt-28">
          <p className="project-hero-tag inline-flex items-center gap-2 rounded-full border border-[#D6D1C7] bg-[#F4F1EA] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#141414]/75 sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#141414]" />
            {presentation.tag}
          </p>

          <h1 className="mt-8 max-w-[1220px] text-[clamp(3.2rem,9.3vw,9rem)] leading-[0.88] font-normal tracking-[-0.065em] [text-wrap:balance]">
            {titleLines.map((line, index) => (
              <span
                className="project-title-line block"
                key={`${index}-${line}`}
              >
                {line}
              </span>
            ))}
          </h1>

          <div className="mt-12 grid border-y border-[#D6D1C7] sm:mt-16 sm:grid-cols-2 md:grid-cols-4">
            {presentation.meta.map((item, index) => (
              <div
                className={`project-meta-item min-w-0 border-t border-[#D6D1C7] px-4 py-5 first:border-t-0 sm:px-5 sm:py-6 md:border-t-0 md:border-l md:first:border-l-0 md:first:pl-0 ${
                  index === 0 ? 'sm:border-t-0' : ''
                }`}
                key={item.label}
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#141414]/50 sm:text-xs">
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
                className="group inline-flex min-h-12 items-center gap-4 rounded-full bg-[#141414] px-6 text-sm text-[#EFECE6] shadow-[0_8px_24px_rgba(20,20,20,0.12)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141414]"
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
                className="group inline-flex min-h-12 items-center gap-4 rounded-full border border-[#D6D1C7] bg-[#F4F1EA] px-6 text-sm transition-colors duration-300 hover:border-[#141414] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141414]"
              >
                GitHub Source
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
          </div>
        </section>

        <figure className="project-reveal project-reveal-image project-parallax-frame mt-14 overflow-hidden rounded-2xl border border-[#E2DDD5] bg-[#F4F1EA] shadow-[0_28px_90px_rgba(20,20,20,0.1)] sm:mt-20">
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
              className="project-parallax absolute -top-[5%] block h-[110%] w-full object-cover"
            />
          </div>
          <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DDD5] px-4 py-3 font-mono text-[9px] uppercase tracking-[0.14em] text-[#141414]/55 sm:px-6 sm:py-4 sm:text-[10px]">
            <span>{project.listTitle}</span>
            <span>Product interface · {presentation.meta[2].value}</span>
          </figcaption>
        </figure>

        <section className="project-reveal mt-16 grid gap-8 sm:mt-24 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] md:items-end md:gap-16">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#141414]/50 sm:text-xs">
              The experience
            </p>
            <h2 className="mt-4 max-w-xl text-[clamp(2rem,4.6vw,4.5rem)] leading-[0.95] tracking-[-0.05em]">
              {presentation.secondaryTitle}
            </h2>
          </div>
          <p className="max-w-2xl text-lg leading-relaxed text-[#141414]/70 sm:text-xl">
            {presentation.secondaryDescription}
          </p>
        </section>

        <section className="project-reveal project-reveal-image project-parallax-frame mt-10 grid gap-8 sm:mt-14 md:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)] md:items-center md:gap-12">
          <figure className="overflow-hidden rounded-2xl border border-[#E2DDD5] bg-[#F4F1EA] shadow-[0_24px_70px_rgba(20,20,20,0.08)]">
            <div className="relative aspect-[16/10] overflow-hidden">
              <img
                src={presentation.secondVisual.src}
                alt={presentation.secondVisual.alt}
                width={presentation.secondVisual.width}
                height={presentation.secondVisual.height}
                loading="lazy"
                decoding="async"
                onLoad={handleImageLoad}
                className="project-parallax absolute -top-[5%] block h-[110%] w-full object-cover"
              />
              {!project.slug.includes('voice-restaurant') && (
                <div className="absolute right-4 bottom-4 left-4 flex flex-wrap gap-2">
                  {['Score overview', 'Speech rhythm', 'AI feedback'].map(
                    (highlight) => (
                      <span
                        key={highlight}
                        className="rounded-full border border-white/35 bg-[#EFECE6]/90 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#141414] shadow-sm backdrop-blur-sm transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:bg-[#141414] hover:text-[#EFECE6]"
                      >
                        {highlight}
                      </span>
                    ),
                  )}
                </div>
              )}
            </div>
            <figcaption className="border-t border-[#E2DDD5] px-4 py-3 font-mono text-[9px] uppercase tracking-[0.14em] text-[#141414]/55 sm:px-5 sm:py-4 sm:text-[10px]">
              {isVoiceProject(project)
                ? 'Operations view · Kitchen dispatch'
                : 'Evaluation view · Performance analytics'}
            </figcaption>
          </figure>

          <div className="md:py-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#141414]/50 sm:text-xs">
              Built for the full journey
            </p>
            <h3 className="mt-4 text-2xl leading-tight tracking-[-0.04em] sm:text-3xl">
              {isVoiceProject(project)
                ? 'One clear handoff from conversation to fulfillment.'
                : 'A session that turns practice into measurable progress.'}
            </h3>
            <p className="mt-5 max-w-lg leading-relaxed text-[#141414]/70 sm:text-lg">
              {isVoiceProject(project)
                ? 'The customer-facing ordering flow and the restaurant operations dashboard are designed as two views of the same live order lifecycle.'
                : 'Question delivery, answer capture, scoring, and feedback come together in a single reviewable interview flow.'}
            </p>
          </div>
        </section>

        <section className="mt-20 border-t border-[#D6D1C7] pt-8 sm:mt-28 sm:pt-10">
          <div className="project-reveal flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#141414]/50 sm:text-xs">
                01 / Capabilities
              </p>
              <h2 className="mt-3 text-[clamp(2rem,5vw,4.5rem)] leading-[0.95] tracking-[-0.05em]">
                Made to feel effortless.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#141414]/60 sm:text-base">
              A considered interface, backed by practical engineering choices.
            </p>
          </div>

          <div className="mt-8 grid border-t border-[#D6D1C7] sm:grid-cols-2 lg:grid-cols-3">
            {presentation.features.map((feature, index) => (
              <article
                className="project-reveal min-h-[245px] border-b border-[#D6D1C7] py-6 sm:px-5 sm:py-7 lg:border-l lg:first:border-l-0 lg:first:pl-0"
                key={feature.title}
              >
                <p className="font-mono text-[10px] tracking-[0.14em] text-[#141414]/45">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-8 text-xl tracking-[-0.03em] sm:text-2xl">
                  {feature.title}
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#141414]/65 sm:text-base">
                  {feature.description}
                </p>
                {feature.stack && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {project.tech.map((item) => (
                      <li
                        className="rounded-full border border-[#D6D1C7] bg-[#F4F1EA] px-3 py-1.5 text-xs text-[#141414]/75"
                        key={item}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="mt-20 sm:mt-28">
          <div className="project-reveal border-t border-[#D6D1C7] pt-8 sm:pt-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#141414]/50 sm:text-xs">
              02 / Process & Execution
            </p>
            <h2 className="mt-3 max-w-3xl text-[clamp(2rem,5vw,4.5rem)] leading-[0.95] tracking-[-0.05em]">
              Thoughtful from architecture to outcome.
            </h2>
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {presentation.process.map((item, index) => (
              <article
                className="project-reveal min-h-[230px] rounded-xl border border-[#D6D1C7] bg-[#F4F1EA] p-5 sm:p-7"
                key={item.title}
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#141414]/45">
                  Step {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-10 text-xl tracking-[-0.03em] sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#141414]/65 sm:text-base">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <nav
          aria-label="Project navigation"
          className="project-reveal mt-20 sm:mt-28"
        >
          <Link
            ref={nextProjectRef}
            to={`/projects/${nextProject.slug}`}
            onClick={handleNextProjectNavigate}
            className="group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl bg-[#141414] p-6 text-[#EFECE6] transition-transform duration-500 hover:-translate-y-1 sm:min-h-[280px] sm:p-10 lg:p-14"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.17em] text-[#EFECE6]/55 sm:text-xs">
                Next Project
              </span>
              <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </div>
            <span className="max-w-5xl text-[clamp(2rem,7vw,6.5rem)] leading-[0.95] tracking-[-0.055em] [text-wrap:balance]">
              {nextProject.fullTitle}
            </span>
            <span className="mt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#EFECE6]/55 sm:text-xs">
              Explore the case study
            </span>
          </Link>
        </nav>
      </div>
    </main>
  );
}

function isVoiceProject(project: ProjectItem) {
  return project.slug === 'voice-restaurant-ordering';
}

function getNextProject(project: ProjectItem) {
  const currentIndex = cvData.projects.findIndex(
    (item) => item.slug === project.slug,
  );
  return cvData.projects[(currentIndex + 1) % cvData.projects.length];
}
