import { z } from 'zod';

export const inquiryFormSchema = z.object({
  fullName: z.string().trim().max(150).optional().or(z.literal('')),
  businessName: z.string().trim().max(180).optional().or(z.literal('')),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(200)
    .optional()
    .or(z.literal('')),
  businessIndustry: z.string().trim().max(120).optional().or(z.literal('')),
  requiredService: z.string().trim().min(1, 'Please select a service.'),
  projectDescription: z
    .string()
    .trim()
    .min(10, 'Please share a brief description of your project (at least 10 characters).')
    .max(4000),
  existingWebsite: z.string().trim().max(500).optional().or(z.literal('')),
  budgetRange: z.string().trim().max(120).optional().or(z.literal('')),
  projectTimeline: z.string().trim().max(120).optional().or(z.literal('')),
});

export const messageInputSchema = z
  .string()
  .trim()
  .min(1, 'Please type a message.')
  .max(2000, 'Please keep messages under 2000 characters.');
