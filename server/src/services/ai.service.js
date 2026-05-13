// Thin re-export so legacy imports (`./ai.service.js`) keep working.
export {
  analyzeText,
  analyzeImage,
  transcribeAudio,
  extractLocation,
  embed,
  checkDuplicates,
  classifyComplaint,
  computeDedupeHash,
} from './ai/index.js';
