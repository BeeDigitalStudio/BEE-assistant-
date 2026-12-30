import {
  createChatSession,
  escalateConversation,
  getChatHistory,
  processChatMessage,
} from '../services/chatService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const startSession = asyncHandler(async (req, res) => {
  const result = await createChatSession(req.body);
  res.status(201).json(result);
});

export const sendMessage = asyncHandler(async (req, res) => {
  const result = await processChatMessage(req.body);
  res.json(result);
});

export const getHistory = asyncHandler(async (req, res) => {
  const result = await getChatHistory(req.params.id);
  res.json(result);
});

export const escalate = asyncHandler(async (req, res) => {
  const result = await escalateConversation(req.body);
  res.json(result);
});
