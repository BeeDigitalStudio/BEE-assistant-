import { z } from 'zod';

export const createSessionBodySchema = z
  .object({
    channel: z.enum(['web_widget', 'api']).optional().default('web_widget'),
  })
  .optional()
  .default({ channel: 'web_widget' });

export const sendMessageBodySchema = z.object({
  sessionId: z.string().uuid('Valid sessionId is required.'),
  message: z
    .string({ required_error: 'Message is required.' })
    .trim()
    .min(1, 'Message cannot be empty.')
    .max(2000, 'Message must be 2000 characters or fewer.'),
  quickAction: z.string().trim().max(120).optional(),
});

export const escalateBodySchema = z.object({
  sessionId: z.string().uuid('Valid sessionId is required.'),
  reason: z.string().trim().min(3).max(500).optional().default('Visitor requested human assistance.'),
  visitorName: z.string().trim().max(150).optional(),
  visitorEmail: z.string().trim().email('Please provide a valid email address.').optional().or(z.literal('')),
});

export const updateConversationAdminSchema = z.object({
  status: z.enum(['active', 'escalated', 'closed']).optional(),
  is_escalated: z.boolean().optional(),
  escalation_reason: z.string().trim().max(1000).nullable().optional(),
});
