import { NextRequest, NextResponse } from 'next/server';
import { getGroq as getGroqClient, MODEL as GROQ_MODEL } from '@/lib/groq';
import { buildResumeParsePrompt } from '@/lib/groq-prompts';
import { DEFAULT_THEMES, DEFAULT_ANIMATIONS } from '@/lib/portfolio-defaults';
import { Portfolio, PortfolioSection } from '@/types/portfolio';
import { extractTextFromFile } from '@/lib/resumeParser';

const uuidv4 = () => crypto.randomUUID();

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/\-\-+/g, '-'); // Replace multiple - with single -
}

function generateRandomSuffix(): string {
  return Math.random().toString(36).substring(2, 6);
}

export async function POST(req: NextRequest) {
  try {
    let resumeText = '';
    let tone = 'professional';
    let template = 'minimal';
    let sectionType: string | undefined;

    const contentType = req.headers.get('content-type') ?? '';

    if (contentType.includes('multipart/form-data')) {
      const form = await req.formData();
      const file = form.get('file') as File | null;
      tone = (form.get('tone') as string) || 'professional';
      template = (form.get('template') as string) || 'minimal';
      sectionType = (form.get('sectionType') as string) || undefined;

      if (!file) {
        return NextResponse.json(
          { error: 'No file was uploaded' },
          { status: 400 }
        );
      }

      try {
        resumeText = await extractTextFromFile(file);
      } catch (parseErr: any) {
        return NextResponse.json(
          { error: parseErr.message || 'Failed to parse file text' },
          { status: 400 }
        );
      }
    } else {
      const body = await req.json();
      resumeText = body.resumeText;
      tone = body.tone || 'professional';
      template = body.template || 'minimal';
      sectionType = body.sectionType;
    }

    if (!resumeText || resumeText.length < 50) {
      return NextResponse.json(
        { error: 'Resume text is too short to construct a portfolio.' },
        { status: 400 }
      );
    }

    const prompt = buildResumeParsePrompt(resumeText, tone, sectionType);

    const completion = await getGroqClient().chat.completions.create({
      model: GROQ_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 3000,
    });

    const content = completion.choices[0]?.message?.content ?? '{}';
    let parsedData: any;

    try {
      parsedData = JSON.parse(content.trim());
    } catch (err) {
      const match = content.match(/\{[\s\S]*\}/);
      if (match) {
        parsedData = JSON.parse(match[0]);
      } else {
        throw new Error('Failed to parse response JSON from AI model');
      }
    }

    if (sectionType) {
      let sectionContent: Record<string, any> = {};
      switch (sectionType) {
        case 'hero':
          sectionContent = { name: parsedData.name || 'Anonymous', title: parsedData.title || 'Professional' };
          break;
        case 'about':
          sectionContent = { bio: parsedData.about || parsedData.bio || '' };
          break;
        case 'experience':
          sectionContent = { items: parsedData.experience || [] };
          break;
        case 'projects':
          sectionContent = { items: parsedData.projects || [] };
          break;
        case 'skills':
          sectionContent = { categories: parsedData.skills || {} };
          break;
        case 'contact':
          sectionContent = parsedData.contact || parsedData;
          break;
      }
      return NextResponse.json({
        sectionContent,
        tokensUsed: completion.usage?.total_tokens ?? 0,
      });
    }

    const { name = 'Anonymous', title = 'Professional', about = '', experience = [], projects = [], skills = {}, contact = {} } = parsedData;

    // Build the sections in order
    const sectionTypes: PortfolioSection['type'][] = ['hero', 'about', 'experience', 'projects', 'skills', 'contact'];
    
    const sections: PortfolioSection[] = sectionTypes.map((type, index) => {
      let sectionContent: Record<string, any> = {};

      switch (type) {
        case 'hero':
          sectionContent = { name, title };
          break;
        case 'about':
          sectionContent = { bio: about };
          break;
        case 'experience':
          sectionContent = { items: experience };
          break;
        case 'projects':
          sectionContent = { items: projects };
          break;
        case 'skills':
          sectionContent = { categories: skills };
          break;
        case 'contact':
          sectionContent = contact;
          break;
      }

      return {
        id: uuidv4(),
        type,
        content: sectionContent,
        animation: { ...DEFAULT_ANIMATIONS[type] },
        visible: true,
        order: index,
      };
    });

    const slug = `${slugify(name || 'portfolio')}-${generateRandomSuffix()}`;

    const portfolio: Portfolio = {
      id: uuidv4(),
      userId: '', // Set by caller/middleware or user session context
      slug,
      domainStatus: 'none',
      sections,
      theme: { ...DEFAULT_THEMES[0] },
      template,
      views: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return NextResponse.json({
      portfolio,
      tokensUsed: completion.usage?.total_tokens ?? 0,
    });
  } catch (err: any) {
    console.error('[Parse Resume API Error]:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to parse resume with AI' },
      { status: 500 }
    );
  }
}
