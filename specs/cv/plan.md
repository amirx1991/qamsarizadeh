# Technical Plan: CV & Portfolio Application (`apps/cv`)

## 1. Architecture Summary

- **Frontend**: `apps/cv/frontend` — Next.js `16.5.3` (App Router, `output: "standalone"`), React `19.3.1`, TypeScript, Tailwind CSS `4.3.3`, `framer-motion`.
- **Backend**: `apps/cv/backend` — Django `>=5.2,<7`, DRF `>=3.15`, Gunicorn, WhiteNoise, SQLite (or Postgres via `DATABASE_URL`).
- **Static Resume Assets**: `apps/cv/assets/` — HTML/CSS sources and generated PDFs (`qamsari-cv.pdf`, `qamsari-cover.pdf`, `portrait.jpg`).

## 2. Key Technical Changes

1. **Monorepo Migration (preserving Git history)**:
   - `git mv frontend apps/cv/frontend`
   - `git mv backend apps/cv/backend`
   - `git mv resume.html cover.html cv.css portrait.jpg qamsari-cv.pdf qamsari-cv-previous.pdf qamsari-cover.pdf apps/cv/assets/`
   - Preserve gitignored local files (`db.sqlite3`, `media/`, `.venv/`, `node_modules/`, `.env`).
2. **Backend Enhancements**:
   - Add `Certification` model + migration `0004_certification.py` + admin registration + serializer + `GET /api/v1/certifications/` view/URL.
   - Add `GET /api/v1/health/` endpoint verifying DB connectivity (`SELECT 1`).
   - Add security header helper / HSTS settings gated on `DJANGO_SECURE_SSL`.
   - Expand `api/tests.py` to test health, profile, journey, projects, certifications, and CV serializer/seeding.
3. **Frontend Enhancements**:
   - Add `GET /api/health` route handler returning `{ status: "ok", service: "cv-frontend" }`.
   - Add `robots.ts` and `sitemap.ts` for SEO, plus expanded Open Graph/Twitter/canonical metadata in `layout.tsx`.
   - Add security headers in `next.config.ts`.
   - Add `Certification` type, `getCertifications()` API helper, fallback entries, and `CertificationsSection` component.
   - Add accessible Dark/Light `ThemeToggle` component wired to CSS custom properties in `globals.css` with hydration-safe inline init script in `layout.tsx`.
   - Add `apps/cv/frontend/.env.example` and `apps/cv/backend/.env.example` updates.
   - Add lightweight Node test runner (`node --test`) verifying experience calculation & API fallback utilities.

## 3. Validation Strategy

- Backend: `python3 manage.py check` and `python3 manage.py test`
- Frontend: `npm run lint`, `npx tsc --noEmit`, `npm run test`, `npm run build`
