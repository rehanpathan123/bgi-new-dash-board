import { env } from '../../../config/env.js';
import { logger } from '../../../config/logger.js';
import {
  aiOutputJsonSchema,
  imageAnalysisSystemPrompt,
  locationExtractionSystemPrompt,
  textAnalysisSystemPrompt,
} from '../prompts.js';
import { withRetry } from '../retry.js';

let clientPromise = null;

const getClient = async () => {
  if (!env.ai.openai.apiKey) return null;
  if (clientPromise) return clientPromise;
  clientPromise = (async () => {
    try {
      const { default: OpenAI } = await import('openai');
      return new OpenAI({ apiKey: env.ai.openai.apiKey });
    } catch (err) {
      logger.warn(`[ai/openai] SDK not installed — \`npm i openai\` to enable. ${err.message}`);
      return null;
    }
  })();
  return clientPromise;
};

export const openaiProvider = {
  name: 'openai',

  async isConfigured() {
    return Boolean(await getClient());
  },

  async analyzeText(text) {
    const client = await getClient();
    if (!client) return null;

    return withRetry(
      async () => {
        const res = await client.chat.completions.create({
          model: env.ai.openai.textModel,
          temperature: 0,
          messages: [
            { role: 'system', content: textAnalysisSystemPrompt },
            { role: 'user', content: text },
          ],
          response_format: { type: 'json_schema', json_schema: aiOutputJsonSchema },
        });
        return JSON.parse(res.choices[0].message.content);
      },
      { label: 'openai:analyzeText' },
    );
  },

  async analyzeImage({ url, base64, mimetype }) {
    const client = await getClient();
    if (!client) return null;

    const imageUrl = url ?? `data:${mimetype ?? 'image/jpeg'};base64,${base64}`;
    return withRetry(
      async () => {
        const res = await client.chat.completions.create({
          model: env.ai.openai.visionModel,
          temperature: 0,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: imageAnalysisSystemPrompt },
            {
              role: 'user',
              content: [
                { type: 'text', text: 'Analyze this complaint image.' },
                { type: 'image_url', image_url: { url: imageUrl } },
              ],
            },
          ],
        });
        return JSON.parse(res.choices[0].message.content);
      },
      { label: 'openai:analyzeImage' },
    );
  },

  async transcribe({ buffer, mimetype = 'audio/webm', filename = 'audio.webm' }) {
    const client = await getClient();
    if (!client) return null;

    return withRetry(
      async () => {
        const file = await OpenAIFile(buffer, filename, mimetype);
        const res = await client.audio.transcriptions.create({
          model: env.ai.openai.audioModel,
          file,
          response_format: 'verbose_json',
        });
        return { text: res.text, language: res.language, durationSec: res.duration };
      },
      { label: 'openai:transcribe' },
    );
  },

  async extractLocation(text) {
    const client = await getClient();
    if (!client) return null;
    return withRetry(
      async () => {
        const res = await client.chat.completions.create({
          model: env.ai.openai.textModel,
          temperature: 0,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: locationExtractionSystemPrompt },
            { role: 'user', content: text },
          ],
        });
        return JSON.parse(res.choices[0].message.content);
      },
      { label: 'openai:extractLocation' },
    );
  },

  async embed(text) {
    const client = await getClient();
    if (!client) return null;
    return withRetry(
      async () => {
        const res = await client.embeddings.create({ model: env.ai.openai.embedModel, input: text });
        return res.data[0].embedding;
      },
      { label: 'openai:embed' },
    );
  },
};

// Helper: build the multipart File the SDK expects.
async function OpenAIFile(buffer, filename, mimetype) {
  const { toFile } = await import('openai');
  return toFile(buffer, filename, { type: mimetype });
}
