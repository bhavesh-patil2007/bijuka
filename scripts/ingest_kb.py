#!/usr/bin/env python3
"""Ingest curated, dated official sources and kb_chunks into PostgreSQL + pgvector."""
from __future__ import annotations

import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))

from app.kb_seed import SEED_CHUNKS, SEED_SOURCES  # noqa: E402
from app.retrieval import get_embedding_provider  # noqa: E402


def main() -> int:
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        print("ERROR: DATABASE_URL is not set. Set it in .env or environment.", file=sys.stderr)
        return 1

    import psycopg

    embedder = get_embedding_provider()

    with psycopg.connect(db_url) as conn:
        with conn.cursor() as cur:
            for s in SEED_SOURCES:
                cur.execute(
                    """
                    INSERT INTO sources (id, title, publisher, url, published_date, version)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    ON CONFLICT (id) DO UPDATE SET
                        title = EXCLUDED.title,
                        publisher = EXCLUDED.publisher,
                        url = EXCLUDED.url,
                        published_date = EXCLUDED.published_date,
                        version = EXCLUDED.version,
                        retrieved_at = NOW()
                    """,
                    (s["id"], s["title"], s["publisher"], s["url"], s["published_date"], s["version"]),
                )

            for ch in SEED_CHUNKS:
                vec = embedder.embed(ch["text"])
                vec_str = "[" + ",".join(f"{v:.6f}" for v in vec) + "]"
                cur.execute(
                    """
                    INSERT INTO kb_chunks (id, source_id, language, text, embedding, last_updated, scheme_tag, conflict_group, condition_note)
                    VALUES (%s, %s, %s, %s, %s::vector, %s, %s, %s, %s)
                    ON CONFLICT (id) DO UPDATE SET
                        text = EXCLUDED.text,
                        embedding = EXCLUDED.embedding,
                        last_updated = EXCLUDED.last_updated,
                        conflict_group = EXCLUDED.conflict_group,
                        condition_note = EXCLUDED.condition_note
                    """,
                    (
                        ch["id"],
                        ch["source_id"],
                        ch["language"],
                        ch["text"],
                        vec_str,
                        ch["last_updated"],
                        ch.get("scheme_tag"),
                        ch.get("conflict_group"),
                        ch.get("condition_note"),
                    ),
                )
        conn.commit()

    print(f"Ingested {len(SEED_SOURCES)} sources and {len(SEED_CHUNKS)} chunks into PostgreSQL.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
