# Project Constitution: Personal CV & Assistance Platform

## Core Principles

### I. Strict Application Independence
- `qamsarizadeh.ir` (`apps/cv`) and `assistance.qamsarizadeh.ir` (`apps/assistance`) live in a single monorepo for operational convenience, but MUST remain strictly independent applications.
- Each application MUST have its own:
  - Source code directory under `apps/<app>`
  - Specification directory under `specs/<app>`
  - Runtime configuration and `.env.example`
  - Docker image and Dockerfile under `docker/`
  - Kubernetes Deployment, Service, ConfigMap, and Secret references
  - Logging, health/readiness endpoints, and CI/CD build/deploy pipeline triggers
- Cross-app code imports between `apps/cv` and `apps/assistance` are prohibited.

### II. Spec-Driven Development (Spec Kit)
- No feature or infrastructure change is implemented without an approved specification (`spec.md`), technical plan (`plan.md`), and task list (`tasks.md`) under `specs/<domain>/`.
- Every specification follows the Spec Kit lifecycle: Constitution → Specify → Clarify → Plan → Tasks → Analyze → Implement.
- Architecture changes MUST be reflected back into the relevant specs and `docs/`.

### III. Preserve Working Code & Data Integrity
- Existing working CV functionality (Next.js 16 frontend + Django 5.2/DRF backend, migrations, Django Admin CMS, media uploads, GitHub repository sync) MUST be preserved when restructuring into the monorepo.
- Existing persistent data (`db.sqlite3`, uploaded media, local `.env` files) MUST NOT be overwritten or committed.
- Personal information MUST remain configurable via environment variables / CMS / config files rather than hardcoded secrets or invented personal claims.

### IV. Security-by-Default & Least Privilege
- Zero hardcoded secrets in source code, manifests, Dockerfiles, or CI workflows.
- Containers MUST run as non-root users with minimal base images and multi-stage builds where applicable.
- HTTP responses MUST include standard security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS via TLS terminator).
- All external input MUST be validated at API boundaries.
- Kubernetes workloads MUST specify `securityContext`, resource `requests` and `limits`, and separate namespaces/RBAC least privilege.
- Dependency security audits MUST be integrated into CI workflows.

### V. Production-Ready Operability
- Every deployable workload MUST expose deterministic readiness and liveness probes.
- Deployments MUST use rolling update strategies with zero-downtime defaults where replicas allow.
- All public traffic MUST enforce HTTPS with automatic HTTP → HTTPS redirection and cert-manager Let's Encrypt TLS automation.
- Every change MUST be verifiable via automated linting, tests, Docker build checks, and manifest validation.

### VI. Independent Deployability via CI/CD
- GitHub Actions MUST detect changes independently across `apps/cv`, `apps/assistance`, and `infrastructure/`.
- Only affected applications are built, tested, containerized, pushed, and deployed.
- Staging and production environments MUST be clearly separated via Kustomize overlays and GitHub environment gates.

## Governance

- **Version**: 1.0.0
- **Ratified**: 2026-12-31
- **Scope**: Applies to `apps/cv`, `apps/assistance`, `infrastructure/`, `docker/`, `.github/workflows/`, and `docs/`.
- **Amendments**: Update this constitution, record rationale in the change description, and re-run cross-artifact analysis across `specs/`.
