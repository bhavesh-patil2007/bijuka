export type Language = 'en' | 'hi' | 'mr';

export const LANGUAGE_LABELS: Record<Language, { native: string; short: string; speechCode: string }> = {
  en: { native: 'English', short: 'EN', speechCode: 'en-IN' },
  hi: { native: 'हिन्दी', short: 'हिं', speechCode: 'hi-IN' },
  mr: { native: 'मराठी', short: 'म', speechCode: 'mr-IN' },
};

export interface LocalizedText {
  en: string;
  hi: string;
  mr: string;
}

export function pickText(text: LocalizedText | string, lang: Language): string {
  if (typeof text === 'string') return text;
  return text[lang] || text.en;
}

export const UI_COPY = {
  brandTagline: {
    en: 'Verified Farmer Advisory & Scheme Copilot',
    hi: 'सत्यापित किसान सलाहकार व योजना सहायक',
    mr: 'सत्यापित शेतकरी सल्लागार आणि योजना सहाय्यक',
  },
  nav: {
    copilot: { en: 'Copilot', hi: 'सहायक', mr: 'सहाय्यक' },
    eligibility: { en: 'Eligibility', hi: 'पात्रता जांच', mr: 'पात्रता तपासणी' },
    weather: { en: 'Weather', hi: 'मौसम', mr: 'हवामान' },
    cases: { en: 'Cases', hi: 'केस पैकेट', mr: 'केस पॅकेट' },
    eval: { en: 'Trust Lab', hi: 'ट्रस्ट लैब', mr: 'ट्रस्ट लॅब' },
    auth: { en: 'Sign In', hi: 'लॉग इन', mr: 'लॉग इन' },
    account: { en: 'Account', hi: 'खाता', mr: 'खाते' },
  },
  hero: {
    badge: {
      en: 'Official sources only · Abstain-first · Rules decide eligibility',
      hi: 'केवल आधिकारिक स्रोत · अस्वीकार-प्रथम · नियम पात्रता तय करते हैं',
      mr: 'केवळ अधिकृत स्रोत · प्रथम खात्री · नियमच पात्रता ठरवतात',
    },
    title: {
      en: 'Trusted farm & scheme answers you can verify.',
      hi: 'भरोसेमंद खेती और सरकारी योजनाओं के सत्यापित उत्तर।',
      mr: 'शेती आणि सरकारी योजनांची खात्रीशीर, सत्यापित उत्तरे.',
    },
    subtitle: {
      en: 'Ask in Marathi, Hindi, or English by voice or text. Every answer carries its official source and date — and uncertain cases are escalated to a KVK / CSC officer with a structured Case Packet.',
      hi: 'मराठी, हिंदी या अंग्रेजी में बोलकर या लिखकर पूछें। हर उत्तर के साथ आधिकारिक स्रोत और तारीख मिलती है — और अनिश्चित मामले केस पैकेट के साथ KVK / CSC अधिकारी को भेजे जाते हैं।',
      mr: 'मराठी, हिंदी किंवा इंग्रजीत बोलून किंवा लिहून विचारा. प्रत्येक उत्तरासोबत अधिकृत स्रोत व तारीख असते — आणि अनिश्चित प्रकरणे केस पॅकेटसह KVK / CSC अधिकाऱ्याकडे पाठवली जातात.',
    },
  },
  actions: {
    askPlaceholder: {
      en: 'Ask about PM-KISAN instalment, KCC limit, PMFBY insurance, or weather...',
      hi: 'पीएम-किसान किस्त, KCC सीमा, फसल बीमा या मौसम के बारे में पूछें...',
      mr: 'पीएम-किसान हप्ता, KCC मर्यादा, पीक विमा किंवा हवामानाबद्दल विचारा...',
    },
    send: { en: 'Verify & Ask', hi: 'सत्यापित करें', mr: 'सत्यापित करा' },
    speak: { en: 'Tap to speak', hi: 'बोलने के लिए दबाएं', mr: 'बोलण्यासाठी दाबा' },
    listening: { en: 'Listening...', hi: 'सुन रहे हैं...', mr: 'ऐकत आहोत...' },
    readAloud: { en: 'Listen', hi: 'सुनें', mr: 'ऐका' },
    stopAudio: { en: 'Stop', hi: 'रोकें', mr: 'थांबवा' },
    checkEligibility: { en: 'Check Eligibility', hi: 'पात्रता जांचें', mr: 'पात्रता तपासा' },
    documentsSteps: { en: 'Documents & Steps', hi: 'दस्तावेज़ व कदम', mr: 'कागदपत्रे व पायऱ्या' },
    talkToOfficer: { en: 'Escalate to Officer', hi: 'अधिकारी से बात करें', mr: 'अधिकाऱ्याकडे पाठवा' },
  },
  verdicts: {
    VERIFIED: {
      en: 'Verified Answer',
      hi: 'सत्यापित उत्तर',
      mr: 'सत्यापित उत्तर',
    },
    CONFLICT: {
      en: 'Conflicting Sources Detected',
      hi: 'स्रोतों में विरोधाभास पाया गया',
      mr: 'स्रोतांमध्ये विरोधाभास आढळला',
    },
    ABSTAINED: {
      en: 'Abstained — Needs Officer Review',
      hi: 'उत्तर रोका गया — अधिकारी समीक्षा आवश्यक',
      mr: 'उत्तर थांबवले — अधिकारी तपासणी आवश्यक',
    },
    ELIGIBLE: {
      en: 'Preliminarily Eligible',
      hi: 'प्रारंभिक रूप से पात्र',
      mr: 'प्राथमिकदृष्ट्या पात्र',
    },
    NOT_ELIGIBLE: {
      en: 'Not Eligible (Per Rule)',
      hi: 'अपात्र (नियमानुसार)',
      mr: 'अपात्र (नियमानुसार)',
    },
    ASK_OFFICER: {
      en: 'Ask Officer — Missing Facts',
      hi: 'अधिकारी से पूछें — अधूरी जानकारी',
      mr: 'अधिकाऱ्यांना विचारा — अपूर्ण माहिती',
    },
  },
  disclaimer: {
    en: 'Preliminary guidance only — not a final government decision. Always confirm and apply on the official portal.',
    hi: 'यह केवल प्रारंभिक मार्गदर्शन है — अंतिम सरकारी निर्णय नहीं। हमेशा आधिकारिक पोर्टल पर पुष्टि और आवेदन करें।',
    mr: 'हे केवळ प्राथमिक मार्गदर्शन आहे — अंतिम सरकारी निर्णय नाही. नेहमी अधिकृत पोर्टलवर खात्री करून अर्ज करा.',
  },
};

export const QUICK_PROMPTS: Array<{ id: string; text: LocalizedText }> = [
  {
    id: 'pm-kisan-delay',
    text: {
      en: 'Why has my PM-KISAN instalment not arrived?',
      hi: 'मेरी पीएम-किसान किस्त क्यों नहीं आई है?',
      mr: 'माझा पीएम-किसान हप्ता का आला नाही?',
    },
  },
  {
    id: 'kcc-limit',
    text: {
      en: 'What is the KCC loan limit? Is it INR 3 lakh or 5 lakh?',
      hi: 'KCC ऋण सीमा क्या है? 3 लाख रुपये या 5 लाख रुपये?',
      mr: 'KCC कर्ज मर्यादा किती आहे? 3 लाख की 5 लाख?',
    },
  },
  {
    id: 'pmfby-loss',
    text: {
      en: 'How do I report crop loss under PMFBY insurance?',
      hi: 'PMFBY फसल बीमा में नुकसान की सूचना कैसे दें?',
      mr: 'PMFBY पीक विम्यामध्ये नुकसानीची तक्रार कशी करावी?',
    },
  },
  {
    id: 'weather-pune',
    text: {
      en: 'What is the weather advisory for Pune district?',
      hi: 'पुणे जिले के लिए मौसम सलाह क्या है?',
      mr: 'पुणे जिल्ह्यासाठी हवामान सल्ला काय आहे?',
    },
  },
  {
    id: 'unknown-scheme',
    text: {
      en: 'Am I eligible for the Maharashtra solar tractor subsidy 2026?',
      hi: 'क्या मैं महाराष्ट्र सोलर ट्रैक्टर सब्सिडी 2026 के लिए पात्र हूँ?',
      mr: 'मी महाराष्ट्र सोलर ट्रॅक्टर अनुदान 2026 साठी पात्र आहे का?',
    },
  },
];
