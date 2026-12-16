import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../utils/motion';

gsap.registerPlugin(ScrollTrigger);

interface SectionHeadingProps {
  label: string;
  title: string;
}

export function SectionHeading({ label, title }: SectionHeadingProps) {
  const headingRef = useRef<HTMLDivElement>(null);
  const labelParts = /^(\d+)\s*\/\s*(.*)$/.exec(label);

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading || prefersReducedMotion()) return;

    const context = gsap.context(() => {
      gsap.from(heading.querySelectorAll('.section-heading-reveal'), {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: heading,
          start: 'top 88%',
          once: true,
        },
      });
    }, heading);

    return () => context.revert();
  }, []);

  return (
    <div ref={headingRef} className="section-title">
      <p className="section-title section-title-label section-heading-reveal">
        {labelParts ? (
          <>
            <span className="text-accent">{labelParts[1]}</span>
            <span className="text-muted"> / {labelParts[2]}</span>
          </>
        ) : (
          <span className="text-muted">{label}</span>
        )}
      </p>
      <h2 className="section-title section-title-heading section-heading-reveal">
        {title}
      </h2>
    </div>
  );
}
