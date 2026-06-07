# Mimi Development Guide

This guide explains how to extend and develop Mimi.

## Architecture Overview

Mimi follows a modular, provider-based architecture:

```
CLI Commands
     ↓
Core Logic (Resume, Jobs, Ranking, Intelligence, Report)
     ↓
Providers (LLM, Job Sources, Report Writers)
     ↓
External Services (AI APIs, Job Boards)
```

## Key Abstractions

### 1. LLM Provider

All AI interactions go through a provider interface:

```typescript
interface LLMProvider {
  generate(prompt: string): Promise<string>;
  generateJSON(prompt: string): Promise<Record<string, unknown>>;
}
```

**Location:** `src/providers/llm/index.ts`

**Adding a new LLM provider:**

```typescript
export class MyLLMProvider implements LLMProvider {
  async generate(prompt: string): Promise<string> {
    // Implement API call
  }
  
  async generateJSON(prompt: string): Promise<Record<string, unknown>> {
    // Implement JSON generation
  }
}

// Add to factory
export function createLLMProvider(provider: string, model: string, apiKey?: string): LLMProvider {
  switch (provider) {
    case 'myProvider':
      return new MyLLMProvider(apiKey, model);
    // ...
  }
}
```

### 2. Job Provider

All job searches go through provider implementations:

```typescript
interface JobProvider {
  name: string;
  search(query: string): Promise<Job[]>;
}
```

**Location:** `src/providers/jobs/index.ts`

**Adding a new job source:**

```typescript
export class GreenhouseProvider implements JobProvider {
  name = 'Greenhouse';

  async search(query: string): Promise<Job[]> {
    // Implement Greenhouse API integration
    return jobs; // Normalized to Job interface
  }
}
```

### 3. Report Writer

Reports are abstracted for future format support:

```typescript
interface ReportWriter {
  write(report: Report, outputPath: string): Promise<void>;
}
```

**Location:** `src/core/report/index.ts`

**Adding a new format:**

```typescript
export class HTMLReportWriter implements ReportWriter {
  async write(report: Report, outputPath: string): Promise<void> {
    const html = this.generateHTML(report);
    await Bun.write(`${outputPath}/report.html`, html);
  }
}
```

## Extending Mimi

### Adding a New Job Source

1. Create a new class implementing `JobProvider` in `src/providers/jobs/index.ts`
2. Implement the `search()` method
3. Normalize results to the `Job` interface
4. Add to the factory function

Example: Lever integration

```typescript
export class LeverProvider implements JobProvider {
  name = 'Lever';
  private baseUrl = 'https://api.lever.co/v0';

  async search(query: string): Promise<Job[]> {
    const response = await fetch(`${this.baseUrl}/postings?...`);
    const data = await response.json();
    
    return data.postings.map((posting: any) => ({
      title: posting.text,
      company: posting.owner.name,
      description: posting.content.description,
      location: posting.location?.name || 'Remote',
      url: posting.hostedUrl,
    }));
  }
}
```

### Improving Resume Parsing

Resume parsing happens in `src/core/resume/index.ts`.

The `buildCandidateProfile()` function uses basic string matching. To improve:

1. Use the LLM for intelligent extraction
2. Add structured frontmatter support (already there for Markdown)
3. Improve skill detection with a comprehensive skill database

Example enhancement:

```typescript
export async function buildCandidateProfile(content: string, llm: LLMProvider): Promise<CandidateProfile> {
  // Use LLM for structured extraction
  const extracted = await llm.generateJSON(`
    Extract from resume:
    - Years of experience
    - Skills (list all mentioned)
    - Education
    - Projects
    
    Content: ${content}
  `);
  
  return {
    experienceYears: extracted.experienceYears,
    skills: extracted.skills,
    projects: extracted.projects,
    education: extracted.education,
  };
}
```

### Enhancing Job Ranking

The `JobRanker` in `src/core/ranking/index.ts` uses deterministic scoring.

To improve:

1. Add semantic similarity scoring
2. Consider job tier (entry, mid, senior)
3. Factor in company reputation
4. Add location preferences

Example:

```typescript
private calculateScore(job: Job): number {
  let score = 50;
  
  // Skill overlap (current)
  const skillMatches = this.candidateProfile.skills.filter(skill =>
    jobText.includes(skill.toLowerCase())
  ).length;
  score += skillMatches * 10;
  
  // NEW: Semantic similarity
  const similarity = await calculateSemanticSimilarity(
    this.candidateProfile.summary,
    job.description
  );
  score += similarity * 20;
  
  return Math.min(100, score);
}
```

### Adding New Analysis

The `CompanyAnalyzer` in `src/core/intelligence/index.ts` runs LLM analysis on top jobs.

To add new analysis types:

1. Create a new analyzer class
2. Hook it into the search command flow
3. Include results in the Report

Example: Salary analysis

```typescript
export class SalaryAnalyzer {
  constructor(private llm: LLMProvider) {}

  async analyze(jobs: RankedJob[]): Promise<SalaryInsight[]> {
    // Prompt LLM to estimate salary ranges
    // Return structured salary data
  }
}
```

## Testing

### Unit Tests

Create test files alongside implementation:

```
src/core/ranking/
├── index.ts
└── index.test.ts
```

```typescript
// src/core/ranking/index.test.ts
import { describe, it, expect } from 'bun:test';
import { JobRanker } from './index';

describe('JobRanker', () => {
  it('ranks jobs by match score', () => {
    // Test implementation
  });
});
```

### Integration Tests

Test the full search workflow:

```bash
# Use the sample resume
bun run dev search
# Input: sample-resume.md
# Input: Software Engineer
```

### Manual Testing

```bash
# Test with different LLM providers
DEBUG=true bun run dev search

# Test error handling
bun run dev search  # With invalid files
```

## Performance Optimization

### LLM Cost Reduction

Currently, LLM analysis runs on top 5 jobs. To reduce costs:

```typescript
// Analyze only jobs > 70% match
const topJobs = rankedJobs.filter(j => j.matchScore > 70);
```

### API Rate Limiting

Add rate limiting for job source searches:

```typescript
export class RateLimitedJobProvider implements JobProvider {
  private lastCall = 0;
  private minInterval = 1000; // 1 second

  async search(query: string): Promise<Job[]> {
    const elapsed = Date.now() - this.lastCall;
    if (elapsed < this.minInterval) {
      await new Promise(resolve => setTimeout(resolve, this.minInterval - elapsed));
    }
    this.lastCall = Date.now();
    return this.provider.search(query);
  }
}
```

## Debugging

### Enable Debug Mode

```bash
DEBUG=true bun run dev search
```

This activates detailed logging in the `Logger` class.

### Add Breakpoints

In VS Code:

```bash
bun --inspect-brk run src/index.ts search
```

Then open chrome://inspect to debug.

### Check Config

```bash
cat ~/.mimi/config.json
```

## Common Issues

### "Failed to load resume"

Check:
- File path is correct
- File exists and is readable
- File is PDF or Markdown format

### "API error from OpenRouter"

Check:
- API key is valid
- API key has sufficient credits
- Rate limits not exceeded

### "No jobs found"

Try:
- Different search terms
- Check RemoteOK availability
- Use mock provider for testing

## Resources

- [Bun Documentation](https://bun.sh)
- [Vercel AI SDK](https://sdk.vercel.ai)
- [Commander.js](https://commander.js.org)
- [Zod](https://zod.dev)
- [TypeScript](https://www.typescriptlang.org)

## Questions?

Open an issue on GitHub with:
- What you're trying to do
- What's not working
- Steps to reproduce

---

Happy developing! 🚀
