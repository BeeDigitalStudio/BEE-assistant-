import { getStore } from '../repositories/dataStore.js';
import { notFound } from '../utils/ApiError.js';
import { sanitizePlainLine, sanitizeText } from '../utils/sanitize.js';

export async function listPublicKnowledge({ category } = {}) {
  return getStore().listKnowledge({ activeOnly: true, category });
}

export async function listAllKnowledge({ category } = {}) {
  return getStore().listKnowledge({ activeOnly: false, category });
}

export async function createKnowledgeEntry(input) {
  return getStore().createKnowledge({
    category: input.category,
    title: sanitizePlainLine(input.title, 200),
    content: sanitizeText(input.content, 4000),
    keywords: (input.keywords || []).map((k) => sanitizePlainLine(k, 50).toLowerCase()).filter(Boolean),
    is_active: input.is_active ?? true,
    sort_order: input.sort_order ?? 100,
  });
}

export async function updateKnowledgeEntry(id, input) {
  const patch = {};
  if (input.category !== undefined) patch.category = input.category;
  if (input.title !== undefined) patch.title = sanitizePlainLine(input.title, 200);
  if (input.content !== undefined) patch.content = sanitizeText(input.content, 4000);
  if (input.keywords !== undefined) {
    patch.keywords = input.keywords.map((k) => sanitizePlainLine(k, 50).toLowerCase()).filter(Boolean);
  }
  if (input.is_active !== undefined) patch.is_active = input.is_active;
  if (input.sort_order !== undefined) patch.sort_order = input.sort_order;

  const updated = await getStore().updateKnowledge(id, patch);
  if (!updated) throw notFound('Knowledge base entry not found.');
  return updated;
}

export async function deleteKnowledgeEntry(id) {
  const existing = await getStore().getKnowledgeById(id);
  if (!existing) throw notFound('Knowledge base entry not found.');
  await getStore().deleteKnowledge(id);
  return { deleted: true, id };
}

/**
 * Simple deterministic lexical scoring over active approved entries so the AI
 * always receives the most relevant context and fallback replies stay accurate.
 */
export function matchRelevantKnowledge(query, entries = [], maxResults = 6) {
  const normalized = (query || '').toLowerCase();
  const tokens = normalized
    .replace(/[^a-z0-9\s/-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  if (!tokens.length) {
    return entries.slice(0, maxResults);
  }

  const scored = entries.map((entry) => {
    const titleText = (entry.title || '').toLowerCase();
    const contentText = (entry.content || '').toLowerCase();
    const keywords = (entry.keywords || []).map((k) => k.toLowerCase());
    let score = 0;

    for (const kw of keywords) {
      if (normalized.includes(kw)) score += 6;
    }

    for (const token of tokens) {
      if (keywords.some((kw) => kw.includes(token))) score += 3;
      if (titleText.includes(token)) score += 4;
      if (contentText.includes(token)) score += 1;
    }

    return { entry, score };
  });

  scored.sort((a, b) => b.score - a.score || a.entry.sort_order - b.entry.sort_order);
  const hits = scored.filter((s) => s.score > 0).map((s) => s.entry);
  return hits.length > 0 ? hits.slice(0, maxResults) : entries.slice(0, maxResults);
}

export function formatKnowledgeForPrompt(entries = []) {
  if (!entries.length) {
    return 'No approved knowledge entries are currently active. Defer specific details to the human BEE Digital Studio team.';
  }
  return entries
    .map((entry) => `[${entry.category.toUpperCase()}] ${entry.title}\n${entry.content}`)
    .join('\n\n');
}
