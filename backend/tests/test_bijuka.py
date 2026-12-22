"""Unit & API tests for Bijuka FastAPI + LangGraph backend."""
from __future__ import annotations

import sys
from pathlib import Path

from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / "backend"))

from app.case_packets import sanitize_pii  # noqa: E402
from app.main import app  # noqa: E402
from app.rules_engine import RulesEngine  # noqa: E402
from app.services import IVRChannelAdapter, WhatsAppChannelAdapter  # noqa: E402

client = TestClient(app)


def test_health_endpoint():
    r = client.get("/v1/health")
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "ok"
    assert set(data["rules_loaded"]) >= {"pm-kisan", "pmfby", "kcc"}
    assert data["voice_retention_enabled"] is False


def test_chat_pmkisan_stale_warning():
    r = client.post("/v1/chat", json={"text": "Why has my PM-KISAN instalment not arrived?", "language": "en", "session_id": "t1"})
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "STALE_WARNING"
    assert len(data["citations"]) >= 1
    assert data["citations"][0]["is_stale"] is True


def test_chat_kcc_conflict_shows_both_citations():
    r = client.post("/v1/chat", json={"text": "Is KCC loan limit 3 lakh or 5 lakh?", "language": "en", "session_id": "t2"})
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "CONFLICT"
    source_ids = {c["source_id"] for c in data["citations"]}
    assert {"src-kcc-rbi", "src-kcc-pib"}.issubset(source_ids)


def test_chat_unsupported_abstains_and_creates_case_packet():
    r = client.post("/v1/chat", json={"text": "Tell me the price of gold in Mumbai", "language": "en", "session_id": "t3"})
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "ABSTAINED"
    assert data["citations"] == []
    assert data["case_packet_id"] is not None


def test_chat_low_asr_confidence_escalates():
    r = client.post(
        "/v1/chat",
        json={"text": "PM-KISAN", "language": "mr", "session_id": "t4", "asr_confidence": 0.2},
    )
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "ESCALATED"
    assert data["case_packet_id"] is not None


def test_chat_weather_uses_mocked_imd_interface():
    r = client.post("/v1/chat", json={"text": "What is the weather advisory for Pune?", "language": "en", "session_id": "t5"})
    assert r.status_code == 200
    data = r.json()
    assert data["intent"] == "weather"
    assert data["flags"].get("mocked_imd") is True
    assert len(data["citations"]) == 1


def test_eligibility_missing_rule_returns_ask_officer():
    engine = RulesEngine()
    res = engine.evaluate("nonexistent-scheme", {})
    assert res.verdict == "ASK_OFFICER"
    assert res.label == "preliminary"


def test_eligibility_flow_preliminary_label():
    s = client.post("/v1/eligibility/start", json={"scheme": "pm-kisan", "language": "en", "session_id": "e1"})
    assert s.status_code == 200
    assert s.json()["label"] == "preliminary"
    for qid, ans in [
        ("has_land_record", "yes"),
        ("exclusion_flag", "yes"),
        ("ekyc_status", "yes"),
        ("bank_dbt_status", "yes"),
        ("prior_registration", "no"),
    ]:
        client.post("/v1/eligibility/answer", json={"session_id": "e1", "scheme": "pm-kisan", "question_id": qid, "answer": ans})
    res = client.post("/v1/eligibility/result", json={"session_id": "e1", "scheme": "pm-kisan", "language": "en"})
    assert res.status_code == 200
    assert res.json()["verdict"] == "NOT_ELIGIBLE"
    assert res.json()["label"] == "preliminary"


def test_documents_endpoint():
    r = client.get("/v1/documents/kcc")
    assert r.status_code == 200
    assert r.json()["scheme_id"] == "kcc"
    assert len(r.json()["documents"]) >= 1


def test_escalate_redacts_pii():
    cleaned = sanitize_pii({"note": "Aadhaar 1234 5678 9012 bank 123456789012345", "aadhaar": "123456789012"})
    assert "aadhaar" not in cleaned
    assert "1234 5678 9012" not in cleaned["note"]
    assert "123456789012345" not in cleaned["note"]

    r = client.post("/v1/escalate", json={"scheme": "kcc", "reason": "Need officer check for 1234 5678 9012"})
    assert r.status_code == 201
    assert r.json()["status"] == "OPEN"


def test_roadmap_channel_adapters_are_stubs():
    for adapter in (WhatsAppChannelAdapter(), IVRChannelAdapter()):
        try:
            adapter.normalize_incoming({})
            assert False, f"{adapter.name} should raise NotImplementedError"
        except NotImplementedError:
            pass
