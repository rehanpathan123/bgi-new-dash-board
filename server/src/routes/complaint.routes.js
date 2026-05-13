import { Router } from 'express';

import * as complaintController from '../controllers/complaint.controller.js';
import { ROLES } from '../constants/roles.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  assignSchema,
  createComplaintSchema,
  escalateSchema,
  listComplaintsSchema,
  searchSchema,
  updateComplaintSchema,
  updateStatusSchema,
} from '../validators/complaint.validator.js';

const router = Router();

router.use(authenticate);

// Static paths first so they don't get captured by /:id
router.get('/search', validate(searchSchema, 'query'), complaintController.search);

router.post(
  '/',
  upload.array('media', 5),
  validate(createComplaintSchema),
  complaintController.create,
);

router.get('/', validate(listComplaintsSchema, 'query'), complaintController.list);

router.get('/:id', complaintController.getOne);
router.get('/:id/timeline', complaintController.timeline);
router.get('/:id/duplicates', complaintController.duplicates);

router.patch('/:id', validate(updateComplaintSchema), complaintController.update);
router.delete('/:id', complaintController.remove);

router.patch(
  '/:id/status',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  validate(updateStatusSchema),
  complaintController.updateStatus,
);

router.patch(
  '/:id/assign',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  validate(assignSchema),
  complaintController.assign,
);

router.patch(
  '/:id/escalate',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  validate(escalateSchema),
  complaintController.escalate,
);

export default router;
