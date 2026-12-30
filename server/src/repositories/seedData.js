/**
 * Approved BEE Digital Studio seed data used exclusively for explicit
 * non-persistent memory mode (tests / local dev preview when Supabase
 * credentials are not yet supplied). Kept strictly aligned with
 * supabase/migrations/002_seed_data.sql.
 */

export const DEFAULT_WELCOME_MESSAGE =
  "Hello! Welcome to BEE Digital Studio.\n\nLet's turn your ideas into something extraordinary.\n\nHow can we help your business grow today?";

export const DEFAULT_SETTINGS = {
  id: '00000000-0000-4000-8000-000000000001',
  setting_key: 'default',
  welcome_message: DEFAULT_WELCOME_MESSAGE,
  is_available: true,
  availability_message: 'Online — ready to help your business grow',
  business_name: 'BEE Digital Studio',
  business_tagline: 'Creative Technology & Digital Craft',
  business_email: null,
  business_website: null,
  notification_email: null,
  notify_on_new_lead: true,
  notify_on_escalation: true,
  retention_days: 365,
};

export const APPROVED_KNOWLEDGE_SEED = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    category: 'business_info',
    title: 'About BEE Digital Studio',
    content:
      'BEE Digital Studio is a creative technology studio helping international businesses—especially small and medium-sized businesses—build refined, high-performing digital brands and websites. Our capabilities span website design and development, UI/UX design, branding and logo design, graphic design, website testing and quality assurance, and ongoing website maintenance and technical support.',
    keywords: ['about', 'bee', 'studio', 'who', 'company', 'international', 'smb', 'business'],
    is_active: true,
    sort_order: 1,
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    category: 'service',
    title: 'Website Design & Development',
    content:
      "We design and build custom, responsive websites tailored to each business's goals, audience, and brand identity. Projects prioritize performance, accessibility, clean architecture, and seamless experiences across desktop, tablet, and mobile devices. Hosting and domain arrangements are included all-inclusively within agreed service packages.",
    keywords: ['website', 'web design', 'web development', 'site', 'build', 'responsive', 'landing page', 'ecommerce', 'frontend', 'backend'],
    is_active: true,
    sort_order: 2,
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    category: 'service',
    title: 'UI/UX Design',
    content:
      'Our UI/UX design service creates intuitive, polished interfaces grounded in user research, clear information architecture, and modern interaction standards. We help businesses simplify user journeys, strengthen trust, and improve visitor engagement across web applications and websites.',
    keywords: ['ui', 'ux', 'interface', 'user experience', 'wireframe', 'prototype', 'usability', 'redesign'],
    is_active: true,
    sort_order: 3,
  },
  {
    id: '10000000-0000-4000-8000-000000000004',
    category: 'service',
    title: 'Branding & Logo Design',
    content:
      'We craft cohesive visual identities that communicate professionalism and distinctiveness. Branding and logo engagements can include logo systems, color palettes, typography direction, and brand usage guidance so your business appears consistent across digital and print touchpoints.',
    keywords: ['branding', 'brand', 'logo', 'identity', 'visual identity', 'rebrand', 'brand guidelines', 'typography'],
    is_active: true,
    sort_order: 4,
  },
  {
    id: '10000000-0000-4000-8000-000000000005',
    category: 'service',
    title: 'Graphic Design',
    content:
      'BEE Digital Studio produces refined graphic design assets aligned with your brand—including digital marketing visuals, social media graphics, presentation materials, and supporting promotional collateral for international audiences.',
    keywords: ['graphic design', 'graphics', 'visuals', 'social media', 'banners', 'collateral', 'marketing', 'brochure', 'deck'],
    is_active: true,
    sort_order: 5,
  },
  {
    id: '10000000-0000-4000-8000-000000000006',
    category: 'service',
    title: 'Website Testing & Quality Assurance',
    content:
      'Our website testing and QA service validates functionality, cross-device responsiveness, browser compatibility, usability flows, accessibility basics, and overall reliability before and after launch so visitors enjoy a dependable experience.',
    keywords: ['testing', 'qa', 'quality assurance', 'bug', 'audit', 'performance', 'compatibility', 'accessibility'],
    is_active: true,
    sort_order: 6,
  },
  {
    id: '10000000-0000-4000-8000-000000000007',
    category: 'service',
    title: 'Website Maintenance & Technical Support',
    content:
      'We provide ongoing website maintenance and technical support to keep sites secure, updated, monitored, and running smoothly after launch. Scope and support cadence are confirmed within each agreed service package.',
    keywords: ['maintenance', 'support', 'updates', 'security', 'technical', 'care', 'ongoing', 'monitoring', 'fix'],
    is_active: true,
    sort_order: 7,
  },
  {
    id: '10000000-0000-4000-8000-000000000008',
    category: 'hosting',
    title: 'All-Inclusive Hosting & Domain Arrangement',
    content:
      'BEE Digital Studio provides an all-inclusive hosting and domain arrangement within its agreed service packages. Specific technical allocations, renewal schedules, and package terms are shared directly by the BEE team once your project scope is reviewed.',
    keywords: ['hosting', 'domain', 'server', 'ssl', 'all-inclusive', 'included', 'package', 'deployment'],
    is_active: true,
    sort_order: 8,
  },
  {
    id: '10000000-0000-4000-8000-000000000009',
    category: 'faq',
    title: 'How Pricing & Quotations Work',
    content:
      'Every project is scoped individually based on business goals, required services, complexity, and timeline. Because there is no one-size-fits-all rate, the BEE Digital Studio team prepares a tailored quotation after understanding your requirements. I can collect your project details right here so our team can follow up accurately.',
    keywords: ['price', 'pricing', 'cost', 'quote', 'quotation', 'budget', 'estimate', 'how much', 'fee', 'rate', 'discount'],
    is_active: true,
    sort_order: 9,
  },
  {
    id: '10000000-0000-4000-8000-000000000010',
    category: 'faq',
    title: 'Project Timelines',
    content:
      'Timelines vary depending on the scope, number of services involved, content readiness, and review cadence. I cannot promise specific completion dates, but once you share your goals and preferred timeframe, the BEE team will confirm a realistic schedule in your tailored proposal.',
    keywords: ['timeline', 'deadline', 'duration', 'how long', 'launch', 'delivery', 'schedule', 'date', 'fast'],
    is_active: true,
    sort_order: 10,
  },
  {
    id: '10000000-0000-4000-8000-000000000011',
    category: 'faq',
    title: 'Working with International Clients',
    content:
      'BEE Digital Studio partners with businesses internationally, with particular focus on small and medium-sized companies seeking polished digital presence, clear communication, and dependable technical execution.',
    keywords: ['international', 'remote', 'country', 'timezone', 'global', 'worldwide', 'location', 'client'],
    is_active: true,
    sort_order: 11,
  },
  {
    id: '10000000-0000-4000-8000-000000000012',
    category: 'process',
    title: 'How to Start a Project',
    content:
      'Getting started is simple: share your business name, required service, project goals, existing website (if any), estimated budget range, and preferred timeline. Once submitted, our team reviews your brief and connects with you to discuss recommendations and next steps.',
    keywords: ['start', 'process', 'next steps', 'how it works', 'onboard', 'begin', 'contact', 'inquiry'],
    is_active: true,
    sort_order: 12,
  },
  {
    id: '10000000-0000-4000-8000-000000000013',
    category: 'policy',
    title: 'Privacy & Security Notice',
    content:
      'Please never share passwords, payment card details, or sensitive credentials in this chat. Information you choose to submit through an inquiry is used solely to understand your project and allow the BEE Digital Studio team to follow up with you.',
    keywords: ['privacy', 'data', 'security', 'password', 'payment', 'gdpr', 'confidential', 'safe'],
    is_active: true,
    sort_order: 13,
  },
];

export const QUICK_ACTIONS = [
  'Explore our services',
  'I need a website',
  'I need branding',
  'Get a project quotation',
  'Talk to the BEE team',
];
