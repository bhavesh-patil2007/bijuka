#!/usr/bin/env python3
"""List all clauses and placeholder fields requiring human verification against official sources."""
from __future__ import annotations

from pathlib import Path
import yaml

ROOT = Path(__file__).resolve().parent.parent
RULES_DIR = ROOT / "backend" / "rules"


def main() -> int:
    yaml_files = sorted(list(RULES_DIR.glob("*.yaml")) + list(RULES_DIR.glob("*.yml")))
    total_unverified = 0
    total_clauses = 0

    for path in yaml_files:
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
        scheme = data.get("scheme_id", path.stem)
        version = data.get("version", "unknown")
        print(f"\n=== {scheme} (v{version}) — {path.name} ===")

        for clause in data.get("clauses", []):
            total_clauses += 1
            if clause.get("verify") is True or "TODO_VERIFY_AGAINST_SOURCE" in str(clause):
                total_unverified += 1
                print(
                    f"  [VERIFY] clause={clause['id']} source_id={clause['source_id']} "
                    f"section={clause['source_section']}"
                )

    print(f"\nSummary: {total_unverified}/{total_clauses} clauses require human verification.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
