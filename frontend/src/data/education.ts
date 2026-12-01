export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  period: string;
  status: string;
  score: string;
  coursework?: string[];
}

export const education: EducationEntry[] = [
  {
    id: 'btech',
    degree: 'B.Tech, Computer Science and Engineering (AI & ML)',
    institution: 'Panipat Institute of Engineering & Technology',
    period: '2022 – 2026',
    status: 'Graduated',
    score: 'SGPA: 7.9',
    coursework: [
      'Machine Learning',
      'NLP',
      'Web Development',
      'Software Engineering',
      'DBMS',
      'OOP',
      'Data Structures',
      'SQL',
      'Python',
    ],
  },
  {
    id: 'senior-secondary',
    degree: 'Senior Secondary',
    institution: 'Little Angels Sr. Sec. School, Sonipat',
    period: '2022',
    status: 'Completed',
    score: '89%',
  },
];

export const languages = ['English', 'Hindi'];
