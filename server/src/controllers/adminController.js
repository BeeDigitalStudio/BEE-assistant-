import { getDashboardAnalytics } from '../services/analyticsService.js';
import {
  getConversationAdmin,
  listConversationsAdmin,
  updateConversationAdmin,
} from '../services/chatService.js';
import {
  createKnowledgeEntry,
  deleteKnowledgeEntry,
  listAllKnowledge,
  updateKnowledgeEntry,
} from '../services/knowledgeService.js';
import { getLeadDetails, listLeads, updateLeadAdmin } from '../services/leadService.js';
import { getAdminSettings, updateAdminSettings } from '../services/settingsService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const analytics = asyncHandler(async (_req, res) => {
  const data = await getDashboardAnalytics();
  res.json(data);
});

export const listAdminLeads = asyncHandler(async (req, res) => {
  const result = await listLeads(req.query);
  res.json(result);
});

export const getAdminLead = asyncHandler(async (req, res) => {
  const result = await getLeadDetails(req.params.id);
  res.json(result);
});

export const patchAdminLead = asyncHandler(async (req, res) => {
  const lead = await updateLeadAdmin(req.params.id, req.body);
  res.json({ lead });
});

export const listAdminConversations = asyncHandler(async (req, res) => {
  const escalatedOnly = req.query.escalated === 'true';
  const status = req.query.status || undefined;
  const page = Number(req.query.page) || 1;
  const limit = Math.min(Number(req.query.limit) || 25, 100);
  const result = await listConversationsAdmin({ status, escalatedOnly, page, limit });
  res.json(result);
});

export const getAdminConversation = asyncHandler(async (req, res) => {
  const result = await getConversationAdmin(req.params.id);
  res.json(result);
});

export const patchAdminConversation = asyncHandler(async (req, res) => {
  const conversation = await updateConversationAdmin(req.params.id, req.body);
  res.json({ conversation });
});

export const listAdminKnowledge = asyncHandler(async (_req, res) => {
  const items = await listAllKnowledge();
  res.json({ items });
});

export const postAdminKnowledge = asyncHandler(async (req, res) => {
  const item = await createKnowledgeEntry(req.body);
  res.status(201).json({ item });
});

export const patchAdminKnowledge = asyncHandler(async (req, res) => {
  const item = await updateKnowledgeEntry(req.params.id, req.body);
  res.json({ item });
});

export const removeAdminKnowledge = asyncHandler(async (req, res) => {
  const result = await deleteKnowledgeEntry(req.params.id);
  res.json(result);
});

export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await getAdminSettings();
  res.json({ settings });
});

export const patchSettings = asyncHandler(async (req, res) => {
  const settings = await updateAdminSettings(req.body);
  res.json({ settings });
});
