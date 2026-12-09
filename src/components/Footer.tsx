import { useEffect, useRef, useState } from 'react';
import type { ComponentType, SVGProps } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone } from 'lucide-react';
import { cvData } from '../data/cv';
import { toExternalUrl } from '../utils/links';
import { prefersReducedMotion } from '../utils/motion';
import { scrollToSection, siteNavLinks } from '../utils/navigation';
import { GitHubIcon, LinkedInIcon } from './SocialIcons';

gsap.registerPlugin(ScrollTrigger);

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

interface CopyableItem {
  id: 'email' | 'phone';
  label: string;
  value: string;
  href: string;
  icon: IconComponent;
}

interface ProfileLinkItem {
  label: string;
  value: string;
  href: string;
  icon: IconComponent;
}

export function Footer() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<'email' | 'phone' | null>(null);

  const allSkills = cvData.skills.flatMap((group) => group.items);
  const hasPhone = cvData.phone.trim().length > 0;

  const copyableItems: CopyableItem[] = [
    {
      id: 'email',
      label: 'Email',
      value: cvData.email,
      href: `mailto:${cvData.email}`,
      icon: Mail,
    },
    ...(hasPhone
      ? [
          {
            id: 'phone' as const,
            label: 'Phone',
            value: cvData.phone,
            href: `tel:${cvData.phone}`,
            icon: Phone,
          },
        ]
      : []),
  ];

  const profileLinks: ProfileLinkItem[] = [
    {
      label: 'LinkedIn',
      value: cvData.linkedin,
      href: toExternalUrl(cvData.linkedin),
      icon: LinkedInIcon,
    },
    {
      label: 'GitHub',
      value: cvData.github,
      href: toExternalUrl(cvData.github),
      icon: GitHubIcon,
    },
  ];

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (marqueeRef.current) {
        gsap.to(marqueeRef.current, {
          xPercent: -50,
          duration: 32,
          ease: 'none',
          repeat: -1,
        });
      }

      gsap.from('.footer-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#contact',
          start: 'top 92%',
          once: true,
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  async function handleCopy(value: string, id: 'email' | 'phone') {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  return (
    <div ref={wrapperRef} className="mt-8">
      {/* Moving strip of all skills above the footer */}
      <div
        aria-label="Skills ticker"
        className="overflow-hidden border-y border-border bg-surface/60 py-5 select-none"
      >
        <div
          ref={marqueeRef}
          className="flex w-max items-center whitespace-nowrap"
        >
          {[0, 1].map((dupIndex) => (
            <div key={dupIndex} className="flex items-center">
              {allSkills.map((skill) => (
                <span
                  key={`${dupIndex}-${skill}`}
                  className="inline-flex items-center gap-6 px-3 font-mono text-sm font-medium tracking-wider text-muted uppercase sm:text-base"
                >
                  <span className="transition-colors hover:text-text">
                    {skill}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-accent"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Large Footer */}
      <footer id="contact" className="bg-bg">
        <div className="mx-auto max-w-5xl px-6 pt-20 pb-12 sm:pt-28 sm:pb-16">
          <div className="footer-reveal">
            <p className="font-mono text-xs uppercase tracking-widest text-accent">
              07 / Contact
            </p>
            <h2 className="mt-4 max-w-3xl text-4xl font-bold leading-none tracking-tight text-text sm:text-6xl lg:text-7xl">
              Let&apos;s Work Together<span className="text-accent">.</span>
            </h2>
          </div>

          <div className="footer-reveal mt-12 grid gap-4 sm:grid-cols-2">
            {copyableItems.map((item) => {
              const Icon = item.icon;
              const isCopied = copiedId === item.id;

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-accent/40 sm:p-6"
                >
                  <a
                    href={item.href}
                    className="group flex min-w-0 items-center gap-4"
                  >
                    <div className="rounded-xl border border-accent/30 bg-accent/10 p-3 text-accent">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-xs uppercase tracking-wider text-muted">
                        {item.label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-medium text-text transition-colors group-hover:text-accent lg:text-base">
                        {item.value}
                      </p>
                    </div>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopy(item.value, item.id)}
                    aria-label={`Copy ${item.label.toLowerCase()}`}
                    className="shrink-0 rounded-lg border border-border p-2.5 text-muted transition-colors hover:border-accent hover:text-accent"
                  >
                    {isCopied ? (
                      <Check className="h-4 w-4 text-accent" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              );
            })}

            {profileLinks.map((profile) => {
              const Icon = profile.icon;

              return (
                <a
                  key={profile.label}
                  href={profile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-accent/50 sm:p-6"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="rounded-xl border border-accent/30 bg-accent/10 p-3 text-accent">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-xs uppercase tracking-wider text-muted">
                        {profile.label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-medium text-text transition-colors group-hover:text-accent lg:text-base">
                        {profile.value}
                      </p>
                    </div>
                  </div>

                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                </a>
              );
            })}
          </div>

          <div className="footer-reveal mt-14 flex flex-col gap-6 border-t border-border pt-8 text-xs text-muted md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {siteNavLinks.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => scrollToSection(e, link.id)}
                  className="inline-flex min-h-[44px] items-center text-xs text-muted transition-colors hover:text-accent md:min-h-0"
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 md:justify-end">
              <p className="font-mono text-text">{cvData.name}</p>
              <p className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-accent" />
                {cvData.location}
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
