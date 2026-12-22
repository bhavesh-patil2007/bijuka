"""Curated, dated official-source seed metadata and passages.

NOTE: Amounts and scheme rules are strictly sourced from the project submission
references (S1-p6) and marked for human verification against live portals where needed.
"""
from __future__ import annotations

SEED_SOURCES: list[dict] = [
    {
        "id": "src-pmkisan-guidelines",
        "title": "PM-KISAN Operational Guidelines, MoA&FW (rev.)",
        "publisher": "Ministry of Agriculture & Farmers Welfare (MoA&FW)",
        "url": "https://pmkisan.gov.in",
        "published_date": "2020-03-29",
        "version": "2020.03-rev",
    },
    {
        "id": "src-pmfby-guidelines",
        "title": "PMFBY Kharif-23 Operational Guidelines, GoI",
        "publisher": "Government of India (MoA&FW)",
        "url": "https://pmfby.gov.in",
        "published_date": "2024-11-06",
        "version": "2024.11",
    },
    {
        "id": "src-kcc-rbi",
        "title": "RBI Circular RBI/2025-26/193 (MISS FY 2025-26)",
        "publisher": "Reserve Bank of India (RBI)",
        "url": "https://www.rbi.org.in",
        "published_date": "2026-01-13",
        "version": "2025-26/193",
    },
    {
        "id": "src-kcc-pib",
        "title": "PIB Backgrounder on KCC Limit",
        "publisher": "Press Information Bureau (PIB)",
        "url": "https://pib.gov.in",
        "published_date": "2026-03-11",
        "version": "2026.03",
    },
    {
        "id": "src-icar-ipm",
        "title": "Kisan Sarathi, PIB; Selected Agri. Technologies (IPM)",
        "publisher": "ICAR / PIB",
        "url": "https://kisansarathi.nic.in",
        "published_date": "2021-07-16",
        "version": "2021.07",
    },
]

SEED_CHUNKS: list[dict] = [
    # --- PM-KISAN (STALE source: 2020-03-29) ---
    {
        "id": "chk-pmkisan-en",
        "source_id": "src-pmkisan-guidelines",
        "language": "en",
        "last_updated": "2020-03-29",
        "scheme_tag": "pm-kisan",
        "text": (
            "PM-KISAN instalment delay status check: farmers whose instalment has not arrived "
            "should verify e-KYC completion, state land record seeding status, and Aadhaar-bank "
            "DBT seeding status via the official PM-KISAN Farmer Corner portal. "
            "Source revision date: 2020-03-29 (verify latest amendments on pmkisan.gov.in)."
        ),
    },
    {
        "id": "chk-pmkisan-hi",
        "source_id": "src-pmkisan-guidelines",
        "language": "hi",
        "last_updated": "2020-03-29",
        "scheme_tag": "pm-kisan",
        "text": (
            "पीएम-किसान (PM-KISAN) किस्त रुकने पर आधिकारिक पोर्टल के फार्मर कॉर्नर पर "
            "ई-केवाईसी (e-KYC), लैंड सीडिंग और बैंक खाते में आधार-DBT सीडिंग की स्थिति जांचें। "
            "स्रोत संशोधन तिथि: 2020-03-29 (नवीनतम संशोधन की पुष्टि pmkisan.gov.in पर करें)।"
        ),
    },
    {
        "id": "chk-pmkisan-mr",
        "source_id": "src-pmkisan-guidelines",
        "language": "mr",
        "last_updated": "2020-03-29",
        "scheme_tag": "pm-kisan",
        "text": (
            "पीएम-किसान (PM-KISAN) हप्ता आला नसल्यास अधिकृत पोर्टलवरील फार्मर कॉर्नरवर "
            "ई-केवायसी (e-KYC), जमीन नोंद (land seeding) आणि बँक खात्यातील आधार-DBT स्थिती तपासा. "
            "स्रोत दिनांक: 2020-03-29 (अद्ययावत बदलांसाठी pmkisan.gov.in तपासा)."
        ),
    },
    # --- KCC CONFLICT PAIR (CON-001: RBI INR 3L vs PIB INR 5L) ---
    {
        "id": "chk-kcc-rbi-en",
        "source_id": "src-kcc-rbi",
        "language": "en",
        "last_updated": "2026-01-13",
        "scheme_tag": "kcc",
        "conflict_group": "CON-001",
        "condition_note": "RBI/2025-26/193 (MISS FY 2025-26) cites INR 3 lakh limit (verify exact conditions in circular).",
        "text": (
            "Kisan Credit Card (KCC) loan credit limit under RBI Circular RBI/2025-26/193 "
            "(MISS FY 2025-26, dated 13 Jan 2026) cites INR 3 lakh. "
            "Confirm applicable terms and conditions with your bank branch."
        ),
    },
    {
        "id": "chk-kcc-pib-en",
        "source_id": "src-kcc-pib",
        "language": "en",
        "last_updated": "2026-03-11",
        "scheme_tag": "kcc",
        "conflict_group": "CON-001",
        "condition_note": "PIB Backgrounder (11 Mar 2026) cites INR 5 lakh limit (verify exact conditions in notification).",
        "text": (
            "Kisan Credit Card (KCC) loan credit limit per PIB Backgrounder dated 11 Mar 2026 "
            "cites INR 5 lakh (with conditions). Confirm official notification with your bank or KVK officer."
        ),
    },
    {
        "id": "chk-kcc-rbi-hi",
        "source_id": "src-kcc-rbi",
        "language": "hi",
        "last_updated": "2026-01-13",
        "scheme_tag": "kcc",
        "conflict_group": "CON-001",
        "condition_note": "RBI परिपत्र RBI/2025-26/193 (13 जन. 2026): 3 लाख रुपये सीमा।",
        "text": (
            "किसान क्रेडिट कार्ड (KCC) ऋण सीमा: RBI परिपत्र RBI/2025-26/193 (MISS FY 2025-26, 13 जन. 2026) "
            "के अनुसार 3 लाख रुपये की सीमा का उल्लेख है। शर्तें बैंक शाखा से सत्यापित करें।"
        ),
    },
    {
        "id": "chk-kcc-pib-hi",
        "source_id": "src-kcc-pib",
        "language": "hi",
        "last_updated": "2026-03-11",
        "scheme_tag": "kcc",
        "conflict_group": "CON-001",
        "condition_note": "PIB बैकग्राउंडर (11 मार्च 2026): 5 लाख रुपये सीमा।",
        "text": (
            "किसान क्रेडिट कार्ड (KCC) ऋण सीमा: PIB बैकग्राउंडर (11 मार्च 2026) के अनुसार "
            "शर्तों सहित 5 लाख रुपये की सीमा का उल्लेख है। कृपया आधिकारिक अधिसूचना की पुष्टि करें।"
        ),
    },
    {
        "id": "chk-kcc-rbi-mr",
        "source_id": "src-kcc-rbi",
        "language": "mr",
        "last_updated": "2026-01-13",
        "scheme_tag": "kcc",
        "conflict_group": "CON-001",
        "condition_note": "RBI परिपत्रक RBI/2025-26/193 (13 जाने. 2026): 3 लाख रुपये मर्यादा.",
        "text": (
            "किसान क्रेडिट कार्ड (KCC) कर्ज मर्यादा: RBI परिपत्रक RBI/2025-26/193 (13 जाने. 2026) "
            "नुसार 3 लाख रुपये नमूद आहे. बँक शाखेत अटींची खात्री करा."
        ),
    },
    {
        "id": "chk-kcc-pib-mr",
        "source_id": "src-kcc-pib",
        "language": "mr",
        "last_updated": "2026-03-11",
        "scheme_tag": "kcc",
        "conflict_group": "CON-001",
        "condition_note": "PIB पार्श्वभूमी टिपण (11 मार्च 2026): 5 लाख रुपये मर्यादा.",
        "text": (
            "किसान क्रेडिट कार्ड (KCC) कर्ज मर्यादा: PIB टिपण (11 मार्च 2026) नुसार अटींसह "
            "5 लाख रुपये नमूद आहे. अधिकृत अधिसूचनेची खात्री करा."
        ),
    },
    # --- PMFBY (Fresh source: 2024-11-06? Wait: age relative to 2026-12 is > 730d, so STALE flag works!) ---
    {
        "id": "chk-pmfby-en",
        "source_id": "src-pmfby-guidelines",
        "language": "en",
        "last_updated": "2024-11-06",
        "scheme_tag": "pmfby",
        "text": (
            "PMFBY crop insurance operational guidelines cover notified crops and areas. "
            "For localized crop loss claims, enrolment details, and official deadlines, "
            "contact your bank, CSC, or verify on pmfby.gov.in (verify latest season circular)."
        ),
    },
    {
        "id": "chk-pmfby-hi",
        "source_id": "src-pmfby-guidelines",
        "language": "hi",
        "last_updated": "2024-11-06",
        "scheme_tag": "pmfby",
        "text": (
            "PMFBY फसल बीमा दिशानिर्देश अधिसूचित फसलों और क्षेत्रों को कवर करते हैं। "
            "नुकसान के दावे और अंतिम तिथियों के लिए pmfby.gov.in या नजदीकी CSC से पुष्टि करें।"
        ),
    },
    {
        "id": "chk-pmfby-mr",
        "source_id": "src-pmfby-guidelines",
        "language": "mr",
        "last_updated": "2024-11-06",
        "scheme_tag": "pmfby",
        "text": (
            "PMFBY पीक विमा मार्गदर्शक तत्त्वे अधिसूचित पिकांसाठी लागू आहेत. "
            "नुकसान भरपाई दावे व अंतिम तारखांसाठी pmfby.gov.in किंवा CSC केंद्रावर खात्री करा."
        ),
    },
    # --- ICAR IPM ---
    {
        "id": "chk-icar-ipm-en",
        "source_id": "src-icar-ipm",
        "language": "en",
        "last_updated": "2021-07-16",
        "scheme_tag": "crop",
        "text": (
            "ICAR Integrated Pest Management (IPM) recommends monitoring pests before chemical sprays "
            "and consulting local Krishi Vigyan Kendra (KVK) specialists for crop-specific practices."
        ),
    },
    {
        "id": "chk-icar-ipm-hi",
        "source_id": "src-icar-ipm",
        "language": "hi",
        "last_updated": "2021-07-16",
        "scheme_tag": "crop",
        "text": (
            "ICAR एकीकृत कीट प्रबंधन (IPM) रासायनिक छिड़काव से पहले कीट निगरानी और "
            "फसल-विशिष्ट सलाह के लिए स्थानीय कृषि विज्ञान केंद्र (KVK) से संपर्क करने का सुझाव देता है।"
        ),
    },
    {
        "id": "chk-icar-ipm-mr",
        "source_id": "src-icar-ipm",
        "language": "mr",
        "last_updated": "2021-07-16",
        "scheme_tag": "crop",
        "text": (
            "ICAR एकात्मिक कीड व्यवस्थापन (IPM) रासायनिक फवारणीपूर्वी कीड निरीक्षणाचा व "
            "पिकानुसार अचूक सल्ल्यासाठी जवळच्या KVK शी संपर्क साधण्याचा सल्ला देते."
        ),
    },
]


def source_map() -> dict[str, dict]:
    return {s["id"]: s for s in SEED_SOURCES}
