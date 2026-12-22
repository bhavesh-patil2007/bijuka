/**
 * All landing-page copy lives here so it can be translated in one place.
 * Hero title/subtitle and sample-question chips are already localized in `i18n.ts`.
 */

export type AnswerStatus = 'VERIFIED' | 'STALE' | 'CONFLICT' | 'ESCALATED';

export const NAV_LINKS = [
  { href: '/copilot', key: 'copilot' },
  { href: '/eligibility', key: 'eligibility' },
  { href: '/weather', key: 'weather' },
  { href: '/cases', key: 'cases' },
  { href: '/eval', key: 'eval' },
] as const;

export const STATUS_LABELS: Record<AnswerStatus, string> = {
  VERIFIED: 'Verified',
  STALE: 'Stale source',
  CONFLICT: 'Conflict',
  ESCALATED: 'Escalated',
};

export const HERO = {
  eyebrow: 'Farmer Advisory & Scheme-Access Copilot',
  primaryCta: 'Verify & Ask',
  secondaryCta: "See how it's verified",
  inputPlaceholder: 'Ask in Marathi, Hindi or English...',
  inputLabel: 'Ask Bijuka a question',
  micLabel: 'Ask by voice',
  submitLabel: 'Verify & Ask',
  chipsLabel: 'Try a sample question',
  trustChips: ['Official sources only', 'Abstain-first', 'Rules decide eligibility'],
  phone: {
    sampleLabel: 'Sample answer',
    question: 'माझा पीएम-किसान हप्ता का आला नाही?',
    answerTitle: 'हे तपासा',
    steps: [
      'pmkisan.gov.in वर "Beneficiary Status" उघडा.',
      'e-KYC पूर्ण आहे का ते पाहा.',
      'बँक खाते आधारशी जोडलेले आहे का ते तपासा.',
    ],
    source: 'pmkisan.gov.in',
    updated: 'अद्यतन: नमुना तारीख',
    listen: 'ऐका',
    officer: 'अधिकाऱ्याशी बोला',
  },
} as const;

export const SOURCES = {
  caption: 'Answers come only from official sources.',
  marks: ['PIB', 'RBI', 'ICAR', 'IMD', 'Scheme portals'],
} as const;

export const BEFORE_AFTER = {
  eyebrow: 'Why Bijuka',
  title: 'From scattered rumours to one verified pathway.',
  before: {
    label: 'Before Bijuka',
    items: [
      'Scattered information across portals, posters and forwards',
      'Language barriers on English-only portals',
      'Confusing scheme rules and fine print',
      'Unclear which documents to carry',
      'Unverified AI answers with no source',
    ],
  },
  after: {
    label: 'With Bijuka',
    items: [
      'One verified pathway for farm and scheme questions',
      'Voice in your language: Marathi, Hindi or English',
      'Rule-based eligibility, never AI guesswork',
      'A clear document checklist for every scheme',
      'Citations on every answer, plus human escalation',
    ],
  },
} as const;

export const PIPELINE = {
  eyebrow: 'How it works',
  title: 'Every answer passes a verifier before it reaches you.',
  description:
    'Bijuka retrieves only from curated official sources, then checks each answer. If any check fails, it abstains and hands the case to a human officer.',
  steps: [
    { title: 'Speak or type', body: 'Ask in Marathi, Hindi or English, by voice or text.' },
    { title: 'Retrieve', body: 'Search only curated, dated official sources.' },
    {
      title: 'Verify',
      body: 'Four checks run on every draft answer.',
      checks: ['Claims backed?', 'Source fresh?', 'Sources agree?', 'Confidence OK?'],
    },
    { title: 'Answer or escalate', body: 'Cite the source, or route to an officer.' },
  ],
  pass: {
    label: 'PASS',
    title: 'Answer with citation',
    body: 'Plain-language steps, the official source and its last-updated date.',
  },
  fail: {
    label: 'FAIL',
    title: 'Escalate with a Case Packet',
    body: 'Scheme, answers given and missing facts, sent to a KVK / CSC officer.',
  },
} as const;

export interface DemoAnswer {
  id: string;
  tab: string;
  question: string;
  status: AnswerStatus;
  summary: string;
  steps: string[];
  citations: { source: string; claim?: string; updated: string }[];
  note?: string;
  abstain?: boolean;
}

export const DEMO = {
  eyebrow: 'Interactive demo',
  title: 'See exactly how Bijuka answers.',
  sampleBadge: 'Sample answers',
  sampleNote: 'Placeholder content for illustration. Not real scheme guidance.',
  sourceLabel: 'Source',
  updatedLabel: 'Last updated',
  askOfficer: 'Ask an officer',
  openCopilot: 'Ask this in Copilot',
  answers: [
    {
      id: 'pm-kisan-delay',
      tab: 'PM-KISAN instalment',
      question: 'Why has my PM-KISAN instalment not arrived?',
      status: 'VERIFIED',
      summary: 'Sample: common reasons are listed on the official beneficiary portal.',
      steps: [
        'Open the official portal and check your beneficiary status.',
        'Confirm your e-KYC step is marked complete.',
        'Check that your bank account is linked as the portal describes.',
      ],
      citations: [{ source: 'pmkisan.gov.in', updated: 'Sample date' }],
    },
    {
      id: 'kcc-limit',
      tab: 'KCC limit',
      question: 'Is the KCC limit INR 3 lakh or INR 5 lakh?',
      status: 'CONFLICT',
      summary: 'Two official sources state different limits. Both are shown so you can verify.',
      steps: [
        'Read both citations below.',
        'Confirm the current limit with your bank branch before applying.',
      ],
      citations: [
        { source: 'RBI', claim: 'INR 3 lakh', updated: 'Sample date' },
        { source: 'PIB', claim: 'INR 5 lakh', updated: 'Sample date' },
      ],
      note: 'Bijuka never picks a winner when official sources disagree.',
    },
    {
      id: 'pmfby-loss',
      tab: 'PMFBY crop loss',
      question: 'How do I report crop loss under PMFBY?',
      status: 'STALE',
      summary: 'Sample: the reporting steps below come from a source that is due for review.',
      steps: [
        'Note the date and extent of the crop loss.',
        'Report it through the channel listed on the official portal.',
        'Keep your policy and acknowledgement details safe.',
      ],
      citations: [{ source: 'pmfby.gov.in', updated: 'Sample date (flagged stale)' }],
      note: 'Stale sources are flagged so you know to double-check.',
    },
    {
      id: 'weather-pune',
      tab: 'Pune weather',
      question: 'What is the weather advisory for Pune district?',
      status: 'VERIFIED',
      summary: 'Sample: a timestamped agromet advisory for your district.',
      steps: [
        'Read the advisory issued for your district.',
        'Follow the crop-specific action listed in the bulletin.',
      ],
      citations: [{ source: 'IMD Agromet', updated: 'Sample timestamp' }],
    },
    {
      id: 'unknown-scheme',
      tab: 'Solar tractor subsidy',
      question: 'Am I eligible for the solar tractor subsidy?',
      status: 'ESCALATED',
      summary: 'Bijuka could not find this scheme in its official sources, so it will not guess.',
      steps: [
        'No verified source or eligibility rule exists for this question.',
        'A Case Packet can be sent to a KVK / CSC officer for review.',
      ],
      citations: [],
      abstain: true,
    },
  ] satisfies DemoAnswer[],
} as const;

export const FEATURES = {
  eyebrow: 'Inside Bijuka',
  title: 'Five tools, one trusted copilot.',
  items: [
    {
      id: 'copilot',
      href: '/copilot',
      title: 'Copilot',
      body: 'Ask by voice or text in three languages. Every answer carries its source and date.',
    },
    {
      id: 'eligibility',
      href: '/eligibility',
      title: 'Policy-as-Code Eligibility',
      body: '5 simple questions, evaluated by versioned YAML rules for PM-KISAN, PMFBY and KCC. The AI never decides.',
    },
    {
      id: 'weather',
      href: '/weather',
      title: 'Live Agromet Weather',
      body: 'Timestamped district advisories you can act on.',
    },
    {
      id: 'cases',
      href: '/cases',
      title: 'Cases',
      body: 'Uncertain cases become a structured Case Packet for a KVK / CSC officer.',
    },
    {
      id: 'trust',
      href: '/eval',
      title: 'Trust Lab',
      body: 'A golden test suite that checks Bijuka before every release.',
    },
  ],
} as const;

export const TRUST_LAB = {
  eyebrow: 'Trust Lab',
  title: 'Measured, not promised.',
  description: 'A golden test suite guards every release. These are our targets, not achieved results.',
  badge: 'Targets',
  cta: 'Open Trust Lab',
  metrics: [
    { value: 0, prefix: '', suffix: '', label: 'Invented eligibility claims' },
    { value: 90, prefix: '≥ ', suffix: '%', label: 'Citation precision' },
    { value: 3, prefix: '', suffix: '', label: 'Languages' },
    { value: 150, prefix: '', suffix: '', label: 'Question test set' },
  ],
} as const;

export const AUDIENCE = {
  eyebrow: "Who it's for",
  title: 'Built for the people at the field edge.',
  items: [
    {
      id: 'farmers',
      title: 'Farmers',
      body: 'Ask in your own language and get steps you can verify on official portals.',
    },
    {
      id: 'csc',
      title: 'CSC operators',
      body: 'Answer walk-in questions faster with cited guidance and document checklists.',
    },
    {
      id: 'kvk',
      title: 'KVK / agriculture officers',
      body: 'Receive structured Case Packets with the scheme, answers given and missing facts.',
    },
  ],
} as const;

export const CHANNELS = {
  eyebrow: 'Languages & channels',
  title: 'Meets farmers where they already are.',
  languages: [
    { code: 'EN', name: 'English', native: 'English' },
    { code: 'हिं', name: 'Hindi', native: 'हिन्दी' },
    { code: 'म', name: 'Marathi', native: 'मराठी' },
  ],
  channels: [
    { id: 'web', name: 'Web app (PWA)', status: 'Available now', live: true },
    { id: 'whatsapp', name: 'WhatsApp', status: 'Coming soon', live: false },
    { id: 'ivr', name: 'IVR phone line', status: 'Coming soon', live: false },
  ],
} as const;

export const FAQ = {
  eyebrow: 'FAQ',
  title: 'Honest answers.',
  items: [
    {
      q: 'Is this a government service?',
      a: 'No. Bijuka is a student-built prototype. It gives preliminary guidance only, not a final government decision. Always verify and apply on official portals.',
    },
    {
      q: 'Where do answers come from?',
      a: 'Only from curated official sources such as PIB, RBI, ICAR, IMD and scheme portals. Every answer shows its source and last-updated date; stale sources are flagged and conflicting sources are shown side by side.',
    },
    {
      q: 'What happens when Bijuka is unsure?',
      a: 'It abstains instead of guessing, and offers to escalate your question to a KVK / CSC officer with a structured Case Packet listing the scheme, the answers you gave and any missing facts.',
    },
  ],
} as const;

export const FINAL_CTA = {
  title: 'Ask your first verified question.',
  body: 'Voice or text, in Marathi, Hindi or English. Free to try on the web.',
  primary: 'Try Bijuka',
  secondary: 'Check eligibility',
} as const;

export const FOOTER = {
  product: 'Product',
  credit: "Bijuka - Team Ai_larpers (ID 257) - AG-07 - TechFiesta'27, SCTR's PICT Pune",
  disclaimer:
    'Preliminary guidance only - not a final government decision. Always verify and apply on official portals (pmkisan.gov.in, pmfby.gov.in, rbi.org.in).',
  officialPortals: [
    { label: 'pmkisan.gov.in', href: 'https://pmkisan.gov.in' },
    { label: 'pmfby.gov.in', href: 'https://pmfby.gov.in' },
    { label: 'rbi.org.in', href: 'https://rbi.org.in' },
  ],
} as const;
