from __future__ import annotations

from enum import Enum
from typing import Any, Literal

from pydantic import BaseModel, Field

Language = Literal["en", "hi", "mr"]
EligibilityVerdict = Literal["ELIGIBLE", "NOT_ELIGIBLE", "ASK_OFFICER"]


class ChatStatus(str, Enum):
    ANSWERED = "ANSWERED"
    STALE_WARNING = "STALE_WARNING"
    CONFLICT = "CONFLICT"
    ABSTAINED = "ABSTAINED"
    ESCALATED = "ESCALATED"


class Citation(BaseModel):
    source_id: str
    source_title: str
    publisher: str
    source_url: str
    published_date: str
    last_updated: str
    passage_text: str
    is_stale: bool = False
    condition_note: str | None = None


class ChatRequest(BaseModel):
    text: str | None = Field(default=None, max_length=1000)
    audio: str | None = Field(default=None, description="Base64 audio payload (not stored by default)")
    language: Language = "en"
    session_id: str = Field(default="default-session", min_length=1, max_length=120)
    district: str = "Pune"
    block: str = "Haveli"
    # Optional simulated ASR confidence for testing low-confidence fallback
    asr_confidence: float | None = Field(default=None, ge=0.0, le=1.0)


class ChatResponse(BaseModel):
    session_id: str
    language: Language
    intent: str
    status: ChatStatus
    answer: str
    citations: list[Citation] = Field(default_factory=list)
    document_checklist: list[dict[str, str]] = Field(default_factory=list)
    next_steps: list[dict[str, Any]] = Field(default_factory=list)
    case_packet_id: str | None = None
    audio_b64: str | None = None
    flags: dict[str, Any] = Field(default_factory=dict)
    disclaimer: str = (
        "Preliminary guidance only — not a final government decision. "
        "Always confirm on the official portal."
    )


class EligibilityStartRequest(BaseModel):
    scheme: str
    language: Language = "en"
    session_id: str = "default-session"


class EligibilityAnswerRequest(BaseModel):
    session_id: str
    scheme: str
    question_id: str
    answer: str


class EligibilityResultRequest(BaseModel):
    session_id: str
    scheme: str
    language: Language = "en"


class EligibilityResultResponse(BaseModel):
    scheme_id: str
    rule_version: str
    verdict: EligibilityVerdict
    label: str = "preliminary"
    matched_clauses: list[dict[str, Any]] = Field(default_factory=list)
    missing_facts: list[str] = Field(default_factory=list)
    documents: list[dict[str, str]] = Field(default_factory=list)
    steps: list[dict[str, Any]] = Field(default_factory=list)
    case_packet_id: str | None = None
    disclaimer: str = "Preliminary verdict only — verify with official portal or KVK/CSC officer."


class EscalateRequest(BaseModel):
    scheme: str | None = None
    answers_json: dict[str, Any] = Field(default_factory=dict)
    missing_facts_json: list[str] = Field(default_factory=list)
    reason: str = Field(..., min_length=2, max_length=500)


class EscalateResponse(BaseModel):
    id: str
    status: str = "OPEN"
    scheme: str | None
    reason: str
    message: str = "Case Packet created for KVK / CSC / helpline handoff."
