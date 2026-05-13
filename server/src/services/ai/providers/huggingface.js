import { env } from '../../../config/env.js';
import { logger } from '../../../config/logger.js';
import { COMPLAINT_CATEGORIES } from '../../../constants/complaint.js';
import { withRetry } from '../retry.js';

let clientPromise = null;

const getClient = async () => {
  if (!env.ai.hf.apiKey) return null;
  if (clientPromise) return clientPromise;
  clientPromise = (async () => {
    try {
      const { HfInference } = await import('@huggingface/inference');
      return new HfInference(env.ai.hf.apiKey);
    } catch (err) {
      logger.warn(`[ai/hf] SDK not installed — \`npm i @huggingface/inference\`. ${err.message}`);
      return null;
    }
  })();
  return clientPromise;
};

const labelMap = COMPLAINT_CATEGORIES.reduce((acc, c) => {
  acc[c.replace(/_/g, ' ')] = c;
  return acc;
}, {});

export const huggingfaceProvider = {
  name: 'huggingface',

  async isConfigured() {
    return Boolean(await getClient());
  },

  async analyzeText(text) {
    const client = await getClient();
    if (!client) return null;

    const [category, sentiment] = await Promise.all([
      withRetry(
        () =>
          client.zeroShotClassification({
            model: env.ai.hf.zeroShotModel,
            inputs: text,
            parameters: { candidate_labels: Object.keys(labelMap) },
          }),
        { label: 'hf:category' },
      ).catch(() => null),
      withRetry(
        () => client.textClassification({ model: env.ai.hf.sentimentModel, inputs: text }),
        { label: 'hf:sentiment' },
      ).catch(() => null),
    ]);

    if (!category && !sentiment) return null;

    const topLabel = category?.labels?.[0];
    const sentimentLabel = sentiment?.[0]?.label?.toLowerCase() ?? 'neutral';

    return {
      category: labelMap[topLabel] ?? 'other',
      priority: this._inferPriority(text),
      sentiment: ['positive', 'negative'].includes(sentimentLabel) ? sentimentLabel : 'neutral',
      isSpam: false,
      spamScore: 0,
      confidence: category?.scores?.[0] ?? 0.5,
      language: 'en',
      keywords: [],
      summary: text.slice(0, 200),
      location: { address: null, city: null, state: null, pincode: null, landmark: null },
    };
  },

  async analyzeImage({ url, base64, mimetype }) {
    const client = await getClient();
    if (!client) return null;

    const data = url ? await fetch(url).then((r) => r.blob()) : Buffer.from(base64, 'base64');
    return withRetry(
      async () => {
        const results = await client.imageClassification({ model: env.ai.hf.imageModel, data });
        const top = results?.[0];
        return {
          description: `Detected: ${results.slice(0, 3).map((r) => r.label).join(', ')}`,
          category: 'other',
          severity: top?.score > 0.8 ? 'high' : 'medium',
          tags: results.slice(0, 5).map((r) => r.label),
          _mime: mimetype,
        };
      },
      { label: 'hf:analyzeImage' },
    );
  },

  async transcribe({ buffer }) {
    const client = await getClient();
    if (!client) return null;
    return withRetry(
      async () => {
        const res = await client.automaticSpeechRecognition({ model: env.ai.hf.audioModel, data: buffer });
        return { text: res.text, language: 'en' };
      },
      { label: 'hf:transcribe' },
    );
  },

  async extractLocation() {
    return null; // HF NER would work here; left as null so orchestrator falls through
  },

  async embed(text) {
    const client = await getClient();
    if (!client) return null;
    return withRetry(
      async () => {
        const v = await client.featureExtraction({ model: env.ai.hf.embedModel, inputs: text });
        return Array.isArray(v[0]) ? v[0] : v;
      },
      { label: 'hf:embed' },
    );
  },

  _inferPriority(text) {
    const urgent = /\b(urgent|emergency|danger|fire|accident|flood|leak|collapse|injury|death)\b/i;
    return urgent.test(text) ? 'high' : 'medium';
  },
};
