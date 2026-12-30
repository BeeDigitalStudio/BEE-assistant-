import { z } from 'zod';

export const updateSettingsSchema = z.object({
  welcome_message: z.string().trim().min(5).max(1000).optional(),
  is_available: z.boolean().optional(),
  availability_message: z.string().trim().min(2).max(250).optional(),
  business_name: z.string().trim().min(2).max(150).optional(),
  business_tagline: z.string().trim().min(2).max(200).optional(),
  business_email: z.string().trim().email().max(200).nullable().optional().or(z.literal('')),
  business_website: z.string().trim().url().max(300).nullable().optional().or(z.literal('')),
  notification_email: z.string().trim().email().max(200).nullable().optional().or(z.literal('')),
  notify_on_new_lead: z.boolean().optional(),
  notify_on_escalation: z.boolean().optional(),
  retention_days: z.coerce.number().int().min(30).max(3650).optional(),
});
