import { Router } from 'express';
import adminRoutes from './adminRoutes.js';
import chatRoutes from './chatRoutes.js';
import healthRoutes from './healthRoutes.js';
import knowledgeRoutes from './knowledgeRoutes.js';
import leadRoutes from './leadRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/chat', chatRoutes);
router.use('/leads', leadRoutes);
router.use('/knowledge', knowledgeRoutes);
router.use('/admin', adminRoutes);

export default router;
