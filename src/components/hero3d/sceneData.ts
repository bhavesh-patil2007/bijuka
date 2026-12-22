import type { Language } from '@/lib/i18n';

export type SceneIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type VerifySimulation = 'pass' | 'stale' | 'conflict' | 'unsupported';

export interface SourceNodeDef {
  id: string;
  label: string;
  displayLabel?: Record<Language, string>;
  fullName: Record<Language, string>;
  sampleDate: string;
  sampleLabel: Record<Language, string>;
  note: Record<Language, string>;
  // World coordinates for Three.js text sprite (Scene 2 arc)
  worldPos: [number, number, number];
}

export const SOURCE_NODES: SourceNodeDef[] = [
  {
    id: 'pib',
    label: 'PIB',
    fullName: {
      en: 'Press Information Bureau',
      hi: 'पत्र सूचना कार्यालय (PIB)',
      mr: 'पत्र माहिती कार्यालय (PIB)',
    },
    sampleDate: '2026-03-11',
    sampleLabel: { en: 'sample', hi: 'उदाहरण', mr: 'नमुना' },
    note: {
      en: 'KCC backgrounder citation (cross-checked with RBI).',
      hi: 'KCC बैकग्राउंडर संदर्भ (RBI के साथ मिलान)।',
      mr: 'KCC पार्श्वभूमी संदर्भ (RBI सोबत पडताळणी).',
    },
    worldPos: [-4.8, 2.35, -5.2],
  },
  {
    id: 'rbi',
    label: 'RBI',
    fullName: {
      en: 'Reserve Bank of India',
      hi: 'भारतीय रिज़र्व बैंक (RBI)',
      mr: 'भारतीय रिझर्व्ह बँक (RBI)',
    },
    sampleDate: '2026-01-13',
    sampleLabel: { en: 'sample', hi: 'उदाहरण', mr: 'नमुना' },
    note: {
      en: 'Circular RBI/2025-26/193 (MISS FY 2025-26).',
      hi: 'परिपत्र RBI/2025-26/193 (MISS FY 2025-26)।',
      mr: 'परिपत्रक RBI/2025-26/193 (MISS FY 2025-26).',
    },
    worldPos: [-2.45, 3.05, -5.9],
  },
  {
    id: 'icar',
    label: 'ICAR',
    fullName: {
      en: 'Indian Council of Agricultural Research',
      hi: 'भारतीय कृषि अनुसंधान परिषद (ICAR)',
      mr: 'भारतीय कृषी संशोधन परिषद (ICAR)',
    },
    sampleDate: '2021-07-16',
    sampleLabel: { en: 'sample', hi: 'उदाहरण', mr: 'नमुना' },
    note: {
      en: 'Integrated Pest Management (IPM) crop practices.',
      hi: 'एकीकृत कीट प्रबंधन (IPM) फसल अभ्यास।',
      mr: 'एकात्मिक कीड व्यवस्थापन (IPM) पीक सल्ला.',
    },
    worldPos: [0, 3.35, -6.2],
  },
  {
    id: 'imd',
    label: 'IMD',
    fullName: {
      en: 'India Meteorological Department',
      hi: 'भारत मौसम विज्ञान विभाग (IMD)',
      mr: 'भारतीय हवामानशास्त्र विभाग (IMD)',
    },
    sampleDate: '2022-08-24',
    sampleLabel: { en: 'sample', hi: 'उदाहरण', mr: 'नमुना' },
    note: {
      en: 'District & block agromet advisory feed (planned).',
      hi: 'जिला और ब्लॉक कृषि मौसम सलाह (योजनाबद्ध)।',
      mr: 'जिल्हा व तालुका कृषी हवामान सल्ला (नियोजित).',
    },
    worldPos: [2.45, 3.05, -5.9],
  },
  {
    id: 'portals',
    label: 'Scheme portals',
    displayLabel: {
      en: 'Scheme portals',
      hi: 'योजना पोर्टल',
      mr: 'योजना पोर्टल',
    },
    fullName: {
      en: 'Official Scheme Portals',
      hi: 'आधिकारिक योजना पोर्टल',
      mr: 'अधिकृत योजना पोर्टल',
    },
    sampleDate: '2020-03-29',
    sampleLabel: { en: 'sample', hi: 'उदाहरण', mr: 'नमुना' },
    note: {
      en: 'PM-KISAN & PMFBY official operational guidelines.',
      hi: 'PM-KISAN व PMFBY आधिकारिक दिशानिर्देश।',
      mr: 'PM-KISAN व PMFBY अधिकृत मार्गदर्शक तत्त्वे.',
    },
    worldPos: [4.8, 2.35, -5.2],
  },
];

export const SCENE_CAPTIONS = {
  rail: {
    0: { code: '00', en: 'HOME', hi: 'होम', mr: 'मुखपृष्ठ' },
    1: { code: '01', en: 'SPEAK', hi: 'बोलें', mr: 'बोला' },
    2: { code: '02', en: 'RETRIEVE', hi: 'खोजें', mr: 'शोध' },
    3: { code: '03', en: 'VERIFY', hi: 'सत्यापन', mr: 'पडताळणी' },
    4: { code: '04', en: 'OUTCOME', hi: 'परिणाम', mr: 'निष्कर्ष' },
    5: { code: '05', en: 'RULES', hi: 'नियम', mr: 'नियम' },
    6: { code: '06', en: 'TARGETS', hi: 'लक्ष्य', mr: 'उद्दिष्टे' },
  },
  speak: {
    eyebrow: {
      en: 'Scene 01 · Speak',
      hi: 'दृश्य 01 · बोलें',
      mr: 'दृश्य 01 · बोला',
    },
    title: {
      en: 'Ask in your own voice and language.',
      hi: 'अपनी आवाज़ और अपनी भाषा में पूछें।',
      mr: 'तुमच्या आवाजात आणि भाषेत विचारा.',
    },
    body: {
      en: 'Speak in Marathi, Hindi, or English without reading dense menus. If voice confidence is low, Bijuka asks you to type or hands off to a KVK / CSC officer.',
      hi: 'जटिल मेनू पढ़े बिना मराठी, हिंदी या अंग्रेजी में बोलें। आवाज़ की स्पष्टता कम होने पर बिजुका लिखने का विकल्प या KVK / CSC अधिकारी की सहायता देता है।',
      mr: 'कठीण मेनू न वाचता मराठी, हिंदी किंवा इंग्रजीत बोला. आवाजाची खात्री कमी असल्यास बिजुका टाइप करण्याचा पर्याय किंवा KVK / CSC अधिकाऱ्यांची मदत देतो.',
    },
    sampleQuery: {
      en: '“Why has my PM-KISAN instalment not arrived?”',
      hi: '“मेरी पीएम-किसान किस्त क्यों नहीं आई है?”',
      mr: '“माझा पीएम-किसान हप्ता का आला नाही?”',
    },
    fallbackNote: {
      en: 'Voice input fallback: text entry or human officer handoff.',
      hi: 'वॉइस फ़ॉलबैक: टाइप करें या अधिकारी से बात करें।',
      mr: 'आवाज पर्याय: टाइप करा किंवा अधिकाऱ्यांशी बोला.',
    },
  },
  retrieve: {
    eyebrow: {
      en: 'Scene 02 · Retrieve',
      hi: 'दृश्य 02 · खोजें',
      mr: 'दृश्य 02 · शोध',
    },
    title: {
      en: 'Only curated, dated official sources.',
      hi: 'केवल सत्यापित और दिनांकित आधिकारिक स्रोत।',
      mr: 'केवळ निवडलेले, तारखेसह अधिकृत स्रोत.',
    },
    body: {
      en: 'Every query searches approved passages from PIB, RBI, ICAR, IMD, and official scheme portals — never unverified web posts. Select a source node to inspect its sample date.',
      hi: 'हर प्रश्न केवल PIB, RBI, ICAR, IMD और आधिकारिक योजना पोर्टलों से खोजा जाता है। सैंपल तिथि देखने के लिए किसी भी स्रोत पर टैप करें।',
      mr: 'प्रत्येक प्रश्न केवळ PIB, RBI, ICAR, IMD आणि अधिकृत योजना पोर्टलमधून शोधला जातो. नमुना तारीख पाहण्यासाठी कोणत्याही स्रोतावर टॅप करा.',
    },
    tooltipHint: {
      en: 'Hover or tap a source node to inspect sample date',
      hi: 'सैंपल तिथि देखने के लिए स्रोत चुनें',
      mr: 'नमुना तारीख पाहण्यासाठी स्रोत निवडा',
    },
  },
  verify: {
    eyebrow: {
      en: 'Scene 03 · Verify',
      hi: 'दृश्य 03 · सत्यापन',
      mr: 'दृश्य 03 · पडताळणी',
    },
    title: {
      en: 'Four mandatory gates before any answer is shown.',
      hi: 'हर उत्तर से पहले चार अनिवार्य जांच द्वार।',
      mr: 'प्रत्येक उत्तरापूर्वी चार अनिवार्य पडताळणी टप्पे.',
    },
    simulationBadge: {
      en: 'Illustrative simulation',
      hi: 'उदाहरण सिमुलेशन',
      mr: 'उदाहरण सिम्युलेशन',
    },
    switchLabel: {
      en: 'Simulate a problem',
      hi: 'समस्या सिमुलेट करें',
      mr: 'समस्या तपासून पहा',
    },
    modes: {
      pass: { en: 'Normal', hi: 'सामान्य', mr: 'सामान्य' },
      stale: { en: 'Stale', hi: 'पुराना', mr: 'जुना' },
      conflict: { en: 'Conflict', hi: 'विरोधाभास', mr: 'विरोधाभास' },
      unsupported: { en: 'Unsupported', hi: 'असमर्थित', mr: 'असमर्थित' },
    },
    conflictOrbs: {
      rbi: { en: 'INR 3 lakh · RBI', hi: '₹3 लाख · RBI', mr: '₹3 लाख · RBI' },
      pib: { en: 'INR 5 lakh · PIB', hi: '₹5 लाख · PIB', mr: '₹5 लाख · PIB' },
    },
    banners: {
      stale: {
        en: 'STALE · 2020-03-29 (verify latest circular)',
        hi: 'पुराना · 2020-03-29 (नवीनतम परिपत्र जांचें)',
        mr: 'जुना · 2020-03-29 (नवीनतम परिपत्रक तपासा)',
      },
      unsupported: {
        en: 'Packet dissolved — nothing passes → Case Packet',
        hi: 'पैकेट समाप्त — कुछ आगे नहीं जाता → केस पैकेट',
        mr: 'पॅकेट थांबले — काहीही पुढे जात नाही → केस पॅकेट',
      },
    },
    gates: [
      { id: 'claims', en: 'Claims backed?', hi: 'दावे प्रमाणित?', mr: 'दावे पुराव्यासह?' },
      { id: 'fresh', en: 'Source fresh?', hi: 'स्रोत नया?', mr: 'स्रोत अद्ययावत?' },
      { id: 'agree', en: 'Sources agree?', hi: 'स्रोत सहमत?', mr: 'स्रोत एकमत?' },
      { id: 'conf', en: 'Confidence OK?', hi: 'विश्वास ठीक?', mr: 'खात्री पातळी ठीक?' },
    ],
    outcomes: {
      pass: {
        en: 'All 4 gates pass — packet exits with official citation & date.',
        hi: 'सभी 4 द्वार पास — आधिकारिक संदर्भ व तिथि के साथ उत्तर निकलता है।',
        mr: 'चारही टप्पे पास — अधिकृत संदर्भ व तारखेसह उत्तर बाहेर पडते.',
      },
      stale: {
        en: 'Amber STALE tag raised at Gate 2 — user warned to verify latest circular.',
        hi: 'द्वार 2 पर पीला STALE टैग — नवीनतम परिपत्र जांचने की चेतावनी।',
        mr: 'टप्पा 2 वर पिवळा STALE टॅग — नवीनतम परिपत्रक तपासण्याचा इशारा.',
      },
      conflict: {
        en: 'Packet splits at Gate 3 into INR 3 lakh RBI and INR 5 lakh PIB orbs — BOTH shown.',
        hi: 'द्वार 3 पर पैकेट दो भागों में बंटता है: ₹3 लाख RBI और ₹5 लाख PIB — दोनों दिखाए जाते हैं।',
        mr: 'टप्पा 3 वर पॅकेट दोन भागांत विभागते: ₹3 लाख RBI आणि ₹5 लाख PIB — दोन्ही दाखवले जातात.',
      },
      unsupported: {
        en: 'Packet dissolves at Gate 1 — nothing passes. Escalated with a Case Packet.',
        hi: 'द्वार 1 पर पैकेट समाप्त — कुछ भी आगे नहीं जाता। केस पैकेट बनता है।',
        mr: 'टप्पा 1 वर पॅकेट थांबते व विरते — काहीही पुढे जात नाही. केस पॅकेट तयार होते.',
      },
    },
  },
  outcome: {
    eyebrow: {
      en: 'Scene 04 · Outcome',
      hi: 'दृश्य 04 · परिणाम',
      mr: 'दृश्य 04 · निष्कर्ष',
    },
    greenCaption: {
      en: 'Answer with citation',
      hi: 'संदर्भ सहित उत्तर',
      mr: 'संदर्भासह उत्तर',
    },
    amberCaption: {
      en: 'Unsure? A human takes over.',
      hi: 'संदेह है? एक अधिकारी मदद करेगा।',
      mr: 'खात्री नाही? एक अधिकारी मदत करतील.',
    },
    sampleAnswerSteps: {
      en: [
        'Take geotagged photos of damaged crop.',
        'Report within 72 hours via pmfby.gov.in or helpline 14447.',
      ],
      hi: [
        'क्षतिग्रस्त फसल की जियोटैग की हुई फोटो लें।',
        '72 घंटे में pmfby.gov.in या 14447 पर सूचना दें।',
      ],
      mr: [
        'नुकसान झालेल्या पिकाचे फोटो घ्या.',
        '72 तासांत pmfby.gov.in किंवा 14447 वर नोंद करा.',
      ],
    },
    docs: {
      en: ['Policy receipt', 'Aadhaar', '7/12 & sowing proof'],
      hi: ['पॉलिसी रसीद', 'आधार', '7/12 व बुवाई प्रमाण'],
      mr: ['पॉलिसी पावती', 'आधार', '7/12 व पेरणी प्रमाणपत्र'],
    },
    casePacket: {
      scheme: 'KCC (CON-001)',
      answersGiven: {
        en: 'Farmer / allied activity: Yes · KYC ready: Yes',
        hi: 'किसान गतिविधि: हाँ · KYC तैयार: हाँ',
        mr: 'शेतकरी व्यवसाय: होय · KYC तयार: होय',
      },
      missingFacts: {
        en: 'Bank confirmation for INR 3L vs INR 5L limit',
        hi: '3 लाख बनाम 5 लाख सीमा की बैंक पुष्टि',
        mr: '3 लाख विरुद्ध 5 लाख मर्यादेची बँक खात्री',
      },
      officerNode: {
        en: 'KVK / CSC Officer',
        hi: 'KVK / CSC अधिकारी',
        mr: 'KVK / CSC अधिकारी',
      },
    },
  },
  rules: {
    eyebrow: {
      en: 'Scene 05 · Policy-as-Code Rules',
      hi: 'दृश्य 05 · नियम इंजन',
      mr: 'दृश्य 05 · नियम इंजिन',
    },
    title: {
      en: 'Five questions feed a versioned YAML rule cube.',
      hi: 'पांच सरल प्रश्न YAML नियम इंजन में जाते हैं।',
      mr: 'पाच सोपे प्रश्न आवृत्तीकृत YAML नियम इंजिनकडे जातात.',
    },
    preliminaryNote: {
      en: 'Preliminary guidance only',
      hi: 'केवल प्रारंभिक मार्गदर्शन',
      mr: 'केवळ प्राथमिक मार्गदर्शन',
    },
    questions: [
      { id: 'q1', en: 'Land record?', hi: 'भूमि रिकॉर्ड?', mr: '7/12 नोंद?' },
      { id: 'q2', en: 'Notified crop?', hi: 'अधिसूचित फसल?', mr: 'अधिसूचित पीक?' },
      { id: 'q3', en: 'Exclusion check?', hi: 'अपात्रता जांच?', mr: 'अपात्रता अट?' },
      { id: 'q4', en: 'e-KYC done?', hi: 'ई-केवाईसी पूर्ण?', mr: 'ई-केवायसी पूर्ण?' },
      { id: 'q5', en: 'DBT seeded?', hi: 'DBT सक्रिय?', mr: 'DBT सुरू?' },
    ],
    verdicts: ['ELIGIBLE', 'NOT ELIGIBLE', 'ASK OFFICER'] as const,
  },
  targets: {
    eyebrow: {
      en: 'Scene 06 · Targets',
      hi: 'दृश्य 06 · लक्ष्य',
      mr: 'दृश्य 06 · उद्दिष्टे',
    },
    title: {
      en: 'Built around measurable trust targets.',
      hi: 'मापने योग्य विश्वास लक्ष्यों पर आधारित।',
      mr: 'मोजता येण्याजोग्या विश्वास उद्दिष्टांवर आधारित.',
    },
    badge: {
      en: 'Targets',
      hi: 'लक्ष्य',
      mr: 'उद्दिष्टे',
    },
    monoliths: [
      {
        value: '0',
        label: { en: 'Invented eligibility claims', hi: 'गलत पात्रता दावे', mr: 'खोटे पात्रता दावे' },
      },
      {
        value: '>= 90%',
        label: { en: 'Citation precision', hi: 'संदर्भ सटीकता', mr: 'संदर्भ अचूकता' },
      },
      {
        value: '3',
        label: { en: 'Prototype languages', hi: 'प्रोटोटाइप भाषाएं', mr: 'प्रोटोटाइप भाषा' },
      },
      {
        value: '150',
        label: { en: 'Golden test cases', hi: 'गोल्डन टेस्ट केस', mr: 'गोल्डन टेस्ट केस' },
      },
    ],
  },
};
