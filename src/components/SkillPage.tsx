import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
} from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { cvData } from '../data/cv';
import { getHomeReturnState } from '../utils/homeScroll';
import { prefersReducedMotion } from '../utils/motion';
import { useMagnetic } from '../utils/useMagnetic';
import { useSiteMotion } from '../utils/useSiteMotion';

gsap.registerPlugin(ScrollTrigger);

interface SkillPageProps {
  overlayRef: RefObject<HTMLDivElement | null>;
  onTransitionComplete: () => void;
}

interface SkillStat {
  label: string;
  value: string;
}

interface SkillModule {
  number: string;
  title: string;
  description: string;
  tags: string[];
}

interface SkillPageContent {
  slug: string;
  category: string;
  title: string;
  overview: string;
  visual: string;
  visualAlt: string;
  stats: SkillStat[];
  modules: SkillModule[];
}

interface SkillRouteState {
  transitionFromHome?: boolean;
  transitionFromSkill?: boolean;
  scrollToSection?: string;
  scrollToY?: number;
}

const skillPages: SkillPageContent[] = [
  {
    slug: 'languages',
    category: 'Languages',
    title: 'Languages & Syntax',
    overview:
      'A practical language mix across interface work, services, data, and computer science fundamentals.',
    visual: '/f29deb5d-c230-46a8-ae54-61f55a09990a.webp',
    visualAlt:
      'Languages and syntax learning dashboard with JavaScript, Python, C++, and web standards',
    stats: [
      { label: 'Core languages', value: 'JavaScript · Python · C++' },
      { label: 'Web standards', value: 'HTML5 · CSS3' },
      { label: 'Applied in', value: '2 featured applications' },
      { label: 'Working style', value: 'Async · readable · precise' },
    ],
    modules: [
      {
        number: '01',
        title: 'JavaScript (ES6+)',
        description:
          'Modern application logic, asynchronous event flows, and performance-aware browser code.',
        tags: ['Async event loop', 'ES modules', 'Performance'],
      },
      {
        number: '02',
        title: 'Python',
        description:
          'A flexible language for scripting, automation, and integration with data or machine-learning workflows.',
        tags: ['Scripting', 'Automation', 'ML integration'],
      },
      {
        number: '03',
        title: 'C++',
        description:
          'A lower-level perspective on systems, memory management, and the cost of computation.',
        tags: ['Systems', 'Memory', 'Efficiency'],
      },
      {
        number: '04',
        title: 'HTML5 & CSS3',
        description:
          'Semantic document structure and responsive visual systems for clear, accessible interfaces.',
        tags: ['Semantics', 'Responsive layout', 'Accessibility'],
      },
    ],
  },
  {
    slug: 'frameworks-libraries',
    category: 'Frameworks & Libraries',
    title: 'Frameworks & Libraries',
    overview:
      'A connected full-stack toolkit for responsive interfaces, realtime messaging, and reliable API delivery.',
    visual: '/d8ff18b4-3bfe-48c6-bdd3-a1db649d3737.webp',
    visualAlt:
      'Framework architecture board connecting React, Socket.io, Express, Node.js, and Tailwind CSS',
    stats: [
      { label: 'Architecture layers', value: '04 connected roles' },
      { label: 'Realtime channel', value: 'Socket.io' },
      { label: 'Applied in', value: '2 featured applications' },
      { label: 'Interface system', value: 'React · Tailwind CSS' },
    ],
    modules: [
      {
        number: '01',
        title: 'Client State',
        description:
          'React components and hooks organize interface state into focused, reusable units.',
        tags: ['React', 'Hooks', 'State management'],
      },
      {
        number: '02',
        title: 'WebSocket Gateway',
        description:
          'Socket.io supports bidirectional messages for live application events and session updates.',
        tags: ['Socket.io', 'Events', 'Realtime'],
      },
      {
        number: '03',
        title: 'Backend Server',
        description:
          'Node.js and Express structure API routes, application logic, and service boundaries.',
        tags: ['Node.js', 'Express', 'REST APIs'],
      },
      {
        number: '04',
        title: 'Styling System',
        description:
          'Tailwind CSS utilities help keep responsive layouts and visual details consistent.',
        tags: ['Tailwind CSS', 'Responsive UI', 'Design tokens'],
      },
    ],
  },
  {
    slug: 'databases-tools',
    category: 'Databases & Tools',
    title: 'Databases & Tools',
    overview:
      'Data modeling, API inspection, and collaborative delivery practices that support the entire build lifecycle.',
    visual: '/bec08bff-94e9-4364-ac29-226c9a7bdcfc.webp',
    visualAlt:
      'Database and tools architecture showing MongoDB modeling, indexing, version control, and CI/CD',
    stats: [
      { label: 'Data layer', value: 'MongoDB · Mongoose' },
      { label: 'Workflow tools', value: 'Git · GitHub · Postman' },
      { label: 'API practice', value: 'RESTful services' },
      { label: 'Delivery focus', value: 'Model · test · ship' },
    ],
    modules: [
      {
        number: '01',
        title: 'Document Modeling',
        description:
          'MongoDB documents and Mongoose schemas organize application data around clear domain relationships.',
        tags: ['MongoDB', 'Mongoose', 'Aggregations'],
      },
      {
        number: '02',
        title: 'Version Control & Collaboration',
        description:
          'Git and GitHub support traceable changes, reviewable pull requests, and shared development workflows.',
        tags: ['Git', 'GitHub', 'PR workflows'],
      },
      {
        number: '03',
        title: 'Deployment & Tools',
        description:
          'API testing and delivery practices help validate integrations and make releases repeatable.',
        tags: ['Postman', 'CI/CD', 'Deployment'],
      },
    ],
  },
  {
    slug: 'cs-fundamentals',
    category: 'CS Fundamentals',
    title: 'Computer Science Fundamentals',
    overview:
      'Core ideas in object-oriented design, data structures, and algorithm analysis applied to practical software work.',
    visual: '/a226e64f-e402-4682-924f-fdfd1a53b522.webp',
    visualAlt:
      'Computer science fundamentals board showing object-oriented design, graphs, trees, and complexity',
    stats: [
      { label: 'Core disciplines', value: 'OOP · Algorithms' },
      { label: 'Structure families', value: 'Trees · Graphs · Hash tables' },
      { label: 'Analysis lens', value: 'Big-O complexity' },
      { label: 'Applied in', value: 'Design · problem solving' },
    ],
    modules: [
      {
        number: '01',
        title: 'Object-Oriented Programming',
        description:
          'Encapsulation, inheritance, and polymorphism help shape maintainable models and clear responsibilities.',
        tags: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Patterns'],
      },
      {
        number: '02',
        title: 'Core Data Structures',
        description:
          'Trees, graphs, and hash tables offer different ways to represent relationships and retrieve information.',
        tags: ['Trees', 'Graphs', 'Hash tables'],
      },
      {
        number: '03',
        title: 'Algorithm Analysis',
        description:
          'Big-O reasoning compares search and sort strategies by how their work grows with input size.',
        tags: ['Big-O', 'Search', 'Sorting'],
      },
    ],
  },
];

const codeSamples: Record<string, string> = {
  JavaScript: `async function loadOrder(id) {
  const response = await fetch(\`/api/orders/\${id}\`);
  if (!response.ok) throw new Error('Order unavailable');
  return response.json();
}`,
  Python: `def summarize_orders(orders):
    total = sum(order["total"] for order in orders)
    return {
        "count": len(orders),
        "total": total,
    }`,
  'C++': `int binarySearch(const vector<int>& values, int target) {
  int low = 0, high = values.size() - 1;
  while (low <= high) {
    const int mid = low + (high - low) / 2;
    if (values[mid] == target) return mid;
  }
  return -1;
}`,
};

const backToSkillsState = () => getHomeReturnState('skills');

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

function SkillNotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-5 bg-[#EFECE6] px-5 text-center text-[#141414]">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#141414]/55">
        Skill category
      </p>
      <h1 className="text-4xl font-medium">This category is not available.</h1>
      <Link
        to="/"
        state={backToSkillsState()}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#141414] px-6 text-sm text-[#EFECE6]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to skills
      </Link>
    </main>
  );
}

function LanguageCodePanel() {
  const [language, setLanguage] = useState('JavaScript');

  return (
    <section className="skill-detail-module rounded-2xl border border-[#D6D1C7] bg-[#F4F1EA] p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#141414]/50">
            Syntax board
          </p>
          <h2 className="mt-2 text-2xl tracking-[-0.04em]">
            One idea, three languages.
          </h2>
        </div>
        <div
          aria-label="Choose a code sample"
          className="flex rounded-full border border-[#D6D1C7] p-1"
        >
          {Object.keys(codeSamples).map((item) => (
            <button
              aria-pressed={language === item}
              className={`rounded-full px-3 py-1.5 font-mono text-[10px] transition-colors ${
                language === item
                  ? 'bg-[#141414] text-[#EFECE6]'
                  : 'text-[#141414]/60 hover:text-[#141414]'
              }`}
              key={item}
              onClick={() => setLanguage(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <pre className="mt-6 min-h-44 overflow-x-auto rounded-xl bg-[#141414] p-5 text-xs leading-6 text-[#EFECE6] sm:p-6 sm:text-sm">
        <code>{codeSamples[language]}</code>
      </pre>
      <p className="mt-3 text-xs text-[#141414]/50">
        Illustrative syntax examples; snippets are not executed in the browser.
      </p>
    </section>
  );
}

function FrameworkSystemsPanel() {
  const architecture = [
    { title: 'Client state', detail: 'React · hooks' },
    { title: 'Realtime gateway', detail: 'Socket.io events' },
    { title: 'Backend server', detail: 'Node.js · Express' },
    { title: 'Styling system', detail: 'Tailwind CSS' },
  ];
  const logs = [
    ['01', 'client', 'view mounted'],
    ['02', 'socket', 'session connected'],
    ['03', 'api', 'response received'],
  ];
  const bars = [
    { label: 'Interface state', width: '76%' },
    { label: 'API boundary', width: '58%' },
    { label: 'Realtime events', width: '88%' },
    { label: 'Render cycle', width: '68%' },
  ];

  return (
    <section className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
      <div className="skill-detail-module rounded-2xl border border-[#D6D1C7] bg-[#F4F1EA] p-5 sm:p-7">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#141414]/50">
          Application architecture
        </p>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          {architecture.map((item, index) => (
            <div
              className="flex min-h-24 items-center justify-between gap-3 rounded-xl border border-[#D6D1C7] bg-[#EFECE6] p-4"
              key={item.title}
            >
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#141414]/45">
                  Layer {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-2 text-sm font-medium">{item.title}</h3>
                <p className="mt-1 text-xs text-[#141414]/60">{item.detail}</p>
              </div>
              {index < architecture.length - 1 && (
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-[#141414]/35"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <div className="skill-detail-module rounded-2xl border border-[#D6D1C7] bg-[#141414] p-5 text-[#EFECE6] sm:p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#EFECE6]/55">
            Example event trace
          </p>
          <ul className="mt-5 space-y-3">
            {logs.map(([number, source, message]) => (
              <li
                className="grid grid-cols-[24px_70px_1fr] gap-2 border-b border-[#EFECE6]/15 pb-2 font-mono text-[10px]"
                key={number}
              >
                <span className="text-[#EFECE6]/40">{number}</span>
                <span>{source}</span>
                <span className="text-[#EFECE6]/65">{message}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[9px] text-[#EFECE6]/40">
            Illustrative flow, not a live system log.
          </p>
        </div>
        <div className="skill-detail-module rounded-2xl border border-[#D6D1C7] bg-[#F4F1EA] p-5 sm:p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#141414]/50">
            Delivery signals
          </p>
          <div className="mt-5 space-y-3">
            {bars.map((bar) => (
              <div className="grid grid-cols-[110px_1fr] items-center gap-3" key={bar.label}>
                <span className="text-[10px] text-[#141414]/65">
                  {bar.label}
                </span>
                <span className="h-1.5 overflow-hidden rounded-full bg-[#D6D1C7]/70">
                  <span
                    className="block h-full rounded-full bg-[#141414]"
                    style={{ width: bar.width }}
                  />
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[9px] text-[#141414]/45">
            Relative architecture emphasis · illustrative
          </p>
        </div>
      </div>
    </section>
  );
}

function DataWorkflowPanel() {
  const stages = ['Commit', 'Review', 'CI checks', 'Deploy'];
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <div className="skill-detail-module rounded-2xl border border-[#D6D1C7] bg-[#F4F1EA] p-5 sm:p-7">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#141414]/50">
          Delivery workflow
        </p>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stages.map((stage, index) => (
            <div className="flex items-center gap-2" key={stage}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D6D1C7] bg-[#EFECE6] font-mono text-[10px]">
                0{index + 1}
              </span>
              <span className="text-xs">{stage}</span>
              {index < stages.length - 1 && (
                <ArrowRight className="hidden h-3 w-3 text-[#141414]/35 sm:block" />
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <article className="skill-detail-module rounded-2xl border border-[#D6D1C7] bg-[#141414] p-5 text-[#EFECE6]">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#EFECE6]/55">
            Query planning
          </p>
          <h3 className="mt-6 text-lg">Index with intent.</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#EFECE6]/65">
            Shape document access around real query patterns and consider
            indexes where repeated lookups benefit.
          </p>
        </article>
        <article className="skill-detail-module rounded-2xl border border-[#D6D1C7] bg-[#F4F1EA] p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#141414]/50">
            Read efficiency
          </p>
          <h3 className="mt-6 text-lg">Cache deliberately.</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#141414]/65">
            Evaluate cache boundaries against freshness, invalidation, and
            the actual read/write shape of the feature.
          </p>
        </article>
      </div>
    </section>
  );
}

function ComplexityPanel() {
  const complexity = [
    { label: 'O(1)', width: '18%' },
    { label: 'O(log n)', width: '31%' },
    { label: 'O(n)', width: '48%' },
    { label: 'O(n log n)', width: '67%' },
    { label: 'O(n²)', width: '91%' },
  ];

  return (
    <section className="skill-detail-module rounded-2xl border border-[#D6D1C7] bg-[#141414] p-5 text-[#EFECE6] sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#EFECE6]/55">
            Complexity reference
          </p>
          <h2 className="mt-2 text-2xl tracking-[-0.04em]">
            Compare how work grows.
          </h2>
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-[#EFECE6]/55">
          A conceptual ordering for discussion—not benchmark measurements.
        </p>
      </div>
      <div className="mt-7 space-y-3">
        {complexity.map((item) => (
          <div className="grid grid-cols-[86px_1fr] items-center gap-4" key={item.label}>
            <span className="font-mono text-xs">{item.label}</span>
            <span className="h-2 overflow-hidden rounded-full bg-[#EFECE6]/10">
              <span
                className="block h-full rounded-full bg-[#EFECE6]/75"
                style={{ width: item.width }}
              />
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function SkillPage({
  overlayRef,
  onTransitionComplete,
}: SkillPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { scrollTo } = useSiteMotion();
  const rootRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLAnchorElement>(null);
  const nextRef = useRef<HTMLAnchorElement>(null);
  const detail = skillPages.find((item) => item.slug === slug);
  const category = detail
    ? cvData.skills.find((item) => item.category === detail.category)
    : undefined;
  const detailIndex = detail
    ? skillPages.findIndex((item) => item.slug === detail.slug)
    : -1;
  const nextPage =
    detailIndex >= 0
      ? skillPages[(detailIndex + 1) % skillPages.length]
      : undefined;
  const titleLines = detail ? splitTitleIntoLines(detail.title) : [];
  const incomingTransition = Boolean(
    (location.state as SkillRouteState | null)?.transitionFromHome ||
      (location.state as SkillRouteState | null)?.transitionFromSkill,
  );

  useMagnetic(backRef, true, {
    radius: 110,
    strength: 0.1,
    maxOffset: 9,
    duration: 0.45,
  });
  useMagnetic(nextRef, true, {
    radius: 140,
    strength: 0.08,
    maxOffset: 10,
    duration: 0.45,
  });

  useEffect(() => {
    document.title = detail
      ? `${detail.category} | Skills | Daniyal Aziz`
      : 'Skill category not found | Daniyal Aziz';
  }, [detail]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!detail || !root) return;

    scrollTo(0);
    const context = gsap.context(() => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        root,
        { opacity: 0, scale: 0.98, y: 12 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
      gsap.from('.skill-detail-title-line', {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils
        .toArray<HTMLElement>('.skill-deep-reveal')
        .forEach((element) => {
          gsap.fromTo(
            element,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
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

      const image = root.querySelector<HTMLElement>('.skill-page-parallax');
      const frame = image?.closest<HTMLElement>('.skill-page-visual');
      if (image && frame) {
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
      }
    }, root);

    ScrollTrigger.refresh();
    return () => context.revert();
  }, [detail, scrollTo]);

  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    if (!detail || !incomingTransition || prefersReducedMotion()) {
      gsap.set(overlay, { opacity: 0 });
      overlay.style.pointerEvents = 'none';
      onTransitionComplete();
      return;
    }

    gsap.set(overlay, { opacity: 1 });
    overlay.style.pointerEvents = 'auto';
    const tween = gsap.to(overlay, {
      opacity: 0,
      duration: 0.65,
      ease: 'power1.out',
      onComplete: () => {
        onTransitionComplete();
        navigate(location.pathname, { replace: true, state: null });
      },
    });

    return () => {
      tween.kill();
      overlay.style.pointerEvents = 'none';
    };
  }, [
    detail,
    incomingTransition,
    location.pathname,
    navigate,
    onTransitionComplete,
    overlayRef,
  ]);

  const transitionTo = (
    event: MouseEvent<HTMLAnchorElement>,
    destination: string,
    state: SkillRouteState,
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
    const overlay = overlayRef.current;
    if (!overlay || prefersReducedMotion()) {
      navigate(destination, { state });
      return;
    }

    gsap.killTweensOf(overlay);
    overlay.style.pointerEvents = 'auto';
    gsap.to(overlay, {
      opacity: 1,
      duration: 0.35,
      ease: 'power2.out',
      onComplete: () => navigate(destination, { state }),
    });
  };

  if (!detail || !category || !nextPage) return <SkillNotFound />;

  return (
    <main
      ref={rootRef}
      data-theme="light"
      className="skill-detail-page min-h-screen overflow-x-clip bg-[#EFECE6] text-[#141414]"
    >
      <div className="mx-auto max-w-[1440px] px-5 pt-24 pb-20 sm:px-8 sm:pt-32 sm:pb-28 lg:px-12">
        <header className="relative z-10 -mx-5 flex items-center justify-between border-b border-[#D6D1C7]/80 bg-[#EFECE6]/90 px-5 py-4 backdrop-blur-md sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
          <Link
            ref={backRef}
            to="/"
            state={backToSkillsState()}
            onClick={(event) =>
              transitionTo(event, '/', {
                ...getHomeReturnState('skills'),
                scrollToSection: 'skills',
                transitionFromSkill: true,
              })
            }
            className="group inline-flex min-h-10 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em] text-[#141414]/65 transition-colors hover:text-[#141414] sm:text-xs"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to overview
          </Link>
          <p className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-[#141414]/45 sm:block">
            Daniyal Aziz <span className="px-2">/</span> Skills
          </p>
        </header>

        <div className="pt-8 sm:pt-12">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#141414]/50 sm:text-xs">
            <Link
              className="transition-colors hover:text-[#141414]"
              to="/"
              state={backToSkillsState()}
              onClick={(event) =>
                transitionTo(event, '/', {
                  ...getHomeReturnState('skills'),
                  scrollToSection: 'skills',
                  transitionFromSkill: true,
                })
              }
            >
              03 / Skills
            </Link>
            <span className="px-2 text-[#141414]/30">/</span>
            {detail.category}
          </p>

          <section className="pt-10 sm:pt-16 lg:pt-20">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)] lg:items-end lg:gap-16">
              <h1 className="max-w-[1000px] text-[clamp(3.2rem,9vw,8.5rem)] leading-[0.9] tracking-[-0.065em] [text-wrap:balance]">
                {titleLines.map((line, index) => (
                  <span
                    className="skill-detail-title-line block overflow-hidden pb-[0.08em]"
                    key={`${index}-${line}`}
                  >
                    {line}
                  </span>
                ))}
              </h1>
              <p className="skill-deep-reveal max-w-xl pb-2 text-lg leading-relaxed text-[#141414]/65 sm:text-xl">
                {detail.overview}
              </p>
            </div>

            <div className="skill-deep-reveal mt-10 grid border-y border-[#D6D1C7] sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
              {detail.stats.map((stat, index) => (
                <div
                  className={`border-t border-[#D6D1C7] px-4 py-5 first:border-t-0 sm:px-5 sm:py-6 lg:border-t-0 lg:border-l lg:first:border-l-0 lg:first:pl-0 ${
                    index < 2 ? 'sm:border-t-0' : ''
                  }`}
                  key={stat.label}
                >
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#141414]/45 sm:text-[10px]">
                    {stat.label}
                  </p>
                  <p className="mt-3 text-base leading-snug sm:text-lg">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <figure className="skill-deep-reveal skill-page-visual relative mt-12 overflow-hidden rounded-2xl border border-[#E2DDD5] bg-[#F4F1EA] shadow-[0_28px_90px_rgba(20,20,20,0.11)] sm:mt-16">
            <div className="relative aspect-[16/9] overflow-hidden">
              <img
                alt={detail.visualAlt}
                className="skill-page-parallax absolute -top-[5%] h-[110%] w-full object-cover"
                decoding="async"
                fetchPriority="high"
                height="768"
                src={detail.visual}
                width="1344"
              />
              <span className="absolute right-4 bottom-4 rounded-full border border-[#D6D1C7]/70 bg-[#EFECE6]/90 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#141414]/65 backdrop-blur-sm sm:right-6 sm:bottom-6">
                {detail.category}
              </span>
            </div>
            <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DDD5] px-4 py-3 font-mono text-[9px] uppercase tracking-[0.14em] text-[#141414]/50 sm:px-6 sm:py-4 sm:text-[10px]">
              <span>{category.items.join(' · ')}</span>
              <span>Skill study / {String(detailIndex + 1).padStart(2, '0')}</span>
            </figcaption>
          </figure>

          <section className="mt-20 sm:mt-28">
            <div className="skill-deep-reveal flex flex-wrap items-end justify-between gap-5 border-t border-[#D6D1C7] pt-8 sm:pt-10">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#141414]/50 sm:text-xs">
                  01 / Core practice
                </p>
                <h2 className="mt-3 text-[clamp(2rem,5vw,4.5rem)] leading-[0.95] tracking-[-0.05em]">
                  A toolkit, applied with intent.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-[#141414]/60 sm:text-base">
                From first principles to production features, each part has a
                clear role in the larger system.
              </p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {detail.modules.map((module) => (
                <article
                  className="skill-deep-reveal group min-h-[225px] rounded-2xl border border-[#D6D1C7] bg-[#F4F1EA] p-5 transition-colors duration-300 hover:bg-[#F8F6F1] sm:p-7"
                  key={module.number}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[10px] tracking-[0.14em] text-[#141414]/45">
                      {module.number} / {detail.category}
                    </p>
                    <ArrowUpRight className="h-4 w-4 text-[#141414]/45 transition-transform duration-300 group-hover:-translate-y-0.5" />
                  </div>
                  <h3 className="mt-8 text-xl tracking-[-0.03em] sm:text-2xl">
                    {module.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#141414]/65 sm:text-base">
                    {module.description}
                  </p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {module.tags.map((tag) => (
                      <li
                        className="rounded-full border border-[#D6D1C7] px-3 py-1.5 text-[10px] text-[#141414]/65 sm:text-xs"
                        key={tag}
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          {detail.slug === 'languages' && (
            <div className="skill-deep-reveal mt-14 sm:mt-20">
              <LanguageCodePanel />
            </div>
          )}
          {detail.slug === 'frameworks-libraries' && (
            <div className="skill-deep-reveal mt-14 sm:mt-20">
              <FrameworkSystemsPanel />
            </div>
          )}
          {detail.slug === 'databases-tools' && (
            <div className="skill-deep-reveal mt-14 sm:mt-20">
              <DataWorkflowPanel />
            </div>
          )}
          {detail.slug === 'cs-fundamentals' && (
            <div className="skill-deep-reveal mt-14 sm:mt-20">
              <ComplexityPanel />
            </div>
          )}

          <nav aria-label="Skill category navigation" className="mt-20 sm:mt-28">
            <Link
              ref={nextRef}
              to={`/skills/${nextPage.slug}`}
              onClick={(event) =>
                transitionTo(event, `/skills/${nextPage.slug}`, {
                  transitionFromSkill: true,
                })
              }
              className="skill-deep-reveal group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl bg-[#141414] p-6 text-[#EFECE6] transition-transform duration-500 hover:-translate-y-1 sm:min-h-[280px] sm:p-10 lg:p-14"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.17em] text-[#EFECE6]/55 sm:text-xs">
                  Next category
                </span>
                <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
              <span className="max-w-5xl text-[clamp(2rem,7vw,6.5rem)] leading-[0.95] tracking-[-0.055em] [text-wrap:balance]">
                {nextPage.title}
              </span>
              <span className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#EFECE6]/55 sm:text-xs">
                Continue through skills
                <Check className="h-3.5 w-3.5" />
              </span>
            </Link>
          </nav>
        </div>
      </div>
    </main>
  );
}
