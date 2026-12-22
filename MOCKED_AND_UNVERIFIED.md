# Mocked Components & Items Requiring Human Verification

This file explicitly lists every mocked adapter, placeholder rule, and unverified claim in the Bijuka prototype.

## 1. Mocked External Services & Fallbacks
- **Bhashini ASR / NMT / TTS** (`backend/app/services.py` -> `MockBhashiniProvider`): returns simulated confidence until `BHASHINI_USER_ID`, `BHASHINI_API_KEY`, and `BHASHINI_PIPELINE_ID` are provided. Browser Web Speech API is used as client-side voice fallback in the PWA.
- **IndicTrans2 fallback** (`MockBhashiniProvider.translate`): passthrough placeholder until `INDICTRANS2_ENDPOINT` is configured.
- **IMD District + Block Agromet Advisory** (`MockIMDAdvisoryProvider`): mocked behind `IMDAdvisoryProvider` interface until official IMD API access/licensing is confirmed.
- **BGE-M3 Embeddings & Cross-Encoder Reranker** (`backend/app/retrieval.py`): defaults to deterministic 1024-dim `HashEmbeddingProvider` + `LexicalReranker` for zero-download local/CI execution. Set `EMBEDDING_BACKEND=bge_m3` when `sentence-transformers` is installed.
- **LLM Rephraser** (`MockLLMRephraser`): strictly joins retrieved passage text only (no external LLM calls required). Never outputs an eligibility verdict.
- **Channel Adapters** (`WhatsAppChannelAdapter`, `IVRChannelAdapter`): unimplemented roadmap stubs raising `NotImplementedError`.

## 2. Scheme Rules Requiring Human Verification
Every clause in `/rules/pm-kisan.yaml`, `/rules/pmfby.yaml`, and `/rules/kcc.yaml` is intentionally set to `verify: true` with `TODO_VERIFY_AGAINST_SOURCE` placeholders so no scheme rules are invented from memory.

Run:
```bash
python scripts/list_unverified_clauses.py
```
to list every clause that a human reviewer must verify against official government PDFs/notifications.

## 3. Known Source Conflict & Staleness Flags
- **CON-001 (KCC Limit Conflict)**: `src-kcc-rbi` (RBI/2025-26/193, `2026-01-13`) cites INR 3 lakh, while `src-kcc-pib` (PIB Backgrounder, `2026-03-11`) cites INR 5 lakh (with conditions). Exact conditions attached to each limit must be verified by a human reviewer.
- **Stale Sources**: `src-pmkisan-guidelines` (`2020-03-29`), `src-icar-ipm` (`2021-07-16`), and `src-pmfby-guidelines` (`2024-11-06`) exceed the default 365-day threshold and trigger `STALE_WARNING`. Run:
  ```bash
  python scripts/flag_stale_sources.py
  ```
