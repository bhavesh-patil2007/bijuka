"""Bijuka LangGraph verified-answer pipeline.

Graph topology:
  language_layer -> intent_router -> {
      knowledge_path | eligibility_path | live_advisory_path | escalate_path
  } -> verifier -> (pass_node | fail_node)
"""
from __future__ import annotations

import re
from datetime import date, datetime
from typing import Any, TypedDict

from langgraph.graph import END, StateGraph

from .case_packets import case_store
from .config import settings
from .models import ChatStatus, Citation, Language
from .retrieval import HybridRetriever
from .rules_engine import RulesEngine
from .services import get_imd_provider, get_llm_rephraser, get_voice_provider


class PipelineState(TypedDict, total=False):
    session_id: str
    language: Language
    raw_text: str | None
    audio_b64: str | None
    asr_confidence_override: float | None
    district: str
    block: str

    canonical_text: str
    asr_low_confidence: bool
    intent: str
    detected_scheme: str | None

    passages: list[dict[str, Any]]
    eligibility_prompt: dict[str, Any] | None
    advisory: dict[str, Any] | None

    status: str
    answer: str
    citations: list[dict[str, Any]]
    document_checklist: list[dict[str, str]]
    next_steps: list[dict[str, Any]]
    case_packet_id: str | None
    audio_out: str | None
    flags: dict[str, Any]
    verifier_failed: bool
    fail_reason: str


_retriever = HybridRetriever()
_rules = RulesEngine()
_llm = get_llm_rephraser()
_voice = get_voice_provider()
_imd = get_imd_provider()


def _is_stale(date_str: str) -> bool:
    try:
        dt = datetime.strptime(date_str[:10], "%Y-%m-%d").date()
        return (date.today() - dt).days > settings.stale_threshold_days
    except Exception:
        return True


def _detect_scheme(text: str) -> str | None:
    q = text.lower()
    if any(k in q for k in ("pm-kisan", "pm kisan", "pmkisan", "पीएम-किसान", "पीएम किसान", "किस्त", "हप्ता")):
        return "pm-kisan"
    if any(k in q for k in ("pmfby", "crop insurance", "फसल बीमा", "पीक विमा", "बीमा", "विमा")):
        return "pmfby"
    if any(k in q for k in ("kcc", "kisan credit card", "केसीसी", "क्रेडिट कार्ड")):
        return "kcc"
    return None


def language_layer(state: PipelineState) -> PipelineState:
    lang: Language = state.get("language", "en")
    raw_text = (state.get("raw_text") or "").strip()
    audio_b64 = state.get("audio_b64")
    asr_override = state.get("asr_confidence_override")

    if audio_b64 and not raw_text:
        transcript, conf = _voice.asr(audio_b64, lang, asr_override)
        # Voice retention rule: never keep raw audio bytes unless explicitly enabled
        if not settings.voice_retention_enabled:
            state["audio_b64"] = None
        if conf < settings.asr_confidence_threshold or not transcript:
            return {
                "canonical_text": "",
                "asr_low_confidence": True,
                "verifier_failed": True,
                "fail_reason": (
                    "Low ASR confidence. Please type your question or tap 'Talk to an officer'."
                ),
            }
        canonical, _ = _voice.translate(transcript, lang, lang)
        return {"canonical_text": canonical, "asr_low_confidence": False}

    # Even if text is provided, honor simulated low ASR confidence when explicitly set
    if asr_override is not None and asr_override < settings.asr_confidence_threshold:
        return {
            "canonical_text": raw_text,
            "asr_low_confidence": True,
            "verifier_failed": True,
            "fail_reason": (
                "Low ASR confidence detected. Please type your question or talk to an officer."
            ),
        }

    return {"canonical_text": raw_text, "asr_low_confidence": False}


def intent_router(state: PipelineState) -> PipelineState:
    if state.get("asr_low_confidence"):
        return {"intent": "escalate"}

    q = (state.get("canonical_text") or "").lower()
    scheme = _detect_scheme(q)

    if any(k in q for k in ("talk to officer", "human officer", "escalate", "अधिकारी से बात", "अधिकाऱ्याशी बोला")):
        return {"intent": "escalate", "detected_scheme": scheme}
    if any(k in q for k in ("eligible", "eligibility", "qualify", "पात्र", "पात्रता")):
        return {"intent": "eligibility", "detected_scheme": scheme}
    if any(k in q for k in ("weather", "rain", "imd", "forecast", "मौसम", "बारिश", "हवामान", "पाऊस")):
        return {"intent": "weather", "detected_scheme": scheme}
    if any(k in q for k in ("pmfby", "insurance", "claim", "बीमा", "विमा")):
        return {"intent": "insurance", "detected_scheme": scheme or "pmfby"}
    if any(k in q for k in ("pest", "crop", "ipm", "icar", "कीट", "फसल", "पीक")):
        return {"intent": "crop", "detected_scheme": scheme}
    return {"intent": "scheme", "detected_scheme": scheme}


def _route_after_intent(state: PipelineState) -> str:
    intent = state.get("intent", "scheme")
    if intent == "escalate":
        return "escalate_path"
    if intent == "eligibility":
        return "eligibility_path"
    if intent == "weather":
        return "live_advisory_path"
    return "knowledge_path"


def knowledge_path(state: PipelineState) -> PipelineState:
    query = state.get("canonical_text") or ""
    lang: Language = state.get("language", "en")
    passages = _retriever.retrieve(query, language=lang, top_k=4)
    return {"passages": passages}


def eligibility_path(state: PipelineState) -> PipelineState:
    scheme = state.get("detected_scheme")
    lang: Language = state.get("language", "en")
    if not scheme or not _rules.get_scheme(scheme):
        return {
            "passages": [],
            "eligibility_prompt": None,
            "verifier_failed": True,
            "fail_reason": "No YAML rule file found for this scheme — abstaining (ASK_OFFICER).",
        }

    questions = _rules.get_questions(scheme, language=lang)
    rule = _rules.get_scheme(scheme) or {}
    return {
        "eligibility_prompt": {
            "scheme_id": scheme,
            "rule_version": str(rule.get("version", "")),
            "questions": questions,
        },
        "passages": [],
        "document_checklist": rule.get("documents", []),
        "next_steps": rule.get("steps", []),
    }


def live_advisory_path(state: PipelineState) -> PipelineState:
    lang: Language = state.get("language", "en")
    adv = _imd.fetch(
        district=state.get("district", "Pune"),
        block=state.get("block", "Haveli"),
        language=lang,
    )
    return {"advisory": adv, "passages": [adv]}


def escalate_path(state: PipelineState) -> PipelineState:
    return {
        "verifier_failed": True,
        "fail_reason": state.get("fail_reason") or "User requested human officer handoff.",
    }


def verifier(state: PipelineState) -> PipelineState:
    lang: Language = state.get("language", "en")

    # Already flagged to fail/escalate
    if state.get("verifier_failed"):
        return {
            "verifier_failed": True,
            "status": ChatStatus.ESCALATED.value
            if state.get("intent") == "escalate" or state.get("asr_low_confidence")
            else ChatStatus.ABSTAINED.value,
        }

    # Eligibility questions path: never let LLM emit a verdict!
    if state.get("intent") == "eligibility" and state.get("eligibility_prompt"):
        ep = state["eligibility_prompt"]
        msg = {
            "en": (
                f"To check your preliminary eligibility for {ep['scheme_id'].upper()} "
                f"(rule v{ep['rule_version']}), please answer the checklist questions using "
                "the 'Check my eligibility' button. Bijuka uses versioned YAML rules, never AI guesses."
            ),
            "hi": (
                f"{ep['scheme_id'].upper()} (नियम v{ep['rule_version']}) की प्रारंभिक पात्रता जांचने के लिए "
                "'Check my eligibility' बटन का उपयोग करें। बिजुका केवल संस्करणित YAML नियमों का उपयोग करता है।"
            ),
            "mr": (
                f"{ep['scheme_id'].upper()} (नियम v{ep['rule_version']}) ची प्राथमिक पात्रता तपासण्यासाठी "
                "'Check my eligibility' बटण वापरा. बिजुका केवळ आवृत्तीकृत YAML नियम वापरतो."
            ),
        }[lang]
        return {
            "verifier_failed": False,
            "status": ChatStatus.ANSWERED.value,
            "answer": msg,
            "citations": [
                {
                    "source_id": f"rule-{ep['scheme_id']}",
                    "source_title": f"/rules/{ep['scheme_id']}.yaml (v{ep['rule_version']})",
                    "publisher": "Bijuka Policy-as-Code Repository",
                    "source_url": f"rules/{ep['scheme_id']}.yaml",
                    "published_date": "placeholder",
                    "last_updated": "placeholder (verify: true)",
                    "passage_text": "Versioned YAML rules file (placeholder — verify against official source).",
                    "is_stale": False,
                }
            ],
            "flags": {"preliminary": True, "verify_yaml": True, "llm_used": False},
        }

    passages = state.get("passages") or []
    # Gate (a): claim-to-citation — no retrieved passage = no claim!
    if not passages:
        return {
            "verifier_failed": True,
            "status": ChatStatus.ABSTAINED.value,
            "fail_reason": "No supporting official passage retrieved from the curated KB.",
        }

    # Gate (d): confidence threshold (skip for direct mocked IMD advisory)
    if state.get("intent") != "weather":
        top_score = float(passages[0].get("score", 0.0))
        if top_score < settings.confidence_threshold:
            # Allow KCC conflict queries if matched via scheme tag or keyword
            q_low = (state.get("canonical_text") or "").lower()
            is_kcc_query = any(k in q_low for k in ("kcc", "केसीसी", "3 lakh", "5 lakh", "credit card"))
            if not (is_kcc_query and passages[0].get("conflict_group") == "CON-001"):
                return {
                    "verifier_failed": True,
                    "status": ChatStatus.ABSTAINED.value,
                    "fail_reason": (
                        f"Retrieval confidence {top_score:.2f} below threshold "
                        f"{settings.confidence_threshold:.2f}."
                    ),
                }

    # Gate (c): cross-source conflict detection (e.g., CON-001 KCC INR 3L vs INR 5L)
    # Only trigger conflict when the TOP retrieved passage belongs to a conflict group.
    top_conflict_group = passages[0].get("conflict_group")
    has_conflict = False
    selected_passages = passages[:1]
    if top_conflict_group:
        grp_passages = [p for p in passages if p.get("conflict_group") == top_conflict_group]
        distinct_sources = {p["source_id"] for p in grp_passages}
        if len(distinct_sources) >= 2:
            has_conflict = True
            seen: set[str] = set()
            selected_passages = []
            for p in grp_passages:
                if p["source_id"] not in seen:
                    seen.add(p["source_id"])
                    selected_passages.append(p)

    # Gate (b): source freshness check
    citations: list[dict[str, Any]] = []
    any_stale = False
    for p in selected_passages:
        stale = _is_stale(str(p.get("last_updated", ""))) if not p.get("mocked") else False
        if stale:
            any_stale = True
        citations.append(
            Citation(
                source_id=p["source_id"],
                source_title=p["source_title"],
                publisher=p["publisher"],
                source_url=p["source_url"],
                published_date=p["published_date"],
                last_updated=p["last_updated"],
                passage_text=p["text"] if "text" in p else p["passage_text"],
                is_stale=stale,
                condition_note=p.get("condition_note"),
            ).model_dump()
        )

    if has_conflict:
        status = ChatStatus.CONFLICT.value
    elif any_stale:
        status = ChatStatus.STALE_WARNING.value
    else:
        status = ChatStatus.ANSWERED.value

    scheme_tag = selected_passages[0].get("scheme_tag")
    rule = _rules.get_scheme(scheme_tag) if scheme_tag else None

    return {
        "verifier_failed": False,
        "status": status,
        "passages": selected_passages,
        "citations": citations,
        "document_checklist": rule.get("documents", []) if rule else [],
        "next_steps": rule.get("steps", []) if rule else [],
        "flags": {
            "stale": any_stale,
            "conflict": has_conflict,
            "mocked_imd": bool(selected_passages[0].get("mocked", False)),
            "llm_provider": settings.llm_provider,
            "voice_retained": settings.voice_retention_enabled,
        },
    }


def _route_after_verifier(state: PipelineState) -> str:
    return "fail_node" if state.get("verifier_failed") else "pass_node"


def pass_node(state: PipelineState) -> PipelineState:
    lang: Language = state.get("language", "en")
    if state.get("answer"):
        answer_text = state["answer"]
    else:
        # LLM ONLY rephrases retrieved text — never decides eligibility
        normalized = [
            {"text": p.get("text") or p.get("passage_text", "")}
            for p in (state.get("passages") or [])
        ]
        answer_text = _llm.rephrase(normalized, lang)

    if state.get("status") == ChatStatus.CONFLICT.value:
        prefix = {
            "en": "[CONFLICT DETECTED] Official sources disagree — showing both citations: ",
            "hi": "[विरोधाभास मिला] आधिकारिक स्रोतों में अंतर है — दोनों संदर्भ दिखाए जा रहे हैं: ",
            "mr": "[विरोधाभास आढळला] अधिकृत स्रोतांमध्ये तफावत आहे — दोन्ही संदर्भ दाखवले आहेत: ",
        }[lang]
        answer_text = prefix + answer_text
    elif state.get("status") == ChatStatus.STALE_WARNING.value:
        prefix = {
            "en": "[STALE SOURCE WARNING] Verify latest amendments on the official portal. ",
            "hi": "[पुराना स्रोत चेतावनी] कृपया आधिकारिक पोर्टल पर नवीनतम संशोधन जांचें। ",
            "mr": "[जुना स्रोत इशारा] कृपया अधिकृत पोर्टलवर नवीनतम बदल तपासा. ",
        }[lang]
        answer_text = prefix + answer_text

    audio_out = _voice.tts(answer_text, lang)
    return {"answer": answer_text, "audio_out": audio_out}


def fail_node(state: PipelineState) -> PipelineState:
    lang: Language = state.get("language", "en")
    reason = state.get("fail_reason") or "Verifier gate failed."
    packet = case_store.create(
        scheme=state.get("detected_scheme"),
        answers_json={"intent": state.get("intent"), "language": lang},
        missing_facts_json=[reason],
        reason=reason,
    )
    msg = {
        "en": (
            f"Bijuka cannot answer safely without a verified source ({reason}). "
            f"Case Packet {packet['id']} has been created for a KVK / CSC officer."
        ),
        "hi": (
            f"सत्यापित स्रोत के बिना बिजुका अनुमान नहीं लगाएगा ({reason})। "
            f"KVK / CSC अधिकारी के लिए केस पैकेट {packet['id']} बना दिया गया है।"
        ),
        "mr": (
            f"सत्यापित स्रोताशिवाय बिजुका अंदाज बांधणार नाही ({reason}). "
            f"KVK / CSC अधिकाऱ्यांसाठी केस पॅकेट {packet['id']} तयार केले आहे."
        ),
    }[lang]
    return {
        "answer": msg,
        "citations": [],
        "case_packet_id": packet["id"],
        "status": state.get("status") or ChatStatus.ABSTAINED.value,
        "flags": {"escalated": True, "reason": reason},
    }


def build_pipeline():
    g = StateGraph(PipelineState)
    g.add_node("language_layer", language_layer)
    g.add_node("intent_router", intent_router)
    g.add_node("knowledge_path", knowledge_path)
    g.add_node("eligibility_path", eligibility_path)
    g.add_node("live_advisory_path", live_advisory_path)
    g.add_node("escalate_path", escalate_path)
    g.add_node("verifier", verifier)
    g.add_node("pass_node", pass_node)
    g.add_node("fail_node", fail_node)

    g.set_entry_point("language_layer")
    g.add_edge("language_layer", "intent_router")
    g.add_conditional_edges(
        "intent_router",
        _route_after_intent,
        {
            "knowledge_path": "knowledge_path",
            "eligibility_path": "eligibility_path",
            "live_advisory_path": "live_advisory_path",
            "escalate_path": "escalate_path",
        },
    )
    g.add_edge("knowledge_path", "verifier")
    g.add_edge("eligibility_path", "verifier")
    g.add_edge("live_advisory_path", "verifier")
    g.add_edge("escalate_path", "verifier")
    g.add_conditional_edges(
        "verifier",
        _route_after_verifier,
        {
            "pass_node": "pass_node",
            "fail_node": "fail_node",
        },
    )
    g.add_edge("pass_node", END)
    g.add_edge("fail_node", END)
    return g.compile()


pipeline = build_pipeline()
