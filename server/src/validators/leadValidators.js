import { z } from 'zod';

export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal Sent',
  'Won',
  'Lost',
];

export const createLeadBodySchema = z.object({
  conversationId: z.string().uuid().optional().nullable(),
  fullName: z.string().trim().max(150).optional().or(z.literal('')),
  businessName: z.string().trim().max(180).optional().or(z.literal('')),
  email: z.string().trim().email('Please enter a valid email address.').max(200).optional().or(z.literal('')),
  businessIndustry: z.string().trim().max(120).optional().or(z.literal('')),
  requiredService: z.string().trim().max(160).optional().or(z.literal('')),
  projectDescription: z.string().trim().max(4000).optional().or(z.literal('')),
  existingWebsite: z.string().trim().max(500).optional().or(z.literal('')),
  budgetRange: z.string().trim().max(120).optional().or(z.literal('')),
  projectTimeline: z.string().trim().max(120).optional().or(z.literal('')),
  source: z.enum(['chat_widget', 'inquiry_form']).optional().default('inquiry_form'),
}).refine(
  (data) =>
    Boolean(
      data.fullName ||
        data.businessName ||
        data.email ||
        data.requiredService ||
        data.projectDescription
    ),
  { message: 'Please provide at least your service interest, project details, or contact information.' }
);

export const adminLeadQuerySchema = z.object({
  search: z.string().trim().max(150).optional(),
  service: z.string().trim().max(160).optional(),
  status: z.enum(LEAD_STATUSES).optional(),
  classification: z
    .enum(['High-priority lead', 'Potential lead', 'Early-stage inquiry'])
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export const adminUpdateLeadSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  internal_notes: z.string().trim().max(5000).optional(),
});
