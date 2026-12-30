import OpenAI from 'openai';
import { env } from './env.js';

let openaiClient = null;

export function getOpenAIClient() {
  if (!env.isOpenAiConfigured) return null;
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: env.openaiApiKey,
      timeout: 20_000,
      maxRetries: 1,
    });
  }
  return openaiClient;
}
