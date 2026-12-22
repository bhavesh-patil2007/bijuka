"""Versioned YAML Policy-as-Code rules engine.

- Loads all /rules/*.yaml dynamically (adding a new scheme requires ONLY a new YAML file).
- Uses a safe AST-based boolean expression evaluator (NEVER eval()).
- Eligibility output is always labelled "preliminary".
"""
from __future__ import annotations

import ast
from pathlib import Path
from typing import Any

import yaml

from .config import settings
from .models import EligibilityResultResponse


def _eval_ast(node: ast.AST, env: dict[str, Any]) -> bool:
    if isinstance(node, ast.Expression):
        return _eval_ast(node.body, env)
    if isinstance(node, ast.BoolOp):
        if isinstance(node.op, ast.And):
            return all(_eval_ast(v, env) for v in node.values)
        if isinstance(node.op, ast.Or):
            return any(_eval_ast(v, env) for v in node.values)
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.Not):
        return not _eval_ast(node.operand, env)
    if isinstance(node, ast.Compare) and len(node.ops) == 1 and len(node.comparators) == 1:
        left = _eval_value(node.left, env)
        right = _eval_value(node.comparators[0], env)
        op = node.ops[0]
        if isinstance(op, ast.Eq):
            return left == right
        if isinstance(op, ast.NotEq):
            return left != right
        if isinstance(op, ast.In):
            return left in right
        if isinstance(op, ast.NotIn):
            return left not in right
    raise ValueError(f"Unsupported condition expression node: {ast.dump(node)}")


def _eval_value(node: ast.AST, env: dict[str, Any]) -> Any:
    if isinstance(node, ast.Name):
        return env.get(node.id, "unsure")
    if isinstance(node, ast.Constant):
        return node.value
    if isinstance(node, (ast.List, ast.Tuple)):
        return [_eval_value(el, env) for el in node.elts]
    raise ValueError(f"Unsupported value node: {ast.dump(node)}")


def evaluate_condition(condition: str, answers: dict[str, Any]) -> bool:
    tree = ast.parse(condition, mode="eval")
    return _eval_ast(tree, answers)


class RulesEngine:
    def __init__(self, rules_dir: Path | None = None) -> None:
        self.rules_dir = rules_dir or settings.rules_dir

    def load_all(self) -> dict[str, dict[str, Any]]:
        rules: dict[str, dict[str, Any]] = {}
        if not self.rules_dir.exists():
            return rules
        for path in sorted(list(self.rules_dir.glob("*.yaml")) + list(self.rules_dir.glob("*.yml"))):
            data = yaml.safe_load(path.read_text(encoding="utf-8"))
            if isinstance(data, dict) and data.get("scheme_id"):
                rules[str(data["scheme_id"])] = data
        return rules

    def get_scheme(self, scheme_id: str) -> dict[str, Any] | None:
        return self.load_all().get(scheme_id)

    def get_questions(self, scheme_id: str, language: str = "en") -> list[dict[str, Any]]:
        rule = self.get_scheme(scheme_id)
        if not rule:
            return []
        text_key = f"text_{language}" if language in ("en", "hi", "mr") else "text_en"
        return [
            {
                "id": q["id"],
                "text": q.get(text_key) or q["text_en"],
                "type": q["type"],
                "options": q.get("options", []),
            }
            for q in rule.get("questions", [])
        ]

    def evaluate(self, scheme_id: str, answers: dict[str, Any]) -> EligibilityResultResponse:
        rule = self.get_scheme(scheme_id)
        if not rule:
            return EligibilityResultResponse(
                scheme_id=scheme_id,
                rule_version="missing",
                verdict="ASK_OFFICER",
                label="preliminary",
                matched_clauses=[],
                missing_facts=[f"No YAML rule file found for scheme '{scheme_id}'."],
                documents=[],
                steps=[],
            )

        missing_facts: list[str] = []
        for q in rule.get("questions", []):
            qid = q["id"]
            if qid not in answers or str(answers[qid]).strip().lower() in ("", "unsure"):
                missing_facts.append(qid)

        matched_clauses: list[dict[str, Any]] = []
        for clause in rule.get("clauses", []):
            try:
                if evaluate_condition(clause["condition"], answers):
                    matched_clauses.append(
                        {
                            "id": clause["id"],
                            "outcome": clause["outcome"],
                            "source_id": clause["source_id"],
                            "source_section": clause["source_section"],
                            "verify": bool(clause.get("verify", True)),
                        }
                    )
            except Exception as exc:
                matched_clauses.append(
                    {
                        "id": clause["id"],
                        "outcome": "ASK_OFFICER",
                        "source_id": clause["source_id"],
                        "source_section": f"Rule eval error: {exc}",
                        "verify": True,
                    }
                )

        outcomes = {c["outcome"] for c in matched_clauses}
        if "NOT_ELIGIBLE" in outcomes:
            verdict = "NOT_ELIGIBLE"
        elif "ASK_OFFICER" in outcomes or not matched_clauses or missing_facts:
            verdict = "ASK_OFFICER"
        elif "ELIGIBLE" in outcomes:
            verdict = "ELIGIBLE"
        else:
            verdict = "ASK_OFFICER"

        return EligibilityResultResponse(
            scheme_id=rule["scheme_id"],
            rule_version=str(rule["version"]),
            verdict=verdict,
            label="preliminary",
            matched_clauses=matched_clauses,
            missing_facts=missing_facts,
            documents=rule.get("documents", []),
            steps=rule.get("steps", []),
        )
