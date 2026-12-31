# Architecture & Spec Kit Workflow

## High-Level Architecture

```mermaid
flowchart LR
    U[Clients / HTTPS] --> IC["NGINX Ingress Controller\n+ cert-manager (Let's Encrypt)"]
    IC -->|qamsarizadeh.ir /| CVF["cv-service:3000\n(Next.js 16 standalone)"]
    IC -->|qamsarizadeh.ir /api/v1, /admin, /static, /media| CVB["cv-backend-service:8000\n(Django 5.2 + Gunicorn)"]
    IC -->|assistance.qamsarizadeh.ir /| AST["assistance-service:3000\n(Next.js 16 standalone)"]
    CVF -->|API_INTERNAL_URL| CVB
```

## Technology Decisions

| Layer | Choice | Rationale |
| --- | --- | --- |
| Frontend | Next.js 16 + TypeScript + Tailwind CSS 4 | Fast SSR/streaming, standalone minimal Docker output, shared expertise across both apps. |
| CV Backend | Django 5.2 + DRF + Gunicorn + WhiteNoise | Preserves existing working Admin CMS, migrations, media uploads, and GitHub repo sync. |
| Assistance Backend | Next.js Route Handlers + pluggable repository | Independent deployment with fail-closed bearer token auth and optional `ASSISTANCE_API_UPSTREAM`. |
| Containerization | Multi-stage Docker builds, UID `1001` non-root | Smaller attack surface, reproducible builds, compatible with restricted K8s PodSecurity. |
| Orchestration | Kubernetes + Kustomize (`base` + `staging`/`production`) | Declarative environment separation without Helm complexity for app manifests. |
| Ingress & TLS | `ingress-nginx` + `cert-manager` (Let's Encrypt) | Host-based routing, forced HTTPS redirects, automated certificate renewal. |
| CI/CD | GitHub Actions path-filtered workflows | Independent builds/tests/deploys for `apps/cv`, `apps/assistance`, and `infrastructure/`. |

## Isolation Boundaries

- **Namespaces**:
  - Production: `qamsari-cv-prod`, `qamsari-assistance-prod`
  - Staging: `qamsari-cv-staging`, `qamsari-assistance-staging`
- **NetworkPolicies**: Default-deny ingress except from `ingress-nginx` (and `cv-frontend` → `cv-backend:8000`).
- **Secrets**: Separate `cv-secrets` and `assistance-secrets` per namespace.
