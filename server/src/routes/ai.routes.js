import { Router } from 'express';

import * as aiController from '../controllers/ai.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  analyzeImageUrlSchema,
  analyzeTextSchema,
  duplicateCheckSchema,
  extractLocationSchema,
} from '../validators/ai.validator.js';

const router = Router();

router.use(authenticate);

router.post('/analyze-text', validate(analyzeTextSchema), aiController.analyzeText);
router.post('/analyze', validate(analyzeTextSchema), aiController.analyzeAll);

router.post(
  '/analyze-image',
  upload.single('image'),
  // Either file upload (multipart) or { url } in body — validator below covers the URL case.
  (req, _res, next) => (req.file ? next() : validate(analyzeImageUrlSchema)(req, _res, next)),
  aiController.analyzeImage,
);

router.post('/transcribe', upload.single('audio'), aiController.transcribe);

router.post('/extract-location', validate(extractLocationSchema), aiController.extractLocation);
router.post('/check-duplicate', validate(duplicateCheckSchema), aiController.checkDuplicates);

export default router;
