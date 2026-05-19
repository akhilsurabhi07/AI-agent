import type { ResumeData } from '@/types';

/**
 * Converts a structured ResumeData object into a plain text string
 * suitable for sending to the Groq API for analysis.
 */
export function resumeToText(data: ResumeData, title?: string): string {
  const lines: string[] = [];

  // Header
  const { personalInfo: p } = data;
  if (p.name) lines.push(p.name);
  if (title) lines.push(title);
  const contact = [p.email, p.phone, p.location, p.linkedin, p.github, p.website]
    .filter(Boolean).join(' | ');
  if (contact) lines.push(contact);
  lines.push('');

  // Summary
  if (data.summary) {
    lines.push('PROFESSIONAL SUMMARY');
    lines.push(data.summary);
    lines.push('');
  }

  // Experience
  if (data.experience?.length > 0) {
    lines.push('WORK EXPERIENCE');
    for (const exp of data.experience) {
      lines.push(`${exp.role} at ${exp.company}`);
      lines.push(`${exp.startDate} – ${exp.current ? 'Present' : exp.endDate}`);
      for (const bullet of exp.bullets) {
        lines.push(`• ${bullet}`);
      }
      lines.push('');
    }
  }

  // Education
  if (data.education?.length > 0) {
    lines.push('EDUCATION');
    for (const edu of data.education) {
      lines.push(`${edu.degree} in ${edu.field} — ${edu.institution}`);
      lines.push(`${edu.startYear} – ${edu.endYear}${edu.gpa ? ` | GPA: ${edu.gpa}` : ''}`);
    }
    lines.push('');
  }

  // Skills
  if (data.skills?.length > 0) {
    lines.push('SKILLS');
    lines.push(data.skills.join(', '));
    lines.push('');
  }

  // Projects
  if (data.projects && data.projects.length > 0) {
    lines.push('PROJECTS');
    for (const proj of data.projects) {
      lines.push(`${proj.name}: ${proj.description}`);
      if (proj.technologies?.length) lines.push(`Technologies: ${proj.technologies.join(', ')}`);
    }
    lines.push('');
  }

  // Certifications
  if (data.certifications && data.certifications.length > 0) {
    lines.push('CERTIFICATIONS');
    lines.push(data.certifications.join(', '));
  }

  return lines.join('\n').trim();
}
