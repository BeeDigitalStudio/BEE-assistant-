import { Router } from 'express';
import { createLead } from '../controllers/leadController.js';
import { leadLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { createLeadBodySchema } from '../validators/leadValidators.js';

const router = Router();

router.post('/', leadLimiter, validate(createLeadBodySchema), createLead);

export default router;
