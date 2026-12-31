# Feature Specification: Assistance Web Application

**Feature Branch**: `assistance-platform`  
**Domain**: `https://assistance.qamsarizadeh.ir` (staging: `https://staging-assistance.qamsarizadeh.ir`)  
**Status**: Approved for Implementation  
**Owner**: `apps/assistance/`

## 1. Purpose & Scope

Build `assistance.qamsarizadeh.ir` as a completely independent web application in the monorepo providing a structured Assistance Portal for intake requests, service catalog discovery, guided troubleshooting / FAQ, and status tracking. It is designed to operate standalone on port `3000` (`assistance-service:3000`) and optionally proxy/integrate with an external backend API (`ASSISTANCE_API_UPSTREAM`) when present.

## 2. Target Users

- **External Users / Clients**: Submit structured assistance requests, browse help topics, and check request status by reference ID.
- **Operators / Owner**: Review queued requests (protected by bearer/API token configured via environment variable) and inspect service health.

## 3. Functional Requirements

- **FR-01 (Portal Overview)**: Clean, responsive landing page describing the Assistance Portal, available service categories, current operational status, and quick actions (Submit Request, Track Status, Browse Guides).
- **FR-02 (Guided Knowledge Base / FAQ)**: Searchable and category-filterable assistance topics covering common workflows, onboarding, and troubleshooting.
- **FR-03 (Assistance Request Intake)**: Validated form allowing users to submit a request (name, email, category, priority, subject, description) to `POST /api/requests`.
  - Strict server-side validation (lengths, email format, allowed categories/priorities).
  - Returns a unique reference ID (e.g., `AST-XXXXXX`), status (`received`), and timestamp.
  - Rate/size-safe input handling with clean error messages.
- **FR-04 (Request Status Lookup)**: Users can query `GET /api/requests/[id]` (or via UI) using their reference ID to check current status without exposing other users' requests.
- **FR-05 (Operator Queue API)**: Protected `GET /api/requests` endpoint requiring `Authorization: Bearer <ASSISTANCE_ADMIN_TOKEN>` (fails closed with `401`/`503` if token is unset or invalid) so operator data is never publicly exposed.
- **FR-06 (Health & Readiness)**: `GET /api/health` returning service status, version, uptime, and storage mode (`memory` or `external-api`).
- **FR-07 (Optional Upstream Proxy Mode)**: Configuration hook (`ASSISTANCE_API_UPSTREAM`) documented for integrating with an external PAIOS/assistance backend service without coupling to `apps/cv`.
- **FR-08 (Theme & Accessibility)**: Responsive mobile-first layout, Dark/Light theme toggle, keyboard navigation, semantic HTML, and accessible contrast.
- **FR-09 (Structured Logging)**: JSON-structured server-side request/error logging (without logging secrets, tokens, or raw PII payloads).

## 4. Data Model

```ts
type RequestCategory = "general" | "technical" | "consultation" | "billing" | "security";
type RequestPriority = "low" | "normal" | "high" | "urgent";
type RequestStatus = "received" | "in_review" | "waiting_user" | "resolved";

interface AssistanceRequest {
  id: string;                 // e.g. AST-8F3K2L
  name: string;
  email: string;
  category: RequestCategory;
  priority: RequestPriority;
  subject: string;
  description: string;
  status: RequestStatus;
  createdAt: string;          // ISO-8601
  updatedAt: string;          // ISO-8601
}
```

> **Persistence Note**: Default standalone mode uses a bounded, pluggable in-memory repository suitable for stateless demos/verification and CI tests. Production persistent deployments MUST configure either `ASSISTANCE_API_UPSTREAM` or a persistent database adapter (e.g., PostgreSQL) documented in `docs/assistance-data.md` / deployment guide.

## 5. Security & Non-Functional Requirements

- **NFR-01 (Isolation)**: Zero shared runtime code, secrets, databases, or containers with `apps/cv`.
- **NFR-02 (Fail-Closed Auth)**: Operator list endpoint returns `503` when `ASSISTANCE_ADMIN_TOKEN` is unconfigured and `401` when bearer token does not match (constant-time comparison).
- **NFR-03 (Headers & Validation)**: Security headers configured in `next.config.ts`; strict server-side payload validation; no HTML injection / `dangerouslySetInnerHTML`.
- **NFR-04 (Container Security)**: Multi-stage Docker build, `output: "standalone"`, runs as non-root UID `1001`.
- **NFR-05 (Testability)**: Automated validation/unit tests runnable via `npm test`, ESLint via `npm run lint`, TypeScript check via `npx tsc --noEmit`.

## 6. Clarifications & Resolved Decisions

- **Q**: Is `assistance.qamsarizadeh.ir` a feature inside `apps/cv`?  
  **A**: **No.** It is a separate application under `apps/assistance/` with independent Dockerfile, K8s manifests, Ingress rule, and CI/CD workflow.
- **Q**: What about the legacy `api.qamsarizadeh.ir` host mentioned in `DEPLOY.md`?  
  **A**: Primary domain is `https://assistance.qamsarizadeh.ir -> assistance-service:3000`. Legacy `api.qamsarizadeh.ir` is documented in the Ingress/migration docs as an optional transition alias if the external PAIOS backend is still active.
