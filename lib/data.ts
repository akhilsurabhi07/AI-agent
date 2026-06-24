import { Resume, ATSAnalysis, JobAnalysis, ChatMessage, PricingPlan } from '@/types';

export const mockUser = {
  id: '1',
  name: 'Arjun Sharma',
  email: 'arjun@example.com',
  plan: 'pro' as const,
  avatar: undefined,
};

export const mockResumes: Resume[] = [
  {
    id: '1',
    userId: '1',
    title: 'Senior Frontend Engineer',
    template: 'modern',
    atsScore: 87,
    lastEdited: '2 hours ago',
    status: 'complete',
    data: {
      personalInfo: {
        name: 'Arjun Sharma',
        email: 'arjun@example.com',
        phone: '+91 98765 43210',
        location: 'Bangalore, India',
        linkedin: 'linkedin.com/in/arjunsharma',
        github: 'github.com/arjunsharma',
      },
      summary: 'Senior Frontend Engineer with 6+ years of experience building scalable web applications using React, TypeScript, and Next.js. Passionate about performance optimization and creating exceptional user experiences.',
      experience: [
        {
          id: 'e1',
          company: 'Razorpay',
          role: 'Senior Frontend Engineer',
          startDate: 'Jan 2022',
          endDate: '',
          current: true,
          bullets: [
            'Led migration of legacy Angular codebase to React, reducing bundle size by 40%',
            'Architected micro-frontend solution serving 5M+ daily active users',
            'Mentored team of 4 engineers, conducting weekly code reviews and design sessions',
          ],
        },
        {
          id: 'e2',
          company: 'Freshworks',
          role: 'Frontend Engineer',
          startDate: 'Jun 2019',
          endDate: 'Dec 2021',
          current: false,
          bullets: [
            'Built real-time customer support dashboard used by 10,000+ agents globally',
            'Improved application load time by 60% through code splitting and lazy loading',
            'Collaborated with design team to implement comprehensive design system',
          ],
        },
      ],
      education: [
        {
          id: 'ed1',
          institution: 'IIT Bombay',
          degree: 'B.Tech',
          field: 'Computer Science',
          startYear: '2015',
          endYear: '2019',
          gpa: '8.7/10',
        },
      ],
      skills: ['React', 'TypeScript', 'Next.js', 'Node.js', 'GraphQL', 'AWS', 'Docker', 'TailwindCSS'],
    },
  },
  {
    id: '2',
    userId: '1',
    title: 'Full Stack Developer',
    template: 'minimal',
    atsScore: 72,
    lastEdited: '1 day ago',
    status: 'draft',
    data: {
      personalInfo: {
        name: 'Arjun Sharma',
        email: 'arjun@example.com',
        phone: '+91 98765 43210',
        location: 'Bangalore, India',
      },
      summary: '',
      experience: [],
      education: [],
      skills: [],
    },
  },
  {
    id: '3',
    userId: '1',
    title: 'Data Analyst Resume',
    template: 'executive',
    atsScore: 91,
    lastEdited: '3 days ago',
    status: 'complete',
    data: {
      personalInfo: {
        name: 'Arjun Sharma',
        email: 'arjun@example.com',
        phone: '+91 98765 43210',
        location: 'Bangalore, India',
      },
      summary: 'Data Analyst with expertise in Python, SQL, and machine learning.',
      experience: [],
      education: [],
      skills: ['Python', 'SQL', 'Tableau', 'Power BI', 'Excel', 'R'],
    },
  },
];

export const mockATSAnalysis: ATSAnalysis = {
  score: 87,
  missingKeywords: ['Kubernetes', 'CI/CD', 'Agile', 'REST APIs', 'Jest'],
  weakBullets: [
    '"Worked on frontend features" — too vague, add metrics',
    '"Helped improve performance" — quantify the improvement',
  ],
  formattingIssues: [
    'Font size inconsistency detected on page 2',
    'Missing section headers for certifications',
  ],
  suggestions: [
    'Add quantified achievements to each bullet point',
    'Include a technical skills section with relevant keywords',
    'Use active verbs: "Engineered", "Architected", "Optimized"',
    'Add LinkedIn URL to contact section',
  ],
  strengths: [
    'Clear chronological work history',
    'Strong action verbs used throughout',
    'Education section well-formatted',
    'Skills section matches job requirements',
  ],
};

export const mockJobAnalysis: JobAnalysis = {
  matchPercent: 74,
  matchedSkills: ['React', 'TypeScript', 'Node.js', 'AWS', 'Git', 'REST APIs'],
  missingSkills: ['Kubernetes', 'Terraform', 'Jenkins', 'Redis', 'Microservices'],
  suggestedEdits: [
    'Add "microservices architecture" to your experience bullets',
    'Mention CI/CD pipeline work under DevOps skills',
    'Include any Kubernetes or container orchestration experience',
    'Add a projects section showcasing cloud infrastructure work',
  ],
  jobTitle: 'Senior Software Engineer',
  company: 'Stripe',
};

export const mockMessages: ChatMessage[] = [
  {
    id: '1',
    role: 'assistant',
    content: "Hi! I'm your AI resume assistant. I can help you improve your resume, make it ATS-friendly, or customize it for a specific role. What would you like to work on?",
    timestamp: new Date(),
  },
];

export const pricingPlans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    currency: '₹',
    period: 'forever',
    cta: 'Start Free',
    features: [
      '2 resume templates',
      'Basic ATS score',
      '5 AI suggestions/month',
      'PDF export',
      'Email support',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 149,
    originalPrice: 299,
    currency: '₹',
    period: '/month',
    cta: 'Get Pro',
    highlighted: true,
    features: [
      'All 12 premium templates',
      'Full ATS analysis',
      'Unlimited AI suggestions',
      'Job description matcher',
      'Chrome Agent included (Tailor Resume)',
      'Priority support',
      'Multiple export formats',
    ],
  },
  {
    id: 'premium',
    name: 'Gold',
    price: 299,
    originalPrice: 599,
    currency: '₹',
    period: '/month',
    cta: 'Get Gold',
    features: [
      'Everything in Pro',
      'Chrome Agent included (Auto-Apply & Tracker)',
      'LinkedIn profile optimization',
      'Cover letter generator',
      'Interview prep assistant',
      'Career coaching session',
      'White-glove support',
      'Custom branding',
    ],
  },
];

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function getScoreColor(score: number): string {
  if (score >= 80) return '#16a34a';
  if (score >= 60) return '#b45309';
  return '#dc2626';
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Needs Work';
}
