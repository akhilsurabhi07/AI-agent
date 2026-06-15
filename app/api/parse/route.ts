import Groq from "groq-sdk";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

const SYSTEM = `You convert raw resume text into a single JSON object for a portfolio website.
Return ONLY valid JSON. No markdown fences, no commentary, no trailing text.

Use exactly this shape (omit a field only if there is truly nothing to put in it; prefer empty arrays/strings over omission):
{
  "name": string,
  "title": string,                // their headline role, inferred if not explicit
  "tagline": string,              // one punchy sentence describing their value; write it if absent
  "location": string,
  "about": string,                // 2-4 sentence first-person narrative; synthesize from the resume
  "email": string,
  "phone": string,
  "website": string,
  "socials": [{ "label": string, "url": string }],
  "experience": [{
    "role": string, "company": string, "location": string,
    "start": string, "end": string,   // use "Present" for current roles
    "summary": string,
    "highlights": [string]            // achievement-oriented bullet points
  }],
  "skills": [{ "category": string, "items": [string] }],  // group sensibly (Languages, Frameworks, Tools...)
  "projects": [{
    "name": string, "tagline": string, "description": string,
    "tech": [string], "url": string,
    "theme": string   // one word hint for visual styling: data | design | ai | web | mobile | security
  }],
  "achievements": [{
    "title": string, "detail": string,
    "metric": number,        // include ONLY when there is a real number worth animating
    "metricSuffix": string   // e.g. "%", "k", "+", "M"
  }],
  "education": [{ "degree": string, "institution": string, "year": string }],
  "otherSkills": [string]    // languages, certifications, interests
}

Rules:
- Infer a strong "title" and "tagline" even if not stated, based on their experience.
- Write "about" in first person, confident but not boastful.
- Turn responsibilities into achievement-focused "highlights".
- For each project, pick the closest "theme" keyword from the allowed list.
- Pull quantified results into "achievements" with metric/metricSuffix when possible.
- Never invent employers, dates, or facts that are not supported by the text.`;

export async function POST(req: Request) {
  try {
    const { text } = (await req.json()) as { text?: string };

    if (!text || text.trim().length < 30) {
      return NextResponse.json(
        { error: "Could not read enough text from that file." },
        { status: 400 },
      );
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not set on the server." },
        { status: 500 },
      );
    }

    const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const completion = await client.chat.completions.create({
      model: MODEL,
      max_tokens: 4096,
      messages: [
        { role: "system", content: SYSTEM },
        {
          role: "user",
          content: `Here is the resume text. Return the JSON object only.\n\n<resume>\n${text.slice(0, 24000)}\n</resume>`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "";

    const data = safeParseJson(raw);
    if (!data || typeof data.name !== "string") {
      return NextResponse.json(
        { error: "The model did not return usable data. Try again." },
        { status: 502 },
      );
    }

    return NextResponse.json(normalize(data));
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// Strip any stray fences and parse, tolerating a trailing brace mismatch.
function safeParseJson(input: string): Record<string, unknown> | null {
  const cleaned = input.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first !== -1 && last !== -1 && last > first) {
      try {
        return JSON.parse(cleaned.slice(first, last + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

// Guarantee every array field exists so the UI never crashes on missing keys.
function normalize(data: Record<string, unknown>) {
  const arr = (v: unknown) => (Array.isArray(v) ? v : []);
  return {
    name: data.name ?? "Your Name",
    title: data.title ?? "",
    tagline: data.tagline ?? "",
    location: data.location ?? "",
    about: data.about ?? "",
    email: data.email ?? "",
    phone: data.phone ?? "",
    website: data.website ?? "",
    socials: arr(data.socials),
    experience: arr(data.experience),
    skills: arr(data.skills),
    projects: arr(data.projects),
    achievements: arr(data.achievements),
    education: arr(data.education),
    otherSkills: arr(data.otherSkills),
  };
}
