// Server-side Groq client. Uses Groq's OpenAI-compatible chat completions endpoint.
// The API key lives only here (read from env) and never reaches the browser.

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export function hasGroq() {
  return Boolean(process.env.GROQ_API_KEY);
}

function model() {
  return process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
}

// Ask Groq for a strict JSON object back. Throws if no key is configured so
// callers can fall back to demo data.
export async function groqJSON(system, user, { temperature = 0.3 } = {}) {
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    const err = new Error("NO_GROQ_KEY");
    err.code = "NO_GROQ_KEY";
    throw err;
  }

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: model(),
      temperature,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GROQ_${res.status}: ${text.slice(0, 300)}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content ?? "{}";
  try {
    return JSON.parse(content);
  } catch {
    // Some models wrap JSON in prose; salvage the first {...} block.
    const m = content.match(/\{[\s\S]*\}/);
    return m ? JSON.parse(m[0]) : {};
  }
}
