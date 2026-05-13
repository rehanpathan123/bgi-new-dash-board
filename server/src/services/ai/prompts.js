import { COMPLAINT_CATEGORIES, PRIORITY_VALUES } from '../../constants/complaint.js';

export const AI_OUTPUT_SCHEMA_NAME = 'ComplaintAnalysis';

/** OpenAI JSON schema for structured outputs */
export const aiOutputJsonSchema = {
  name: AI_OUTPUT_SCHEMA_NAME,
  schema: {
    type: 'object',
    additionalProperties: false,
    properties: {
      category: { type: 'string', enum: COMPLAINT_CATEGORIES },
      priority: { type: 'string', enum: PRIORITY_VALUES },
      sentiment: { type: 'string', enum: ['positive', 'neutral', 'negative'] },
      isSpam: { type: 'boolean' },
      spamScore: { type: 'number', minimum: 0, maximum: 1 },
      confidence: { type: 'number', minimum: 0, maximum: 1 },
      language: { type: 'string' },
      keywords: { type: 'array', items: { type: 'string' }, maxItems: 10 },
      summary: { type: 'string' },
      location: {
        type: 'object',
        additionalProperties: false,
        properties: {
          address: { type: ['string', 'null'] },
          city: { type: ['string', 'null'] },
          state: { type: ['string', 'null'] },
          pincode: { type: ['string', 'null'] },
          landmark: { type: ['string', 'null'] },
        },
        required: ['address', 'city', 'state', 'pincode', 'landmark'],
      },
    },
    required: [
      'category', 'priority', 'sentiment', 'isSpam', 'spamScore',
      'confidence', 'language', 'keywords', 'summary', 'location',
    ],
  },
  strict: true,
};

export const textAnalysisSystemPrompt = `You are an AI for a municipal citizen-grievance system. Analyze the complaint and respond with structured JSON only.

Rules:
- "category" must be one of: ${COMPLAINT_CATEGORIES.join(', ')}.
- "priority": "high" for life-safety, urgent infrastructure, or vulnerable groups; "medium" for service degradation; "low" for cosmetic / minor.
- "sentiment": citizen's emotional tone.
- "isSpam": true if the message is gibberish, advertising, off-topic, or test data.
- "confidence" reflects how certain you are of the category.
- "location" fields stay null if not mentioned.
- "summary" is a single-line factual rewrite (max 200 chars).`;

export const imageAnalysisSystemPrompt = `You are analyzing an image attached to a civic complaint. In 2-3 sentences, describe what civic issue is visible (pothole, garbage pile, broken streetlight, flooding, pollution, etc.) and any safety hazards. Then suggest the single best category from: ${COMPLAINT_CATEGORIES.join(', ')}. Respond as JSON: { "description": "...", "category": "...", "severity": "low|medium|high", "tags": ["..."] }.`;

export const locationExtractionSystemPrompt = `Extract a civic location from the user text. Respond with JSON only:
{ "address": string|null, "city": string|null, "state": string|null, "pincode": string|null, "landmark": string|null }. Use null when not present.`;
