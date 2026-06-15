export interface SocialLink {
  label: string;
  url: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  location?: string;
  start: string;
  end: string; // "Present" allowed
  summary?: string;
  highlights: string[];
}

export interface SkillGroup {
  category: string; // e.g. "Languages", "Frameworks", "Tools"
  items: string[];
}

export interface ProjectItem {
  name: string;
  tagline?: string;
  description: string;
  tech: string[];
  url?: string;
  // free-form theme hint used to pick a gradient scene, e.g. "data", "design", "ai", "web"
  theme?: string;
}

export interface AchievementItem {
  title: string;
  detail?: string;
  // when the achievement is a number worth animating, e.g. 40 with suffix "%"
  metric?: number;
  metricSuffix?: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  year?: string;
}

export interface ResumeData {
  name: string;
  title: string; // headline role, e.g. "Full-Stack Engineer"
  tagline?: string; // one-line value proposition for the hero
  location?: string;
  about: string; // 2-4 sentence narrative
  email?: string;
  phone?: string;
  website?: string;
  socials: SocialLink[];
  experience: ExperienceItem[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  achievements: AchievementItem[];
  education: EducationItem[];
  otherSkills: string[]; // languages, interests, certifications etc.
}

export type TemplateId = "aurora" | "cinematic" | "minimal" | "creative";
export type AppView = "upload" | "loading" | "template" | "portfolio" | "error";
