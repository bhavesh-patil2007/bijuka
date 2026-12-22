"""PII-safe Case Packet storage (PostgreSQL when configured, in-memory fallback)."""
from __future__ import annotations

import json
import re
import uuid
from datetime import datetime, timezone
from typing import Any

from .config import settings

# Redact accidental 12-digit Aadhaar-like numbers or long bank account strings
_AADHAAR_RE = re.compile(r"\b\d{4}\s?\d{4}\s?\d{4}\b")
_LONG_DIGITS_RE = re.compile(r"\b\d{11,18}\b")


def sanitize_pii(value: Any) -> Any:
    if isinstance(value, str):
        v = _AADHAAR_RE.sub("[REDACTED_ID]", value)
        return _LONG_DIGITS_RE.sub("[REDACTED_NUMBER]", v)
    if isinstance(value, dict):
        return {k: sanitize_pii(v) for k, v in value.items() if k.lower() not in ("aadhaar", "bank_account", "ifsc", "land_record_no")}
    if isinstance(value, list):
        return [sanitize_pii(item) for item in value]
    return value


class CasePacketStore:
    def __init__(self) -> None:
        self._memory: list[dict[str, Any]] = []

    def create(
        self,
        scheme: str | None,
        answers_json: dict[str, Any],
        missing_facts_json: list[str],
        reason: str,
    ) -> dict[str, Any]:
        packet = {
            "id": str(uuid.uuid4()),
            "scheme": scheme,
            "answers_json": sanitize_pii(answers_json),
            "missing_facts_json": sanitize_pii(missing_facts_json),
            "reason": sanitize_pii(reason),
            "status": "OPEN",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

        if settings.database_url:
            try:
                import psycopg

                with psycopg.connect(settings.database_url) as conn:
                    with conn.cursor() as cur:
                        cur.execute(
                            """
                            INSERT INTO case_packets (id, scheme, answers_json, missing_facts_json, reason, status)
                            VALUES (%s::uuid, %s, %s::jsonb, %s::jsonb, %s, %s)
                            """,
                            (
                                packet["id"],
                                packet["scheme"],
                                json.dumps(packet["answers_json"]),
                                json.dumps(packet["missing_facts_json"]),
                                packet["reason"],
                                packet["status"],
                            ),
                        )
                    conn.commit()
                return packet
            except Exception:
                # Fall back to in-memory store when DB is offline in local/CI mode
                pass

        self._memory.append(packet)
        return packet

    def list_all(self) -> list[dict[str, Any]]:
        return list(self._memory)


case_store = CasePacketStore()
