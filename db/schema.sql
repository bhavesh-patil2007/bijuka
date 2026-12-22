-- Bijuka PostgreSQL + pgvector Schema
-- Non-negotiable: DO NOT store Aadhaar numbers, bank account details, or land records.

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Official curated sources with dates and versions
CREATE TABLE IF NOT EXISTS sources (
    id              TEXT PRIMARY KEY,
    title           TEXT NOT NULL,
    publisher       TEXT NOT NULL,
    url             TEXT NOT NULL,
    published_date  DATE NOT NULL,
    retrieved_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version         TEXT NOT NULL DEFAULT '1.0',
    is_stale        BOOLEAN NOT NULL DEFAULT FALSE
);

-- 2. Chunked knowledge base passages with BGE-M3 (1024-dim) pgvector embeddings
CREATE TABLE IF NOT EXISTS kb_chunks (
    id              TEXT PRIMARY KEY,
    source_id       TEXT NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
    language        TEXT NOT NULL CHECK (language IN ('en', 'hi', 'mr')),
    text            TEXT NOT NULL,
    embedding       vector(1024),
    last_updated    DATE NOT NULL,
    scheme_tag      TEXT,
    conflict_group  TEXT,
    condition_note  TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_kb_chunks_source_id ON kb_chunks(source_id);
CREATE INDEX IF NOT EXISTS idx_kb_chunks_language ON kb_chunks(language);
CREATE INDEX IF NOT EXISTS idx_kb_chunks_scheme_tag ON kb_chunks(scheme_tag);
CREATE INDEX IF NOT EXISTS idx_kb_chunks_tsv ON kb_chunks USING GIN (to_tsvector('english', text));

-- Note: Scheme rules are versioned in Git under /rules/*.yaml (not stored only in DB).

-- 3. Case Packets handed to KVK / CSC / helpline officers
-- Stores NO Aadhaar, bank details, or land records.
CREATE TABLE IF NOT EXISTS case_packets (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scheme              TEXT,
    answers_json        JSONB NOT NULL DEFAULT '{}'::jsonb,
    missing_facts_json  JSONB NOT NULL DEFAULT '[]'::jsonb,
    reason              TEXT NOT NULL,
    status              TEXT NOT NULL DEFAULT 'OPEN'
                        CHECK (status IN ('OPEN', 'IN_REVIEW', 'RESOLVED')),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_case_packets_status ON case_packets(status);
CREATE INDEX IF NOT EXISTS idx_case_packets_created ON case_packets(created_at DESC);

-- 4. Golden evaluation test cases
CREATE TABLE IF NOT EXISTS eval_cases (
    id                  TEXT PRIMARY KEY,
    language            TEXT NOT NULL CHECK (language IN ('en', 'hi', 'mr')),
    question            TEXT NOT NULL,
    expected_behavior   TEXT NOT NULL,
    expected_sources    JSONB NOT NULL DEFAULT '[]'::jsonb
);
