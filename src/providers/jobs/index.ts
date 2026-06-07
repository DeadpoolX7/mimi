import type { Job, JobProvider } from '../../types/index';
import { logger } from '../../ui/logger';

export class RemoteOKProvider implements JobProvider {
  name = 'RemoteOK';

  async search(query: string): Promise<Job[]> {
    try {
      logger.progress(`Searching ${this.name}...`);
      const response = await fetch(`https://remoteok.com/api?tag=${encodeURIComponent(query)}`);

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = (await response.json()) as any[];
      
      return data
        .filter((job) => job.id !== 'api')
        .map((job) => ({
          title: job.title,
          company: job.company,
          description: job.description || '',
          location: job.location || 'Remote',
          url: job.url,
        }));
    } catch (error) {
      logger.warn(`RemoteOK search failed: ${error}`);
      return [];
    }
  }
}

export class LinkedInProvider implements JobProvider {
  name = 'LinkedIn';

  async search(query: string): Promise<Job[]> {
    try {
      logger.progress(`Searching ${this.name}...`);
      const response = await fetch(
        `https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=${encodeURIComponent(query)}&location=&geoId=&limit=25`
      );
      if (!response.ok) throw new Error(`API error: ${response.statusText}`);
      
      const html = await response.text();
      const jobs: Job[] = [];
      
      // Parse job listings from HTML (basic extraction)
      const jobRegex = /<li[^>]*data-job-id="([^"]+)"[^>]*>([\s\S]*?)<\/li>/g;
      let match;
      
      while ((match = jobRegex.exec(html)) !== null && jobs.length < 10) {
        const jobHtml = match[2];
        const titleMatch = jobHtml.match(/<h3[^>]*>([^<]+)<\/h3>/);
        const companyMatch = jobHtml.match(/<h4[^>]*>([^<]+)<\/h4>/);
        const locationMatch = jobHtml.match(/>(Remote|[^<]*, [^<]*)<\/span>/);
        
        if (titleMatch && companyMatch) {
          jobs.push({
            title: titleMatch[1].trim(),
            company: companyMatch[1].trim(),
            description: jobHtml.replace(/<[^>]*>/g, '').substring(0, 200),
            location: locationMatch ? locationMatch[1] : 'Unknown',
            url: `https://www.linkedin.com/jobs/view/${match[1]}`,
          });
        }
      }
      
      return jobs;
    } catch (error) {
      logger.warn(`LinkedIn search failed: ${error}`);
      return [];
    }
  }
}

export class AngelListProvider implements JobProvider {
  name = 'AngelList';

  async search(query: string): Promise<Job[]> {
    try {
      logger.progress(`Searching ${this.name}...`);
      const response = await fetch(
        `https://api.angel.co/1/search?query=${encodeURIComponent(query)}&type=StartupJob`
      );
      if (!response.ok) throw new Error(`API error: ${response.statusText}`);
      
      const data = (await response.json()) as any[];
      return data
        .slice(0, 10)
        .map((job) => ({
          title: job.name || 'Job Opportunity',
          company: job.startup?.name || 'Startup',
          description: job.description || '',
          location: job.startup?.location || 'Remote',
          url: job.url || `https://angel.co/company/${job.startup?.id}`,
        }));
    } catch (error) {
      logger.warn(`AngelList search failed: ${error}`);
      return [];
    }
  }
}

export class HackerNewsJobsProvider implements JobProvider {
  name = 'HackerNews';

  async search(query: string): Promise<Job[]> {
    try {
      logger.progress(`Searching ${this.name}...`);
      // HackerNews Algolia API
      const response = await fetch(
        `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}%20jobs&tags=job`
      );
      if (!response.ok) throw new Error(`API error: ${response.statusText}`);
      
      const data = (await response.json()) as any;
      return data.hits
        .slice(0, 10)
        .map((hit: any) => ({
          title: hit.title || 'Job Opportunity',
          company: hit.author || 'Company',
          description: hit.story_text?.substring(0, 200) || '',
          location: 'Remote',
          url: hit.story_url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
        }));
    } catch (error) {
      logger.warn(`HackerNews search failed: ${error}`);
      return [];
    }
  }
}

// TODO : Remotive api

// export class RemotiveJobsProvider implements JobProvider {
//   name = 'Remotive';

//   async search(query: string): Promise<Job[]> {
//     try {
//       logger.progress(`Searching ${this.name}...`);
//       // Remotive API
//       const response = await fetch(
//         `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(query)}`
//       );
//       if (!response.ok) throw new Error(`API error: ${response.statusText}`);
      
//       const data = (await response.json()) as any;
//       return data.hits
//         .slice(0, 10)
//         .map((hit: any) => ({
//           title: hit.title || 'Job Opportunity',
//           company: hit.author || 'Company',
//           description: hit.story_text?.substring(0, 200) || '',
//           location: 'Remote',
//           url: hit.story_url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
//         }));
//     } catch (error) {
//       logger.warn(`HackerNews search failed: ${error}`);
//       return [];
//     }
//   }
// }

export class MockJobProvider implements JobProvider {
  name = 'Mock';

  async search(query: string): Promise<Job[]> {
    // Mock data for development/testing
    return [
      {
        title: `Senior ${query}`,
        company: 'Tech Corp',
        description: 'Looking for experienced professionals',
        location: 'Remote',
        url: 'https://example.com/job1',
      },
      {
        title: `${query} Engineer`,
        company: 'StartUp Inc',
        description: 'Join our growing team',
        location: 'San Francisco, CA',
        url: 'https://example.com/job2',
      },
    ];
  }
}

export function createJobProvider(name: 'remoteok' | 'linkedin' | 'angellist' | 'hackernews' | 'mock'): JobProvider {
  switch (name) {
    case 'remoteok':
      return new RemoteOKProvider();
    case 'linkedin':
      return new LinkedInProvider();
    case 'angellist':
      return new AngelListProvider();
    case 'hackernews':
      return new HackerNewsJobsProvider();
    case 'mock':
      return new MockJobProvider();
    default:
      throw new Error(`Unknown job provider: ${name}`);
  }
}
