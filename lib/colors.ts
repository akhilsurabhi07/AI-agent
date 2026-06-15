// Maps a free-form theme hint (and falls back to an index) to a distinct
// gradient "scene" used behind each project card.

export interface Scene {
  from: string;
  via: string;
  to: string;
  glow: string;
}

const SCENES: Record<string, Scene> = {
  data: { from: "#0EA5E9", via: "#2563EB", to: "#0B1020", glow: "#36E0C8" },
  design: { from: "#A855F7", via: "#7C5CFF", to: "#160B2A", glow: "#C4B5FD" },
  ai: { from: "#22D3EE", via: "#0EA5A0", to: "#04201E", glow: "#36E0C8" },
  web: { from: "#FB7185", via: "#F97316", to: "#2A0F0A", glow: "#FF8A5C" },
  mobile: { from: "#34D399", via: "#10B981", to: "#06231A", glow: "#6EE7B7" },
  security: { from: "#F43F5E", via: "#9333EA", to: "#1A0B22", glow: "#FB7185" },
  default: { from: "#7C5CFF", via: "#36E0C8", to: "#0B0E1A", glow: "#7C5CFF" },
};

const ROTATION = ["data", "design", "ai", "web", "mobile", "security"];

export function sceneFor(theme: string | undefined, index: number): Scene {
  if (theme) {
    const key = theme.toLowerCase().trim();
    for (const k of Object.keys(SCENES)) {
      if (key.includes(k)) return SCENES[k];
    }
  }
  return SCENES[ROTATION[index % ROTATION.length]] ?? SCENES.default;
}
