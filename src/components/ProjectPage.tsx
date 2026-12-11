import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { cvData } from '../data/cv';
import type { ProjectItem } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { useSiteMotion } from '../utils/useSiteMotion';
import { useMagnetic } from '../utils/useMagnetic';

gsap.registerPlugin(ScrollTrigger);

interface ProjectPageProps {
  overlayRef: RefObject<HTMLDivElement | null>;
  onTransitionComplete: () => void;
}

interface ProjectRouteState {
  transitionFromHome?: boolean;
}

const backToProjectsState = { scrollToSection: 'projects' };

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
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-5 bg-[#EDE8DF] px-5 text-center text-[#161513]">
      <h1 className="text-4xl font-medium">Project not found</h1>
      <Link
        to="/"
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#161513] px-6 text-sm font-medium text-[#EDE8DF] hover:opacity-80"
      >
        Back home
      </Link>
    </main>
  );
}

function hasExternalUrl(url?: string) {
  return Boolean(url?.trim() && url.trim().toLowerCase() !== 'none');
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
  useMagnetic(projectNameRef, true, {
    radius: 120,
    strength: 0.16,
    maxOffset: 16,
    duration: 0.55,
  });
  const incomingTransition = useMemo(
    () =>
      (location.state as ProjectRouteState | null)?.transitionFromHome ===
      true,
    [location.state],
  );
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
        y: 40,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from(metaItems, {
        y: 20,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        delay: 0.1 + titleLines.length * 0.1,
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
              y: isImage ? 24 : 28,
              opacity: 0,
              ...(isImage ? { scale: 1.05 } : {}),
            },
            {
              y: 0,
              opacity: 1,
              ...(isImage ? { scale: 1 } : {}),
              duration: 0.7,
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
      duration: 0.6,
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

  const titleLines = splitTitleIntoLines(project.fullTitle);
  const heroImage = project.gallery[0] ?? project.cardImage;
  const nextProject = getNextProject(project);
  const metaItems = Object.entries(project.meta);
  const handleImageLoad = () => ScrollTrigger.refresh();

  return (
    <main
      ref={rootRef}
      data-theme="light"
      className="project-page min-h-screen overflow-x-clip bg-[#EDE8DF] text-[#161513]"
    >
      <div className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 sm:pb-28 lg:px-12">
        <header className="pt-8 sm:pt-10">
          <Link
            ref={projectNameRef}
            to="/"
            replace
            state={backToProjectsState}
            className="inline-flex min-h-11 items-center text-lg font-medium"
          >
            Daniyal Aziz.
          </Link>
        </header>

        <section className="pt-12 sm:pt-16 lg:pt-20">
          <h1 className="text-[clamp(2.5rem,7.2vw,5rem)] leading-[0.98] font-normal tracking-[-0.035em] [text-wrap:balance]">
            {titleLines.map((line, index) => (
              <span className="project-title-line block" key={`${index}-${line}`}>
                {line}
              </span>
            ))}
          </h1>

          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-7 sm:mt-12 md:grid-cols-4 md:gap-x-8">
            {metaItems.map(([label, value]) => (
              <div className="project-meta-item min-w-0" key={label}>
                <p className="text-xs capitalize text-[#161513]/55">
                  {label}
                </p>
                <div className="my-3 h-px w-full max-w-[120px] bg-[#161513]/25" />
                <p className="text-lg leading-snug">{value || '—'}</p>
              </div>
            ))}
          </div>

          <Link
            to="/"
            replace
            state={backToProjectsState}
            className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full border border-[#161513]/35 px-6 text-sm transition-colors hover:bg-[#161513] hover:text-[#EDE8DF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#161513] sm:mt-10"
          >
            Back to projects
          </Link>
        </section>

        <figure className="project-reveal project-reveal-image mt-10 overflow-hidden rounded-lg sm:mt-14">
          <img
            src={heroImage.src}
            alt={heroImage.alt}
            width={heroImage.width}
            height={heroImage.height}
            loading="lazy"
            decoding="async"
            onLoad={handleImageLoad}
            className="block h-auto w-full"
          />
        </figure>

        <section className="mt-12 grid gap-10 md:mt-16 md:grid-cols-[minmax(0,1.4fr)_minmax(220px,0.6fr)] md:gap-16">
          <div>
            <p className="project-reveal max-w-3xl text-lg leading-relaxed sm:text-xl">
              {project.overview}
            </p>
            <div className="project-reveal mt-7 flex flex-wrap gap-3">
              {hasExternalUrl(project.liveUrl) && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#161513] px-6 text-sm text-[#EDE8DF] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#161513]"
                >
                  Live Demo
                </a>
              )}
              {hasExternalUrl(project.githubUrl) && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#161513]/40 px-6 text-sm transition-colors hover:bg-[#161513] hover:text-[#EDE8DF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#161513]"
                >
                  GitHub
                </a>
              )}
            </div>
          </div>

          <div className="project-reveal">
            <h2 className="text-[28px] leading-tight font-normal">
              Tech used:
            </h2>
            <ul className="mt-4 space-y-2 text-base text-[#161513]/75">
              {project.tech.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-16 border-t border-[#161513]/20 pt-5 sm:mt-24">
          <p className="project-reveal text-xs text-[#161513]/55">
            Project details
          </p>
          <div className="mx-auto mt-8 max-w-3xl space-y-5 sm:mt-12">
            {project.details.map((detail) => (
              <p
                className="project-reveal text-base leading-relaxed sm:text-lg"
                key={detail}
              >
                {detail}
              </p>
            ))}
          </div>
        </section>

        {project.gallery.slice(1).map((image) => (
          <figure
            className="project-reveal project-reveal-image mt-8 overflow-hidden rounded-lg sm:mt-12"
            key={image.src}
          >
            <img
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              loading="lazy"
              decoding="async"
              onLoad={handleImageLoad}
              className="block h-auto w-full"
            />
          </figure>
        ))}

        <nav
          aria-label="Project navigation"
          className="project-reveal mt-20 border-t border-[#161513]/20 pt-6 sm:mt-28"
        >
          <p className="text-sm text-[#161513]/55">Next project</p>
          <Link
            to={`/projects/${nextProject.slug}`}
            className="mt-4 block text-[clamp(2.5rem,12vw,8rem)] leading-[0.95] tracking-[-0.03em] transition-colors duration-300 hover:text-[#161513]/50 [text-wrap:balance]"
          >
            {nextProject.fullTitle}
          </Link>
        </nav>
      </div>
    </main>
  );
}

function getNextProject(project: ProjectItem) {
  const currentIndex = cvData.projects.findIndex(
    (item) => item.slug === project.slug,
  );
  return cvData.projects[(currentIndex + 1) % cvData.projects.length];
}
