#!/usr/bin/env python3
"""Validate Kubernetes, Kustomize, Ingress, cert-manager, and Workflow YAML files."""

from __future__ import annotations

import pathlib
import sys

try:
    import yaml
except ImportError:
    print("ERROR: PyYAML is required (pip install pyyaml).", file=sys.stderr)
    sys.exit(2)

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCAN_DIRS = [
    ROOT / "infrastructure",
    ROOT / ".github" / "workflows",
]


def validate_kustomization(path: pathlib.Path, doc: dict) -> list[str]:
    errors: list[str] = []
    for res in doc.get("resources", []) or []:
        target = (path.parent / res).resolve()
        if not target.exists():
            errors.append(f"{path.relative_to(ROOT)}: missing resource '{res}'")
    return errors


def validate_deployment(path: pathlib.Path, doc: dict) -> list[str]:
    errors: list[str] = []
    rel = path.relative_to(ROOT)
    spec = doc.get("spec", {})
    tpl_spec = spec.get("template", {}).get("spec", {})
    pod_sec = tpl_spec.get("securityContext", {})

    if not pod_sec.get("runAsNonRoot"):
        errors.append(f"{rel}: Deployment missing pod securityContext.runAsNonRoot: true")
    if tpl_spec.get("automountServiceAccountToken") is not False:
        errors.append(f"{rel}: Deployment should set automountServiceAccountToken: false")

    for container in tpl_spec.get("containers", []):
        cname = container.get("name", "unknown")
        if "resources" not in container:
            errors.append(f"{rel}: container '{cname}' missing resources requests/limits")
        if "readinessProbe" not in container:
            errors.append(f"{rel}: container '{cname}' missing readinessProbe")
        if "livenessProbe" not in container:
            errors.append(f"{rel}: container '{cname}' missing livenessProbe")
        csec = container.get("securityContext", {})
        if csec.get("allowPrivilegeEscalation") is not False:
            errors.append(f"{rel}: container '{cname}' missing allowPrivilegeEscalation: false")
    return errors


def main() -> int:
    errors: list[str] = []
    checked = 0

    for base in SCAN_DIRS:
        if not base.exists():
            continue
        for path in sorted(base.rglob("*.y*ml")):
            checked += 1
            try:
                docs = [d for d in yaml.safe_load_all(path.read_text(encoding="utf-8")) if d]
            except yaml.YAMLError as exc:
                errors.append(f"{path.relative_to(ROOT)}: YAML parse error: {exc}")
                continue

            for doc in docs:
                if not isinstance(doc, dict):
                    continue
                kind = doc.get("kind")
                if kind == "Kustomization":
                    errors.extend(validate_kustomization(path, doc))
                elif kind == "Deployment":
                    errors.extend(validate_deployment(path, doc))

    # Also parse docker-compose.yml
    compose = ROOT / "docker-compose.yml"
    if compose.exists():
        checked += 1
        try:
            yaml.safe_load(compose.read_text(encoding="utf-8"))
        except yaml.YAMLError as exc:
            errors.append(f"docker-compose.yml: YAML parse error: {exc}")

    if errors:
        print(f"FAILED: {len(errors)} validation issue(s) across {checked} YAML files:")
        for err in errors:
            print(f"  - {err}")
        return 1

    print(f"OK: validated {checked} YAML files with zero issues.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
