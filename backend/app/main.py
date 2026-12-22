"""Bijuka FastAPI Application (v1)."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .case_packets import case_store
from .config import settings
from .graph import pipeline
from .models import (
    ChatRequest,
    ChatResponse,
    ChatStatus,
    Citation,
    EligibilityAnswerRequest,
    EligibilityResultRequest,
    EligibilityResultResponse,
    EligibilityStartRequest,
    EscalateRequest,
    EscalateResponse,
)
from .rules_engine import RulesEngine

app = FastAPI(
    title="Bijuka API",
    version="0.1.0",
    description=(
        "Verified, Multilingual Farmer Advisory & Scheme-Access Copilot. "
        "Answers strictly from curated, dated official sources; YAML rules decide eligibility."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

_rules = RulesEngine()
# In-memory eligibility wizard session answers (non-PII boolean/select choices only)
_eligibility_sessions: dict[str, dict[str, Any]] = {}


@app.get("/v1/health")
def health() -> dict[str, Any]:
    rules = _rules.load_all()
    return {
        "status": "ok",
        "service": "bijuka-fastapi",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "rules_loaded": sorted(rules.keys()),
        "voice_retention_enabled": settings.voice_retention_enabled,
        "llm_provider": settings.llm_provider,
        "embedding_backend": settings.embedding_backend,
        "stale_threshold_days": settings.stale_threshold_days,
        "confidence_threshold": settings.confidence_threshold,
    }


@app.post("/v1/chat", response_model=ChatResponse)
def chat(req: ChatRequest) -> ChatResponse:
    if not (req.text and req.text.strip()) and not req.audio:
        raise HTTPException(status_code=400, detail="Provide either 'text' or 'audio'.")

    final_state = pipeline.invoke(
        {
            "session_id": req.session_id,
            "language": req.language,
            "raw_text": req.text,
            "audio_b64": req.audio,
            "asr_confidence_override": req.asr_confidence,
            "district": req.district,
            "block": req.block,
        }
    )

    citations = [Citation(**c) for c in (final_state.get("citations") or [])]
    status_val = final_state.get("status", ChatStatus.ABSTAINED.value)

    return ChatResponse(
        session_id=req.session_id,
        language=req.language,
        intent=final_state.get("intent", "scheme"),
        status=ChatStatus(status_val),
        answer=final_state.get("answer", ""),
        citations=citations,
        document_checklist=final_state.get("document_checklist") or [],
        next_steps=final_state.get("next_steps") or [],
        case_packet_id=final_state.get("case_packet_id"),
        audio_b64=final_state.get("audio_out"),
        flags=final_state.get("flags") or {},
    )


@app.post("/v1/eligibility/start")
def eligibility_start(req: EligibilityStartRequest) -> dict[str, Any]:
    rule = _rules.get_scheme(req.scheme)
    if not rule:
        # Never invent rules; return ASK_OFFICER indicator
        return {
            "scheme_id": req.scheme,
            "status": "ASK_OFFICER",
            "message": f"No YAML rule file found for '{req.scheme}'. Escalate to an officer.",
            "questions": [],
        }

    key = f"{req.session_id}:{req.scheme}"
    _eligibility_sessions[key] = {}
    return {
        "scheme_id": rule["scheme_id"],
        "rule_version": str(rule["version"]),
        "label": "preliminary",
        "questions": _rules.get_questions(req.scheme, req.language),
    }


@app.post("/v1/eligibility/answer")
def eligibility_answer(req: EligibilityAnswerRequest) -> dict[str, Any]:
    key = f"{req.session_id}:{req.scheme}"
    if key not in _eligibility_sessions:
        _eligibility_sessions[key] = {}
    _eligibility_sessions[key][req.question_id] = req.answer
    return {
        "session_id": req.session_id,
        "scheme": req.scheme,
        "recorded_count": len(_eligibility_sessions[key]),
    }


@app.post("/v1/eligibility/result", response_model=EligibilityResultResponse)
def eligibility_result(req: EligibilityResultRequest) -> EligibilityResultResponse:
    key = f"{req.session_id}:{req.scheme}"
    answers = _eligibility_sessions.get(key, {})
    res = _rules.evaluate(req.scheme, answers)

    if res.verdict == "ASK_OFFICER":
        packet = case_store.create(
            scheme=req.scheme,
            answers_json=answers,
            missing_facts_json=res.missing_facts,
            reason=f"Preliminary eligibility verdict ASK_OFFICER for {req.scheme}",
        )
        res.case_packet_id = packet["id"]

    return res


@app.get("/v1/documents/{scheme}")
def get_documents(scheme: str) -> dict[str, Any]:
    rule = _rules.get_scheme(scheme)
    if not rule:
        raise HTTPException(
            status_code=404,
            detail=f"No YAML rule file found for scheme '{scheme}'.",
        )
    return {
        "scheme_id": rule["scheme_id"],
        "rule_version": str(rule["version"]),
        "documents": rule.get("documents", []),
        "steps": rule.get("steps", []),
        "verify_notice": "Placeholder entries marked TODO_VERIFY_AGAINST_SOURCE require human verification.",
    }


@app.post("/v1/escalate", response_model=EscalateResponse, status_code=201)
def escalate(req: EscalateRequest) -> EscalateResponse:
    packet = case_store.create(
        scheme=req.scheme,
        answers_json=req.answers_json,
        missing_facts_json=req.missing_facts_json,
        reason=req.reason,
    )
    return EscalateResponse(
        id=packet["id"],
        status=packet["status"],
        scheme=packet["scheme"],
        reason=packet["reason"],
    )
