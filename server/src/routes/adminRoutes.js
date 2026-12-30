import { Router } from 'express';
import {
  analytics,
  getAdminConversation,
  getAdminLead,
  getSettings,
  listAdminConversations,
  listAdminKnowledge,
  listAdminLeads,
  patchAdminConversation,
  patchAdminKnowledge,
  patchAdminLead,
  patchSettings,
  postAdminKnowledge,
  removeAdminKnowledge,
} from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/auth.js';
import { adminLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { updateConversationAdminSchema } from '../validators/chatValidators.js';
import { uuidParamSchema } from '../validators/commonValidators.js';
import {
  createKnowledgeSchema,
  updateKnowledgeSchema,
} from '../validators/knowledgeValidators.js';
import {
  adminLeadQuerySchema,
  adminUpdateLeadSchema,
} from '../validators/leadValidators.js';
import { updateSettingsSchema } from '../validators/settingsValidators.js';

const router = Router();

// Every admin route requires rate limiting + verified Supabase admin JWT
router.use(adminLimiter, requireAdmin);

router.get('/analytics', analytics);

router.get('/leads', validate(adminLeadQuerySchema, 'query'), listAdminLeads);
router.get('/leads/:id', validate(uuidParamSchema, 'params'), getAdminLead);
router.patch(
  '/leads/:id',
  validate(uuidParamSchema, 'params'),
  validate(adminUpdateLeadSchema),
  patchAdminLead
);

router.get('/conversations', listAdminConversations);
router.get(
  '/conversations/:id',
  validate(uuidParamSchema, 'params'),
  getAdminConversation
);
router.patch(
  '/conversations/:id',
  validate(uuidParamSchema, 'params'),
  validate(updateConversationAdminSchema),
  patchAdminConversation
);

router.get('/knowledge', listAdminKnowledge);
router.post('/knowledge', validate(createKnowledgeSchema), postAdminKnowledge);
router.patch(
  '/knowledge/:id',
  validate(uuidParamSchema, 'params'),
  validate(updateKnowledgeSchema),
  patchAdminKnowledge
);
router.delete(
  '/knowledge/:id',
  validate(uuidParamSchema, 'params'),
  removeAdminKnowledge
);

router.get('/settings', getSettings);
router.patch('/settings', validate(updateSettingsSchema), patchSettings);

export default router;
