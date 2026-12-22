#!/usr/bin/env python3
"""Admin script to flag stale official sources based on STALE_THRESHOLD_DAYS.

Works against PostgreSQL when DATABASE_URL is set, or inspects seed sources otherwise.
"""
from __future__ import annotations

import os
import sys
from datetime import date, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))

from app.kb_seed import SEED_SOURCES  # noqa: E402


def main() -> int:
    threshold = int(os.getenv("STALE_THRESHOLD_DAYS", "365"))
    today = date.today()
    db_url = os.getenv("DATABASE_URL")

    stale_ids: list[str] = []
    if db_url:
        try:
            import psycopg

            with psycopg.connect(db_url) as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT id, title, published_date FROM sources ORDER BY id")
                    rows = cur.fetchall()
                    for sid, title, pub in rows:
                        age = (today - pub).days
                        is_stale = age > threshold
                        cur.execute("UPDATE sources SET is_stale = %s WHERE id = %s", (is_stale, sid))
                        status = "STALE" if is_stale else "FRESH"
                        print(f"[{status}] {sid} | published={pub} | age={age}d | {title}")
                        if is_stale:
                            stale_ids.append(sid)
                conn.commit()
            print(f"\nUpdated {len(rows)} sources in DB. Stale count: {len(stale_ids)} (threshold={threshold}d).")
            return 0
        except Exception as exc:
            print(f"DB unavailable ({exc}); falling back to seed inspection.\n")

    for src in SEED_SOURCES:
        pub = datetime.strptime(src["published_date"], "%Y-%m-%d").date()
        age = (today - pub).days
        is_stale = age > threshold
        status = "STALE" if is_stale else "FRESH"
        print(f"[{status}] {src['id']} | published={pub} | age={age}d | {src['title']}")
        if is_stale:
            stale_ids.append(src["id"])

    print(f"\nStale sources flagged: {len(stale_ids)}/{len(SEED_SOURCES)} (threshold={threshold}d).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
