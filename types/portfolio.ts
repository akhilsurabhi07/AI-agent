export interface ResumeUpload {
  rawText: string;
  source: 'pdf' | 'linkedin' | 'manual';
}

export interface AnimationConfig {
  entrance: 'fadeUp' | 'fadeIn' | 'slideLeft' | 'slideRight' | 'scaleUp' | 'typewriter';
  duration: number; // ms
  delay: number;    // ms
  loop: boolean;    // for looping previews
  easing: 'spring' | 'ease' | 'linear';
}

export interface PortfolioSection {
  id: string;
  type: 'hero' | 'about' | 'experience' | 'projects' | 'skills' | 'contact';
  content: Record<string, any>;
  animation: AnimationConfig;
  visible: boolean;
  order: number;
}

export interface PortfolioTheme {
  id: string;
  primaryColor: string;
  accentColor: string;
  fontHeading: string;
  fontBody: string;
  borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'full';
  darkMode: boolean;
}

export interface Portfolio {
  id: string;
  userId: string;
  slug: string;           // used for free subdomain: slug.ourplatform.com
  customDomain?: string;  // null until domain activated
  domainStatus: 'none' | 'pending' | 'active' | 'rejected';
  sections: PortfolioSection[];
  theme: PortfolioTheme;
  template: string;
  publishedAt?: Date;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name: string;
  plan: 'free' | 'pro';
  portfolios: Portfolio[];
}
