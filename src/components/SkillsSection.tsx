import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cvData } from '../data/cv';
import { prefersReducedMotion } from '../utils/motion';
import { SectionHeading } from './SectionHeading';

gsap.registerPlugin(ScrollTrigger);

const skillVisuals = [
  {
    src: '/languages.webp',
    alt: 'JavaScript and Python development workspace',
  },
  {
    src: '/frameworks.webp',
    alt: 'React development dashboard',
  },
  {
    src: '/databases.webp',
    alt: 'Database servers and connected development tools',
  },
  {
    src: '/cs_fundamentals.webp',
    alt: 'Data structures, algorithms, and computer science diagrams',
  },
];

const skillSlugs: Record<string, string> = {
  Languages: 'languages',
  'Frameworks & Libraries': 'frameworks-libraries',
  'Databases & Tools': 'databases-tools',
  'CS Fundamentals': 'cs-fundamentals',
};

interface SkillsSectionProps {
  onSkillNavigate: (
    event: MouseEvent<HTMLAnchorElement>,
    slug: string,
  ) => void;
}

interface PreviewMotion {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  rotation: number;
  rotationVelocity: number;
  targetX: number;
  targetY: number;
  targetRotation: number;
  lastPointerX: number;
  lastPointerY: number;
  lastPointerTime: number;
  hasPointer: boolean;
}

const initialPreviewMotion: PreviewMotion = {
  x: 0,
  y: 0,
  velocityX: 0,
  velocityY: 0,
  rotation: 0,
  rotationVelocity: 0,
  targetX: 0,
  targetY: 0,
  targetRotation: 0,
  lastPointerX: 0,
  lastPointerY: 0,
  lastPointerTime: 0,
  hasPointer: false,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function SkillsSection({ onSkillNavigate }: SkillsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const previewCardRef = useRef<HTMLDivElement>(null);
  const previewMotionRef = useRef<PreviewMotion>({
    ...initialPreviewMotion,
  });
  const previewVisibleRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewAssetsReady, setPreviewAssetsReady] = useState(false);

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

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>('.skill-row');
      rows.forEach((row) => {
        const pills = row.querySelectorAll('.skill-pill');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: 'top 92%',
            once: true,
          },
        });

        tl.from(row, {
          y: 28,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        if (pills.length > 0) {
          tl.from(
            pills,
            {
              y: 12,
              opacity: 0,
              duration: 0.4,
              stagger: 0.04,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            },
            '-=0.35',
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const card = previewCardRef.current;
    if (!card) return;
    gsap.set(card, { opacity: 0, scale: 0.8 });
    if (prefersReducedMotion()) return;

    const motion = previewMotionRef.current;
    const tick = (_time: number, deltaTime: number) => {
      if (!previewVisibleRef.current) return;

      const delta = Math.min(deltaTime / 1000, 0.032);
      const accelerationX =
        (motion.targetX - motion.x) * 140 - motion.velocityX * 22;
      const accelerationY =
        (motion.targetY - motion.y) * 140 - motion.velocityY * 22;
      const accelerationRotation =
        (motion.targetRotation - motion.rotation) * 140 -
        motion.rotationVelocity * 22;

      motion.velocityX += accelerationX * delta;
      motion.velocityY += accelerationY * delta;
      motion.rotationVelocity += accelerationRotation * delta;
      motion.x += motion.velocityX * delta;
      motion.y += motion.velocityY * delta;
      motion.rotation += motion.rotationVelocity * delta;

      gsap.set(card, {
        x: motion.x,
        y: motion.y,
        rotation: motion.rotation,
      });
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      gsap.killTweensOf(card);
      gsap.set(card, { clearProps: 'transform,opacity' });
      previewVisibleRef.current = false;
      previewMotionRef.current = { ...initialPreviewMotion };
    };
  }, []);

  const movePreview = (clientX: number, clientY: number) => {
    const card = previewCardRef.current;
    if (!card) return;

    const motion = previewMotionRef.current;
    const cardWidth = card.offsetWidth;
    const cardHeight = card.offsetHeight;
    const margin = 16;
    const offset = 24;
    let targetX = clientX + offset;

    if (targetX + cardWidth > window.innerWidth - margin) {
      targetX = clientX - cardWidth - offset;
    }

    targetX = clamp(targetX, margin, window.innerWidth - cardWidth - margin);
    const targetY = clamp(
      clientY - cardHeight / 2,
      margin,
      window.innerHeight - cardHeight - margin,
    );
    const now = performance.now();

    if (!motion.hasPointer) {
      motion.x = targetX;
      motion.y = targetY;
      motion.targetX = targetX;
      motion.targetY = targetY;
      motion.hasPointer = true;
      gsap.set(card, { x: targetX, y: targetY, rotation: 0 });
    } else {
      const elapsed = Math.max(now - motion.lastPointerTime, 1);
      const pointerVelocityX =
        (clientX - motion.lastPointerX) / elapsed;
      motion.targetRotation = clamp(pointerVelocityX * 0.8, -1.5, 1.5);
      motion.targetX = targetX;
      motion.targetY = targetY;
      if (prefersReducedMotion()) {
        gsap.set(card, { x: targetX, y: targetY, rotation: 0 });
      }
    }

    motion.lastPointerX = clientX;
    motion.lastPointerY = clientY;
    motion.lastPointerTime = now;
  };

  const showPreview = (
    index: number,
    clientX: number,
    clientY: number,
  ) => {
    const card = previewCardRef.current;
    if (!card) return;

    setActiveIndex(index);
    movePreview(clientX, clientY);

    if (previewVisibleRef.current) return;

    previewVisibleRef.current = true;
    setPreviewVisible(true);
    gsap.killTweensOf(card);
    gsap.to(card, {
      opacity: 1,
      scale: 1,
      duration: prefersReducedMotion() ? 0 : 0.35,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const hidePreview = () => {
    const card = previewCardRef.current;
    previewVisibleRef.current = false;
    setPreviewVisible(false);
    previewMotionRef.current.targetRotation = 0;
    if (!card) return;

    gsap.killTweensOf(card);
    gsap.to(card, {
      opacity: 0,
      scale: 0.8,
      duration: prefersReducedMotion() ? 0 : 0.16,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  return (
    <section
      id="skills"
      data-theme="light"
      ref={sectionRef}
      className="mx-auto max-w-5xl border-t border-border px-4 py-16 sm:px-6 sm:py-24"
    >
      <SectionHeading label="03 / Skills" title="Skills & Expertise" />

      <div
        className="skills-rows divide-y divide-border border-y border-border select-none"
        onPointerLeave={hidePreview}
      >
        {cvData.skills.map((group, index) => {
          const rowNumber = String(index + 1).padStart(2, '0');
          const slug = skillSlugs[group.category];
          const isActive = previewVisible && activeIndex === index;
          const dimRow =
            previewVisible && activeIndex !== null && activeIndex !== index;

          return (
            <Link
              key={group.category}
              to={`/skills/${slug}`}
              aria-label={`Explore ${group.category} skills`}
              onClick={(event) => onSkillNavigate(event, slug)}
              className={`skill-row group grid grid-cols-[minmax(0,1fr)_44px] items-center gap-x-4 px-3 py-6 transition-[background-color,opacity] duration-300 sm:px-5 md:grid-cols-[minmax(220px,0.9fr)_minmax(0,1.8fr)_44px] md:gap-6 md:py-7 ${
                isActive ? 'bg-surface' : ''
              } ${dimRow ? 'opacity-50' : 'opacity-100'} cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#141414]`}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') {
                  showPreview(index, event.clientX, event.clientY);
                }
              }}
              onPointerMove={(event) => {
                if (event.pointerType === 'mouse') {
                  movePreview(event.clientX, event.clientY);
                }
              }}
            >
              <div className="flex min-w-0 items-baseline gap-3 md:gap-4">
                <span className="shrink-0 font-mono text-xs font-medium text-muted sm:text-sm">
                  {rowNumber} /
                </span>
                <h3 className="text-sm font-semibold tracking-wide text-text uppercase sm:text-base lg:text-lg">
                  {group.category}
                </h3>
              </div>

              <div className="col-span-2 flex flex-wrap gap-2 md:col-span-1">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="skill-pill rounded-full border border-[#F4F1EA]/20 bg-[#141414] px-3 py-1.5 text-xs font-medium text-[#EFECE6] sm:px-3.5 sm:text-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <span
                aria-hidden="true"
                className="row-arrow col-start-2 row-start-1 flex h-10 w-10 items-center justify-center rounded-full border border-border text-text transition-[background-color,color,transform] duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:bg-[#141414] group-hover:text-[#EFECE6] md:col-start-3"
              >
                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-out group-hover:rotate-45" />
              </span>
            </Link>
          );
        })}
      </div>

      <div
        ref={previewCardRef}
        aria-hidden="true"
        className="skill-preview-card pointer-events-none fixed top-0 left-0 z-[50] overflow-hidden rounded-xl border border-[#D6D1C7]/80 opacity-0 shadow-[0_24px_70px_rgba(20,20,20,0.2)] will-change-transform"
      >
        {skillVisuals.map((visual, index) => (
          <img
            key={visual.src}
            src={previewAssetsReady ? visual.src : undefined}
            alt={visual.alt}
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out ${
              activeIndex === index ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#141414]/85 via-[#141414]/25 to-transparent px-5 pt-14 pb-4 text-[#EFECE6]">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
            {activeIndex === null
              ? ''
              : `${String(activeIndex + 1).padStart(2, '0')} / ${cvData.skills[
                  activeIndex
                ].category}`}
          </span>
          <ArrowUpRight className="h-4 w-4" />
        </div>
      </div>
    </section>
  );
}
