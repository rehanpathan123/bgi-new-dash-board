import { Router } from 'express';

import * as dashboardController from '../controllers/dashboard.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/stats', dashboardController.stats);
router.get('/heatmap', dashboardController.heatmap);

export default router;
