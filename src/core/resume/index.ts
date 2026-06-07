import { resolve } from 'path';
import { getDocument } from 'pdfjs-dist';
import matter from 'gray-matter';
import type { CandidateProfile, ResumeValidation } from '../../types/index';
import { logger } from '../../ui/logger';

export async function loadResume(filePath: string): Promise<string> {
  const expandedPath = filePath.replace('~', process.env.HOME || '');
  const absolutePath = resolve(expandedPath);

  try {
    const file = Bun.file(absolutePath);
    const exists = await file.exists();
    
    if (!exists) {
      throw new Error(`File not found: ${absolutePath}`);
    }

    const ext = absolutePath.toLowerCase().split('.').pop();

    if (ext === 'pdf') {
      return await extractPdfText(absolutePath);
    } else if (ext === 'md') {
      return await file.text();
    } else {
      throw new Error(`Unsupported file type: ${ext}`);
    }
  } catch (error) {
    logger.error(`Failed to load resume: ${error}`);
    throw error;
  }
}

async function extractPdfText(filePath: string): Promise<string> {
  try {
    const buffer = await Bun.file(filePath).arrayBuffer();
    const pdf = await getDocument({ data: buffer }).promise;
    let text = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map((item: any) => item.str).join(' ') + '\n';
    }

    return text;
  } catch (error) {
    logger.error(`Failed to extract PDF text: ${error}`);
    throw error;
  }
}

export async function validateResume(content: string): Promise<ResumeValidation> {
  // Keywords that commonly appear in resumes
  const resumeKeywords = [
    'experience',
    'skills',
    'education',
    'employment',
    'work',
    'technical',
    'proficient',
    'expertise',
    'certifications',
    'projects',
  ];

  const lowerContent = content.toLowerCase();
  const matches = resumeKeywords.filter((kw) => lowerContent.includes(kw)).length;
  const confidence = Math.min(1, matches / 4); // Normalize to 0-1

  // Additional checks
  const hasDatePatterns = /\d{4}|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec/i.test(content);
  const hasContactInfo = /email|phone|linkedin|github|website/i.test(content);

  const adjustedConfidence = hasDatePatterns && hasContactInfo ? Math.min(1, confidence + 0.2) : confidence;

  const isResume = adjustedConfidence > 0.5;
  const reason = isResume
    ? 'Content matches typical resume structure and keywords'
    : 'Content does not appear to be a resume. Detected: Possibly unstructured or unsupported format';

  return {
    isResume,
    confidence: Math.round(adjustedConfidence * 100) / 100,
    reason,
  };
}

export async function buildCandidateProfile(content: string): Promise<CandidateProfile> {
  // This is a basic implementation - could be enhanced with more sophisticated parsing
  // In production, this could use the LLM to extract structured data

  // Better experience extraction - handles variations like "6 years of professional experience"
  const expMatch = content.match(/(\d+)\s*(?:\+)?\s*years?\s+(?:of\s+)?(?:professional\s+)?experience/i);
  const experienceYears = expMatch ? parseInt(expMatch[1]) : 0;

  // Improved skills extraction - tries to capture broader section
  let skills: string[] = [];
  const skillsSection = content.match(/skills[\s\S]*?(?=\n##|\n#|education|certifications|$)/i);
  if (skillsSection) {
    const skillsText = skillsSection[0];
    // Extract items that look like skills (words, phrases separated by commas, hyphens, or on new lines)
    const skillMatches = skillsText.match(/[\w+.#-]+(?:\s+[\w.#-]+)*/g);
    if (skillMatches) {
      skills = skillMatches
        .map((s) => s.trim())
        .filter((s) => s.length > 2 && !s.match(/^(and|or|with|in|the|a|skills|languages|frontend|backend|databases|devops|cloud|tools|methodologies)$/i));
    }
  }

  const eduMatch = content.match(/(?:bachelor|master|phd|degree|university|college)/gi);
  const education = eduMatch ? eduMatch.join(', ') : '';

  const projectsMatch = content.match(/(?:projects|portfolio)[:\s]*([\w\s,]+)/i);
  const projects = projectsMatch ? projectsMatch[1].split(/,|;/).map((p) => p.trim()) : [];

  return {
    experienceYears,
    skills: [...new Set(skills)].filter((s) => s.length > 0),
    projects: projects.filter((p) => p.length > 0),
    education,
    summary: content.slice(0, 500), // First 500 chars as summary
  };
}

export async function parseMarkdownResume(filePath: string): Promise<{ frontmatter: Record<string, unknown>; content: string }> {
  const expandedPath = filePath.replace('~', process.env.HOME || '');
  const absolutePath = resolve(expandedPath);

  try {
    const file = Bun.file(absolutePath);
    const content = await file.text();
    const { data, content: markdown } = matter(content);

    return {
      frontmatter: data,
      content: markdown,
    };
  } catch (error) {
    logger.error(`Failed to parse markdown resume: ${error}`);
    throw error;
  }
}
