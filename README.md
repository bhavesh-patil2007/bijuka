# Bijuka — Verified, Multilingual Farmer Advisory & Scheme-Access Copilot

Bijuka is a voice-first prototype copilot for Indian farmers built on **Python + FastAPI + LangGraph**, **PostgreSQL + pgvector**, **versioned YAML Policy-as-Code rules**, and a **React + TypeScript + Tailwind PWA**.

> **Core Principle:** Answers come **only** from curated, dated, source-cited passages. Eligibility is decided **only** by versioned YAML rules (labelled `"preliminary"`), never by an LLM. When no supporting passage or rule exists, Bijuka abstains and creates a PII-safe **Case Packet** for a KVK / CSC / helpline officer.

## Repository Structure

```text
backend/                 # Python, FastAPI, LangGraph pipeline, pytest tests
  app/
    main.py              # /v1/chat, /v1/eligibility/*, /v1/documents/{scheme}, /v1/escalate, /v1/health
    graph.py             # LangGraph StateGraph (language -> intent -> paths -> verifier -> pass/fail)
    retrieval.py         # Hybrid BM25 + vector (BGE-M3 hook / hash fallback) + reranker
    rules_engine.py      # Dynamic YAML rules loader + safe AST evaluator
    services.py          # Swappable LLM, Bhashini/IndicTrans2, IMD, Channel adapter interfaces
    case_packets.py      # PII-redacting Case Packet store (PostgreSQL + memory fallback)
  tests/test_bijuka.py   # Unit & API tests
frontend/                # React + TypeScript + Tailwind mobile-first PWA
rules/                   # Versioned YAML scheme rules + scheme.schema.json
db/schema.sql            # PostgreSQL + pgvector schema
eval/                    # 150-question golden set (50 EN, 50 HI, 50 MR) + regression runner
scripts/                 # validate_rules.py, list_unverified_clauses.py, flag_stale_sources.py, ingest_kb.py
.github/workflows/ci.yml # CI: YAML schema check, pytest, 150-question eval gate, PWA build
docker-compose.yml       # pgvector + backend + frontend
MOCKED_AND_UNVERIFIED.md # Explicit list of mocked services & placeholder rules
```

## Quick Start

### 1. Environment
```bash
cp .env.example .env
```

### 2. Run with Docker Compose
```bash
docker compose up --build
```
- FastAPI docs: `http://localhost:8000/docs`
- PWA frontend: `http://localhost:5173`

### 3. Run Locally (Backend + Validation + Eval)
```bash
pip install -r backend/requirements.txt

# Validate YAML rules against JSON Schema (fails if any clause lacks source_id)
python scripts/validate_rules.py

# List all unverified clauses needing human review
python scripts/list_unverified_clauses.py

# Flag stale sources
python scripts/flag_stale_sources.py

# Run unit & API tests
pytest backend/tests -v

# Run 150-question golden evaluation gate
python eval/run_eval.py --fail-below-citation-precision 0.90 --max-invented-eligibility 0.0

# Start FastAPI server
uvicorn app.main:app --app-dir backend --reload --port 8000
```

### 4. Ingest Curated KB into PostgreSQL + pgvector
```bash
export DATABASE_URL=postgresql://bijuka:change_me_local_only@localhost:5432/bijuka
python scripts/ingest_kb.py
```

## Mocked & Unverified Items
See [MOCKED_AND_UNVERIFIED.md](./MOCKED_AND_UNVERIFIED.md) for the complete list of mocked external adapters and `TODO_VERIFY_AGAINST_SOURCE` rule placeholders.
