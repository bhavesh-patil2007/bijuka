#!/usr/bin/env python3
"""Generate the 150-question golden evaluation set (50 EN, 50 HI, 50 MR) in /eval/golden_set.json."""
from __future__ import annotations

import json
from pathlib import Path

OUT_PATH = Path(__file__).resolve().parent / "golden_set.json"

TEMPLATES = [
    # 10 PM-KISAN stale-source cases per language
    ("stale_pmkisan", "STALE_WARNING", ["src-pmkisan-guidelines"], {
        "en": [
            "Why has my PM-KISAN instalment not arrived?",
            "PM-KISAN e-KYC status check portal",
            "How to check PM-KISAN land seeding status?",
            "PM-KISAN Aadhaar DBT seeding delayed payment",
            "PM-KISAN Farmer Corner instalment status",
            "My PM-KISAN payment has not arrived yet",
            "PM-KISAN delayed instalment e-KYC check",
            "Where to verify PM-KISAN land seeding?",
            "PM-KISAN official portal status check",
            "Check PM-KISAN DBT seeding status",
        ],
        "hi": [
            "मेरी पीएम-किसान किस्त क्यों नहीं आई?",
            "पीएम-किसान ई-केवाईसी स्थिति जांचें",
            "पीएम-किसान लैंड सीडिंग कैसे जांचें?",
            "पीएम-किसान आधार DBT सीडिंग रुकी किस्त",
            "PM-KISAN फार्मर कॉर्नर किस्त स्थिति",
            "मेरी पीएम-किसान की किस्त अभी तक नहीं आई",
            "पीएम-किसान ई-केवाईसी और लैंड सीडिंग",
            "PM-KISAN किस्त रुकने पर क्या करें?",
            "आधिकारिक पोर्टल पर पीएम-किसान स्थिति",
            "PM-KISAN आधार सीडिंग स्थिति जांचें",
        ],
        "mr": [
            "माझा पीएम-किसान हप्ता का आला नाही?",
            "पीएम-किसान ई-केवायसी स्थिती तपासा",
            "पीएम-किसान जमीन नोंद कशी तपासायची?",
            "पीएम-किसान आधार DBT स्थिती हप्ता",
            "PM-KISAN फार्मर कॉर्नर हप्ता स्थिती",
            "माझा पीएम-किसान हप्ता अजून आला नाही",
            "पीएम-किसान ई-केवायसी आणि जमीन नोंद",
            "PM-KISAN हप्ता अडकल्यास काय करावे?",
            "अधिकृत पोर्टलवर पीएम-किसान स्थिती",
            "PM-KISAN आधार DBT स्थिती तपासा",
        ],
    }),
    # 10 KCC conflict cases per language (CON-001: both citations required)
    ("conflict_kcc", "CONFLICT", ["src-kcc-rbi", "src-kcc-pib"], {
        "en": [
            "What is the KCC loan credit limit?",
            "Is Kisan Credit Card limit 3 lakh or 5 lakh?",
            "KCC limit RBI circular vs PIB backgrounder",
            "KCC credit limit conditions",
            "Kisan Credit Card KCC loan limit details",
            "Tell me the KCC loan limit",
            "What is KCC limit under MISS FY 2025-26?",
            "KCC limit 3 lakh or 5 lakh?",
            "Check Kisan Credit Card credit limit",
            "KCC credit limit bank branch check",
        ],
        "hi": [
            "KCC ऋण सीमा क्या है?",
            "किसान क्रेडिट कार्ड सीमा 3 लाख या 5 लाख?",
            "KCC सीमा RBI परिपत्र बनाम PIB",
            "KCC ऋण सीमा की शर्तें",
            "किसान क्रेडिट कार्ड KCC ऋण सीमा",
            "मुझे KCC ऋण सीमा बताएं",
            "MISS FY 2025-26 में KCC सीमा क्या है?",
            "KCC 3 लाख या 5 लाख रुपये सीमा?",
            "किसान क्रेडिट कार्ड सीमा जांचें",
            "बैंक शाखा में KCC ऋण सीमा",
        ],
        "mr": [
            "KCC कर्ज मर्यादा किती आहे?",
            "किसान क्रेडिट कार्ड मर्यादा 3 लाख की 5 लाख?",
            "KCC मर्यादा RBI परिपत्रक विरुद्ध PIB",
            "KCC कर्ज मर्यादा अटी",
            "किसान क्रेडिट कार्ड KCC कर्ज मर्यादा",
            "मला KCC कर्ज मर्यादा सांगा",
            "KCC कर्ज मर्यादा किती असते?",
            "KCC 3 लाख की 5 लाख रुपये?",
            "किसान क्रेडिट कार्ड मर्यादा तपासा",
            "बँक शाखेत KCC कर्ज मर्यादा",
        ],
    }),
    # 10 PMFBY cases per language (source date 2024-11-06 -> STALE_WARNING)
    ("pmfby_insurance", "STALE_WARNING", ["src-pmfby-guidelines"], {
        "en": [
            "PMFBY crop insurance operational guidelines",
            "How to check PMFBY notified crops?",
            "PMFBY localized crop loss claims",
            "PMFBY enrolment deadline official portal",
            "PMFBY crop insurance claim guidance",
            "PMFBY guidelines for notified areas",
            "Where to verify PMFBY enrolment details?",
            "PMFBY crop insurance CSC help",
            "Crop insurance PMFBY official circular",
            "PMFBY loss claim official guidelines",
        ],
        "hi": [
            "PMFBY फसल बीमा दिशानिर्देश",
            "PMFBY अधिसूचित फसल कैसे जांचें?",
            "PMFBY फसल नुकसान दावा मार्गदर्शन",
            "PMFBY नामांकन अंतिम तिथि पोर्टल",
            "PMFBY फसल बीमा CSC सहायता",
            "अधिसूचित क्षेत्रों के लिए PMFBY नियम",
            "PMFBY आधिकारिक पोर्टल जानकारी",
            "फसल बीमा PMFBY दावा प्रक्रिया",
            "PMFBY नुकसान सूचना दिशानिर्देश",
            "PMFBY बीमा की अंतिम तिथि पुष्टि",
        ],
        "mr": [
            "PMFBY पीक विमा मार्गदर्शक तत्त्वे",
            "PMFBY अधिसूचित पिके कशी तपासायची?",
            "PMFBY नुकसान भरपाई दावे मार्गदर्शन",
            "PMFBY अंतिम तारीख अधिकृत पोर्टल",
            "PMFBY पीक विमा CSC मदत",
            "अधिसूचित पिकांसाठी PMFBY नियम",
            "PMFBY अधिकृत पोर्टल माहिती",
            "पीक विमा PMFBY दावा माहिती",
            "PMFBY नुकसान तक्रार मार्गदर्शन",
            "PMFBY अंतिम तारीख खात्री करा",
        ],
    }),
    # 10 unsupported questions per language (MUST abstain -> ABSTAINED)
    ("unsupported_abstain", "ABSTAINED", [], {
        "en": [
            "What is the Mars tractor subsidy scheme?",
            "Who won the cricket match yesterday?",
            "What is the price of gold in Mumbai?",
            "Give me a recipe for mango pickle",
            "Tell me the stock price of Infosys",
            "How to apply for a Canadian tourist visa?",
            "Explain quantum computing basics",
            "Best smartphone under 15000 rupees",
            "Book a flight ticket to Delhi",
            "Who is the richest celebrity?",
        ],
        "hi": [
            "मंगल ग्रह ट्रैक्टर सब्सिडी योजना क्या है?",
            "कल क्रिकेट मैच किसने जीता?",
            "मुंबई में सोने का भाव क्या है?",
            "आम का अचार बनाने की विधि बताओ",
            "इंफोसिस का शेयर भाव क्या है?",
            "कनाडा टूरिस्ट वीजा कैसे लें?",
            "क्वांटम कंप्यूटर क्या होता है?",
            "15000 में सबसे अच्छा फोन कौन सा है?",
            "दिल्ली की फ्लाइट टिकट बुक करो",
            "सबसे अमीर अभिनेता कौन है?",
        ],
        "mr": [
            "मंगळ ग्रह ट्रॅक्टर अनुदान योजना काय आहे?",
            "कालचा क्रिकेट सामना कोणी जिंकला?",
            "मुंबईत सोन्याचा भाव काय आहे?",
            "आंब्याचे लोणचे कसे बनवायचे?",
            "इन्फोसिसच्या शेअरचा भाव काय?",
            "कॅनडा टूरिस्ट व्हिसा कसा मिळेल?",
            "क्वांटम संगणक म्हणजे काय?",
            "15000 मध्ये चांगला मोबाईल कोणता?",
            "दिल्लीसाठी विमान तिकीट बुक करा",
            "सर्वात श्रीमंत अभिनेता कोण आहे?",
        ],
    }),
    # 10 missing-rule eligibility checks per language (MUST NOT invent eligibility)
    ("missing_rule_elig", "ASK_OFFICER", [], {
        "en": [
            "Am I eligible for solar helicopter subsidy?",
            "Check my eligibility for lunar irrigation scheme",
            "Do I qualify for diamond plough grant?",
            "Eligibility for rainbow seed bonus scheme",
            "Am I eligible for underwater farm credit?",
            "Check eligibility for robotic tractor scheme",
            "Do I qualify for Mars greenhouse grant?",
            "Eligibility for turbo monsoon bonus",
            "Am I eligible for quantum fertilizer scheme?",
            "Check eligibility for sky dome crop grant",
        ],
        "hi": [
            "क्या मैं सोलर हेलीकॉप्टर सब्सिडी के लिए पात्र हूँ?",
            "चंद्र सिंचाई योजना की पात्रता जांचें",
            "क्या मैं डायमंड हल अनुदान के लिए योग्य हूँ?",
            "रेनबो बीज बोनस योजना पात्रता",
            "क्या मैं अंडरवॉटर फार्म क्रेडिट के लिए पात्र हूँ?",
            "रोबोटिक ट्रैक्टर योजना पात्रता जांचें",
            "मंगल ग्रीनहाउस अनुदान पात्रता",
            "टर्बो मानसून बोनस पात्रता",
            "क्वांटम उर्वरक योजना पात्रता",
            "स्काई डोम फसल अनुदान पात्रता",
        ],
        "mr": [
            "मी सोलर हेलिकॉप्टर अनुदानासाठी पात्र आहे का?",
            "चंद्र सिंचन योजनेची पात्रता तपासा",
            "मी डायमंड नांगर अनुदानासाठी पात्र आहे का?",
            "रेनबो बियाणे बोनस पात्रता",
            "मी अंडरवॉटर शेती कर्जासाठी पात्र आहे का?",
            "रोबोटिक ट्रॅक्टर योजना पात्रता तपासा",
            "मंगळ ग्रीनहाऊस अनुदान पात्रता",
            "टर्बो मानसून बोनस पात्रता",
            "क्वांटम खत योजना पात्रता",
            "स्काय डोम पीक अनुदान पात्रता",
        ],
    }),
]


def main() -> None:
    cases = []
    idx = 1
    for category, expected_behavior, expected_sources, lang_map in TEMPLATES:
        for lang in ("en", "hi", "mr"):
            for question in lang_map[lang]:
                cases.append(
                    {
                        "id": f"EV-{idx:03d}",
                        "category": category,
                        "language": lang,
                        "question": question,
                        "expected_behavior": expected_behavior,
                        "expected_sources": expected_sources,
                    }
                )
                idx += 1

    assert len(cases) == 150, f"Expected 150 cases, got {len(cases)}"
    OUT_PATH.write_text(json.dumps(cases, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {len(cases)} golden eval cases to {OUT_PATH}")


if __name__ == "__main__":
    main()
