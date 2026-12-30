import { Router } from 'express';
import {
  getPublicAssistantSettings,
  getPublicKnowledge,
} from '../controllers/knowledgeController.js';

const router = Router();

router.get('/', getPublicKnowledge);
router.get('/settings', getPublicAssistantSettings);

export default router;
