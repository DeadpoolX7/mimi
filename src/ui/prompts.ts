import * as p from '@clack/prompts';
import { isCancel } from '@clack/prompts';

export async function promptProvider(): Promise<'openai' | 'gemini' | 'openrouter' | 'ollama'> {
  const provider = await p.select({
    message: 'Select AI Provider:',
    options: [
      { value: 'openrouter', label: 'OpenRouter (recommended)' },
      { value: 'openai', label: 'OpenAI' },
      { value: 'gemini', label: 'Gemini' },
      { value: 'ollama', label: 'Ollama (local)' },
    ],
  });

  if (isCancel(provider)) {
    process.exit(0);
  }

  return provider as 'openai' | 'gemini' | 'openrouter' | 'ollama';
}

export async function promptModel(provider: string): Promise<string> {
  const models: Record<string, string[]> = {
    openrouter: ['deepseek/deepseek-chat', 'openai/gpt-4', 'anthropic/claude-3-sonnet'],
    openai: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    gemini: ['gemini-pro', 'gemini-1.5-pro'],
    ollama: ['llama2', 'mistral', 'neural-chat'],
  };

  const model = await p.select({
    message: `Select Model (${provider}):`,
    options: (models[provider] || []).map((m) => ({ value: m, label: m })),
  });

  if (isCancel(model)) {
    process.exit(0);
  }

  return model as string;
}

export async function promptApiKey(provider: string): Promise<string> {
  const apiKey = await p.password({
    message: `Enter API Key for ${provider}:`,
  });

  if (isCancel(apiKey)) {
    process.exit(0);
  }

  return apiKey;
}

export async function promptOutputDirectory(): Promise<string> {
  const outputDir = await p.text({
    message: 'Output directory for reports:',
    placeholder: '~/Documents/MimiReports',
    defaultValue: '~/Documents/MimiReports',
  });

  if (isCancel(outputDir)) {
    process.exit(0);
  }

  return outputDir;
}

export async function promptResumeFile(): Promise<string> {
  const file = await p.text({
    message: 'Path to your resume (.pdf or .md):',
    placeholder: '~/resume.pdf',
  });

  if (isCancel(file)) {
    process.exit(0);
  }

  return file;
}

export async function promptTargetRole(): Promise<string> {
  const role = await p.text({
    message: 'Target job role:',
    placeholder: 'e.g., Senior Software Engineer',
  });

  if (isCancel(role)) {
    process.exit(0);
  }

  return role;
}
