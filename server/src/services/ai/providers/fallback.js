import { COMPLAINT_CATEGORIES, COMPLAINT_PRIORITY } from '../../../constants/complaint.js';

const KEYWORD_MAP = {
  pothole: 'roads',
  road: 'roads',
  light: 'street_lights',
  electric: 'electricity',
  power: 'electricity',
  water: 'water_supply',
  garbage: 'sanitation',
  trash: 'sanitation',
  drain: 'drainage',
  flood: 'drainage',
  pollution: 'pollution',
  smoke: 'pollution',
  bus: 'transport',
  traffic: 'transport',
  hospital: 'healthcare',
  crime: 'public_safety',
};

const URGENT = /\b(urgent|emergency|danger|fire|accident|flood|leak|collapse|injury|death)\b/i;
const SPAM = /\b(buy now|click here|free money|http[s]?:\/\/(?!localhost))\b/i;
const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'this', 'that', 'have', 'has', 'are', 'was', 'were', 'will',
  'from', 'into', 'their', 'they', 'them', 'about', 'when', 'where', 'what',
]);

const tokens = (text = '') =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));

const inferCategory = (text) => {
  const lower = text.toLowerCase();
  for (const [kw, cat] of Object.entries(KEYWORD_MAP)) {
    if (lower.includes(kw)) return cat;
  }
  return 'other';
};

const extractKeywords = (text) => {
  const freq = new Map();
  tokens(text).forEach((t) => freq.set(t, (freq.get(t) ?? 0) + 1));
  return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([w]) => w);
};

const extractLocationFromText = (text) => {
  const pin = text.match(/\b(\d{6})\b/)?.[1] ?? null;
  // Look for "near X" / "at X" / "on X" patterns (very rough)
  const landmark = text.match(/\b(?:near|at|on|opposite|behind)\s+([A-Z][\w'\- ]{2,40})/)?.[1] ?? null;
  return { address: null, city: null, state: null, pincode: pin, landmark };
};

export const fallbackProvider = {
  name: 'fallback',

  async isConfigured() {
    return true; // always available
  },

  async analyzeText(text) {
    const category = inferCategory(text);
    const isUrgent = URGENT.test(text);
    const isSpam = SPAM.test(text) || tokens(text).length < 3;

    return {
      category: COMPLAINT_CATEGORIES.includes(category) ? category : 'other',
      priority: isUrgent ? COMPLAINT_PRIORITY.HIGH : COMPLAINT_PRIORITY.MEDIUM,
      sentiment: isUrgent ? 'negative' : 'neutral',
      isSpam,
      spamScore: isSpam ? 0.85 : 0.05,
      confidence: category === 'other' ? 0.4 : 0.7,
      language: 'en',
      keywords: extractKeywords(text),
      summary: text.slice(0, 200),
      location: extractLocationFromText(text),
    };
  },

  async analyzeImage() {
    return { description: 'Image received (no vision provider configured)', category: 'other', severity: 'medium', tags: [] };
  },

  async transcribe() {
    return null;
  },

  async extractLocation(text) {
    return extractLocationFromText(text);
  },

  async embed() {
    return null;
  },
};
