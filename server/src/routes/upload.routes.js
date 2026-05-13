import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import * as uploadController from '../controllers/upload.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { mediaUpload } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { deleteAssetSchema, signedUploadSchema } from '../validators/upload.validator.js';

const router = Router();

const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many upload requests, slow down.' },
});

router.use(authenticate);

router.post(
  '/media',
  uploadLimiter,
  mediaUpload.array('files', 5),
  uploadController.uploadMedia,
);

router.post(
  '/signature',
  uploadLimiter,
  validate(signedUploadSchema),
  uploadController.getSignature,
);

router.delete('/asset', validate(deleteAssetSchema), uploadController.deleteAsset);

export default router;
