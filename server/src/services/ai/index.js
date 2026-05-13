import { createHash } from 'node:crypto';

import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { COMPLAINT_STATUS } from '../../constants/complaint.js';

import { fallbackProvider } from './providers/fallback.js';
import { huggingfaceProvider } from './providers/huggingface.js';
import { openaiProvider } from './providers/openai.js';

const ALL = { openai: openaiProvider, huggingface: huggingfaceProvider, fallback: fallbackProvider };

/**
 * Pick providers in priority order. Caller can request a specific one,
 * but the orchestrator always falls through to `fallback` so callers never get null.
 */
const pickChain = async (preferred = env.ai.provider) => {
  const order =
    preferred === 'auto'
      ? ['openai', 'huggingface', 'fallback']
      : [preferred, ...['openai', 'huggingface', 'fallback'].filter((p) => p !== preferred)];

  const chain = [];
  for (const name of order) {
    const p = ALL[name];
    if (!p) continue;
    // configured? — fallback is always configured
    if (await p.isConfigured()) chain.push(p);
  }
  if (!chain.length) chain.push(fallbackProvider);
  return chain;
};

const runAcrossChain = async (chain, method, args, label) => {
  for (const p of chain) {
    if (typeof p[method] !== 'function') continue;
    try {
      const result = await p[method](...args);
      if (result !== null && result !== undefined) {
        return { ...result, _provider: p.name };
      }
    } catch (err) {
      logger.warn(`[ai] ${p.name}.${method} failed (${err.message}) — falling through`);
    }
  }
  logger.error(`[ai] all providers failed for ${label}`);
  return null;
};

// ---------- Public API ----------

export const analyzeText = async (text) => {
  if (!text?.trim()) throw new Error('analyzeText requires non-empty text');
  const chain = await pickChain();
  return runAcrossChain(chain, 'analyzeText', [text], 'analyzeText');
};

export const analyzeImage = async ({ url, base64, mimetype } = {}) => {
  if (!url && !base64) throw new Error('analyzeImage requires { url } or { base64 }');
  const chain = await pickChain();
  return runAcrossChain(chain, 'analyzeImage', [{ url, base64, mimetype }], 'analyzeImage');
};

export const transcribeAudio = async ({ buffer, mimetype, filename } = {}) => {
  if (!buffer) throw new Error('transcribeAudio requires { buffer }');
  const chain = await pickChain();
  return runAcrossChain(chain, 'transcribe', [{ buffer, mimetype, filename }], 'transcribe');
};

export const extractLocation = async (text) => {
  const chain = await pickChain();
  return runAcrossChain(chain, 'extractLocation', [text], 'extractLocation');
};

export const embed = async (text) => {
  const chain = await pickChain();
  return runAcrossChain(chain, 'embed', [text], 'embed');
};

// ---------- Duplicate detection ----------

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'this', 'that', 'have', 'has', 'are', 'was', 'were', 'will',
  'from', 'into', 'their', 'they', 'them', 'about', 'when', 'where', 'what',
]);

const normalizeTokens = (text = '') =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));

export const computeDedupeHash = (title = '', description = '') => {
  const t = normalizeTokens(`${title} ${description}`).sort();
  if (!t.length) return null;
  return createHash('md5').update(t.join(' ')).digest('hex').slice(0, 16);
};

const cosineSimilarity = (a, b) => {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
};

/**
 * Hybrid duplicate detection: exact-hash match → geo-proximity → semantic similarity (if embeddings available).
 * `Complaint` model is loaded lazily to avoid a circular import.
 */
export const checkDuplicates = async ({ title, description, location, category, complaintId = null }) => {
  const { Complaint } = await import('../../models/Complaint.model.js');
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const dedupeHash = computeDedupeHash(title, description);

  const filter = { createdAt: { $gte: since }, status: { $ne: COMPLAINT_STATUS.REJECTED } };
  if (complaintId) filter._id = { $ne: complaintId };

  const candidates = new Map();
  const add = (doc, score, reason) => {
    const id = doc._id.toString();
    const prev = candidates.get(id);
    if (!prev || prev.score < score) candidates.set(id, { ...doc, score, reason });
  };

  // 1) Hash match (cheapest)
  if (dedupeHash) {
    const matches = await Complaint.find({ ...filter, 'ai.dedupeHash': dedupeHash })
      .limit(10)
      .select('trackingId title description category status priority createdAt location')
      .lean();
    matches.forEach((m) => add(m, 0.95, 'hash'));
  }

  // 2) Geo proximity (within 500m, same category)
  if (location?.coordinates?.length === 2 && category) {
    const geo = await Complaint.find({
      ...filter,
      category,
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: location.coordinates },
          $maxDistance: 500,
        },
      },
    })
      .limit(10)
      .select('trackingId title description category status priority createdAt location')
      .lean();
    geo.forEach((g) => add(g, 0.75, 'geo'));
  }

  // 3) Semantic similarity (if an embedding provider is up)
  const queryEmb = await embed(`${title}\n${description}`).catch(() => null);
  if (queryEmb && candidates.size < 5) {
    const recent = await Complaint.find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .select('trackingId title description category status priority createdAt location ai')
      .lean();
    for (const r of recent) {
      const docEmb = r.ai?.embedding;
      if (!docEmb) continue;
      const sim = cosineSimilarity(queryEmb, docEmb);
      if (sim >= 0.85) add(r, sim, 'semantic');
    }
  }

  return [...candidates.values()].sort((a, b) => b.score - a.score);
};

// ---------- Pipeline (used by complaint.service on create) ----------

export const classifyComplaint = async ({ title = '', description = '' } = {}) => {
  const analysis = await analyzeText(`${title}\n\n${description}`);
  return {
    classification: analysis.category,
    category: analysis.category,
    priority: analysis.priority,
    sentiment: analysis.sentiment,
    confidence: analysis.confidence,
    detectedLanguage: analysis.language,
    keywords: analysis.keywords ?? [],
    summary: analysis.summary,
    spamScore: analysis.spamScore,
    isSpam: analysis.isSpam,
    dedupeHash: computeDedupeHash(title, description),
    model: analysis._provider,
    modelVersion: env.ai.openai.textModel,
    processedAt: new Date(),
    extractedLocation: analysis.location,
  };
};
