import { submitLead } from '../services/leadService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifySessionToken } from '../utils/sessionToken.js';

export const createLead = asyncHandler(async (req, res) => {
  // Only bind the lead to an existing conversation when the visitor proves
  // ownership of that conversation via X-Chat-Token (prevents lead hijacking).
  const body = { ...req.body };
  if (body.conversationId) {
    const token = req.headers['x-chat-token'];
    if (!token || !verifySessionToken(token, body.conversationId)) {
      body.conversationId = null;
    }
  }

  const lead = await submitLead(body);
  res.status(201).json({
    id: lead.id,
    status: lead.status,
    classification: lead.lead_classification,
    message:
      'Thank you! Your project inquiry has been received by BEE Digital Studio. Our team will follow up with you shortly.',
  });
});
