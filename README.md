# Vendrith AI

Private, single-owner virtual AI headquarters combining a professional dashboard with a future interactive 3D Virtual Office.

## Current status

Phase 0 — Project Foundation. The repository contains the Next.js application scaffold, approved architecture and organization documentation, a modular organization domain catalog, the initial design system, unit/component tests, browser E2E tests, and GitHub Actions CI.

No hosted services, database, AI provider, or deployment target is connected. The Virtual Office is not implemented yet.

## Organization

- 6 Foundation Roles
- 24 Specialist Roles
- 30 official role definitions

Role definitions are separate from agent instances, sessions, and task assignments. See [Organization Design](docs/organization/organization-v1.md).

## Architecture and governance

- [System architecture](docs/architecture/system-overview.md)
- [Module boundaries](docs/architecture/module-boundaries.md)
- [Technical decisions](docs/decisions/technical-decision-records.md)
- [Controlled autonomy and security](docs/security/controlled-autonomy.md)
- [Design system](docs/architecture/design-system.md)

## Requirements

- Node.js 24 (the version used by CI)
- npm

## Local development

1. Install dependencies: `npm ci`
2. Copy `.env.example` to `.env.local` only when local environment variables are needed.
3. Start the development server: `npm run dev`
4. Open http://localhost:3000

## Quality and testing

Run the complete local verification gate:

```bash
npm run verify
```

Individual commands:

- `npm run check` — formatting, lint, and type-check
- `npm run test` — unit/component tests
- `npm run test:watch` — watch mode for unit/component tests
- `npm run test:e2e` — Playwright browser tests
- `npm run build` — production build
- `npm audit --audit-level=low` — dependency audit

See [Testing and CI Foundation](docs/engineering/testing.md) and [Code Quality Standards](docs/engineering/code-quality.md) for details.

## Safety boundaries

Do not connect Production services or perform deployments without explicit owner approval. Keep Local, Non-Production, and Production credentials separate. Never commit real secrets. Automated tests must not target hosted Production or Non-Production services.
