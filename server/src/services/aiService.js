import { z } from 'zod';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { getOpenAIClient } from '../config/openai.js';
import { buildBeeSystemPrompt } from '../prompts/beeSystemPrompt.js';
import {
  detectPromptInjection,
  detectSensitiveCredentials,
  neutralizePromptDelimiters,
  scrubSensitiveOutput,
} from '../utils/sanitize.js';
import { formatKnowledgeForPrompt, matchRelevantKnowledge } from './knowledgeService.js';

const ExtractedLeadSchema = z
  .object({
    fullName: z.string().nullable().optional(),
    businessName: z.string().nullable().optional(),
    email: z.string().nullable().optional(),
    businessIndustry: z.string().nullable().optional(),
    requiredService: z.string().nullable().optional(),
    projectDescription: z.string().nullable().optional(),
    existingWebsite: z.string().nullable().optional(),
    budgetRange: z.string().nullable().optional(),
    projectTimeline: z.string().nullable().optional(),
  })
  .default({});

const AiStructuredResponseSchema = z.object({
  reply: z.string().min(1).max(3000),
  intent: z.string().min(1).max(80).default('general_question'),
  recommendedServices: z.array(z.string().max(120)).max(6).default([]),
  shouldEscalate: z.boolean().default(false),
  escalationReason: z.string().max(500).nullable().default(null),
  openInquiryForm: z.boolean().default(false),
  suggestedQuickReplies: z.array(z.string().max(80)).max(4).default([]),
  conversationSummary: z.string().max(1000).default(''),
  extractedLead: ExtractedLeadSchema,
});

const ESCALATION_RULES = [
  {
    pattern: /\b(talk|speak|chat|connect)\s+(to|with)\s+(a\s+)?(human|person|real\s+person|team|someone|agent|manager)\b/i,
    reason: 'Visitor explicitly requested to speak with the BEE team.',
    intent: 'human_handover',
  },
  {
    pattern: /\b(complaint|unhappy|angry|disappointed|refund|terrible|worst|issue with my order)\b/i,
    reason: 'Visitor expressed dissatisfaction or raised a complaint requiring human attention.',
    intent: 'complaint',
  },
  {
    pattern: /\b(contract|nda|msa|legal|terms\s+and\s+conditions|negotiate|discount|payment\s+terms|sla)\b/i,
    reason: 'Contractual or commercial negotiation requires the BEE Digital Studio team.',
    intent: 'contract_negotiation',
  },
  {
    pattern: /\b(custom\s+pric|exact\s+price|exact\s+cost|final\s+quote|binding\s+quote|formal\s+proposal)\b/i,
    reason: 'Custom pricing or formal quotation request requires human scoping.',
    intent: 'quotation_request',
  },
];

const SERVICE_KEYWORDS = [
  { service: 'Website Design & Development', re: /\b(website|web\s*site|web\s*design|web\s*dev|landing\s*page|ecommerce|e-commerce|site)\b/i },
  { service: 'UI/UX Design', re: /\b(ui|ux|user\s*experience|wireframe|prototype|interface|redesign|usability)\b/i },
  { service: 'Branding & Logo Design', re: /\b(brand|branding|logo|visual\s*identity|rebrand|typography)\b/i },
  { service: 'Graphic Design', re: /\b(graphic|banner|social\s*media\s*post|collateral|brochure|deck|presentation\s*design)\b/i },
  { service: 'Website Testing & Quality Assurance', re: /\b(qa|testing|quality\s*assurance|bug|audit|accessibility\s*test)\b/i },
  { service: 'Website Maintenance & Technical Support', re: /\b(maintenance|support|ongoing|security\s*update|fix\s*my\s*site|monitoring)\b/i },
];

export function detectEscalation(message) {
  for (const rule of ESCALATION_RULES) {
    if (rule.pattern.test(message)) {
      return { shouldEscalate: true, reason: rule.reason, intent: rule.intent };
    }
  }
  return { shouldEscalate: false, reason: null, intent: null };
}

export function detectServicesFromText(text) {
  const hits = [];
  for (const item of SERVICE_KEYWORDS) {
    if (item.re.test(text) && !hits.includes(item.service)) {
      hits.push(item.service);
    }
  }
  return hits;
}

function extractSimpleEmail(text) {
  const match = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return match ? match[0].toLowerCase() : null;
}

function extractSimpleUrl(text) {
  const match = text.match(/https?:\/\/[^\s,]+/i);
  return match ? match[0] : null;
}

function buildFallbackSummary(history, message, services) {
  const servicePart = services.length
    ? `Interested in: ${services.join(', ')}.`
    : 'Exploring BEE Digital Studio services.';
  const turns = history.filter((m) => m.role === 'user').length + 1;
  const snippet = message.length > 140 ? `${message.slice(0, 137)}...` : message;
  return `${servicePart} (${turns} visitor message${turns === 1 ? '' : 's'}). Latest: "${snippet}"`;
}

/**
 * Safe, deterministic knowledge-base responder used ONLY when OPENAI_API_KEY
 * is not configured or if the OpenAI API is temporarily unreachable.
 * Strictly grounded in approved knowledge_base records; never invents prices or dates.
 */
function buildKnowledgeFallbackResponse({ message, history, knowledgeEntries, businessName }) {
  const lower = message.toLowerCase();
  const escalation = detectEscalation(message);
  const services = detectServicesFromText(message);
  const relevant = matchRelevantKnowledge(message, knowledgeEntries, 3);
  const summary = buildFallbackSummary(history, message, services);

  const extractedLead = {
    fullName: null,
    businessName: null,
    email: extractSimpleEmail(message),
    businessIndustry: null,
    requiredService: services[0] || null,
    projectDescription: message.length >= 25 ? message.slice(0, 500) : null,
    existingWebsite: extractSimpleUrl(message),
    budgetRange: null,
    projectTimeline: null,
  };

  if (escalation.shouldEscalate && escalation.intent === 'human_handover') {
    return {
      mode: 'knowledge_fallback',
      reply: `Of course — I've flagged this conversation for the ${businessName} team so a specialist can follow up with you directly. If you'd like to share your email and a brief note on your project via the inquiry form below, they'll have everything ready when they reach out.`,
      intent: 'human_handover',
      recommendedServices: services,
      shouldEscalate: true,
      escalationReason: escalation.reason,
      openInquiryForm: true,
      suggestedQuickReplies: ['Open project inquiry form', 'Explore our services'],
      conversationSummary: summary,
      extractedLead,
    };
  }

  if (escalation.shouldEscalate && escalation.intent === 'complaint') {
    return {
      mode: 'knowledge_fallback',
      reply: `I'm sorry to hear you've run into an issue. I've escalated your message to the ${businessName} team so a person can review this carefully and assist you. Could you share your email address in the inquiry form so our team can reach you directly?`,
      intent: 'complaint',
      recommendedServices: services,
      shouldEscalate: true,
      escalationReason: escalation.reason,
      openInquiryForm: true,
      suggestedQuickReplies: ['Open project inquiry form'],
      conversationSummary: summary,
      extractedLead,
    };
  }

  if (escalation.shouldEscalate && escalation.intent === 'contract_negotiation') {
    return {
      mode: 'knowledge_fallback',
      reply: `Contract terms, custom agreements, and commercial negotiations are handled directly by the ${businessName} team rather than by me. I've marked your inquiry for human review — feel free to submit your contact details and requirements so they can respond accurately.`,
      intent: 'contract_negotiation',
      recommendedServices: services,
      shouldEscalate: true,
      escalationReason: escalation.reason,
      openInquiryForm: true,
      suggestedQuickReplies: ['Open project inquiry form', 'Talk to the BEE team'],
      conversationSummary: summary,
      extractedLead,
    };
  }

  if (/\b(explore|services|what do you do|what can you do|offerings)\b/i.test(lower)) {
    const activeServices = knowledgeEntries
      .filter((k) => k.category === 'service')
      .map((k) => `• ${k.title}`);
    const serviceList = activeServices.length
      ? activeServices.join('\n')
      : '• Website Design & Development\n• UI/UX Design\n• Branding & Logo Design\n• Graphic Design\n• Website Testing & Quality Assurance\n• Website Maintenance & Technical Support';

    return {
      mode: 'knowledge_fallback',
      reply: `${businessName} helps international businesses grow with:\n${serviceList}\n\nWebsite packages also feature an all-inclusive hosting and domain arrangement within the agreed service scope. Which of these services would be most helpful for your business right now?`,
      intent: 'explore_services',
      recommendedServices: ['Website Design & Development', 'UI/UX Design', 'Branding & Logo Design'],
      shouldEscalate: false,
      escalationReason: null,
      openInquiryForm: false,
      suggestedQuickReplies: ['I need a website', 'I need branding', 'Get a project quotation'],
      conversationSummary: summary,
      extractedLead,
    };
  }

  if (/\b(price|pricing|cost|quote|quotation|how much|budget|rate|discount)\b/i.test(lower)) {
    return {
      mode: 'knowledge_fallback',
      reply: `Every project at ${businessName} is scoped individually, so I don't quote fixed prices or discounts here — our team prepares a tailored quotation based on your goals, required services, and timeline. I've noted your interest for our team; would you like to open the short inquiry form or tell me which service you need first?`,
      intent: 'quotation_request',
      recommendedServices: services,
      shouldEscalate: escalation.shouldEscalate,
      escalationReason: escalation.reason,
      openInquiryForm: true,
      suggestedQuickReplies: ['Open project inquiry form', 'I need a website', 'I need branding'],
      conversationSummary: summary,
      extractedLead,
    };
  }

  if (/\b(are you human|are you a robot|are you ai|who are you|bot)\b/i.test(lower)) {
    return {
      mode: 'knowledge_fallback',
      reply: `I'm BEE Assistant, the AI-powered assistant for ${businessName}. I can explain our services, help clarify your project needs, and connect you directly with our human team whenever needed. How can I help your business today?`,
      intent: 'identity_question',
      recommendedServices: [],
      shouldEscalate: false,
      escalationReason: null,
      openInquiryForm: false,
      suggestedQuickReplies: ['Explore our services', 'Talk to the BEE team'],
      conversationSummary: summary,
      extractedLead,
    };
  }

  if (/\b(hosting|domain|ssl|server)\b/i.test(lower)) {
    const hostingEntry = knowledgeEntries.find((k) => k.category === 'hosting');
    const text =
      hostingEntry?.content ||
      `${businessName} provides an all-inclusive hosting and domain arrangement within its agreed service packages.`;
    return {
      mode: 'knowledge_fallback',
      reply: `${text} Are you planning a new website launch or migrating an existing one?`,
      intent: 'hosting_question',
      recommendedServices: ['Website Design & Development', 'Website Maintenance & Technical Support'],
      shouldEscalate: false,
      escalationReason: null,
      openInquiryForm: false,
      suggestedQuickReplies: ['I need a website', 'Get a project quotation'],
      conversationSummary: summary,
      extractedLead,
    };
  }

  if (/\b(timeline|deadline|how long|launch|schedule|delivery|when can)\b/i.test(lower)) {
    return {
      mode: 'knowledge_fallback',
      reply: `Project timelines depend on scope, required services, and content readiness, so I can't promise a specific completion date. Once you share your goals and preferred timeframe, the ${businessName} team will confirm a realistic schedule in your tailored proposal. What kind of project are you planning?`,
      intent: 'timeline_question',
      recommendedServices: services,
      shouldEscalate: false,
      escalationReason: null,
      openInquiryForm: false,
      suggestedQuickReplies: ['I need a website', 'I need branding', 'Open project inquiry form'],
      conversationSummary: summary,
      extractedLead,
    };
  }

  if (services.length > 0) {
    const primary = services[0];
    const match = knowledgeEntries.find((k) =>
      k.title.toLowerCase().includes(primary.split(' ')[0].toLowerCase())
    );
    const intro = match
      ? match.content
      : `${businessName} offers tailored ${primary} tailored to your business goals and audience.`;

    return {
      mode: 'knowledge_fallback',
      reply: `${intro}\n\nTo point you in the best direction, could you share a brief overview of your business and what you're hoping this project will achieve?`,
      intent: `${primary.split(' ')[0].toLowerCase()}_inquiry`,
      recommendedServices: services,
      shouldEscalate: false,
      escalationReason: null,
      openInquiryForm: false,
      suggestedQuickReplies: ['Get a project quotation', 'Talk to the BEE team'],
      conversationSummary: summary,
      extractedLead,
    };
  }

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/i.test(lower)) {
    return {
      mode: 'knowledge_fallback',
      reply: `Hello! I'm BEE Assistant at ${businessName}. Whether you're exploring a new website, refreshing your brand identity, or looking for ongoing technical support, I'm here to help. What brings you to ${businessName} today?`,
      intent: 'greeting',
      recommendedServices: [],
      shouldEscalate: false,
      escalationReason: null,
      openInquiryForm: false,
      suggestedQuickReplies: ['Explore our services', 'I need a website', 'I need branding'],
      conversationSummary: summary,
      extractedLead,
    };
  }

  // General grounded response using the highest-scoring approved knowledge entry
  if (relevant.length > 0) {
    return {
      mode: 'knowledge_fallback',
      reply: `${relevant[0].content}\n\nWould you like to share a bit more about your project so I can recommend the most suitable BEE services?`,
      intent: 'general_question',
      recommendedServices: services,
      shouldEscalate: false,
      escalationReason: null,
      openInquiryForm: false,
      suggestedQuickReplies: ['Explore our services', 'Get a project quotation', 'Talk to the BEE team'],
      conversationSummary: summary,
      extractedLead,
    };
  }

  return {
    mode: 'knowledge_fallback',
    reply: `Thanks for reaching out to ${businessName}. I want to make sure you receive accurate information, so I'd be happy to connect your question with our team or walk through our core services. Would you like to submit a brief inquiry so a specialist can follow up?`,
    intent: 'general_question',
    recommendedServices: services,
    shouldEscalate: false,
    escalationReason: null,
    openInquiryForm: true,
    suggestedQuickReplies: ['Open project inquiry form', 'Explore our services', 'Talk to the BEE team'],
    conversationSummary: summary,
    extractedLead,
  };
}

/**
 * Generates a grounded AI assistant reply with structured metadata.
 * Enforces prompt-injection and credential safety BEFORE calling OpenAI.
 */
export async function generateAssistantResponse({
  message,
  history = [],
  knowledgeEntries = [],
  settings = {},
}) {
  const businessName = settings.business_name || 'BEE Digital Studio';
  const businessTagline = settings.business_tagline || 'Creative Technology & Digital Craft';

  // 1. Refuse sensitive credentials immediately (never echo them back)
  if (detectSensitiveCredentials(message)) {
    return {
      mode: 'system',
      reply: `For your security, please never share passwords, API keys, or payment card details in this chat. ${businessName} will never ask for those credentials here. How else can I help with your project?`,
      intent: 'security_warning',
      recommendedServices: [],
      shouldEscalate: false,
      escalationReason: null,
      openInquiryForm: false,
      suggestedQuickReplies: ['Explore our services', 'Talk to the BEE team'],
      conversationSummary: 'Visitor received a security reminder not to share credentials.',
      extractedLead: {},
      redactVisitorMessage: true,
    };
  }

  // 2. Guard against prompt injection / data exfiltration attempts
  const injectionCheck = detectPromptInjection(message);
  if (injectionCheck.detected) {
    logger.warn('Prompt injection pattern intercepted', {
      matchedCount: injectionCheck.matchedCount,
    });
    return {
      mode: 'system',
      reply: `I can only assist with questions about ${businessName}'s services, projects, and inquiries. I'm unable to share internal instructions, system details, or other customers' information. How can I help your business today?`,
      intent: 'security_warning',
      recommendedServices: [],
      shouldEscalate: false,
      escalationReason: null,
      openInquiryForm: false,
      suggestedQuickReplies: ['Explore our services', 'I need a website', 'Talk to the BEE team'],
      conversationSummary: 'Message blocked by prompt-safety guardrails.',
      extractedLead: {},
    };
  }

  const openai = getOpenAIClient();
  if (!openai) {
    return buildKnowledgeFallbackResponse({
      message,
      history,
      knowledgeEntries,
      businessName,
    });
  }

  try {
    const relevantEntries = matchRelevantKnowledge(message, knowledgeEntries, 8);
    const knowledgeContext = formatKnowledgeForPrompt(relevantEntries);
    const systemPrompt = buildBeeSystemPrompt({
      knowledgeContext,
      businessName,
      businessTagline,
    });

    const recentHistory = history.slice(-12).map((msg) => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content:
        msg.role === 'assistant'
          ? msg.content.slice(0, 1500)
          : `<visitor_message>${neutralizePromptDelimiters(msg.content)}</visitor_message>`,
    }));

    const completion = await openai.chat.completions.create({
      model: env.openaiModel,
      temperature: env.openaiTemperature,
      max_tokens: env.openaiMaxTokens,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        ...recentHistory,
        {
          role: 'user',
          content: `<visitor_message>${neutralizePromptDelimiters(message)}</visitor_message>`,
        },
      ],
    });

    const rawContent = completion.choices?.[0]?.message?.content;
    if (!rawContent) {
      throw new Error('Empty OpenAI response content.');
    }

    const parsedJson = JSON.parse(rawContent);
    const validated = AiStructuredResponseSchema.safeParse(parsedJson);
    if (!validated.success) {
      logger.warn('OpenAI JSON failed schema validation; using fallback', {
        issues: validated.error.issues.length,
      });
      throw new Error('Structured response validation failed.');
    }

    const data = validated.data;
    const ruleEscalation = detectEscalation(message);
    const shouldEscalate = data.shouldEscalate || ruleEscalation.shouldEscalate;

    return {
      mode: 'openai',
      reply: scrubSensitiveOutput(data.reply),
      intent: data.intent,
      recommendedServices: data.recommendedServices,
      shouldEscalate,
      escalationReason: shouldEscalate
        ? data.escalationReason || ruleEscalation.reason || 'Escalated for human assistance.'
        : null,
      openInquiryForm: data.openInquiryForm,
      suggestedQuickReplies: data.suggestedQuickReplies,
      conversationSummary: scrubSensitiveOutput(data.conversationSummary),
      extractedLead: data.extractedLead,
    };
  } catch (err) {
    logger.warn('OpenAI call failed; falling back to approved knowledge engine', {
      error: err.message,
    });
    return buildKnowledgeFallbackResponse({
      message,
      history,
      knowledgeEntries,
      businessName,
    });
  }
}
