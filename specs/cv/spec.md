# Feature Specification: Personal CV & Portfolio Application

**Feature Branch**: `cv-platform`  
**Domain**: `https://qamsarizadeh.ir` (staging: `https://staging.qamsarizadeh.ir`)  
**Status**: Approved for Implementation  
**Owner**: `apps/cv/`

## 1. Purpose & Scope

Deliver a fast, minimal, modern, SEO-optimized personal CV and professional portfolio for a software engineer and technology professional, preserving the existing Next.js 16 + Django/DRF CMS architecture while closing gaps in certifications, dark/light theming, health endpoints, non-root containerization, and automated testing.

## 2. Target Users

- **Recruiters & Hiring Managers**: Quickly evaluate experience, stack, projects, certifications, and download the latest PDF CV.
- **Engineering Peers & Clients**: Explore featured systems, GitHub repositories, and contact links.
- **Site Owner (Admin)**: Update profile, experience, education, projects, certifications, GitHub pins, portrait, and CV PDF via Django Admin without code redeploys.

## 3. Functional Requirements

- **FR-01 (Hero & Profile)**: Display configurable name, title, tagline, location, years of experience, portrait, and primary CTAs (Download CV, Contact, GitHub, LinkedIn).
- **FR-02 (About & Highlights)**: Render professional biography and highlight KPI stats managed via CMS.
- **FR-03 (Experience & Education)**: Chronological journey entries supporting `experience` and `education` kinds with role/degree, company/institution, dates, location, summary, and bullet points.
- **FR-04 (Technical Skills)**: Grouped skill categories with tag badges.
- **FR-05 (Projects & Portfolio)**: Featured portfolio projects (year, subtitle, stack, bullet descriptions, optional GitHub slug) plus synced public GitHub repositories.
- **FR-06 (Certifications)**: Dedicated Certifications section and backend model/API (`/api/v1/certifications/`) displaying name, issuer, issue/expiry dates, credential ID, and optional verification URL.
- **FR-07 (Downloadable CV PDF)**: Preview and download current active CV PDF via `/cv-file` and `/api/v1/cv/`, with fallback to bundled PDF seeded on initial boot.
- **FR-08 (Contact & Social Links)**: Direct links for email, optional phone, GitHub, LinkedIn, and personal site URL.
- **FR-09 (Theme Support)**: User-toggleable Dark/Light theme honoring `prefers-color-scheme` and persisting preference in `localStorage` without hydration mismatch.
- **FR-10 (SEO & Accessibility)**: Complete metadata (title, description, Open Graph, Twitter card, canonical URL, `robots.txt`, `sitemap.xml`), semantic landmarks, keyboard-focusable controls, and accessible contrast in both themes.
- **FR-11 (Health Endpoints)**:
  - Frontend: `GET /api/health` returning `{ "status": "ok", "service": "cv-frontend" }`.
  - Backend: `GET /api/v1/health/` checking database connectivity and returning `{ "status": "ok", "service": "cv-backend" }`.

## 4. Non-Functional Requirements

- **NFR-01 (Performance)**: Standalone Next.js build, server-side streaming with `Suspense`, image optimization, and 5-minute fetch revalidation.
- **NFR-02 (Security)**: Non-root Docker containers for both frontend and backend; secure HTTP headers; strict CORS/CSRF/ALLOWED_HOSTS from env; no hardcoded secrets.
- **NFR-03 (Configurability)**: All personal data resides in Django CMS / environment variables; fallback data in `frontend/src/lib/fallback.ts` stays generic/configurable and never embeds secrets.
- **NFR-04 (Testability)**: Backend Django unit tests covering APIs and models (including `Certification` and health endpoint); frontend lint + typecheck + Node/Vitest-free or minimal built-in tests (`node --test` or unit script) passing in CI.

## 5. Out of Scope

- Assistance application workflows (owned exclusively by `apps/assistance`).
- Payment processing, user registration for visitors, or newsletter marketing systems.

## 6. Clarifications & Resolved Decisions

- **Q**: Keep existing Django + DRF backend or rewrite to Next.js-only?  
  **A**: **Keep Django + DRF** (`apps/cv/backend`) to preserve existing migrations, Admin CMS, media storage, and GitHub sync command.
- **Q**: What database for staging/production?  
  **A**: SQLite on a persistent volume (`ReadWriteOnce`) is supported out-of-the-box; `DATABASE_URL` supports PostgreSQL seamlessly when configured with `psycopg`.
