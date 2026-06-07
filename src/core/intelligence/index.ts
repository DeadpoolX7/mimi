import type { RankedJob, CandidateProfile, CompanyAnalysis, LLMProvider } from '../../types/index';
import { logger } from '../../ui/logger';

export class CompanyAnalyzer {
  private llm: LLMProvider;
  private profile: CandidateProfile;

  constructor(llm: LLMProvider, profile: CandidateProfile) {
    this.llm = llm;
    this.profile = profile;
  }

  async analyze(jobs: RankedJob[]): Promise<CompanyAnalysis[]> {
    logger.progress('Generating company-specific analysis...');

    // Only analyze top N jobs to reduce LLM calls
    const topJobs = jobs.slice(0, 5);
    const analyses: CompanyAnalysis[] = [];

    for (const job of topJobs) {
      try {
        const analysis = await this.analyzeJob(job);
        analyses.push(analysis);
      } catch (error) {
        logger.warn(`Failed to analyze ${job.company}: ${error}`);
      }
    }

    return analyses;
  }

  private async analyzeJob(job: RankedJob): Promise<CompanyAnalysis> {
    const prompt = `
You are a career advisor. Analyze the following job posting and candidate profile.

CANDIDATE PROFILE:
- Experience: ${this.profile.experienceYears} years
- Skills: ${this.profile.skills.join(', ')}
- Education: ${this.profile.education}

JOB POSTING:
- Title: ${job.title}
- Company: ${job.company}
- Location: ${job.location}
- Description: ${job.description}

Please provide:
1. Why this job is a good match (2-3 sentences)
2. Missing skills the candidate should acquire
3. Resume improvements (how to reword bullet points)
4. Suggested keywords to add to resume
5. Important interview topics to study
6. Learning resources to prepare

Format your response as JSON with these exact keys:
{
  "whyItMatches": "string",
  "missingSkills": ["skill1", "skill2"],
  "resumeImprovements": ["improvement1", "improvement2"],
  "suggestedKeywords": ["keyword1", "keyword2"],
  "interviewTopics": ["topic1", "topic2"],
  "learningResources": ["resource1", "resource2"]
}
`;

    try {
      const result = await this.llm.generateJSON(prompt);
      
      return {
        job,
        matchScore: job.matchScore,
        whyItMatches: (result.whyItMatches as string) || 'Good match based on skills and experience',
        missingSkills: (result.missingSkills as string[]) || job.missingSkills,
        resumeImprovements: (result.resumeImprovements as string[]) || [],
        suggestedKeywords: (result.suggestedKeywords as string[]) || [],
        interviewTopics: (result.interviewTopics as string[]) || [],
        learningResources: (result.learningResources as string[]) || [],
      };
    } catch (error) {
      logger.warn(`LLM analysis failed for ${job.company}, using defaults: ${error}`);
      
      // Fallback to deterministic analysis
      return {
        job,
        matchScore: job.matchScore,
        whyItMatches: job.matchReason,
        missingSkills: job.missingSkills,
        resumeImprovements: [],
        suggestedKeywords: [],
        interviewTopics: [],
        learningResources: [],
      };
    }
  }
}

export class MarketAnalyzer {
  private llm: LLMProvider;

  constructor(llm: LLMProvider) {
    this.llm = llm;
  }

  async analyze(jobs: RankedJob[], profile: CandidateProfile): Promise<{
    mostRequestedSkills: string[];
    frequentTechnologies: string[];
    skillGaps: string[];
    learningRoadmap: string;
  }> {
    logger.progress('Analyzing market trends...');

    const jobDescriptions = jobs.map((j) => j.description).join('\n\n');
    const skillsString = profile.skills.join(', ');

    const prompt = `
You are a job market analyst. Analyze the following job postings and candidate skills.

CANDIDATE SKILLS: ${skillsString}

JOB MARKET DATA (sample of ${jobs.length} job postings):
${jobDescriptions.slice(0, 2000)}

Please provide:
1. The 5 most requested skills across these jobs
2. The 5 most frequently appearing technologies
3. Skill gaps between the candidate and market demands
4. A learning roadmap to improve match rate

Format your response as JSON:
{
  "mostRequestedSkills": ["skill1", "skill2"],
  "frequentTechnologies": ["tech1", "tech2"],
  "skillGaps": ["gap1", "gap2"],
  "learningRoadmap": "string"
}
`;

    try {
      const result = await this.llm.generateJSON(prompt);
      
      return {
        mostRequestedSkills: (result.mostRequestedSkills as string[]) || [],
        frequentTechnologies: (result.frequentTechnologies as string[]) || [],
        skillGaps: (result.skillGaps as string[]) || [],
        learningRoadmap: (result.learningRoadmap as string) || 'Continue developing core skills',
      };
    } catch (error) {
      logger.warn(`Market analysis failed: ${error}`);
      
      return {
        mostRequestedSkills: [],
        frequentTechnologies: [],
        skillGaps: [],
        learningRoadmap: 'Focus on expanding your technical expertise',
      };
    }
  }
}
