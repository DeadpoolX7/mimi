import { resolve } from 'path';
import type { Config } from '../../types/index';
import { logger } from '../../ui/logger';
import { promptProvider, promptModel, promptApiKey, promptOutputDirectory } from '../../ui/prompts';

const CONFIG_DIR = process.env.HOME ? `${process.env.HOME}/.mimi` : '';
const CONFIG_FILE = resolve(CONFIG_DIR, 'config.json');
const CACHE_DIR = resolve(CONFIG_DIR, 'cache');

export async function ensureConfigDir(): Promise<void> {
  try {
    await Bun.file(CONFIG_DIR).exists().then(async (exists : any) => {
      if (!exists) {
        await Bun.write(resolve(CONFIG_DIR, '.gitkeep'), '');
      }
    });
  } catch (error) {
    logger.error(`Failed to create config directory: ${error}`);
    throw error;
  }
}

export async function loadConfig(): Promise<Config | null> {
  try {
    const file = Bun.file(CONFIG_FILE);
    if (await file.exists()) {
      const content = await file.text();
      return JSON.parse(content) as Config;
    }
  } catch (error) {
    logger.debug(`Config load error: ${error}`);
  }
  return null;
}

export async function saveConfig(config: Config): Promise<void> {
  try {
    await ensureConfigDir();
    await Bun.write(CONFIG_FILE, JSON.stringify(config, null, 2));
    logger.success('Configuration saved');
  } catch (error) {
    logger.error(`Failed to save config: ${error}`);
    throw error;
  }
}

export async function initializeConfig(): Promise<Config> {
  logger.info('First-time setup');
  logger.info('Configure your AI provider and output directory');

  const provider = await promptProvider();
  const model = await promptModel(provider as string);
  const apiKey = await promptApiKey(provider);
  const outputDirectory = await promptOutputDirectory();

  const config: Config = {
    provider: provider as 'openai' | 'gemini' | 'openrouter' | 'ollama',
    model,
    apiKey,
    outputDirectory,
  };

  await saveConfig(config);
  return config;
}

export async function getConfig(): Promise<Config> {
  let config = await loadConfig();
  
  if (!config) {
    config = await initializeConfig();
  }
  
  return config;
}

export function getConfigDir(): string {
  return CONFIG_DIR;
}

export function getCacheDir(): string {
  return CACHE_DIR;
}
