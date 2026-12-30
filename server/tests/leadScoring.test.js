import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateLeadScore, classifyLeadScore } from '../src/utils/leadScoring.js';

test('awards full 100 points and classifies High-priority lead when all fields provided', () => {
  const result = calculateLeadScore({
    required_service: 'Website Design & Development',
    business_name: 'Aurum Coffee Roasters',
    budget_range: '$5,000 – $10,000',
    project_timeline: '1 – 2 months',
    full_name: 'Claire Bennett',
    email: 'claire@aurumcoffee.com',
    project_description: 'We need a refined responsive website with branding refresh and ongoing maintenance.',
  });

  assert.equal(result.leadScore, 100);
  assert.equal(result.classification, 'High-priority lead');
  assert.equal(result.breakdown.length, 6);
});

test('computes exact partial points and Potential lead classification (40–69)', () => {
  const result = calculateLeadScore({
    required_service: 'Branding & Logo Design', // 20
    business_industry: 'Hospitality',           // 15
    budget_range: '$2,500 – $5,000',            // 15
  });

  assert.equal(result.leadScore, 50);
  assert.equal(result.classification, 'Potential lead');
});

test('returns Early-stage inquiry for minimal info and ignores placeholders', () => {
  const result = calculateLeadScore({
    required_service: 'n/a',
    business_name: 'none',
    budget_range: 'tbd',
    project_timeline: 'not sure',
    project_description: 'hi',
  });

  assert.equal(result.leadScore, 0);
  assert.equal(result.classification, 'Early-stage inquiry');
});

test('boundary classifications match specification', () => {
  assert.equal(classifyLeadScore(70), 'High-priority lead');
  assert.equal(classifyLeadScore(69), 'Potential lead');
  assert.equal(classifyLeadScore(40), 'Potential lead');
  assert.equal(classifyLeadScore(39), 'Early-stage inquiry');
});
