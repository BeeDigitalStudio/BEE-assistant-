import { listPublicKnowledge } from '../services/knowledgeService.js';
import { getPublicSettings } from '../services/settingsService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPublicKnowledge = asyncHandler(async (req, res) => {
  const items = await listPublicKnowledge({ category: req.query.category });
  res.json({ items });
});

export const getPublicAssistantSettings = asyncHandler(async (_req, res) => {
  const settings = await getPublicSettings();
  res.json(settings);
});
