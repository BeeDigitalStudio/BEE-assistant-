import { Router } from 'express';
import {
  escalate,
  getHistory,
  sendMessage,
  startSession,
} from '../controllers/chatController.js';
import { chatLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { requireVisitorSession } from '../middleware/visitorSession.js';
import {
  createSessionBodySchema,
  escalateBodySchema,
  sendMessageBodySchema,
} from '../validators/chatValidators.js';
import { uuidParamSchema } from '../validators/commonValidators.js';

const router = Router();

router.post('/session', chatLimiter, validate(createSessionBodySchema), startSession);

router.post(
  '/message',
  chatLimiter,
  validate(sendMessageBodySchema),
  requireVisitorSession((req) => req.body.sessionId),
  sendMessage
);

router.get(
  '/history/:id',
  validate(uuidParamSchema, 'params'),
  requireVisitorSession((req) => req.params.id),
  getHistory
);

router.post(
  '/escalate',
  chatLimiter,
  validate(escalateBodySchema),
  requireVisitorSession((req) => req.body.sessionId),
  escalate
);

export default router;
