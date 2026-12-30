-- ============================================================================
-- BEE Assistant — Approved Business Knowledge & Default Settings Seed
-- Migration: 002_seed_data.sql
--
-- Contains ONLY approved BEE Digital Studio information.
-- No invented pricing, discounts, guarantees, or contractual terms.
-- ============================================================================

INSERT INTO public.assistant_settings (
  setting_key,
  welcome_message,
  is_available,
  availability_message,
  business_name,
  business_tagline,
  notify_on_new_lead,
  notify_on_escalation,
  retention_days
)
VALUES (
  'default',
  E'Hello! Welcome to BEE Digital Studio.\n\nLet''s turn your ideas into something extraordinary.\n\nHow can we help your business grow today?',
  TRUE,
  'Online — ready to help your business grow',
  'BEE Digital Studio',
  'Creative Technology & Digital Craft',
  TRUE,
  TRUE,
  365
)
ON CONFLICT (setting_key) DO NOTHING;

INSERT INTO public.knowledge_base (category, title, content, keywords, is_active, sort_order)
VALUES
  (
    'business_info',
    'About BEE Digital Studio',
    'BEE Digital Studio is a creative technology studio helping international businesses—especially small and medium-sized businesses—build refined, high-performing digital brands and websites. Our capabilities span website design and development, UI/UX design, branding and logo design, graphic design, website testing and quality assurance, and ongoing website maintenance and technical support.',
    ARRAY['about', 'bee', 'studio', 'who', 'company', 'international', 'smb', 'business'],
    TRUE,
    1
  ),
  (
    'service',
    'Website Design & Development',
    'We design and build custom, responsive websites tailored to each business''s goals, audience, and brand identity. Projects prioritize performance, accessibility, clean architecture, and seamless experiences across desktop, tablet, and mobile devices. Hosting and domain arrangements are included all-inclusively within agreed service packages.',
    ARRAY['website', 'web design', 'web development', 'site', 'build', 'responsive', 'landing page', 'ecommerce', 'frontend', 'backend'],
    TRUE,
    2
  ),
  (
    'service',
    'UI/UX Design',
    'Our UI/UX design service creates intuitive, polished interfaces grounded in user research, clear information architecture, and modern interaction standards. We help businesses simplify user journeys, strengthen trust, and improve visitor engagement across web applications and websites.',
    ARRAY['ui', 'ux', 'interface', 'user experience', 'wireframe', 'prototype', 'usability', 'redesign'],
    TRUE,
    3
  ),
  (
    'service',
    'Branding & Logo Design',
    'We craft cohesive visual identities that communicate professionalism and distinctiveness. Branding and logo engagements can include logo systems, color palettes, typography direction, and brand usage guidance so your business appears consistent across digital and print touchpoints.',
    ARRAY['branding', 'brand', 'logo', 'identity', 'visual identity', 'rebrand', 'brand guidelines', 'typography'],
    TRUE,
    4
  ),
  (
    'service',
    'Graphic Design',
    'BEE Digital Studio produces refined graphic design assets aligned with your brand—including digital marketing visuals, social media graphics, presentation materials, and supporting promotional collateral for international audiences.',
    ARRAY['graphic design', 'graphics', 'visuals', 'social media', 'banners', 'collateral', 'marketing', 'brochure', 'deck'],
    TRUE,
    5
  ),
  (
    'service',
    'Website Testing & Quality Assurance',
    'Our website testing and QA service validates functionality, cross-device responsiveness, browser compatibility, usability flows, accessibility basics, and overall reliability before and after launch so visitors enjoy a dependable experience.',
    ARRAY['testing', 'qa', 'quality assurance', 'bug', 'audit', 'performance', 'compatibility', 'accessibility'],
    TRUE,
    6
  ),
  (
    'service',
    'Website Maintenance & Technical Support',
    'We provide ongoing website maintenance and technical support to keep sites secure, updated, monitored, and running smoothly after launch. Scope and support cadence are confirmed within each agreed service package.',
    ARRAY['maintenance', 'support', 'updates', 'security', 'technical', 'care', 'ongoing', 'monitoring', 'fix'],
    TRUE,
    7
  ),
  (
    'hosting',
    'All-Inclusive Hosting & Domain Arrangement',
    'BEE Digital Studio provides an all-inclusive hosting and domain arrangement within its agreed service packages. Specific technical allocations, renewal schedules, and package terms are shared directly by the BEE team once your project scope is reviewed.',
    ARRAY['hosting', 'domain', 'server', 'ssl', 'all-inclusive', 'included', 'package', 'deployment'],
    TRUE,
    8
  ),
  (
    'faq',
    'How Pricing & Quotations Work',
    'Every project is scoped individually based on business goals, required services, complexity, and timeline. Because there is no one-size-fits-all rate, the BEE Digital Studio team prepares a tailored quotation after understanding your requirements. I can collect your project details right here so our team can follow up accurately.',
    ARRAY['price', 'pricing', 'cost', 'quote', 'quotation', 'budget', 'estimate', 'how much', 'fee', 'rate', 'discount'],
    TRUE,
    9
  ),
  (
    'faq',
    'Project Timelines',
    'Timelines vary depending on the scope, number of services involved, content readiness, and review cadence. I cannot promise specific completion dates, but once you share your goals and preferred timeframe, the BEE team will confirm a realistic schedule in your tailored proposal.',
    ARRAY['timeline', 'deadline', 'duration', 'how long', 'launch', 'delivery', 'schedule', 'date', 'fast'],
    TRUE,
    10
  ),
  (
    'faq',
    'Working with International Clients',
    'BEE Digital Studio partners with businesses internationally, with particular focus on small and medium-sized companies seeking polished digital presence, clear communication, and dependable technical execution.',
    ARRAY['international', 'remote', 'country', 'timezone', 'global', 'worldwide', 'location', 'client'],
    TRUE,
    11
  ),
  (
    'process',
    'How to Start a Project',
    'Getting started is simple: share your business name, required service, project goals, existing website (if any), estimated budget range, and preferred timeline. Once submitted, our team reviews your brief and connects with you to discuss recommendations and next steps.',
    ARRAY['start', 'process', 'next steps', 'how it works', 'onboard', 'begin', 'contact', 'inquiry'],
    TRUE,
    12
  ),
  (
    'policy',
    'Privacy & Security Notice',
    'Please never share passwords, payment card details, or sensitive credentials in this chat. Information you choose to submit through an inquiry is used solely to understand your project and allow the BEE Digital Studio team to follow up with you.',
    ARRAY['privacy', 'data', 'security', 'password', 'payment', 'gdpr', 'confidential', 'safe'],
    TRUE,
    13
  )
ON CONFLICT DO NOTHING;
