import type { Language, LocalizedText } from './i18n';

export type IntentType = 'scheme' | 'crop' | 'weather' | 'insurance';
export type GateVerdict = 'VERIFIED' | 'CONFLICT' | 'ABSTAINED';

export interface Citation {
  id: string;
  title: string;
  authority: string;
  url: string;
  lastUpdated: string;
  isStale: boolean;
  excerpt: string;
}

export interface KBItem {
  id: string;
  intent: IntentType;
  schemeId?: string;
  keywords: string[];
  title: LocalizedText;
  answer: LocalizedText;
  steps?: LocalizedText[];
  documents?: LocalizedText[];
  authority: string;
  sourceTitle: string;
  sourceUrl: string;
  lastUpdated: string;
  staleThresholdDays: number;
  conflictWith?: {
    id: string;
    label: string;
    date: string;
    claim: string;
    url: string;
    summary: LocalizedText;
  };
}

export const KB_ITEMS: KBItem[] = [
  {
    id: 'kb-pmkisan-delay',
    intent: 'scheme',
    schemeId: 'pm-kisan',
    keywords: [
      'pm-kisan', 'pm kisan', 'kisan', 'instalment', 'installment', 'payment', 'money', '2000', '6000',
      'delayed', 'not arrived', 'ekyc', 'e-kyc', 'npci', 'dbt', 'land seeding', 'किस्त', 'हप्ता', 'पीएम-किसान',
      'नहीं आई', 'आला नाही', 'ई-केवाईसी', 'खाते', 'अडकला', 'pmkisan',
    ],
    title: {
      en: 'PM-KISAN Instalment Delay — Common Verified Causes',
      hi: 'पीएम-किसान किस्त रुकने के सत्यापित कारण',
      mr: 'पीएम-किसान हप्ता न येण्याची सत्यापित कारणे',
    },
    answer: {
      en: 'If your PM-KISAN INR 2,000 instalment has not arrived, the three most common causes in the official Farmer Corner guidelines are: (1) incomplete e-KYC (OTP or biometric), (2) Land Seeding status showing "NO" in state records (7/12 / Khatauni), or (3) Aadhaar not linked/NPCI-seeded for Direct Benefit Transfer (DBT) at your bank branch.',
      hi: 'यदि आपकी पीएम-किसान की 2,000 रुपये की किस्त नहीं आई है, तो आधिकारिक दिशानिर्देशों के अनुसार तीन मुख्य कारण हो सकते हैं: (1) ई-केवाईसी (OTP या बायोमेट्रिक) अधूरी होना, (2) भूमि रिकॉर्ड (7/12 / खतौनी) में Land Seeding "NO" होना, या (3) बैंक खाते में आधार-NPCI (DBT) सीडिंग सक्रिय न होना।',
      mr: 'तुमचा पीएम-किसानचा 2,000 रुपयांचा हप्ता आला नसल्यास अधिकृत मार्गदर्शक तत्त्वांनुसार तीन मुख्य कारणे असू शकतात: (1) ई-केवायसी (OTP किंवा बायोमेट्रिक) अपूर्ण असणे, (2) भूमी अभिलेखात (7/12) Land Seeding "NO" असणे, किंवा (3) बँक खात्यात आधार-NPCI (DBT) सीडिंग सुरू नसणे.',
    },
    steps: [
      {
        en: 'Open pmkisan.gov.in -> Farmer Corner -> "Know Your Status" and check e-KYC, Land Seeding, and Aadhaar Bank Account Seeding flags.',
        hi: 'pmkisan.gov.in -> फार्मर कॉर्नर -> "Know Your Status" पर जाकर ई-केवाईसी, लैंड सीडिंग और आधार सीडिंग जांचें।',
        mr: 'pmkisan.gov.in -> फार्मर कॉर्नर -> "Know Your Status" वर ई-केवायसी, लँड सीडिंग आणि आधार सीडिंग तपासा.',
      },
      {
        en: 'If e-KYC is pending, complete OTP e-KYC online or biometric e-KYC at your nearest CSC.',
        hi: 'यदि ई-केवाईसी लंबित है, तो ऑनलाइन OTP या नजदीकी CSC से बायोमेट्रिक ई-केवाईसी कराएं।',
        mr: 'ई-केवायसी प्रलंबित असल्यास ऑनलाइन OTP किंवा जवळच्या CSC केंद्रावर बायोमेट्रिक ई-केवायसी पूर्ण करा.',
      },
      {
        en: 'If DBT/NPCI seeding is "NO", submit an Aadhaar-NPCI mapping form at your bank branch (or open an IPPB DBT account).',
        hi: 'यदि DBT/NPCI सीडिंग "NO" है, तो बैंक शाखा में आधार-NPCI मैपिंग फॉर्म जमा करें।',
        mr: 'DBT/NPCI सीडिंग "NO" असल्यास बँक शाखेत आधार-NPCI मॅपिंग अर्ज द्या.',
      },
    ],
    documents: [
      { en: 'Aadhaar Card (with active mobile)', hi: 'आधार कार्ड (सक्रिय मोबाइल के साथ)', mr: 'आधार कार्ड (सुरू मोबाईलसह)' },
      { en: '7/12 Land Record / Khatauni', hi: '7/12 उतारा / खतौनी', mr: '7/12 उतारा / खाते उतारा' },
      { en: 'Bank Passbook (IFSC + Account No.)', hi: 'बैंक पासबुक (IFSC व खाता संख्या)', mr: 'बँक पासबुक (IFSC व खाते क्र.)' },
    ],
    authority: 'Ministry of Agriculture & Farmers Welfare (MoA&FW)',
    sourceTitle: 'PM-KISAN Operational Guidelines, MoA&FW (rev.)',
    sourceUrl: 'https://pmkisan.gov.in',
    lastUpdated: '2020-03-29',
    staleThresholdDays: 365,
  },
  {
    id: 'kb-kcc-limit',
    intent: 'scheme',
    schemeId: 'kcc',
    keywords: [
      'kcc', 'kisan credit card', 'loan', 'credit', 'limit', '3 lakh', '5 lakh', '3l', '5l', 'interest',
      'subvention', 'miss', 'rbi', 'pib', 'केसीसी', 'क्रेडिट कार्ड', 'ऋण', 'कर्ज', 'मर्यादा', 'सीमा', '3 लाख', '5 लाख',
    ],
    title: {
      en: 'Kisan Credit Card (KCC) Limit — Official Conflict Flagged (CON-001)',
      hi: 'किसान क्रेडिट कार्ड (KCC) सीमा — आधिकारिक विरोधाभास चिह्नित (CON-001)',
      mr: 'किसान क्रेडिट कार्ड (KCC) मर्यादा — अधिकृत विरोधाभास नोंद (CON-001)',
    },
    answer: {
      en: 'Bijuka found two official sources citing different KCC credit limits: INR 3 lakh (RBI Circular RBI/2025-26/193 on MISS FY 2025-26, dated 13 Jan 2026) and INR 5 lakh (PIB Backgrounder, dated 11 Mar 2026). Because conditions attached to each limit are not unified in our curated KB yet, Bijuka shows both citations instead of guessing. Please confirm the applicable limit with your bank branch or a KVK officer.',
      hi: 'बिजुका को दो आधिकारिक स्रोतों में अलग-अलग KCC सीमाएं मिली हैं: 3 लाख रुपये (RBI परिपत्र RBI/2025-26/193, MISS FY 2025-26, दिनांक 13 जनवरी 2026) और 5 लाख रुपये (PIB बैकग्राउंडर, दिनांक 11 मार्च 2026)। शर्तें स्पष्ट न होने के कारण बिजुका अनुमान लगाने के बजाय दोनों स्रोत दिखाता है। कृपया अपनी बैंक शाखा या KVK अधिकारी से पुष्टि करें।',
      mr: 'बिजुकाला दोन अधिकृत स्रोतांमध्ये KCC च्या वेगवेगळ्या मर्यादा आढळल्या: 3 लाख रुपये (RBI परिपत्रक RBI/2025-26/193, 13 जानेवारी 2026) आणि 5 लाख रुपये (PIB पार्श्वभूमी टिपण, 11 मार्च 2026). अटींची स्पष्टता नसल्याने बिजुका अंदाज न बांधता दोन्ही संदर्भ दाखवतो. कृपया तुमच्या बँक शाखेत किंवा KVK अधिकाऱ्यांकडून खात्री करा.',
    },
    steps: [
      {
        en: 'Ask your bank branch whether the INR 3L interest-subvention cap (RBI/2025-26/193) or enhanced INR 5L limit applies to your crop/allied activity.',
        hi: 'अपनी बैंक शाखा से पूछें कि आपकी फसल/पशुपालन के लिए 3 लाख ब्याज छूट सीमा या 5 लाख की बढ़ी सीमा लागू होती है।',
        mr: 'तुमच्या बँक शाखेत 3 लाख व्याज सवलत मर्यादा की 5 लाख वाढीव मर्यादा लागू होते याची खात्री करा.',
      },
      {
        en: 'Carry Aadhaar, 7/12 land record (or tenancy/allied activity proof), and 2 passport photos when applying.',
        hi: 'आवेदन करते समय आधार, 7/12 भूमि रिकॉर्ड और 2 पासपोर्ट फोटो साथ रखें।',
        mr: 'अर्ज करताना आधार कार्ड, 7/12 उतारा आणि 2 पासपोर्ट फोटो सोबत ठेवा.',
      },
    ],
    documents: [
      { en: 'KCC Application Form + 2 photos', hi: 'KCC आवेदन पत्र + 2 फोटो', mr: 'KCC अर्ज + 2 फोटो' },
      { en: 'Aadhaar / Voter ID (KYC)', hi: 'आधार / वोटर आईडी (KYC)', mr: 'आधार / मतदान कार्ड (KYC)' },
      { en: '7/12 Land Record or Allied Activity Proof', hi: '7/12 रिकॉर्ड या पूरक व्यवसाय प्रमाण', mr: '7/12 उतारा किंवा पूरक व्यवसाय पुरावा' },
    ],
    authority: 'Reserve Bank of India (RBI)',
    sourceTitle: 'RBI Circular RBI/2025-26/193 (MISS FY 2025-26)',
    sourceUrl: 'https://www.rbi.org.in',
    lastUpdated: '2026-01-13',
    staleThresholdDays: 365,
    conflictWith: {
      id: 'CON-001',
      label: 'PIB Backgrounder on KCC (INR 5L)',
      date: '2026-03-11',
      claim: 'Cites enhanced KCC limit up to INR 5 lakh (conditions subject to notification).',
      url: 'https://pib.gov.in',
      summary: {
        en: 'Conflict CON-001: INR 3L (RBI Circular, 13 Jan 2026) vs INR 5L (PIB Backgrounder, 11 Mar 2026). Both official citations are shown; escalate to an officer for bank-specific eligibility.',
        hi: 'विरोधाभास CON-001: 3 लाख रु. (RBI परिपत्र, 13 जन. 2026) बनाम 5 लाख रु. (PIB, 11 मार्च 2026)। दोनों स्रोत दिखाए गए हैं।',
        mr: 'विरोधाभास CON-001: 3 लाख रु. (RBI परिपत्रक, 13 जाने. 2026) विरुद्ध 5 लाख रु. (PIB, 11 मार्च 2026). दोन्ही संदर्भ दाखवले आहेत.',
      },
    },
  },
  {
    id: 'kb-pmfby-insurance',
    intent: 'insurance',
    schemeId: 'pmfby',
    keywords: [
      'pmfby', 'insurance', 'crop loss', 'claim', 'hailstorm', 'flood', 'drought', '72 hours', '14447',
      'premium', 'kharif', 'rabi', 'बीमा', 'नुकसान', 'पीक विमा', 'फसल बीमा', 'दावा', 'हप्ता', 'तक्रार',
    ],
    title: {
      en: 'PMFBY Crop Insurance — Reporting Loss & Premium Rates',
      hi: 'PMFBY फसल बीमा — नुकसान की सूचना और प्रीमियम दरें',
      mr: 'PMFBY पीक विमा — नुकसानीची तक्रार व हप्ता दर',
    },
    answer: {
      en: 'Under PMFBY Kharif-23 Operational Guidelines, farmers pay a maximum premium of 2% for Kharif crops, 1.5% for Rabi crops, and 5% for commercial/horticultural crops. For localized calamities (hailstorm, landslide, inundation, post-harvest loss), you MUST report crop loss within 72 hours via the Crop Insurance App, pmfby.gov.in, your bank/CSC, or the toll-free Krishi Rakshak helpline 14447.',
      hi: 'PMFBY दिशानिर्देशों के अनुसार, किसान खरीफ के लिए अधिकतम 2%, रबी के लिए 1.5% और वाणिज्यिक/बागवानी फसलों के लिए 5% प्रीमियम देते हैं। ओलावृष्टि, भूस्खलन या जलभराव जैसे स्थानीय नुकसान की सूचना 72 घंटे के भीतर क्रॉप इंश्योरेंस ऐप, pmfby.gov.in, बैंक/CSC या हेल्पलाइन 14447 पर देना अनिवार्य है।',
      mr: 'PMFBY मार्गदर्शक तत्त्वांनुसार शेतकऱ्यांना खरीप पिकांसाठी कमाल 2%, रब्बीसाठी 1.5% आणि नगदी/फळपिकांसाठी 5% हप्ता भरावा लागतो. गारपीट, अतिवृष्टी किंवा काढणीनंतरच्या नुकसानीची माहिती 72 तासांच्या आत क्रॉप इन्शुरन्स अ‍ॅप, pmfby.gov.in किंवा 14447 हेल्पलाइनवर देणे आवश्यक आहे.',
    },
    steps: [
      {
        en: 'Capture geotagged photos of the damaged crop immediately (if network is weak, save locally and upload within 72 hours).',
        hi: 'क्षतिग्रस्त फसल की फोटो तुरंत लें और 72 घंटे के भीतर अपलोड करें।',
        mr: 'नुकसान झालेल्या पिकाचे फोटो लगेच काढून 72 तासांत अपलोड करा.',
      },
      {
        en: 'Call toll-free 14447 or submit intimation on the Crop Insurance App with your policy number.',
        hi: 'पॉलिसी नंबर के साथ टोल-फ्री 14447 पर कॉल करें या क्रॉप इंश्योरेंस ऐप पर सूचना दर्ज करें।',
        mr: 'पॉलिसी क्रमांकासह 14447 वर कॉल करा किंवा क्रॉप इन्शुरन्स अ‍ॅपवर नोंद करा.',
      },
    ],
    documents: [
      { en: 'PMFBY Policy / Application Receipt Number', hi: 'PMFBY पॉलिसी / रसीद संख्या', mr: 'PMFBY पॉलिसी / पावती क्रमांक' },
      { en: 'Aadhaar Card & Bank Passbook', hi: 'आधार कार्ड व बैंक पासबुक', mr: 'आधार कार्ड व बँक पासबुक' },
      { en: '7/12 Extract & Sowing Certificate', hi: '7/12 उतारा व बुवाई प्रमाणपत्र', mr: '7/12 उतारा व पीक पेरणी प्रमाणपत्र' },
    ],
    authority: 'Government of India (MoA&FW)',
    sourceTitle: 'PMFBY Kharif-23 Operational Guidelines, GoI',
    sourceUrl: 'https://pmfby.gov.in',
    lastUpdated: '2024-11-06',
    staleThresholdDays: 540,
  },
  {
    id: 'kb-icar-ipm',
    intent: 'crop',
    keywords: [
      'pest', 'insect', 'fungus', 'fertilizer', 'spray', 'disease', 'icar', 'crop', 'cotton', 'soybean',
      'wheat', 'onion', 'rice', 'paddy', 'ipm', 'कीट', 'रोग', 'खाद', 'फसल', 'पीक', 'फवारणी', 'खत', 'कापूस', 'सोयाबीन',
    ],
    title: {
      en: 'ICAR Integrated Pest Management (IPM) — Core Advisory',
      hi: 'ICAR एकीकृत कीट प्रबंधन (IPM) — मुख्य सलाह',
      mr: 'ICAR एकात्मिक कीड व्यवस्थापन (IPM) — मुख्य सल्ला',
    },
    answer: {
      en: 'ICAR recommends Integrated Pest Management (IPM) before chemical sprays: use certified resistant seeds, pheromone traps and yellow sticky traps for monitoring, conserve beneficial predators, and apply targeted sprays only when pest counts cross the Economic Threshold Level (ETL). For exact chemical dose by crop stage, consult your local Krishi Vigyan Kendra (KVK).',
      hi: 'ICAR रासायनिक छिड़काव से पहले एकीकृत कीट प्रबंधन (IPM) की सलाह देता है: प्रमाणित बीज, फेरोमोन/येलो स्टिकी ट्रैप का उपयोग करें, मित्र कीटों को बचाएं और आर्थिक क्षति स्तर (ETL) पार होने पर ही सीमित छिड़काव करें। सटीक दवा व मात्रा के लिए स्थानीय KVK से संपर्क करें।',
      mr: 'ICAR रासायनिक फवारणीपूर्वी एकात्मिक कीड व्यवस्थापनाचा (IPM) सल्ला देते: प्रमाणित बियाणे, कामगंध सापळे व पिवळे चिकट सापळे वापरा, मित्र कीटकांचे रक्षण करा आणि आर्थिक नुकसानीची पातळी (ETL) ओलांडल्यासच योग्य फवारणी करा. अचूक प्रमाणासाठी जवळच्या KVK शी संपर्क साधा.',
    },
    steps: [
      {
        en: 'Inspect 10–15 random plants per acre early morning before spraying.',
        hi: 'छिड़काव से पहले सुबह प्रति एकड़ 10–15 पौधों का निरीक्षण करें।',
        mr: 'फवारणीपूर्वी सकाळी एकरी 10–15 झाडांची पाहणी करा.',
      },
      {
        en: 'Always wear protective gear and avoid spraying during strong winds or expected rain.',
        hi: 'तेज हवा या बारिश की संभावना होने पर छिड़काव न करें और सुरक्षा उपकरण पहनें।',
        mr: 'जोरदार वारा किंवा पावसाची शक्यता असताना फवारणी टाळा.',
      },
    ],
    authority: 'ICAR / PIB (Selected Agri. Technologies)',
    sourceTitle: 'Kisan Sarathi, PIB; Selected Agri. Technologies (IPM)',
    sourceUrl: 'https://kisansarathi.nic.in',
    lastUpdated: '2021-07-16',
    staleThresholdDays: 365,
  },
];

export function classifyIntent(query: string): IntentType {
  const q = query.toLowerCase();
  if (/(weather|rain|temperature|forecast|imd|humidity|wind|advisory|मौसम|बारिश|तापमान|हवामान|पाऊस|जिल्ह्यासाठी)/.test(q)) {
    return 'weather';
  }
  if (/(pmfby|insurance|crop loss|claim|hail|flood|बीमा|विमा|नुकसान|14447)/.test(q)) {
    return 'insurance';
  }
  if (/(pest|insect|spray|fertilizer|crop|seed|ipm|icar|disease|कीट|रोग|खाद|फवारणी|खत|पिका)/.test(q)) {
    return 'crop';
  }
  return 'scheme';
}

function isSourceStale(lastUpdated: string, thresholdDays: number): boolean {
  const updated = new Date(lastUpdated).getTime();
  if (Number.isNaN(updated)) return true;
  const ageDays = (Date.now() - updated) / (1000 * 60 * 60 * 24);
  return ageDays > thresholdDays;
}

function scoreItem(item: KBItem, query: string): number {
  const q = query.toLowerCase();
  let score = 0;
  for (const kw of item.keywords) {
    if (q.includes(kw.toLowerCase())) {
      score += kw.includes(' ') || kw.length >= 5 ? 3 : 1.5;
    }
  }
  const titleWords = item.title.en.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  for (const w of titleWords) {
    if (q.includes(w)) score += 1;
  }
  return score;
}

export interface VerifierCheck {
  id: string;
  label: LocalizedText;
  passed: boolean;
  detail: string;
}

export interface PipelineResponse {
  intent: IntentType;
  verdict: GateVerdict;
  title: string;
  answer: string;
  confidence: number;
  staleWarning: boolean;
  conflictAlert: KBItem['conflictWith'] | null;
  citations: Citation[];
  steps: string[];
  documents: string[];
  schemeId?: string;
  checks: VerifierCheck[];
  weather?: {
    district: string;
    state: string;
    temperatureC: number;
    humidityPct: number;
    windKmh: number;
    precipitationMm: number;
    fetchedAt: string;
    source: string;
    advisory: string;
  };
  escalationReason?: string;
}

export function retrieveAndVerify(
  query: string,
  lang: Language,
  sourceItems: KBItem[] = KB_ITEMS
): PipelineResponse {
  const intent = classifyIntent(query);
  const ranked = sourceItems
    .map((item) => ({ item, score: scoreItem(item, query) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  const confidenceThreshold = 3.0;

  if (!best || best.score < confidenceThreshold) {
    return {
      intent,
      verdict: 'ABSTAINED',
      title:
        lang === 'mr'
          ? 'सत्यापित माहिती उपलब्ध नाही'
          : lang === 'hi'
          ? 'सत्यापित जानकारी उपलब्ध नहीं है'
          : 'No Verified Source Found',
      answer:
        lang === 'mr'
          ? 'बिजुका केवळ अधिकृत व तारखेसह सत्यापित स्रोतांमधूनच उत्तरे देतो. या प्रश्नासाठी आमच्या सध्याच्या ज्ञानकोशात (PM-KISAN, PMFBY, KCC, ICAR IPM) कोणताही पुरावा नाही. अंदाज न बांधता आम्ही उत्तर थांबवले आहे. कृपया या प्रश्नासाठी KVK / CSC अधिकाऱ्याकडे केस पॅकेट पाठवा.'
          : lang === 'hi'
          ? 'बिजुका केवल आधिकारिक और दिनांकित स्रोतों से उत्तर देता है। इस प्रश्न के लिए हमारे वर्तमान ज्ञानकोश (PM-KISAN, PMFBY, KCC, ICAR IPM) में कोई समर्थित प्रमाण नहीं मिला। अनुमान न लगाते हुए हमने उत्तर रोक दिया है। कृपया इसे KVK / CSC अधिकारी को केस पैकेट के रूप में भेजें।'
          : 'Bijuka follows an abstain-first rule: every claim must be backed by a dated, official source. No supporting passage or YAML rule was found in the current prototype knowledge base (PM-KISAN, PMFBY, KCC, ICAR IPM) for this question. Rather than guessing, we have abstained and prepared a Case Packet for a KVK / CSC officer.',
      confidence: best ? Math.min(0.45, Number((best.score / 10).toFixed(2))) : 0,
      staleWarning: false,
      conflictAlert: null,
      citations: [],
      steps: [],
      documents: [],
      escalationReason: 'Abstained: no supporting official passage or rule clause found above confidence threshold.',
      checks: [
        {
          id: 'claim_support',
          label: { en: 'Claim backed by official passage', hi: 'आधिकारिक स्रोत से प्रमाणित', mr: 'अधिकृत स्रोताचा पुरावा' },
          passed: false,
          detail: '0 matching official passages met threshold',
        },
        {
          id: 'freshness',
          label: { en: 'Source freshness verified', hi: 'स्रोत ताजगी जांच', mr: 'स्रोत अद्ययावतपणा तपासणी' },
          passed: false,
          detail: 'No source available to check date',
        },
        {
          id: 'agreement',
          label: { en: 'Cross-source agreement', hi: 'स्रोतों में सहमति', mr: 'स्रोतांमधील एकमत' },
          passed: true,
          detail: 'N/A (abstained safely)',
        },
        {
          id: 'confidence',
          label: { en: 'Confidence above threshold', hi: 'विश्वास स्तर सीमा से ऊपर', mr: 'विश्वासार्हता पातळी' },
          passed: false,
          detail: `Score ${best ? best.score.toFixed(1) : '0.0'} < ${confidenceThreshold.toFixed(1)}`,
        },
      ],
    };
  }

  const item = best.item;
  const stale = isSourceStale(item.lastUpdated, item.staleThresholdDays);
  const hasConflict = Boolean(item.conflictWith);
  const confidence = Math.min(0.96, Number((0.68 + Math.min(best.score, 9) * 0.03).toFixed(2)));

  const citations: Citation[] = [
    {
      id: item.id,
      title: item.sourceTitle,
      authority: item.authority,
      url: item.sourceUrl,
      lastUpdated: item.lastUpdated,
      isStale: stale,
      excerpt: item.answer[lang],
    },
  ];

  if (item.conflictWith) {
    citations.push({
      id: item.conflictWith.id,
      title: item.conflictWith.label,
      authority: 'Press Information Bureau (PIB)',
      url: item.conflictWith.url,
      lastUpdated: item.conflictWith.date,
      isStale: false,
      excerpt: item.conflictWith.claim,
    });
  }

  return {
    intent: item.intent,
    verdict: hasConflict ? 'CONFLICT' : 'VERIFIED',
    title: item.title[lang],
    answer: item.answer[lang],
    confidence,
    staleWarning: stale,
    conflictAlert: item.conflictWith || null,
    citations,
    steps: (item.steps || []).map((s) => s[lang]),
    documents: (item.documents || []).map((d) => d[lang]),
    schemeId: item.schemeId,
    escalationReason: hasConflict
      ? 'Conflict CON-001: Official sources disagree on KCC limit (INR 3L RBI vs INR 5L PIB).'
      : stale
      ? `Freshness alert: cited basis last updated on ${item.lastUpdated}.`
      : undefined,
    checks: [
      {
        id: 'claim_support',
        label: { en: 'Claim backed by official passage', hi: 'आधिकारिक स्रोत से प्रमाणित', mr: 'अधिकृत स्रोताचा पुरावा' },
        passed: true,
        detail: `${citations.length} official source(s) attached`,
      },
      {
        id: 'freshness',
        label: { en: 'Source freshness verified', hi: 'स्रोत ताजगी जांच', mr: 'स्रोत अद्ययावतपणा तपासणी' },
        passed: !stale,
        detail: stale ? `Stale basis: ${item.lastUpdated} (flag raised)` : `Updated ${item.lastUpdated}`,
      },
      {
        id: 'agreement',
        label: { en: 'Cross-source agreement', hi: 'स्रोतों में सहमति', mr: 'स्रोतांमधील एकमत' },
        passed: !hasConflict,
        detail: hasConflict ? 'CON-001: Both citations displayed' : 'No conflicts detected',
      },
      {
        id: 'confidence',
        label: { en: 'Confidence above threshold', hi: 'विश्वास स्तर सीमा से ऊपर', mr: 'विश्वासार्हता पातळी' },
        passed: true,
        detail: `${Math.round(confidence * 100)}% confidence`,
      },
    ],
  };
}
