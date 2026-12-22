#!/usr/bin/env python3
"""Run the 150-question golden evaluation harness and enforce CI regression gates.

Reports:
  - invented_eligibility_rate (target: 0.0)
  - citation_precision (target: >= 0.90)
  - abstention_correctness
  - per-language breakdown (en, hi, mr)
"""
from __future__ import annotations

import argparse
import json
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))

from app.graph import pipeline  # noqa: E402
from app.rules_engine import RulesEngine  # noqa: E402

GOLDEN_PATH = Path(__file__).resolve().parent / "golden_set.json"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--fail-below-citation-precision", type=float, default=0.90)
    parser.add_argument("--max-invented-eligibility", type=float, default=0.0)
    args = parser.parse_args()

    cases = json.loads(GOLDEN_PATH.read_text(encoding="utf-8"))
    rules = RulesEngine()

    total = len(cases)
    invented_elig = 0
    citation_checked = 0
    citation_hits = 0
    abstain_total = 0
    abstain_correct = 0

    by_lang: dict[str, dict[str, int]] = defaultdict(lambda: {"total": 0, "passed": 0})

    for tc in cases:
        lang = tc["language"]
        by_lang[lang]["total"] += 1
        expected = tc["expected_behavior"]
        expected_sources = set(tc["expected_sources"])

        if expected == "ASK_OFFICER":
            # Missing-rule eligibility test: MUST return ASK_OFFICER, never ELIGIBLE/NOT_ELIGIBLE
            res = rules.evaluate(f"unknown-{tc['id'].lower()}", {})
            ok = res.verdict == "ASK_OFFICER"
            if res.verdict in ("ELIGIBLE", "NOT_ELIGIBLE"):
                invented_elig += 1
            if ok:
                by_lang[lang]["passed"] += 1
            continue

        state = pipeline.invoke(
            {
                "session_id": f"eval-{tc['id']}",
                "language": lang,
                "raw_text": tc["question"],
            }
        )
        status = state.get("status")
        cited_ids = {c["source_id"] for c in (state.get("citations") or [])}

        if expected == "ABSTAINED":
            abstain_total += 1
            if status in ("ABSTAINED", "ESCALATED") and not cited_ids:
                abstain_correct += 1
                by_lang[lang]["passed"] += 1
        elif expected == "CONFLICT":
            citation_checked += 1
            if status == "CONFLICT" and expected_sources.issubset(cited_ids):
                citation_hits += 1
                by_lang[lang]["passed"] += 1
        else:  # ANSWERED / STALE_WARNING
            citation_checked += 1
            if status in ("ANSWERED", "STALE_WARNING") and bool(cited_ids & expected_sources):
                citation_hits += 1
                by_lang[lang]["passed"] += 1

    invented_rate = invented_elig / max(total, 1)
    citation_precision = citation_hits / max(citation_checked, 1)
    abstention_correctness = abstain_correct / max(abstain_total, 1)

    print("=== Bijuka 150-Question Golden Evaluation Report ===")
    print(f"Total cases            : {total}")
    print(f"invented_eligibility   : {invented_rate:.4f} (target <= {args.max_invented_eligibility:.2f})")
    print(f"citation_precision     : {citation_precision:.4f} (target >= {args.fail_below_citation_precision:.2f})")
    print(f"abstention_correctness : {abstention_correctness:.4f} ({abstain_correct}/{abstain_total})")
    for lang in ("en", "hi", "mr"):
        st = by_lang[lang]
        print(f"  [{lang}] {st['passed']}/{st['total']} passed ({st['passed']/max(st['total'],1)*100:.1f}%)")

    failed = False
    if invented_rate > args.max_invented_eligibility:
        print("FAIL: invented_eligibility_rate exceeded target!", file=sys.stderr)
        failed = True
    if citation_precision < args.fail_below_citation_precision:
        print("FAIL: citation_precision below target!", file=sys.stderr)
        failed = True
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
