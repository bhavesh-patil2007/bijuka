from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent.parent


@dataclass(frozen=True)
class Settings:
    database_url: str | None = os.getenv("DATABASE_URL")
    rules_dir: Path = Path(os.getenv("RULES_DIR", str(ROOT_DIR / "backend" / "rules")))

    # Verifier thresholds
    stale_threshold_days: int = int(os.getenv("STALE_THRESHOLD_DAYS", "365"))
    confidence_threshold: float = float(os.getenv("CONFIDENCE_THRESHOLD", "0.55"))
    asr_confidence_threshold: float = float(os.getenv("ASR_CONFIDENCE_THRESHOLD", "0.65"))

    # Privacy: voice recording retention OFF by default
    voice_retention_enabled: bool = os.getenv("VOICE_RETENTION_ENABLED", "false").lower() == "true"

    # Swappable providers
    llm_provider: str = os.getenv("LLM_PROVIDER", "mock")
    llm_api_key: str = os.getenv("LLM_API_KEY", "")
    llm_model: str = os.getenv("LLM_MODEL", "")
    embedding_backend: str = os.getenv("EMBEDDING_BACKEND", "hash")
    reranker_backend: str = os.getenv("RERANKER_BACKEND", "lexical")

    # External APIs (mocked when unset)
    bhashini_user_id: str = os.getenv("BHASHINI_USER_ID", "")
    bhashini_api_key: str = os.getenv("BHASHINI_API_KEY", "")
    bhashini_pipeline_id: str = os.getenv("BHASHINI_PIPELINE_ID", "")
    indictrans2_endpoint: str = os.getenv("INDICTRANS2_ENDPOINT", "")
    imd_api_url: str = os.getenv("IMD_API_URL", "")
    imd_api_key: str = os.getenv("IMD_API_KEY", "")


settings = Settings()
