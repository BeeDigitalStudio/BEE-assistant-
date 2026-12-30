/**
 * Deterministic server-side Lead Qualification Scoring System.
 * Never trust client-submitted scores or classifications.
 *
 * Weights (total = 100):
 *  - Clear service requirement: 20 points
 *  - Business identified:       15 points
 *  - Budget provided:           15 points
 *  - Timeline provided:         15 points
 *  - Contact details supplied:  20 points
 *  - Project description:       15 points
 *
 * Classification:
 *  - 70–100: High-priority lead
 *  - 40–69:  Potential lead
 *  - 0–39:   Early-stage inquiry
 */

const MEANINGFUL_TEXT = (value, minLen = 2) => {
  if (typeof value !== 'string') return false;
  const cleaned = value.trim();
  if (cleaned.length < minLen) return false;
  const placeholders = new Set(['n/a', 'na', 'none', 'unknown', 'tbd', 'not sure', '-', 'no']);
  return !placeholders.has(cleaned.toLowerCase());
};

const VALID_EMAIL_RE = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export function classifyLeadScore(score) {
  if (score >= 70) return 'High-priority lead';
  if (score >= 40) return 'Potential lead';
  return 'Early-stage inquiry';
}

export function calculateLeadScore(lead = {}) {
  const criteria = [
    {
      key: 'service_requirement',
      label: 'Clear service requirement',
      maxPoints: 20,
      awarded: MEANINGFUL_TEXT(lead.required_service, 3),
      reason: MEANINGFUL_TEXT(lead.required_service, 3)
        ? `Service identified: ${lead.required_service.trim()}`
        : 'Required service not clearly specified yet.',
    },
    {
      key: 'business_identified',
      label: 'Business identified',
      maxPoints: 15,
      awarded: MEANINGFUL_TEXT(lead.business_name, 2) || MEANINGFUL_TEXT(lead.business_industry, 3),
      reason: MEANINGFUL_TEXT(lead.business_name, 2)
        ? `Business name provided: ${lead.business_name.trim()}`
        : MEANINGFUL_TEXT(lead.business_industry, 3)
          ? `Industry identified: ${lead.business_industry.trim()}`
          : 'Business name or industry not yet provided.',
    },
    {
      key: 'budget_provided',
      label: 'Budget provided',
      maxPoints: 15,
      awarded: MEANINGFUL_TEXT(lead.budget_range, 2),
      reason: MEANINGFUL_TEXT(lead.budget_range, 2)
        ? `Budget range noted: ${lead.budget_range.trim()}`
        : 'Budget range not yet shared.',
    },
    {
      key: 'timeline_provided',
      label: 'Timeline provided',
      maxPoints: 15,
      awarded: MEANINGFUL_TEXT(lead.project_timeline, 2),
      reason: MEANINGFUL_TEXT(lead.project_timeline, 2)
        ? `Project timeline noted: ${lead.project_timeline.trim()}`
        : 'Preferred timeline not yet provided.',
    },
    {
      key: 'contact_details',
      label: 'Contact details supplied',
      maxPoints: 20,
      awarded:
        typeof lead.email === 'string' &&
        VALID_EMAIL_RE.test(lead.email.trim()) &&
        MEANINGFUL_TEXT(lead.full_name, 2),
      reason:
        typeof lead.email === 'string' &&
        VALID_EMAIL_RE.test(lead.email.trim()) &&
        MEANINGFUL_TEXT(lead.full_name, 2)
          ? 'Full name and valid email address supplied.'
          : typeof lead.email === 'string' && VALID_EMAIL_RE.test(lead.email.trim())
            ? 'Valid email supplied, full name still missing.'
            : 'Full name and valid email address are required for full contact points.',
    },
    {
      key: 'project_description',
      label: 'Project description supplied',
      maxPoints: 15,
      awarded: MEANINGFUL_TEXT(lead.project_description, 15),
      reason: MEANINGFUL_TEXT(lead.project_description, 15)
        ? 'Meaningful project description provided.'
        : 'Detailed project description (15+ characters) not yet supplied.',
    },
  ];

  // Award partial 10 pts if valid email exists without full name? Keep strictly aligned with spec:
  // Full spec states Contact details supplied: 20 pts. Give 10 partial if only valid email is provided.
  let totalScore = 0;
  const breakdown = criteria.map((item) => {
    let points = item.awarded ? item.maxPoints : 0;
    if (
      item.key === 'contact_details' &&
      !item.awarded &&
      typeof lead.email === 'string' &&
      VALID_EMAIL_RE.test(lead.email.trim())
    ) {
      points = 10;
    }
    totalScore += points;
    return {
      key: item.key,
      label: item.label,
      points,
      maxPoints: item.maxPoints,
      reason: item.reason,
    };
  });

  const leadScore = Math.max(0, Math.min(100, totalScore));
  const classification = classifyLeadScore(leadScore);

  return {
    leadScore,
    classification,
    breakdown,
  };
}
