import { z } from 'zod';

export const KNOWLEDGE_CATEGORIES = [
  'service',
  'faq',
  'business_info',
  'policy',
  'hosting',
  'process',
];

export const createKnowledgeSchema = z.object({
  category: z.enum(KNOWLEDGE_CATEGORIES),
  title: z.string().trim().min(2).max(200),
  content: z.string().trim().min(5).max(4000),
  keywords: z.array(z.string().trim().min(1).max(50)).max(25).optional().default([]),
  is_active: z.boolean().optional().default(true),
  sort_order: z.coerce.number().int().min(0).max(9999).optional().default(100),
});

export const updateKnowledgeSchema = z.object({
  category: z.enum(KNOWLEDGE_CATEGORIES).optional(),
  title: z.string().trim().min(2).max(200).optional(),
  content: z.string().trim().min(5).max(4000).optional(),
  keywords: z.array(z.string().trim().min(1).max(50)).max(25).optional(),
  is_active: z.boolean().optional(),
  sort_order: z.coerce.number().int().min(0).max(9999).optional(),
});
