import { generateText, generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';
import type { LLMProvider } from '../../types/index';
import { logger } from '../../ui/logger';
import { z } from 'zod';

export class OpenAIProvider implements LLMProvider {
  private model: string;

  constructor(apiKey: string, model: string) {
    // Set API key as environment variable for Vercel AI SDK
    process.env.OPENAI_API_KEY = apiKey;
    this.model = model;
  }

  async generate(prompt: string): Promise<string> {
    try {
      const { text } = await generateText({
        model: openai(this.model) as any,
        prompt,
        temperature: 0.7,
      });
      return text;
    } catch (error) {
      logger.error(`OpenAI generation failed: ${error}`);
      throw error;
    }
  }

  async generateJSON(prompt: string): Promise<Record<string, unknown>> {
    try {
      const { object } = await generateObject({
        model: openai(this.model) as any,
        prompt,
        schema: z.record(z.unknown()),
        temperature: 0.7,
      });
      return object;
    } catch (error) {
      logger.error(`OpenAI JSON generation failed: ${error}`);
      throw error;
    }
  }
}

export class GeminiProvider implements LLMProvider {
  private model: string;

  constructor(apiKey: string, model: string) {
    // Set API key as environment variable for Vercel AI SDK
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = apiKey;
    this.model = model;
  }

  async generate(prompt: string): Promise<string> {
    try {
      const { text } = await generateText({
        model: google(this.model) as any,
        prompt,
        temperature: 0.7,
      });
      return text;
    } catch (error) {
      logger.error(`Gemini generation failed: ${error}`);
      throw error;
    }
  }

  async generateJSON(prompt: string): Promise<Record<string, unknown>> {
    try {
      const { object } = await generateObject({
        model: google(this.model) as any,
        prompt,
        schema: z.record(z.unknown()),
        temperature: 0.7,
      });
      return object;
    } catch (error) {
      logger.error(`Gemini JSON generation failed: ${error}`);
      throw error;
    }
  }
}

export class OpenRouterProvider implements LLMProvider {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generate(prompt: string): Promise<string> {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenRouter API error: ${response.statusText}`);
      }

      const data = (await response.json()) as any;
      return data.choices[0].message.content;
    } catch (error) {
      logger.error(`OpenRouter generation failed: ${error}`);
      throw error;
    }
  }

  async generateJSON(prompt: string): Promise<Record<string, unknown>> {
    try {
      const text = await this.generate(`${prompt}\n\nRespond with valid JSON only. Do not include markdown formatting or code blocks.`);
      // Strip markdown code blocks if present
      let cleanText = text.trim();
      if (cleanText.startsWith('```')) {
        cleanText = cleanText.replace(/^```[\w]*\n?/, '').replace(/\n?```$/, '');
      }
      cleanText = cleanText.trim();
      return JSON.parse(cleanText);
    } catch (error) {
      logger.error(`OpenRouter JSON generation failed: ${error}`);
      throw error;
    }
  }
}

export class OllamaProvider implements LLMProvider {
  private model: string;
  private baseUrl: string;

  constructor(model: string, baseUrl = 'http://localhost:11434') {
    this.model = model;
    this.baseUrl = baseUrl;
  }

  async generate(prompt: string): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          prompt,
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.statusText}`);
      }

      const data = (await response.json()) as any;
      return data.response;
    } catch (error) {
      logger.error(`Ollama generation failed: ${error}`);
      throw error;
    }
  }

  async generateJSON(prompt: string): Promise<Record<string, unknown>> {
    try {
      const text = await this.generate(`${prompt}\n\nRespond with valid JSON only.`);
      return JSON.parse(text);
    } catch (error) {
      logger.error(`Ollama JSON generation failed: ${error}`);
      throw error;
    }
  }
}

export function createLLMProvider(provider: string, model: string, apiKey?: string): LLMProvider {
  switch (provider) {
    case 'openai':
      if (!apiKey) throw new Error('OpenAI requires an API key');
      return new OpenAIProvider(apiKey, model);
    case 'gemini':
      if (!apiKey) throw new Error('Gemini requires an API key');
      return new GeminiProvider(apiKey, model);
    case 'openrouter':
      if (!apiKey) throw new Error('OpenRouter requires an API key');
      return new OpenRouterProvider(apiKey, model);
    case 'ollama':
      return new OllamaProvider(model);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}
