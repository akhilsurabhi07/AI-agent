export interface User {
  id: string;
  name: string;
  email: string;
  plan: 'free' | 'pro' | 'premium';
  avatar?: string;
}

export interface Resume {
  id: string;
  userId: string;
  title: string;
  template: 'modern' | 'classic' | 'minimal' | 'executive';
  atsScore: number;
  lastEdited: string;
  data: ResumeData;
  status: 'draft' | 'complete';
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  certifications?: string[];
  projects?: Project[];
}

export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  github?: string;
  website?: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startYear: string;
  endYear: string;
  gpa?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  url?: string;
}

export interface ATSAnalysis {
  score: number;
  missingKeywords: string[];
  weakBullets: string[];
  formattingIssues: string[];
  suggestions: string[];
  strengths: string[];
}

export interface JobAnalysis {
  matchPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  suggestedEdits: string[];
  jobTitle: string;
  company?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  currency: string;
  period: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
}
