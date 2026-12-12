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
    <div ref={headingRef} className="mb-8">
      <p className="section-heading-reveal font-mono text-xs uppercase tracking-widest text-accent">
        {label}
      </p>
      <h2 className="section-heading-reveal mt-2 text-2xl font-bold tracking-tight text-text sm:text-3xl">
        {title}
      </h2>
    </div>
  );
}
