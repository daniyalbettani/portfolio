export interface EducationItem {
  degree: string;
  institution: string;
  cgpa: string;
  period: string;
}

export interface ProjectImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProjectItem {
  slug: string;
  listTitle: string;
  fullTitle: string;
  meta: {
    role: string;
    type: string;
    focus: string;
    year: string;
  };
  overview: string;
  details: string[];
  tech: string[];
  cardImage: ProjectImage;
  gallery: ProjectImage[];
  githubUrl?: string;
  liveUrl?: string;
}

export interface SkillCategory {
  category: string;
  items: string[];
}

export interface CertificationItem {
  title: string;
  description: string;
}

export interface OpeningContent {
  name: string;
  headlineLines: [string, string, string];
  talkLabel: string;
  menuLabel: string;
  menuItems: { label: string; id: string }[];
}

export interface CVData {
  opening: OpeningContent;
  name: string;
  title: string;
  email: string;
  linkedin: string;
  github: string;
  phone: string;
  location: string;
  summary: string;
  education: EducationItem[];
  projects: ProjectItem[];
  achievements: string[];
  skills: SkillCategory[];
  certifications: CertificationItem[];
}

/**
 * Edit your personal details here in one place.
 * Saving this file automatically updates the website.
 */
export const cvData: CVData = {
  opening: {
    name: 'Daniyal Aziz.',
    headlineLines: ['Full Stack', '& Software', 'Engineer'],
    talkLabel: "Let's talk",
    menuLabel: 'Menu',
    menuItems: [
      { label: 'Home', id: 'home' },
      { label: 'About', id: 'profile' },
      { label: 'Projects', id: 'projects' },
      { label: 'All projects', id: 'all-projects' },
      { label: 'Skills', id: 'skills' },
      { label: 'Recognition', id: 'recognition' },
      { label: 'Contact', id: 'contact' },
    ],
  },
  name: 'Daniyal Aziz',
  title: 'Software Engineer | Full Stack Developer',
  email: 'bhittanidaniyal@gmail.com',
  linkedin: 'https://linkedin.com/in/daniyal-aziz-43a483281',
  github: 'github.com/daniyalbettani',
  phone: '0311-9120321',
  location: 'Lahore, Pakistan',
  summary:
    'Computer Science graduate with hands-on experience building scalable Web and AI-driven applications. Proficient in Full-Stack web development (Node.js, Express.js, React.js, MongoDB), RESTful API architecture, and real-time WebSockets. Strong foundation in software engineering principles, backend design, and hands-on project implementation.',
  education: [
    {
      degree: 'Bachelor of Science in Computer Science (BSCS)',
      institution: 'Qurtuba University of Science and Information Technology',
      cgpa: 'CGPA 3.70',
      period: '2022-2026',
    },
  ],
  projects: [
    {
      slug: 'voice-restaurant-ordering',
      listTitle: 'VOICE AGENT',
      fullTitle: 'AI Agent for Voice-Based Restaurant Ordering',
      meta: {
        role: 'Full stack developer',
        type: 'Full stack web app',
        focus: 'Real-time voice',
        year: '',
      },
      overview:
        'Architected a full-stack, voice-driven ordering system enabling customers to place restaurant orders through real-time speech interaction in Urdu and English.',
      details: [
        'Implemented bidirectional WebSocket communication using Socket.io for instant audio streaming, live state synchronization and real-time user feedback.',
        'Designed modular RESTful APIs with Express.js and Mongoose schemas to handle order lifecycles, JWT authentication and structured database management.',
        'Built a responsive frontend in React.js and Tailwind CSS with dynamic cart management, live order tracking and an admin management dashboard.',
      ],
      tech: [
        'Node.js',
        'Express.js',
        'Socket.io',
        'React.js',
        'MongoDB',
        'Tailwind CSS',
        'JWT',
      ],
      cardImage: {
        src: '/images/projects/restaurant-card.png',
        alt: 'Voice Restaurant portrait cover',
        width: 1200,
        height: 1500,
      },
      gallery: [
        {
          src: '/images/projects/voicebite-ai.jpeg',
          alt: 'Voice Restaurant project',
          width: 1600,
          height: 2000,
        },
        {
          src: '/images/projects/voicebite-admin.jpeg',
          alt: 'Voice Restaurant admin dashboard',
          width: 1600,
          height: 900,
        },
      ],
      liveUrl: 'https://voice-restaurant-ai.vercel.app/',
      githubUrl: 'https://github.com/daniyalbettani/voice-restaurant-ai',
    },
    {
      slug: 'ai-interview-practice',
      listTitle: 'AI INTERVIEW',
      fullTitle: 'AI Interview Practice',
      meta: {
        role: 'Full stack developer',
        type: 'Full stack web app',
        focus: 'AI and voice',
        year: '2026',
      },
      overview:
        'A full stack app where users practice mock interviews. The AI asks 5 questions for a chosen role and level, scores each answer out of 10, and gives feedback and a final summary. Users can answer by typing or by speaking.',
      details: [
        'Choose a role and level (Beginner or Intermediate).',
        '5 AI-generated interview questions per interview, each answer scored out of 10 with short feedback.',
        'Final result with a total score out of 50 and an AI summary.',
        'Answer by typing or by speaking (voice input), and questions can be read aloud.',
        'Secure login with JWT, and an interview history where unfinished interviews can be continued.',
      ],
      tech: [
        'React',
        'TypeScript',
        'Node.js',
        'Express',
        'MongoDB Atlas',
        'Gemini API',
        'JWT',
        'Web Speech API',
      ],
      cardImage: {
        src: '/images/projects/interview-card.png',
        alt: 'AI Interview Practice portrait cover',
        width: 1200,
        height: 1500,
      },
      gallery: [
        {
          src: '/images/projects/interview-practice.jpeg',
          alt: 'AI Interview Practice project',
          width: 1600,
          height: 2000,
        },
        {
          src: '/images/projects/interview-analytics.jpeg',
          alt: 'AI Interview analytics dashboard',
          width: 1600,
          height: 900,
        },
      ],
      liveUrl: 'https://ai-interview-practice-nine.vercel.app/',
      githubUrl: 'https://github.com/daniyalbettani/ai-interview-practice',
    },
  ],
  achievements: [
    'Secured 82.6 percentile nationwide among final-year CS graduates, certified for core technical competency by the Higher Education Commission (HEC).',
  ],
  skills: [
    {
      category: 'Languages',
      items: ['JavaScript (ES6+)', 'Python', 'C++', 'HTML5', 'CSS3'],
    },
    {
      category: 'Frameworks & Libraries',
      items: ['Node.js', 'Express.js', 'React.js', 'Socket.io', 'Tailwind CSS'],
    },
    {
      category: 'Databases & Tools',
      items: [
        'MongoDB',
        'Mongoose',
        'Git',
        'GitHub',
        'RESTful APIs',
        'Postman',
      ],
    },
    {
      category: 'CS Fundamentals',
      items: [
        'Data Structures & Algorithms (DSA)',
        'Object-Oriented Programming (OOP)',
      ],
    },
  ],
  certifications: [
    {
      title: 'Diploma in Information Technology (DIT)',
      description:
        'Completed professional training covering computer fundamentals, software applications, internet technologies, and MS Office.',
    },
    {
      title: 'Typing Certification',
      description:
        'Certified in computer typing speed and accuracy for efficient documentation and data handling',
    },
  ],
};
