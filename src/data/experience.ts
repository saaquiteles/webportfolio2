import type { Education, Experience, Highlight, SkillGroup } from '@/lib/types';

export const experience: Experience[] = [
  {
    role: 'Programmer/Analyst',
    org: 'Vertere Global Solutions',
    start: '2026-06',
    summary:
      "Selected for Vertere's Sprint Zero Program, an intensive training pipeline for early-career professionals. Building server-side applications with Java, Spring Boot and Thymeleaf, RESTful APIs with DTO design patterns, and React front ends, and practising unit testing with JUnit and Mockito. Also training in agentic development: designing, building and integrating AI agents that plan tasks and use tools.",
  },
  {
    role: 'Software Developer Intern',
    org: 'Bridge360',
    start: '2025-05',
    end: '2025-07',
    summary:
      'Built responsive UI components and RESTful backend features for a MERN stack application, with 100% successful integration of email verification and password reset. Unit tested and debugged the code, wrote documentation and presented updates in weekly sprints in an Agile environment.',
  },
];

export const education: Education[] = [
  {
    degree: 'BS Computer Engineering (UNIX Administration specialization)',
    school: 'Mapúa University',
    start: '2018-08',
    end: '2026-01',
  },
];

export const highlights: Highlight[] = [
  {
    title: 'Associate Data Engineer certification',
    org: 'DataCamp',
    date: '2026-08',
  },
  {
    title: 'International Technology Site Visits, Japan',
    org: 'Toyota Technological Institute and Omron Corporation',
    date: '2024-11',
    summary:
      'Site visits in Nagoya, Osaka and Kyoto on automation and sensing technologies, and seminars on robotics and smart manufacturing.',
  },
];

const VERTERE = 'Programmer/Analyst, Vertere Global Solutions';
const CARD_GAME = '3D Card Game';
const COCKATIELS = 'A Vision System That Tells Cockatiels Apart';
const THIS_SITE = 'This portfolio';

export const skills: SkillGroup[] = [
  {
    name: 'Back end',
    skills: [
      { name: 'Java', usedIn: VERTERE },
      { name: 'Spring Boot', usedIn: VERTERE },
      { name: 'Thymeleaf', usedIn: VERTERE },
      { name: 'REST APIs' },
      { name: 'DTO patterns' },
      { name: 'API integration' },
      { name: 'Node.js' },
      { name: 'Express.js' },
      { name: 'MongoDB' },
      { name: 'PostgreSQL' },
    ],
  },
  {
    name: 'Front end and 3D',
    skills: [
      { name: 'JavaScript' },
      { name: 'TypeScript' },
      { name: 'React (JSX)', usedIn: VERTERE },
      { name: 'Next.js', usedIn: THIS_SITE },
      { name: 'Tailwind CSS', usedIn: THIS_SITE },
      { name: 'React Three Fiber', usedIn: CARD_GAME },
      { name: 'GSAP', usedIn: CARD_GAME },
    ],
  },
  {
    name: 'Data and vision',
    skills: [
      { name: 'Python', usedIn: COCKATIELS },
      { name: 'OpenCV', usedIn: COCKATIELS },
      { name: 'Basic data handling' },
      { name: 'Data validation' },
      { name: 'Structured data processing' },
      { name: 'PyTorch', usedIn: COCKATIELS },
    ],
  },
  {
    name: 'Testing and practice',
    skills: [
      { name: 'JUnit', usedIn: VERTERE },
      { name: 'Mockito', usedIn: VERTERE },
      { name: 'Unit testing' },
      { name: 'SDLC' },
      { name: 'STLC' },
      { name: 'Test-first development', usedIn: THIS_SITE },
      { name: 'Agentic workflow with Claude Code' },
    ],
  },
  {
    name: 'Systems and tools',
    skills: [
      { name: 'Linux' },
      { name: 'Git' },
      { name: 'GitHub' },
      { name: 'Postman' },
      { name: 'Visual Studio Code' },
      { name: 'Docker' },
      { name: 'Microsoft Office' },
      { name: 'Raspberry Pi', usedIn: COCKATIELS },
      { name: 'UNIX administration' },
    ],
  },
];
