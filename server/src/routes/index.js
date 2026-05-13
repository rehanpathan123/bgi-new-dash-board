import { Router } from 'express';

import aiRoutes from './ai.routes.js';
import authRoutes from './auth.routes.js';
import complaintRoutes from './complaint.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import notificationRoutes from './notification.routes.js';
import uploadRoutes from './upload.routes.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ success: true, message: 'OK', uptime: process.uptime() }));

router.use('/auth', authRoutes);
router.use('/complaints', complaintRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/ai', aiRoutes);
router.use('/uploads', uploadRoutes);
router.use('/notifications', notificationRoutes);

export default router;
