export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  highlights: string[];
  tech: string[];
}

export const experience: ExperienceEntry[] = [
  {
    id: 'benzeen',
    role: 'Junior AI Engineer',
    company: 'Benzeen Pvt. Ltd.',
    period: 'Feb 2026 – Present',
    location: 'Sonipat',
    highlights: [
      'Own end-to-end AI automation for used auto parts inventory operations using Azure OpenAI, Python, and SQL Server.',
      'Deploy scheduled Windows executable workflows.',
      'Built GPT-4o Vision image classification pipeline with 97.9% accuracy.',
      'Developed GPT-Image-2 background removal pipeline.',
      'Implemented batching, rate limiting, retry logic, and fault isolation.',
      'Developed VIN decoder AI agent for OEM part number lookups.',
      'Integrated NHTSA and DataOne APIs.',
      'Built a 63-test regression suite.',
      'Developed React/NestJS monitoring dashboard.',
      'Authored R&D reports and knowledge-transfer documentation.',
    ],
    tech: [
      'Azure OpenAI',
      'GPT-4o Vision',
      'GPT-Image-2',
      'Python',
      'SQL Server',
      'React',
      'NestJS',
      'REST APIs',
    ],
  },
  {
    id: 'exact-it',
    role: 'Software Development Intern',
    company: 'Exact IT Solutions',
    period: 'Jul – Sep 2025',
    location: 'Sonipat',
    highlights: [
      'Industrial training in C# and core OOP.',
      'Hands-on experience with REST-style APIs.',
      'Worked with request-response flows and backend/frontend communication.',
    ],
    tech: ['C#', 'OOP', 'REST APIs'],
  },
  {
    id: 'eduai',
    role: 'Software Development Intern',
    company: 'EduAI',
    period: 'Jan – Apr 2025',
    location: 'Delhi',
    highlights: [
      'Built and maintained React frontend for AANYA AI tutoring platform.',
      'Integrated frontend with Django REST Framework backend.',
      'Worked with LLM-generated responses and agentic AI product workflows.',
    ],
    tech: ['React.js', 'Django REST Framework', 'LLM APIs'],
  },
];
