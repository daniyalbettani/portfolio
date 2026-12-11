export interface EducationItem {
  degree: string;
  institution: string;
  cgpa: string;
  period: string;
}

export interface ProjectImage {
  src: string;
  alt: string;
  caption: string;
}

export interface ProjectItem {
  title: string;
  description: string;
  /** Detailed overview shown inside the full-screen project viewer */
  overview?: string;
  /** Key feature bullets shown inside the project viewer */
  features?: string[];
  /** Step-by-step flow shown inside the project viewer */
  howItWorks?: string[];
  techStack: string[];
  highlights: string[];
  /** Optional cover image shown on the project card */
  coverImage?: ProjectImage;
  /** Optional gallery images opened when clicking the project card */
  gallery?: ProjectImage[];
  /** Optional GitHub repository URL for this specific project */
  githubUrl?: string;
  /** Optional live demo URL for this project */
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

export interface CVData {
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
      title: 'AI Agent for Voice-Based Restaurant Ordering',
      description:
        'A full-stack, voice-driven ordering system where customers place restaurant orders through real-time speech in Urdu and English.',
      overview:
        'Architected a full-stack, voice-driven ordering system enabling customers to place restaurant orders through real-time speech interaction in Urdu and English.',
      features: [
        'Real-time voice ordering in Urdu and English',
        'Two-way WebSocket communication with Socket.io for instant audio streaming, live state updates and real-time user feedback',
        'Modular REST APIs with Express.js and Mongoose schemas for the order lifecycle, JWT authentication and structured database management',
        'Responsive React.js and Tailwind CSS frontend with dynamic cart management, live order tracking and an admin management dashboard',
      ],
      howItWorks: [],
      techStack: [
        'Node.js',
        'Express.js',
        'Socket.io',
        'React.js',
        'MongoDB',
        'Tailwind CSS',
        'JWT',
      ],
      highlights: [],
      coverImage: {
        src: '/restaurant-2.png',
        alt: 'Voice order screen with language options and microphone button',
        caption:
          'Voice ordering screen with language choices and a microphone control.',
      },
      gallery: [
        {
          src: '/restaurant-1.jpeg',
          alt: 'VoiceBite AI home page',
          caption:
            'Home page introducing VoiceBite AI and its voice-ordering feature.',
        },
        {
          src: '/restaurant-2.png',
          alt: 'Voice ordering screen with language options',
          caption:
            'Voice ordering screen with language choices and a microphone control.',
        },
        {
          src: '/restaurant-3.png',
          alt: 'Restaurant menu with food items and categories',
          caption:
            'Menu page showing food categories and available items.',
        },
        {
          src: '/restaurant-4.png',
          alt: 'Restaurant admin dashboard with order statistics',
          caption:
            'Admin dashboard showing order counts, statuses, and management controls.',
        },
      ],
      liveUrl: 'https://voice-restaurant-ai.vercel.app/',
      githubUrl: 'https://github.com/daniyalbettani/voice-restaurant-ai',
    },
    {
      title: 'AI Interview Practice',
      description:
        'A full stack app where users practice mock interviews. The AI asks 5 questions for a chosen role and level, scores each answer out of 10, and gives feedback and a final summary. Users can answer by typing or by speaking.',
      overview:
        'A full stack app where users practice mock interviews. The AI asks 5 questions for a chosen role and level, scores each answer out of 10, and gives feedback and a final summary.',
      features: [
        'Choose a role and level (Beginner or Intermediate)',
        '5 AI-generated interview questions per interview',
        'Each answer scored out of 10 with short feedback',
        'Final result with a total score out of 50 and an AI summary',
        'Answer by typing or by speaking (voice input), and questions can be read aloud',
        'Secure login with JWT, and an interview history where unfinished interviews can be continued',
      ],
      howItWorks: [
        'Pick a role and level',
        'Answer 5 questions',
        'Get a score and feedback for each answer',
        'See your total score and summary',
      ],
      techStack: [
        'React',
        'TypeScript',
        'Node.js',
        'Express',
        'MongoDB Atlas',
        'Gemini API',
        'JWT',
        'Web Speech API',
      ],
      highlights: [],
      coverImage: {
        src: '/practice-5.jpeg',
        alt: 'Interview results page with total score, AI summary, and question feedback',
        caption:
          'Final interview results showing total score out of 50, AI summary, and per-question feedback.',
      },
      gallery: [
        {
          src: '/practice-5.jpeg',
          alt: 'Interview results page with total score, AI summary, and question feedback',
          caption:
            'Final interview results showing total score out of 50, AI summary, and per-question feedback.',
        },
        {
          src: '/practice-1.jpeg',
          alt: 'Login page for AI Interview Practice',
          caption:
            'Login screen where users sign in securely with email and password.',
        },
        {
          src: '/practice-2.png',
          alt: 'Dashboard page for choosing target role and experience level',
          caption:
            'Dashboard for selecting a target role and experience level to start a 5-question interview.',
        },
        {
          src: '/practice-3.jpeg',
          alt: 'Mock interview question screen with type and speak answer controls',
          caption:
            'Active interview question view with voice playback, microphone input, and text answer box.',
        },
        {
          src: '/practice-4.jpeg',
          alt: 'Interview history page showing past interviews and scores',
          caption:
            'Interview history listing completed and in-progress sessions with dates and scores.',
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
