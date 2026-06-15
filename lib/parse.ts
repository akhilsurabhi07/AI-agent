import type { ResumeData } from "./types";

export async function parseResumeText(text: string): Promise<ResumeData> {
  const res = await fetch("/api/parse", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Parsing failed (${res.status})`);
  }

  return (await res.json()) as ResumeData;
}
