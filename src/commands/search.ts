import type { CandidateProfile, Report } from '../types/index';
import { loadResume, validateResume, buildCandidateProfile } from '../core/resume/index';
import { createJobProvider } from '../providers/jobs/index';
import { createLLMProvider } from '../providers/llm/index';
import { JobRanker } from '../core/ranking/index';
import { CompanyAnalyzer, MarketAnalyzer } from '../core/intelligence/index';
import { createReportWriter } from '../core/report/index';
import { getConfig } from '../core/config/index';
import { promptResumeFile, promptTargetRole } from '../ui/prompts';
import { logger } from '../ui/logger';

export async function searchCommand(): Promise<void> {
  try {
    // Get config
    const config = await getConfig();
    logger.success('Configuration loaded');

    // Prompt for resume and role
    const resumePath = await promptResumeFile();
    const targetRole = await promptTargetRole();

    // Load and validate resume
    logger.progress('Loading resume...');
    const resumeContent = await loadResume(resumePath);
    logger.success('Resume loaded');

    logger.progress('Validating resume...');
    const validation = await validateResume(resumeContent);
    
    if (!validation.isResume) {
      logger.error(`Resume validation failed: ${validation.reason}`);
      process.exit(1);
    }
    logger.success(`Resume validated (${Math.round(validation.confidence * 100)}% confidence)`);

    // Build candidate profile
    logger.progress('Building candidate profile...');
    const profile = await buildCandidateProfile(resumeContent);
    logger.success(`Profile built: ${profile.experienceYears} years experience, ${profile.skills.length} skills`);

    // Search jobs from multiple providers
    logger.progress(`Searching for ${targetRole} positions...`);
    const providers = ['remoteok', 'angellist', 'hackernews'] as const;
    let allJobs: any[] = [];
    
    for (const providerName of providers) {
      try {
        const jobProvider = createJobProvider(providerName);
        const jobs = await jobProvider.search(targetRole);
        allJobs = allJobs.concat(jobs);
        logger.success(`Found ${jobs.length} jobs from ${jobProvider.name}`);
      } catch (error) {
        logger.warn(`Provider ${providerName} search failed: ${error}`);
      }
    }
    
    if (allJobs.length === 0) {
      logger.warn('No jobs found. Please try a different search term.');
      process.exit(0);
    }
    
    logger.success(`Found ${allJobs.length} total jobs`);
    const jobs = allJobs;

    // Rank jobs
    const ranker = new JobRanker(profile);
    const rankedJobs = ranker.rank(jobs);
    logger.success('Jobs ranked');

    // Analyze top jobs
    const llm = createLLMProvider(config.provider, config.model, config.apiKey);
    const analyzer = new CompanyAnalyzer(llm, profile);
    const companyAnalyses = await analyzer.analyze(rankedJobs);

    // Analyze market
    const marketAnalyzer = new MarketAnalyzer(llm);
    const marketAnalysis = await marketAnalyzer.analyze(rankedJobs, profile);

    // Generate report
    const report: Report = {
      candidateSummary: `
${profile.experienceYears} years of experience with ${profile.skills.length} key skills.

Skills: ${profile.skills.slice(0, 5).join(', ')}${profile.skills.length > 5 ? ', and more' : ''}

Searching for positions as: ${targetRole}
      `,
      marketAnalysis,
      topMatches: rankedJobs.slice(0, 10),
      companyAnalyses,
      generatedAt: new Date().toISOString(),
    };

    // Write report
    const writer = createReportWriter('markdown');
    await writer.write(report, config.outputDirectory);

  } catch (error) {
    logger.error(`Search failed: ${error}`);
    process.exit(1);
  }
}
