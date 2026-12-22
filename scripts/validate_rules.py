#!/usr/bin/env python3
"""Validate every /rules/*.yaml file against /rules/scheme.schema.json.

Fails with exit code 1 if any rule fails schema validation or lacks source_id on a clause.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import yaml
from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parent.parent
RULES_DIR = ROOT / "backend" / "rules"
SCHEMA_PATH = RULES_DIR / "scheme.schema.json"


def main() -> int:
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    validator = Draft202012Validator(schema)

    yaml_files = sorted(list(RULES_DIR.glob("*.yaml")) + list(RULES_DIR.glob("*.yml")))
    if not yaml_files:
        print("ERROR: No YAML rule files found in rules/", file=sys.stderr)
        return 1

    errors_found = 0
    for path in yaml_files:
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
        for err in sorted(validator.iter_errors(data), key=lambda e: e.path):
            print(f"[FAIL] {path.name}: {err.message} (at {list(err.path)})", file=sys.stderr)
            errors_found += 1

        # Explicit extra guard: every clause MUST have a non-empty source_id
        for clause in data.get("clauses", []):
            if not str(clause.get("source_id", "")).strip():
                print(
                    f"[FAIL] {path.name}: clause '{clause.get('id')}' is missing source_id",
                    file=sys.stderr,
                )
                errors_found += 1

        if errors_found == 0:
            print(f"[OK] {path.name} (scheme_id={data.get('scheme_id')}, version={data.get('version')})")

    if errors_found:
        print(f"\nValidation failed with {errors_found} error(s).", file=sys.stderr)
        return 1

    print(f"\nValidated {len(yaml_files)} rule file(s) successfully.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
