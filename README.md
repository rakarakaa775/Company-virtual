# Vendrith AI

Private, single-owner virtual AI headquarters combining a professional dashboard with a future interactive 3D Virtual Office.

## Current status

Phase 0 — Project Foundation. The repository contains the initial Next.js application scaffold and approved architecture documentation. No hosted services, database, AI provider, or deployment target is connected.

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

## Requirements

- Node.js 20.9 or newer
- npm

## Local development

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` only when local environment variables are needed.
3. Start the development server: `npm run dev`
4. Open http://localhost:3000

## Quality checks

- `npm run lint`
- `npm run typecheck`
- `npm run build`

## Safety boundaries

Do not connect Production services or perform deployments without explicit owner approval. Keep Local, Non-Production, and Production credentials separate. Never commit real secrets.
