import { PortfolioTheme, AnimationConfig, PortfolioSection } from '@/types/portfolio';

export const TEMPLATE_IDS = ['minimal', 'bold', 'creative', 'terminal', 'magazine', 'glass'];

export const DEFAULT_THEMES: PortfolioTheme[] = [
  {
    id: 'clean-indigo',
    primaryColor: '#5b52e8',
    accentColor: '#818cf8',
    fontHeading: 'Syne',
    fontBody: 'DM Sans',
    borderRadius: 'md',
    darkMode: false,
  },
  {
    id: 'forest-emerald',
    primaryColor: '#059669',
    accentColor: '#34d399',
    fontHeading: 'Outfit',
    fontBody: 'Inter',
    borderRadius: 'lg',
    darkMode: false,
  },
  {
    id: 'classic-charcoal',
    primaryColor: '#1c1917',
    accentColor: '#78716c',
    fontHeading: 'Playfair Display',
    fontBody: 'Lora',
    borderRadius: 'none',
    darkMode: false,
  },
  {
    id: 'sunset-orange',
    primaryColor: '#ea580c',
    accentColor: '#f97316',
    fontHeading: 'Cabinet Grotesk',
    fontBody: 'Satoshi',
    borderRadius: 'full',
    darkMode: false,
  },
  {
    id: 'midnight-gold',
    primaryColor: '#d4a017',
    accentColor: '#b8860b',
    fontHeading: 'Syne',
    fontBody: 'DM Sans',
    borderRadius: 'md',
    darkMode: true,
  },
  {
    id: 'obsidian-elite',
    primaryColor: '#f4f4f5',
    accentColor: '#a1a1aa',
    fontHeading: 'Space Grotesk',
    fontBody: 'Plus Jakarta Sans',
    borderRadius: 'sm',
    darkMode: true,
  },
];

export const DEFAULT_ANIMATIONS: Record<PortfolioSection['type'], AnimationConfig> = {
  hero: {
    entrance: 'typewriter',
    duration: 1200,
    delay: 0,
    loop: false,
    easing: 'spring',
  },
  about: {
    entrance: 'fadeUp',
    duration: 800,
    delay: 150,
    loop: false,
    easing: 'spring',
  },
  experience: {
    entrance: 'slideLeft',
    duration: 900,
    delay: 200,
    loop: false,
    easing: 'spring',
  },
  projects: {
    entrance: 'scaleUp',
    duration: 800,
    delay: 250,
    loop: false,
    easing: 'spring',
  },
  skills: {
    entrance: 'fadeIn',
    duration: 700,
    delay: 300,
    loop: false,
    easing: 'ease',
  },
  contact: {
    entrance: 'fadeUp',
    duration: 800,
    delay: 350,
    loop: false,
    easing: 'spring',
  },
};
