# Technical Plan: Assistance Web Application (`apps/assistance`)

## 1. Architecture Summary

- **Stack**: Next.js `16.x` (App Router, `output: "standalone"`), React `19.x`, TypeScript `5.x`, Tailwind CSS `4.x`.
- **Port**: `3000` (Kubernetes Service: `assistance-service:3000`).
- **Independence**: Standalone `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.mjs`, `.env.example`, Dockerfile (`docker/assistance.Dockerfile`), K8s manifests, and CI workflow (`.github/workflows/assistance.yml`).

## 2. Module Structure

```text
apps/assistance/
  src/
    app/
      api/
        health/route.ts         # GET /api/health
        requests/route.ts       # POST /api/requests (public intake), GET (admin token required)
        requests/[id]/route.ts  # GET /api/requests/:id (status lookup by ID)
      globals.css
      layout.tsx
      page.tsx
      robots.ts
      sitemap.ts
    components/
      AssistancePortal.tsx      # Interactive portal shell (tabs: Intake, Track, Guides)
      ThemeToggle.tsx           # Dark/Light theme switcher
    lib/
      auth.ts                   # Constant-time Bearer token check (fail-closed)
      kb.ts                     # Structured knowledge base / FAQ catalog
      logger.ts                 # JSON structured logger (no secrets/PII)
      store.ts                  # Bounded in-memory repository (pluggable interface)
      types.ts                  # Domain types
      validation.ts             # Input validation & sanitization
  tests/
    assistance.test.ts          # Unit tests via node --test (validation, auth, store)
  .env.example
  eslint.config.mjs
  next.config.ts
  package.json
  tsconfig.json
```

## 3. Security Design

- Security headers configured in `next.config.ts` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security` header option).
- `GET /api/requests` checks `ASSISTANCE_ADMIN_TOKEN` via `crypto.timingSafeEqual`:
  - Returns `503 Service Unavailable` when env var is missing/blank.
  - Returns `401 Unauthorized` when header is missing/invalid.
- All user inputs validated strictly on the server for type, length, email format, and enum membership.
- Structured JSON logs emit event name, request ID, status, and duration—never tokens or request bodies.

## 4. Validation Strategy

- `npm run lint`
- `npx tsc --noEmit`
- `npm test` (using `node --test` on compiled/TS test suite)
- `npm run build`
