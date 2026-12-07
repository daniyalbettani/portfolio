export interface EducationItem {
  degree: string;
  institution: string;
  cgpa: string;
  period: string;
}

export interface ProjectItem {
  title: string;
  description: string;
  techStack: string[];
  highlights: string[];
  /** Optional screenshot path inside public/ (e.g. "/voice-agent.png") */
  image?: string;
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
  title: 'Computer Science Student | Full Stack Developer',
  email: 'bhittanidaniyal@gmail.com',
  linkedin: 'linkedin.com/in/daniyal-aziz-43a483281',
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
      title: 'Conversational AI Agent for Voice-Based Restaurant Ordering',
      description:
        'Architected a full-stack, voice-driven ordering system enabling customers to place restaurant orders through real-time speech interaction in Urdu and English.',
      techStack: [
        'Node.js',
        'Express.js',
        'Socket.io',
        'React.js',
        'MongoDB',
        'Tailwind CSS',
      ],
      highlights: [
        'Implemented bidirectional WebSocket communication using Socket.io to handle instant audio streaming, live state synchronization, and real-time user feedback.',
        'Designed modular RESTful APIs with Express.js and Mongoose schemas to handle order lifecycles, JWT authentication, and structured database management.',
        'Built a responsive frontend in React.js and Tailwind CSS equipped with dynamic cart management, live order tracking, and an admin management dashboard.',
      ],
      // Add your project screenshot & URLs here whenever ready:
      // image: '/project-1.png',
      // githubUrl: 'https://github.com/daniyalbettani/your-repo',
      // liveUrl: 'https://your-live-demo.com',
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
