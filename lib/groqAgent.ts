// groqAgent.ts — lightweight Groq JSON helper for the chrome-agent routes.
// Re-uses the groq-sdk that the main app already has installed.
// Separate from groq.ts to avoid mixing concerns.

import Groq from 'groq-sdk';

let _client: Groq | null = null;

function getClient(): Groq {
  if (!_client) {
    const key = process.env.GROQ_API_KEY;
    if (!key) {
      const err = new Error('NO_GROQ_KEY') as Error & { code: string };
      err.code = 'NO_GROQ_KEY';
      throw err;
    }
    _client = new Groq({ apiKey: key });
  }
  return _client;
}

const MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

/**
 * Ask Groq for a strict JSON object.
 * Throws with err.code === "NO_GROQ_KEY" if no API key is configured so
 * callers can fall back to demo data.
 */
export async function groqJSON(
  system: string,
  user: string,
  opts: { temperature?: number } = {},
): Promise<Record<string, unknown>> {
  const c = getClient();
  const res = await c.chat.completions.create({
    model: MODEL,
    temperature: opts.temperature ?? 0.3,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  });

  const content = res.choices[0]?.message?.content ?? '{}';
  try {
    return JSON.parse(content) as Record<string, unknown>;
  } catch {
    // Some models wrap JSON in prose; salvage the first {...} block.
    const m = content.match(/\{[\s\S]*\}/);
    return m ? (JSON.parse(m[0]) as Record<string, unknown>) : {};
  }
}

export function hasGroq(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}
