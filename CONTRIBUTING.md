# Contributing Guide

## Development Workflow (Spec Kit)

All features and infrastructure changes follow Spec-Driven Development:

1. Review `.specify/memory/constitution.md`.
2. Create or update the relevant specification under `specs/<domain>/spec.md`.
3. Update `plan.md` and `tasks.md` with concrete steps and validation criteria.
4. Keep `apps/cv` and `apps/assistance` strictly independent (no cross-app imports or shared runtime secrets).
5. Implement changes, run automated checks, and update documentation in the same pull request.

## Verification Commands

- **CV Backend**:
  ```bash
  cd apps/cv/backend
  .venv/bin/python manage.py check
  .venv/bin/python manage.py test api
  ```
- **CV Frontend**:
  ```bash
  cd apps/cv/frontend
  npm run lint && npx tsc --noEmit && npm test
  ```
- **Assistance App**:
  ```bash
  cd apps/assistance
  npm run lint && npx tsc --noEmit && npm test
  ```
- **Infrastructure Manifests**:
  ```bash
  python3 scripts/validate-manifests.py
  ```

## Security Guidelines

- Never commit `.env`, secrets, private keys, or live tokens.
- Keep Dockerfiles running as non-root users.
- Document every new environment variable in the relevant `.env.example` and ConfigMap/Secret template.
