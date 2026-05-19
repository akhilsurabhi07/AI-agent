import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! });
const MODEL = 'llama-3.3-70b-versatile';

// ─── ATS Types ────────────────────────────────────────────────────────────────
export interface ATSResult {
  score: number;
  detectedRole: string;
  roleConfidence: number;
  careerLevel: string;
  industryMatch: string;
  breakdown: {
    keywords: number;
    formatting: number;
    content: number;
    length: number;
    impact: number;
  };
  topSkillsFound: string[];
  keywordsByCategory: { present: string[]; missing: string[] };
  missingKeywords: string[];
  weakBullets: string[];
  formattingIssues: string[];
  suggestions: string[];
  strengths: string[];
  roleSpecificGaps: string[];
  quickFixes: Array<{
    issue: string;
    fix: string;
    impact: 'High' | 'Medium' | 'Low';
  }>;
}

// ─── Main ATS Analysis ────────────────────────────────────────────────────────
export async function analyzeATS(
  resumeText: string,
  jobDescription?: string,
): Promise<ATSResult> {
  const jdBlock = jobDescription
    ? `\nJOB DESCRIPTION TO MATCH AGAINST:\n${jobDescription}\n`
    : '';

  const prompt = `You are a world-class ATS expert, resume analyst, and career coach.
${jdBlock}
RESUME:
${resumeText}

Analyze this resume deeply and return ONLY a valid JSON object (no markdown, no code blocks):
{
  "score": <0-100, honest score — average resumes score 45-65>,
  "detectedRole": "<primary target role detected from skills/experience/titles — e.g. 'Frontend Developer', 'Data Scientist', 'Product Manager', 'DevOps Engineer', 'Backend Developer', 'Full Stack Developer', 'Mobile Developer', 'ML Engineer', 'UI/UX Designer', 'QA Engineer', 'Business Analyst'>",
  "roleConfidence": <60-100, how confident in role detection>,
  "careerLevel": "<'Entry Level (0-2 yrs)' | 'Mid Level (2-5 yrs)' | 'Senior Level (5-8 yrs)' | 'Lead/Principal (8+ yrs)' | 'Executive'>",
  "industryMatch": "<detected industry — e.g. 'Fintech', 'E-commerce', 'SaaS', 'Healthcare Tech', 'EdTech', 'Gaming', 'Enterprise Software', 'Startup'>",
  "breakdown": {
    "keywords":   <0-100, role keywords present vs expected>,
    "formatting": <0-100, structure/sections/readability>,
    "content":    <0-100, quality and specificity>,
    "length":     <0-100, appropriate length; 100 = perfect 1-2 pages>,
    "impact":     <0-100, quantified achievements and strong action verbs>
  },
  "topSkillsFound": [<6-10 key skills actually present in the resume>],
  "keywordsByCategory": {
    "present": [<technical keywords actually found>],
    "missing": [<critical role keywords absent>]
  },
  "missingKeywords":  [<6-10 critical role keywords that are missing>],
  "weakBullets":      [<2-4 actual weak bullet points from the resume, verbatim or paraphrased>],
  "formattingIssues": [<0-3 formatting problems, empty array if none>],
  "strengths":        [<4-6 specific genuine strengths — be specific, not generic>],
  "suggestions":      [<5-7 specific actionable improvements ranked by impact>],
  "roleSpecificGaps": [<4-6 things missing specifically critical for the detected role>],
  "quickFixes": [
    { "issue": "<specific problem in the resume>", "fix": "<exact action to take>", "impact": "High" },
    { "issue": "<specific problem>",               "fix": "<exact action to take>", "impact": "High" },
    { "issue": "<specific problem>",               "fix": "<exact action to take>", "impact": "Medium" },
    { "issue": "<specific problem>",               "fix": "<exact action to take>", "impact": "Medium" },
    { "issue": "<specific problem>",               "fix": "<exact action to take>", "impact": "Low" }
  ]
}

RULES:
- Be specific and honest — analyse THIS resume, not a generic one
- quickFixes must be immediately actionable (e.g. "Add 'TypeScript' to skills section")
- missingKeywords must be real keywords for this specific detected role
- detectedRole: look at skills, tech stack, job titles, project descriptions carefully
- Respond with ONLY the raw JSON object`;

  const c = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.2,
    max_tokens: 2500,
  });

  const raw = c.choices[0]?.message?.content ?? '{}';
  try { return JSON.parse(raw) as ATSResult; }
  catch {
    const m = raw.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]) as ATSResult;
    throw new Error('AI returned an invalid response. Please try again.');
  }
}

// ─── Job Match ────────────────────────────────────────────────────────────────
export interface JobAnalysisResult {
  matchPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  suggestedEdits: string[];
  jobTitle: string;
  company: string;
}

export async function analyzeJobMatch(
  resumeText: string, jobDescription: string,
): Promise<JobAnalysisResult> {
  const prompt = `Compare this resume to the job description. Return ONLY JSON:
{
  "matchPercent": <0-100>,
  "matchedSkills": [<matching skills>],
  "missingSkills": [<4-8 missing skills>],
  "suggestedEdits": [<4-5 specific edits>],
  "jobTitle": "<extracted title>",
  "company": "<company or empty string>"
}
Resume:\n${resumeText}\nJob:\n${jobDescription}`;

  const c = await groq.chat.completions.create({
    model: MODEL, messages: [{ role: 'user', content: prompt }],
    temperature: 0.3, max_tokens: 1000,
  });
  const raw = c.choices[0]?.message?.content ?? '{}';
  try { return JSON.parse(raw); }
  catch { const m = raw.match(/\{[\s\S]*\}/); if (m) return JSON.parse(m[0]); throw new Error('Invalid response'); }
}

// ─── Content Generation ───────────────────────────────────────────────────────
export async function generateBulletPoints(
  role: string, company: string, context: string,
): Promise<string[]> {
  const c = await groq.chat.completions.create({
    model: MODEL, temperature: 0.6, max_tokens: 400,
    messages: [{ role: 'user', content: `Generate 4 strong resume bullet points for ${role} at ${company}. ${context ? `Context: ${context}` : ''}\nRules: action verbs, metrics, specific, max 20 words each.\nReturn ONLY a JSON array of 4 strings.` }],
  });
  const raw = c.choices[0]?.message?.content ?? '[]';
  try { return JSON.parse(raw); }
  catch { const m = raw.match(/\[[\s\S]*\]/); return m ? JSON.parse(m[0]) : []; }
}

export async function generateSummary(
  name: string, role: string, skills: string[], years: number,
): Promise<string> {
  const c = await groq.chat.completions.create({
    model: MODEL, temperature: 0.6, max_tokens: 200,
    messages: [{ role: 'user', content: `Write a 2-3 sentence professional resume summary for:\nName: ${name}, Role: ${role}, Skills: ${skills.slice(0, 8).join(', ')}, Experience: ${years} years.\nNo I/my/me. ATS-friendly. Start with role+years. End with value proposition.\nReturn ONLY the summary text.` }],
  });
  return c.choices[0]?.message?.content?.trim() ?? '';
}

export async function rewriteBullet(bullet: string, role: string): Promise<string> {
  const c = await groq.chat.completions.create({
    model: MODEL, temperature: 0.5, max_tokens: 100,
    messages: [{ role: 'user', content: `Rewrite this resume bullet for a ${role}:\n"${bullet}"\nRules: strong action verb, add metrics, under 20 words, specific.\nReturn ONLY the rewritten bullet.` }],
  });
  return c.choices[0]?.message?.content?.trim() ?? bullet;
}

// ─── Chat ─────────────────────────────────────────────────────────────────────
export interface ChatMessage { role: 'system' | 'user' | 'assistant'; content: string; }

export async function chatWithAssistant(
  messages: ChatMessage[], context?: string,
): Promise<string> {
  const sys = `You are an expert AI career coach. Help users improve resumes and get hired.${context ? `\n\nUser resume:\n${context}` : ''}`;
  const c = await groq.chat.completions.create({
    model: MODEL, messages: [{ role: 'system', content: sys }, ...messages],
    temperature: 0.7, max_tokens: 1000,
  });
  return c.choices[0]?.message?.content ?? "Couldn't generate response. Try again.";
}

export async function streamChatWithAssistant(
  messages: ChatMessage[], context?: string,
) {
  const sys = `You are an expert AI career coach. Be specific and actionable.${context ? `\n\nUser resume:\n${context}` : ''}`;
  return groq.chat.completions.create({
    model: MODEL, messages: [{ role: 'system', content: sys }, ...messages],
    temperature: 0.7, max_tokens: 1000, stream: true,
  });
}

// ─── Job Search Agent ─────────────────────────────────────────────────────────
export interface AgentJob {
  title: string;
  company: string;
  location: string;
  type: 'Remote' | 'Hybrid' | 'On-site';
  salary: string;
  matchScore: number;
  whyMatch: string;
  topSkillsNeeded: string[];
  missingSkills: string[];
}

export interface AgentResult {
  detectedRole: string;
  careerLevel: string;
  topSkills: string[];
  jobs: AgentJob[];
  coverLetterTemplate: string;
  strategy: string[];
  quickWins: string[];
}

export async function runJobSearchAgent(resumeText: string): Promise<AgentResult> {
  const prompt = `You are an elite AI job search agent. Analyze this resume and act as a proactive career agent.

RESUME:
${resumeText}

Return ONLY valid JSON (no markdown, no code blocks):
{
  "detectedRole": "<primary target role>",
  "careerLevel": "<Entry/Mid/Senior/Lead/Executive>",
  "topSkills": ["<6-8 strongest skills from resume>"],
  "jobs": [
    {
      "title": "<specific job title>",
      "company": "<real well-known company that hires for this role>",
      "location": "<city or Remote>",
      "type": "<Remote|Hybrid|On-site>",
      "salary": "<realistic salary range in INR like ₹12-18 LPA>",
      "matchScore": <60-95>,
      "whyMatch": "<1 sentence why this is a great match>",
      "topSkillsNeeded": ["<3-4 skills this role needs that candidate has>"],
      "missingSkills": ["<2-3 skills to add for this role>"]
    }
  ],
  "coverLetterTemplate": "<A personalized 3-paragraph cover letter template using [Company] and [Role] placeholders. Make it specific to their actual experience.>",
  "strategy": ["<5 specific job search tactics for this person>"],
  "quickWins": ["<3 things they can do TODAY to get more interviews>"]
}

Generate 6 highly relevant job matches across different companies. Use real Indian tech companies (Razorpay, Zepto, CRED, Swiggy, Flipkart, PhonePe, Meesho, Groww, Zomato, InMobi, etc.) and global companies with Indian offices (Google, Microsoft, Amazon, Meta, Atlassian, etc.). Make salary ranges realistic for Indian market.`;

  const c = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.4,
    max_tokens: 3000,
  });

  const raw = c.choices[0]?.message?.content ?? '{}';
  try { return JSON.parse(raw) as AgentResult; }
  catch {
    const m = raw.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]) as AgentResult;
    throw new Error('Agent returned an invalid response. Please try again.');
  }
}