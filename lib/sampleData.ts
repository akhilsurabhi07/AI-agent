import type { ResumeData } from "./types";

export const sampleData: ResumeData = {
  name: "Maya Lindqvist",
  title: "Full-Stack Engineer & Interface Designer",
  tagline:
    "I build fast, considered products where engineering rigor meets a designer's eye.",
  location: "Berlin, Germany",
  about:
    "I'm an engineer who treats interfaces as a craft. Over the last eight years I've shipped products across fintech, developer tooling, and health, leading small teams and writing the code myself. I care about the details no one notices and the performance everyone feels.",
  email: "maya@example.com",
  phone: "+49 30 1234 5678",
  website: "https://maya.example.com",
  socials: [
    { label: "GitHub", url: "https://github.com" },
    { label: "LinkedIn", url: "https://linkedin.com" },
    { label: "Twitter", url: "https://twitter.com" },
  ],
  experience: [
    {
      role: "Staff Engineer",
      company: "Northwind",
      location: "Berlin",
      start: "2022",
      end: "Present",
      summary: "Lead the product platform team (6 engineers).",
      highlights: [
        "Rebuilt the rendering pipeline, cutting p95 load time by 62%.",
        "Introduced a design-token system adopted across 4 product surfaces.",
        "Mentored 3 engineers from mid to senior level.",
      ],
    },
    {
      role: "Senior Frontend Engineer",
      company: "Cobalt Labs",
      location: "Remote",
      start: "2019",
      end: "2022",
      highlights: [
        "Owned the customer dashboard used by 40k daily active users.",
        "Shipped a real-time collaboration layer with sub-100ms sync.",
      ],
    },
    {
      role: "Product Engineer",
      company: "Fika",
      location: "Stockholm",
      start: "2016",
      end: "2019",
      highlights: [
        "First engineering hire; built the MVP that raised the seed round.",
      ],
    },
  ],
  skills: [
    {
      category: "Languages",
      items: ["TypeScript", "Python", "Rust", "SQL", "Go"],
    },
    {
      category: "Frameworks",
      items: ["React", "Next.js", "Node.js", "FastAPI", "Tailwind"],
    },
    {
      category: "Platform",
      items: ["AWS", "Docker", "Postgres", "Redis", "GraphQL"],
    },
  ],
  projects: [
    {
      name: "Lumen",
      tagline: "Real-time analytics, zero config",
      description:
        "A streaming analytics dashboard that ingests events and renders live charts with a 200ms end-to-end budget.",
      tech: ["Next.js", "Rust", "WebSockets", "ClickHouse"],
      url: "https://example.com",
      theme: "data",
    },
    {
      name: "Atlas Design System",
      tagline: "One language, every surface",
      description:
        "A token-driven component library and documentation site that unified four products under a single visual language.",
      tech: ["React", "Storybook", "Style Dictionary"],
      url: "https://example.com",
      theme: "design",
    },
    {
      name: "Drift",
      tagline: "An AI writing companion",
      description:
        "A local-first writing tool with an on-device model for suggestions, built for privacy and speed.",
      tech: ["TypeScript", "Tauri", "Llama.cpp"],
      url: "https://example.com",
      theme: "ai",
    },
    {
      name: "Tideline",
      tagline: "Habit tracking that respects you",
      description:
        "A calm, gesture-driven habit tracker with delightful micro-interactions and no dark patterns.",
      tech: ["React Native", "Expo", "SQLite"],
      theme: "web",
    },
  ],
  achievements: [
    {
      title: "Performance",
      detail: "Reduced platform p95 latency",
      metric: 62,
      metricSuffix: "%",
    },
    {
      title: "Scale",
      detail: "Daily active users served",
      metric: 40,
      metricSuffix: "k",
    },
    {
      title: "Open Source",
      detail: "GitHub stars across projects",
      metric: 8,
      metricSuffix: "k",
    },
    {
      title: "Talks",
      detail: "Conference talks delivered",
      metric: 12,
      metricSuffix: "+",
    },
  ],
  education: [
    {
      degree: "B.Sc. Computer Science",
      institution: "KTH Royal Institute of Technology",
      year: "2016",
    },
  ],
  otherSkills: [
    "Swedish (native)",
    "English (fluent)",
    "German (B2)",
    "Public speaking",
    "Technical writing",
  ],
};
