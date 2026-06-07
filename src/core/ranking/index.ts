import type { Job, CandidateProfile, RankedJob } from '../../types/index';
import { logger } from '../../ui/logger';

export class JobRanker {
  private candidateProfile: CandidateProfile;

  constructor(profile: CandidateProfile) {
    this.candidateProfile = profile;
  }

  rank(jobs: Job[]): RankedJob[] {
    logger.progress('Ranking jobs...');

    const rankedJobs = jobs.map((job, index) => {
      const score = this.calculateScore(job);
      const missingSkills = this.extractMissingSkills(job);
      
      return {
        ...job,
        matchScore: score,
        matchReason: this.generateReason(score),
        missingSkills,
        rank: 0, // Will be set after sorting
      };
    });

    // Sort by score descending
    rankedJobs.sort((a, b) => b.matchScore - a.matchScore);

    // Set ranks
    rankedJobs.forEach((job, index) => {
      job.rank = index + 1;
    });

    return rankedJobs;
  }

  private calculateScore(job: Job): number {
    let score = 50; // Base score

    const jobText = `${job.title} ${job.description} ${job.company}`.toLowerCase();
    
    // Skill overlap
    const skillMatches = this.candidateProfile.skills.filter((skill) =>
      jobText.includes(skill.toLowerCase())
    ).length;
    score += skillMatches * 10;

    // Experience level check
    const expMatch = jobText.match(/(\d+)\s*(?:\+)?\s*years/);
    if (expMatch) {
      const requiredYears = parseInt(expMatch[1]);
      if (this.candidateProfile.experienceYears >= requiredYears) {
        score += 15;
      } else if (this.candidateProfile.experienceYears >= requiredYears - 2) {
        score += 10;
      }
    }

    // Senior/Lead/Principal roles
    if (jobText.includes('senior') && this.candidateProfile.experienceYears >= 5) {
      score += 10;
    }

    // Location preference (simple check)
    if (job.location.toLowerCase().includes('remote')) {
      score += 5;
    }

    return Math.min(100, score);
  }

  private extractMissingSkills(job: Job): string[] {
    const jobText = `${job.title} ${job.description}`.toLowerCase();
    const commonTechSkills = [
      'python', 'javascript', 'typescript', 'java', 'go', 'rust', 'php',
      'react', 'vue', 'angular', 'node', 'django', 'flask', 'express',
      'sql', 'mongodb', 'postgresql', 'redis', 'elasticsearch',
      'aws', 'gcp', 'azure', 'docker', 'kubernetes',
      'ci/cd', 'git', 'linux', 'unix',
    ];

    const missing = commonTechSkills.filter(
      (skill) => jobText.includes(skill) && 
      !this.candidateProfile.skills.some(s => s.toLowerCase().includes(skill))
    );

    return missing;
  }

  private generateReason(score: number): string {
    if (score >= 80) return 'Excellent match';
    if (score >= 60) return 'Good match';
    if (score >= 40) return 'Fair match';
    return 'Limited match';
  }
}
