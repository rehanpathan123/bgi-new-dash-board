import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const required = (key, fallback) => {
  const value = process.env[key] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT ?? 8080),
  apiVersion: process.env.API_VERSION ?? 'v1',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',

  mongo: {
    uri: required('MONGODB_URI'),
  },

  jwt: {
    accessSecret: required('JWT_ACCESS_SECRET'),
    accessExpires: process.env.JWT_ACCESS_EXPIRES ?? '15m',
    refreshSecret: required('JWT_REFRESH_SECRET'),
    refreshExpires: process.env.JWT_REFRESH_EXPIRES ?? '7d',
  },

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },

  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 15 * 60 * 1000),
    max: Number(process.env.RATE_LIMIT_MAX ?? 200),
  },

  ai: {
    provider: process.env.AI_PROVIDER ?? 'auto', // 'auto' | 'openai' | 'huggingface' | 'fallback'
    openai: {
      apiKey: process.env.OPENAI_API_KEY,
      textModel: process.env.OPENAI_TEXT_MODEL ?? 'gpt-4o-mini',
      visionModel: process.env.OPENAI_VISION_MODEL ?? 'gpt-4o-mini',
      audioModel: process.env.OPENAI_AUDIO_MODEL ?? 'whisper-1',
      embedModel: process.env.OPENAI_EMBED_MODEL ?? 'text-embedding-3-small',
    },
    hf: {
      apiKey: process.env.HF_API_KEY,
      zeroShotModel: process.env.HF_ZERO_SHOT_MODEL ?? 'facebook/bart-large-mnli',
      sentimentModel: process.env.HF_SENTIMENT_MODEL ?? 'distilbert-base-uncased-finetuned-sst-2-english',
      imageModel: process.env.HF_IMAGE_MODEL ?? 'google/vit-base-patch16-224',
      audioModel: process.env.HF_AUDIO_MODEL ?? 'openai/whisper-base',
      embedModel: process.env.HF_EMBED_MODEL ?? 'sentence-transformers/all-MiniLM-L6-v2',
    },
  },

  logLevel: process.env.LOG_LEVEL ?? 'info',
});
