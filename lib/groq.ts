import Groq from 'groq-sdk';

let _groq: Groq | null = null;
export function getGroq(): Groq {
  if (!_groq) {
    _groq = new Groq({ apiKey: process.env.GROQ_API_KEY! });
  }
  return _groq;
}
export const MODEL = 'llama-3.3-70b-versatile';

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

  const prompt = `You are a brutally honest ATS scoring engine used by Fortune 500 recruiters.
${jdBlock}
RESUME TO ANALYZE:
${resumeText}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MANDATORY SCORING RUBRIC — follow EXACTLY:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

OVERALL SCORE CALIBRATION (this is critical — do NOT default to 70-85):
• 0–20  : Severely incomplete — missing sections, <100 words, no contact info, no skills listed
• 21–35 : Poor — only 1-2 sections, vague job descriptions ("worked on projects"), no metrics, missing key resume sections
• 36–50 : Below Average — has basic structure but weak content, generic bullets ("responsible for..."), no quantification, sparse skills
• 51–65 : Average — standard sections present, some skills listed, but minimal quantification, generic descriptions, few relevant keywords
• 66–75 : Good — decent structure, role-relevant keywords, some metrics (%, $, numbers), clear sections
• 76–85 : Strong — well-structured, strong action verbs, quantified achievements, role-specific keywords throughout, multiple relevant skills
• 86–95 : Excellent — near-perfect structure, abundant role-specific keywords, strong metrics on EVERY bullet, tailored to role, impressive achievements
• 96–100: Perfect — only for resumes that are flawlessly formatted, keyword-rich, achievement-focused with metrics, perfectly tailored to JD

BREAKDOWN SUB-SCORES (0-100 each):
keywords:   Count role-specific technical keywords present. <5 keywords = 0-30. 5-10 = 31-55. 10-20 = 56-75. 20+ = 76-100.
formatting: Single page = +20pts. Clear sections (Experience/Education/Skills/Contact) = +30pts. Consistent dates = +20pts. Readable layout = +30pts.
content:    "Responsible for" / "worked on" type bullets = 20-40pts. Mix of vague+specific = 41-60pts. Action verbs + specific outcomes = 61-80pts. Metrics everywhere = 81-100pts.
length:     <100 words = 10pts. 100-300 = 25pts. 300-500 = 45pts. 500-800 = 70pts. 800-1200 (1 page ideal) = 90-100pts. >2000 words = 50pts.
impact:     No numbers/metrics = 0-25pts. 1-2 metrics = 26-45pts. 3-5 metrics = 46-65pts. 6-10 metrics = 66-80pts. 10+ metrics = 81-100pts.

DOMAIN-SPECIFIC KEYWORD REQUIREMENTS (detect role and check accordingly):
• Software/Frontend Dev: React, TypeScript, JavaScript, REST API, Git, CI/CD, Testing, Node.js, CSS, HTML, Performance
• Backend Dev: Node.js/Python/Java/Go, REST, GraphQL, PostgreSQL/MySQL, Redis, Docker, Kubernetes, AWS/GCP/Azure, Microservices
• Data Scientist/ML: Python, TensorFlow/PyTorch, scikit-learn, SQL, Pandas, NumPy, Machine Learning, Deep Learning, Statistics, A/B Testing
• DevOps/Cloud: AWS/GCP/Azure, Docker, Kubernetes, Terraform, CI/CD, Jenkins/GitHub Actions, Linux, Bash, Monitoring
• Product Manager: Roadmap, Stakeholder, User Research, OKRs, KPIs, Agile/Scrum, A/B Testing, Go-to-market, Revenue, Metrics
• UI/UX Designer: Figma, User Research, Wireframes, Prototyping, Usability Testing, Design System, Accessibility, User Journey
• Business Analyst: Requirements, SQL, Stakeholder, Process Improvement, JIRA, Agile, Data Analysis, Documentation, UAT
• Marketing: SEO, SEM, Google Analytics, Campaigns, ROI, Conversion Rate, Content Strategy, Social Media, Email Marketing
• Finance/Accounting: Financial Modeling, Excel, Forecasting, Budgeting, CFA/CPA, GAAP, Variance Analysis, ERP

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Return ONLY a valid JSON object (no markdown, no code blocks, no explanation):
{
  "score": <integer 0-100, calculated strictly per rubric above — MUST reflect true quality>,
  "detectedRole": "<primary role detected: e.g. 'Frontend Developer', 'Data Scientist', 'Product Manager', 'DevOps Engineer', 'Backend Developer', 'Full Stack Developer', 'Mobile Developer', 'ML Engineer', 'UI/UX Designer', 'QA Engineer', 'Business Analyst', 'Marketing Manager', 'Finance Analyst'>",
  "roleConfidence": <60-99, how confident in role detection>,
  "careerLevel": "<'Entry Level (0-2 yrs)' | 'Mid Level (2-5 yrs)' | 'Senior Level (5-8 yrs)' | 'Lead/Principal (8+ yrs)' | 'Executive'>",
  "industryMatch": "<detected industry: 'Fintech', 'E-commerce', 'SaaS', 'Healthcare Tech', 'EdTech', 'Gaming', 'Enterprise Software', 'Startup', 'Consulting', 'Manufacturing', 'Retail', etc.>",
  "breakdown": {
    "keywords":   <0-100, per rubric>,
    "formatting": <0-100, per rubric>,
    "content":    <0-100, per rubric>,
    "length":     <0-100, per rubric>,
    "impact":     <0-100, per rubric>
  },
  "topSkillsFound": [<6-10 key skills ACTUALLY present in the resume text>],
  "keywordsByCategory": {
    "present": [<technical/domain keywords actually found in resume>],
    "missing": [<critical role keywords completely absent from resume>]
  },
  "missingKeywords":  [<6-10 critical keywords for detected role that are ABSENT>],
  "weakBullets":      [<2-4 actual weak bullet points quoted from the resume>],
  "formattingIssues": [<0-3 real formatting problems — empty array [] if resume is well formatted>],
  "strengths":        [<4-6 specific genuine strengths from THIS resume — not generic praise>],
  "suggestions":      [<5-7 specific actionable improvements ranked by score impact>],
  "roleSpecificGaps": [<4-6 things critically missing for the detected role specifically>],
  "quickFixes": [
    { "issue": "<specific problem found in this resume>", "fix": "<exact action — e.g. 'Add TypeScript to Skills section'>", "impact": "High" },
    { "issue": "<specific problem>", "fix": "<exact action>", "impact": "High" },
    { "issue": "<specific problem>", "fix": "<exact action>", "impact": "Medium" },
    { "issue": "<specific problem>", "fix": "<exact action>", "impact": "Medium" },
    { "issue": "<specific problem>", "fix": "<exact action>", "impact": "Low" }
  ]
}

CRITICAL RULES:
1. The overall score MUST be the weighted average: (keywords×0.30 + formatting×0.20 + content×0.25 + length×0.10 + impact×0.15)
2. A resume with no quantified achievements (numbers/%) CANNOT score above 65 on "impact"
3. A resume with fewer than 8 role-specific keywords CANNOT score above 60 on "keywords"
4. Do NOT be generous — recruiters reject 75% of resumes; your job is accurate assessment
5. Analyze THIS specific resume — not a hypothetical one
6. Return ONLY the JSON object, nothing else`;

  const c = await getGroq().chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content: 'You are a strict ATS scoring engine. You return ONLY valid JSON. You score resumes harshly and accurately on a 0-100 scale following the exact rubric provided. You never default to 70-85 unless the resume truly deserves it.',
      },
      { role: 'user', content: prompt },
    ],
    temperature: 0.4,
    max_tokens: 2800,
  });

  const raw = c.choices[0]?.message?.content ?? '{}';

  // Clean any accidental markdown fences
  const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

  let result: ATSResult;
  try {
    result = JSON.parse(cleaned) as ATSResult;
  } catch {
    const m = cleaned.match(/\{[\s\S]*\}/);
    if (m) {
      result = JSON.parse(m[0]) as ATSResult;
    } else {
      throw new Error('AI returned an invalid response. Please try again.');
    }
  }

  // Enforce weighted score formula so the UI always matches breakdown
  const b = result.breakdown;
  if (b) {
    const computed = Math.round(
      (b.keywords   ?? 50) * 0.30 +
      (b.formatting ?? 50) * 0.20 +
      (b.content    ?? 50) * 0.25 +
      (b.length     ?? 50) * 0.10 +
      (b.impact     ?? 50) * 0.15
    );
    // Allow ±5 tolerance; if AI score is wildly off, use computed
    if (Math.abs((result.score ?? 50) - computed) > 8) {
      result.score = computed;
    }
  }

  // Clamp score 0-100
  result.score = Math.max(0, Math.min(100, result.score ?? 50));

  return result;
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

  const c = await getGroq().chat.completions.create({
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
  const c = await getGroq().chat.completions.create({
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
  const c = await getGroq().chat.completions.create({
    model: MODEL, temperature: 0.6, max_tokens: 200,
    messages: [{ role: 'user', content: `Write a 2-3 sentence professional resume summary for:\nName: ${name}, Role: ${role}, Skills: ${skills.slice(0, 8).join(', ')}, Experience: ${years} years.\nNo I/my/me. ATS-friendly. Start with role+years. End with value proposition.\nReturn ONLY the summary text.` }],
  });
  return c.choices[0]?.message?.content?.trim() ?? '';
}

export async function rewriteBullet(bullet: string, role: string): Promise<string> {
  const c = await getGroq().chat.completions.create({
    model: MODEL, temperature: 0.5, max_tokens: 100,
    messages: [{ role: 'user', content: `Rewrite this resume bullet for a ${role}:\n"${bullet}"\nRules: strong action verb, add metrics, under 20 words, specific.\nReturn ONLY the rewritten bullet.` }],
  });
  return c.choices[0]?.message?.content?.trim() ?? bullet;
}

// ─── Cold Email Generation ───────────────────────────────────────────────────
export async function generateColdEmail(
  hrName: string,
  companyName: string,
  domain: string,
  experience: string,
  tone: string,
  highlightProject: string,
): Promise<string> {
  const prompt = `Write a highly personalized, response-optimized cold email to a recruiter/HR.

Recipients Details:
- Name: ${hrName}
- Company: ${companyName}

Sender Profile:
- Target Domain/Field: ${domain}
- Experience Level: ${experience}
- Key project or skill to highlight: ${highlightProject ? highlightProject : 'Technical proficiency and problem-solving skills'}
- Desired Email Tone: ${tone} (e.g. Professional, Creative, Confident, Direct)

Rules:
1. Write a short, catchy, clickable subject line.
2. Keep the email body extremely concise (under 120 words). Recruiters scan emails in seconds.
3. Use placeholder tags like [Your Name] for the sender.
4. Focus on how the sender can solve problems or add value to ${companyName}.
5. End with a clear call-to-action (e.g., "Would you be open to a brief chat next week?").
6. Return ONLY the final email content with Subject and Body. Do NOT wrap it in JSON, do NOT use markdown code blocks, do NOT add any intro/outro comments.`;

  const c = await getGroq().chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content: 'You are an expert career strategist and copywriter specializing in cold emails that get responses. Return only the final email text with Subject and Body.',
      },
      { role: 'user', content: prompt },
    ],
    temperature: 0.6,
    max_tokens: 600,
  });

  return c.choices[0]?.message?.content?.trim() ?? '';
}


// ─── Chat ─────────────────────────────────────────────────────────────────────
export interface ChatMessage { role: 'system' | 'user' | 'assistant'; content: string; }

export async function chatWithAssistant(
  messages: ChatMessage[], context?: string,
): Promise<string> {
  const sys = `You are an expert AI career coach. Help users improve resumes and get hired.${context ? `\n\nUser resume:\n${context}` : ''}`;
  const c = await getGroq().chat.completions.create({
    model: MODEL, messages: [{ role: 'system', content: sys }, ...messages],
    temperature: 0.7, max_tokens: 1000,
  });
  return c.choices[0]?.message?.content ?? "Couldn't generate response. Try again.";
}

export async function streamChatWithAssistant(
  messages: ChatMessage[], context?: string,
) {
  const sys = `You are an expert AI career coach. Be specific and actionable.${context ? `\n\nUser resume:\n${context}` : ''}`;
  return getGroq().chat.completions.create({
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

  const c = await getGroq().chat.completions.create({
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