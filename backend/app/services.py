"""Swappable external service interfaces: LLM rephraser, Bhashini/IndicTrans2, IMD, Channel adapters."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Protocol

from .config import settings
from .models import Language


# ---------------------------------------------------------------------------
# 1. Swappable LLM Rephraser (NEVER outputs an eligibility verdict)
# ---------------------------------------------------------------------------
class LLMRephraser(Protocol):
    def rephrase(self, passages: list[dict[str, Any]], language: Language) -> str: ...


class MockLLMRephraser:
    """Deterministic extractive rephraser — zero hallucination, zero external cost."""

    def rephrase(self, passages: list[dict[str, Any]], language: Language) -> str:
        if not passages:
            return ""
        # Strictly joins retrieved passage text only.
        if len(passages) == 1:
            return passages[0]["text"]
        return " | ".join(p["text"] for p in passages[:2])


def get_llm_rephraser() -> LLMRephraser:
    # Provider selectable via LLM_PROVIDER env var (mock | openai | gemini)
    if settings.llm_provider == "mock" or not settings.llm_api_key:
        return MockLLMRephraser()
    # Real API adapters plug in here when LLM_API_KEY is configured.
    return MockLLMRephraser()


# ---------------------------------------------------------------------------
# 2. Voice & Translation (Bhashini ASR/NMT/TTS + IndicTrans2 fallback)
# ---------------------------------------------------------------------------
class VoiceProvider(Protocol):
    def asr(self, audio_b64: str, language: Language, override_confidence: float | None = None) -> tuple[str, float]: ...
    def translate(self, text: str, src_lang: Language, tgt_lang: Language) -> tuple[str, str]: ...
    def tts(self, text: str, language: Language) -> str | None: ...


class MockBhashiniProvider:
    """Mocked Bhashini ASR/NMT/TTS + IndicTrans2 fallback until API keys are configured."""

    def asr(self, audio_b64: str, language: Language, override_confidence: float | None = None) -> tuple[str, float]:
        # Voice retention rule: audio bytes are discarded immediately unless VOICE_RETENTION_ENABLED=true.
        confidence = override_confidence if override_confidence is not None else 0.85
        # Mock transcription placeholder
        return ("", confidence)

    def translate(self, text: str, src_lang: Language, tgt_lang: Language) -> tuple[str, str]:
        if src_lang == tgt_lang:
            return text, "identity"
        # Falls back to IndicTrans2 interface when Bhashini unavailable
        return text, "indictrans2_mock_passthrough"

    def tts(self, text: str, language: Language) -> str | None:
        # Real Bhashini TTS returns base64 WAV/MP3; frontend falls back to browser Web Speech TTS.
        return None


def get_voice_provider() -> VoiceProvider:
    return MockBhashiniProvider()


# ---------------------------------------------------------------------------
# 3. IMD Live Agromet Advisory (mocked behind interface until access confirmed)
# ---------------------------------------------------------------------------
class IMDAdvisoryProvider(Protocol):
    def fetch(self, district: str, block: str, language: Language) -> dict[str, Any]: ...


class MockIMDAdvisoryProvider:
    """Mocked IMD district/block agromet advisory until official IMD feed access is confirmed."""

    def fetch(self, district: str, block: str, language: Language) -> dict[str, Any]:
        ts = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
        msg = {
            "en": (
                f"[MOCKED IMD ADVISORY] District: {district}, Block: {block}. "
                "Verify live IMD Meghdoot bulletin before spraying or irrigation decisions."
            ),
            "hi": (
                f"[मॉक IMD सलाह] जिला: {district}, ब्लॉक: {block}। "
                "छिड़काव या सिंचाई से पहले लाइव IMD मेघदूत बुलेटिन की पुष्टि करें।"
            ),
            "mr": (
                f"[मॉक IMD सल्ला] जिल्हा: {district}, तालुका: {block}. "
                "फवारणी किंवा सिंचनापूर्वी थेट IMD मेघदूत बुलेटिनची खात्री करा."
            ),
        }[language]
        return {
            "source_id": "src-imd-mock",
            "source_title": "IMD Meghdoot Agromet Advisory (MOCKED)",
            "publisher": "India Meteorological Department (mock adapter)",
            "source_url": "https://mausam.imd.gov.in",
            "published_date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            "last_updated": ts,
            "passage_text": msg,
            "mocked": True,
        }


def get_imd_provider() -> IMDAdvisoryProvider:
    return MockIMDAdvisoryProvider()


# ---------------------------------------------------------------------------
# 4. Channel Adapter Interface (PWA active; WhatsApp & IVR are roadmap stubs)
# ---------------------------------------------------------------------------
class ChannelAdapter(Protocol):
    name: str
    def normalize_incoming(self, payload: dict[str, Any]) -> dict[str, Any]: ...
    def format_outgoing(self, response: dict[str, Any]) -> dict[str, Any]: ...


class PWAChannelAdapter:
    name = "pwa"

    def normalize_incoming(self, payload: dict[str, Any]) -> dict[str, Any]:
        return payload

    def format_outgoing(self, response: dict[str, Any]) -> dict[str, Any]:
        return response


class WhatsAppChannelAdapter:
    """Roadmap stub — NOT implemented in prototype."""
    name = "whatsapp"

    def normalize_incoming(self, payload: dict[str, Any]) -> dict[str, Any]:
        raise NotImplementedError("WhatsApp Cloud API channel is roadmap-only.")

    def format_outgoing(self, response: dict[str, Any]) -> dict[str, Any]:
        raise NotImplementedError("WhatsApp Cloud API channel is roadmap-only.")


class IVRChannelAdapter:
    """Roadmap stub — NOT implemented in prototype."""
    name = "ivr"

    def normalize_incoming(self, payload: dict[str, Any]) -> dict[str, Any]:
        raise NotImplementedError("Exotel/Twilio IVR channel is roadmap-only.")

    def format_outgoing(self, response: dict[str, Any]) -> dict[str, Any]:
        raise NotImplementedError("Exotel/Twilio IVR channel is roadmap-only.")
