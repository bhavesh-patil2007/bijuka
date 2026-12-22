import type { Language } from '@/lib/i18n';

export type SceneIndex = 0 | 1 | 2 | 3;
export type VerifySimulation = 'pass' | 'stale' | 'conflict' | 'unsupported';

export interface SourceNodeDef {
  id: string;
  label: string;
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
      stale: { en: 'Stale', hi: 'पुराना (Stale)', mr: 'जुना (Stale)' },
      conflict: { en: 'Conflict', hi: 'विरोधाभास', mr: 'विरोधाभास' },
      unsupported: { en: 'Unsupported', hi: 'असमर्थित', mr: 'असमर्थित' },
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
};
