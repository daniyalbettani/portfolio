import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from 'react-router-dom';
import { cvData } from '../data/cv';
import { BackPill } from '../components/BackPill';
import { Footer } from '../components/Footer';
import { prefersReducedMotion } from '../utils/motion';
import { useTransitionNavigate } from '../utils/TransitionProvider';
import { saveOrigin } from '../utils/origin';

gsap.registerPlugin(ScrollTrigger);

export function AllProjects() {
  const pageRef = useRef<HTMLElement>(null);
  const transitions = useTransitionNavigate();
  const location = useLocation();

  useEffect(() => {
    document.title = 'All projects — Daniyal Aziz';
  }, []);

  useEffect(() => {
    const state = location.state as
      | { restoreProjectId?: string; scrollY?: number }
      | null;
    if (!state) return;
    const restore = () => {
      const target = state.restoreProjectId
        ? document.getElementById(state.restoreProjectId)
        : null;
      if (target) {
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
        ScrollTrigger.refresh();
        ScrollTrigger.update();
      } else if (Number.isFinite(state.scrollY)) {
        window.scrollTo({ top: state.scrollY, behavior: 'instant' });
      }
    };
    document.fonts?.ready.then(() => requestAnimationFrame(restore));
  }, [location.key, location.state]);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const reducedMotion = prefersReducedMotion();
    const context = gsap.context(() => {
      const headingWords = gsap.utils.toArray<HTMLElement>('.all-projects-heading-word');
      const cards = gsap.utils.toArray<HTMLElement>('.all-project-card');

      if (!reducedMotion) {
        gsap.from(headingWords, {
          yPercent: 110,
          stagger: 0.08,
          duration: 1,
          ease: 'expo.out',
        });

        cards.forEach((card) => {
          gsap.from(card, {
            y: 60,
            opacity: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true,
            },
          });
        });
      }
    }, page);

    return () => context.revert();
  }, []);

  return (
    <main
      ref={pageRef}
      className="all-projects-page min-h-screen overflow-x-clip bg-[var(--cream)] text-[var(--charcoal)]"
    >
      <BackPill theme="light" />
      <div className="mx-auto max-w-[1440px] px-5 pt-32 pb-24 sm:px-8 lg:px-12 lg:pt-40">
        <p className="section-title section-title-label">
          <span className="text-[var(--coral)]">02</span>
          <span className="text-[var(--muted-on-light)]"> / ALL PROJECTS</span>
        </p>

        <div className="mt-8 flex items-end gap-4">
          <h1 className="overflow-hidden text-[clamp(48px,9vw,150px)] leading-[0.9] font-medium tracking-[-0.04em]">
            <span className="all-projects-heading-word block">All projects</span>
          </h1>
          <span className="mb-[0.08em] text-[clamp(18px,2vw,28px)] text-[var(--coral)]">
            ({String(cvData.projects.length).padStart(2, '0')})
          </span>
        </div>

        <div className="mt-14 h-px bg-[var(--line-on-light)] sm:mt-20" />

        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-2">
          {cvData.projects.map((project) => {
            return (
              <Link
                key={project.slug}
                id={`project-card-${project.slug}`}
                to={`/projects/${project.slug}`}
                onClick={(event) => {
                  event.preventDefault();
                  saveOrigin({ page: 'all-projects', slug: project.slug, scrollY: window.scrollY });
                  transitions.navigate(`/projects/${project.slug}`, project.fullTitle, {
                    state: { from: 'all-projects', slug: project.slug },
                  });
                }}
                className="all-project-card group block"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-[var(--cream-2)]">
                  <img
                    src={project.gallery[0]?.src ?? project.cardImage.src}
                    alt={project.gallery[0]?.alt ?? project.cardImage.alt}
                    width={project.gallery[0]?.width ?? project.cardImage.width}
                    height={project.gallery[0]?.height ?? project.cardImage.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-[600ms] ease-out group-hover:scale-[1.04]"
                  />
                </div>

                <div className="mt-6 grid grid-cols-[minmax(0,1fr)_44px] gap-x-5">
                  <div className="min-w-0">
                    <h2 className="all-project-title w-fit text-[28px] leading-tight font-semibold">
                      {project.fullTitle}
                    </h2>
                  </div>
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line-on-light)] transition-[background-color,color,transform] duration-300 group-hover:rotate-45 group-hover:bg-[var(--coral)] group-hover:text-[var(--charcoal)]"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <section className="mt-28 flex flex-col items-start justify-between gap-8 border-t border-[var(--line-on-light)] pt-12 sm:flex-row sm:items-center">
          <h2 className="max-w-[900px] text-[clamp(36px,6vw,72px)] leading-[0.95] font-medium tracking-[-0.03em]">
            Have a project in mind?
          </h2>
          <a
            href={`mailto:${cvData.email}`}
            className="shrink-0 rounded-full bg-[var(--coral)] px-7 py-4 text-sm font-medium text-[var(--charcoal)]"
          >
            Let's talk
          </a>
        </section>
      </div>
      <Footer />
    </main>
  );
}
