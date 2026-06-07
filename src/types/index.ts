// Job schema
export interface Job {
  title: string;
  company: string;
  description: string;
  location: string;
  url: string;
}

// Candidate profile
export interface CandidateProfile {
  experienceYears: number;
  skills: string[];
  projects: string[];
  education: string;
  summary?: string;
}

// Resume validation
export interface ResumeValidation {
  isResume: boolean;
  confidence: number;
  reason: string;
}

// Config
export interface Config {
  provider: 'openai' | 'gemini' | 'openrouter' | 'ollama';
  model: string;
  apiKey?: string;
  outputDirectory: string;
}

// Ranking result
export interface RankedJob extends Job {
  matchScore: number;
  matchReason: string;
  missingSkills: string[];
  rank: number;
}

// Company analysis
export interface CompanyAnalysis {
  job: RankedJob;
  matchScore: number;
  whyItMatches: string;
  missingSkills: string[];
  resumeImprovements: string[];
  suggestedKeywords: string[];
  interviewTopics: string[];
  learningResources: string[];
}

// Final report
export interface Report {
  candidateSummary: string;
  marketAnalysis: {
    mostRequestedSkills: string[];
    frequentTechnologies: string[];
    skillGaps: string[];
    learningRoadmap: string;
  };
  topMatches: RankedJob[];
  companyAnalyses: CompanyAnalysis[];
  generatedAt: string;
}

// LLM Provider interface
export interface LLMProvider {
  generate(prompt: string): Promise<string>;
  generateJSON(prompt: string): Promise<Record<string, unknown>>;
}

// Job Provider interface
export interface JobProvider {
  name: string;
  search(query: string): Promise<Job[]>;
}

// Report Writer interface
export interface ReportWriter {
  write(report: Report, outputPath: string): Promise<void>;
}
