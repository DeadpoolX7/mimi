import { resolve } from 'path';
import type { Report, ReportWriter } from '../../types/index';
import { logger } from '../../ui/logger';

export class MarkdownReportWriter implements ReportWriter {
  async write(report: Report, outputPath: string): Promise<void> {
    const expandedPath = outputPath.replace('~', process.env.HOME || '');
    const absolutePath = resolve(expandedPath);

    try {
      // Ensure directory exists
      await Bun.file(absolutePath).exists().catch(() => {
        // Directory doesn't exist, create it
      });

      const markdown = this.generateMarkdown(report);
      const fileName = `mimi-report-${new Date().toISOString().split('T')[0]}.md`;
      const filePath = resolve(absolutePath, fileName);

      await Bun.write(filePath, markdown);

      logger.success('Report Generated');
      logger.info(`\nSaved to:\n\n${filePath}\n`);
    } catch (error) {
      logger.error(`Failed to write report: ${error}`);
      throw error;
    }
  }

  private generateMarkdown(report: Report): string {
    const sections: string[] = [
      `# Mimi Job Discovery Report\n\nGenerated: ${report.generatedAt}\n`,
      
      this.generateCandidateSummary(report.candidateSummary),
      
      this.generateTopMatches(report.topMatches),
      
      this.generateCompanyAnalyses(report.companyAnalyses),
      
      this.generateMarketAnalysis(report.marketAnalysis),
    ];

    return sections.join('\n\n---\n\n');
  }

  private generateCandidateSummary(summary: string): string {
    return `## Candidate Summary\n\n${summary}`;
  }

  private generateTopMatches(jobs: any[]): string {
    const matches = jobs.slice(0, 5).map((job, index) => {
      return `
### ${index + 1}. ${job.title} at ${job.company}

**Match Score:** ${job.matchScore}/100 (${job.matchReason})

- **Location:** ${job.location}
- **URL:** [Apply Here](${job.url})
`;
    }).join('\n');

    return `## Top 5 Job Matches\n${matches}`;
  }

  private generateCompanyAnalyses(analyses: any[]): string {
    const companies = analyses.slice(0, 5).map((analysis, index) => {
      return `
### ${index + 1}. ${analysis.job.title} at ${analysis.job.company}

#### Why It Matches
${analysis.whyItMatches}

#### Missing Skills
${analysis.missingSkills.length > 0 ? analysis.missingSkills.map((s: string) => `- ${s}`).join('\n') : 'None identified'}

#### Resume Improvements
${analysis.resumeImprovements.map((s: string) => `- ${s}`).join('\n')}

#### Suggested Keywords
${analysis.suggestedKeywords.map((s: string) => `- ${s}`).join('\n')}

#### Interview Topics
${analysis.interviewTopics.map((s: string) => `- ${s}`).join('\n')}

#### Suggested Learning Resources
${analysis.learningResources.map((s: string) => `- ${s}`).join('\n')}
`;
    }).join('\n');

    return `## Detailed Company Analysis\n${companies}`;
  }

  private generateMarketAnalysis(analysis: any): string {
    return `
## Market Analysis

### Most Requested Skills
${analysis.mostRequestedSkills.map((s: string) => `- ${s}`).join('\n')}

### Frequently Appearing Technologies
${analysis.frequentTechnologies.map((s: string) => `- ${s}`).join('\n')}

### Skill Gaps
${analysis.skillGaps.map((s: string) => `- ${s}`).join('\n')}

### Learning Roadmap
${analysis.learningRoadmap}
`;
  }
}

export function createReportWriter(format: 'markdown'): ReportWriter {
  switch (format) {
    case 'markdown':
      return new MarkdownReportWriter();
    default:
      throw new Error(`Unknown report format: ${format}`);
  }
}
