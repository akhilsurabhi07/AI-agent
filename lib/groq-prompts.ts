export function buildResumeParsePrompt(resumeText: string, tone: string, sectionType?: string): string {
  if (sectionType) {
    let sectionSchema = '';
    switch (sectionType) {
      case 'hero':
        sectionSchema = '{"name": "Full Name", "title": "Punchy Professional Title (Max 8 words)"}';
        break;
      case 'about':
        sectionSchema = '{"about": "Storytelling narrative bio (Max 80 words)"}';
        break;
      case 'experience':
        sectionSchema = '{"experience": [{"role": "Job Title", "company": "Company Name", "duration": "Date Range", "description": "Narrative summary (Max 40 words)"}]}';
        break;
      case 'projects':
        sectionSchema = '{"projects": [{"name": "Project Name", "description": "Short description (Max 40 words)", "technologies": ["Tech 1"]}]}';
        break;
      case 'skills':
        sectionSchema = '{"skills": {"Category Name": ["Skill 1", "Skill 2"]}}';
        break;
      case 'contact':
        sectionSchema = '{"contact": {"email": "Email", "linkedin": "LinkedIn URL", "github": "GitHub URL", "phone": "Phone"}}';
        break;
    }

    return `You are an expert resume analyzer. Parse the raw resume text below and extract ONLY the information for the section: "${sectionType}" matching the tone: "${tone}".

Rules:
1. Respond ONLY with a valid raw JSON object matching this schema: ${sectionSchema}. Do not include markdown fences or preambles.
2. Narrative formatting rules apply: experience bullets rewritten as narrative sentences.

Resume text:
"""
${resumeText}
"""`;
  }

  return `You are an expert resume analyzer and web designer. Your task is to parse the raw resume text below and structure it into a perfect Portfolio JSON layout matching the tone: "${tone}".

Rules:
1. Respond ONLY with a valid raw JSON object. Do not include markdown fences (like \`\`\`json), explanations, or preamble. Just valid, parsable JSON.
2. Rewrite work experience bullet points as cohesive narrative sentences (paragraphs), rather than list items.
3. If there is no explicit projects section, infer 2-3 logical projects from their work experience.
4. Hero Title (title) must be a punchy tagline or professional title, maximum 8 words.
5. About paragraph (about) must be written in a narrative storytelling style, maximum 80 words.
6. Each experience description must be a brief summary of achievements, maximum 40 words.
7. Group skills into logical categories (e.g., "Languages", "Frameworks", "Design Tools").
8. Format of the output JSON must EXACTLY match the following schema:

{
  "name": "User's Full Name",
  "title": "Punchy Professional Title (Max 8 words)",
  "about": "Storytelling narrative bio (Max 80 words)",
  "experience": [
    {
      "role": "Job Title",
      "company": "Company Name",
      "duration": "Date Range (e.g., 2021 - Present)",
      "description": "Narrative description of achievements (Max 40 words)"
    }
  ],
  "projects": [
    {
      "name": "Project Name",
      "description": "Short description of what was built and why (Max 40 words)",
      "technologies": ["Tech 1", "Tech 2"]
    }
  ],
  "skills": {
    "Category Name (e.g., Frontend)": ["Skill 1", "Skill 2"]
  },
  "contact": {
    "email": "Email address if found, otherwise empty string",
    "linkedin": "LinkedIn profile URL if found, otherwise empty string",
    "github": "GitHub profile URL if found, otherwise empty string",
    "phone": "Phone number if found, otherwise empty string"
  }
}

Resume text to parse:
"""
${resumeText}
"""`;
}
