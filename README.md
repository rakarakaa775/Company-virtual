# Vendrith AI

Private, owner-governed AI asset-production workspace for Vendrith.

## Current status

The repository contains the Next.js application foundation, a reusable UI layer,
a single Asset Production Agent definition with four sequential production skills,
unit/component tests, browser E2E tests, and GitHub Actions CI.

A minimal sequential agent runtime is implemented with per-skill timeout,
cancellation, stop-on-failure behavior, and in-memory stage results. Design &
Brief validates asset requirements and creates acceptance criteria. Asset
Creation now has a provider-neutral adapter contract that builds a generation
prompt from the approved brief and preserves the returned bytes and provider/model
metadata. No image-generation provider is connected yet. Ollama, persistent run
history, asset library, automated QA, and approval persistence remain unimplemented.

## Production model

One Asset Production Agent coordinates four sequential skills:

1. **Design & Brief** — turns owner requests into production briefs and acceptance criteria.
2. **Asset Creation** — sends the brief and generated prompt to an injected generation provider.
3. **Asset Engineering** — validates formats, dimensions, metadata, and integrity.
4. **Quality Assurance** — runs automated checks and prepares independent visual review.

The owner retains final approval before an asset can be accepted or released.
Skills are capabilities executed by the same agent; they are not separate,
always-running agents.

## Vendrith asset standards

Production work must preserve separate V1–V5 asset versions, authentic provenance,
per-asset rights review, automated and independent visual QA, owner approval,
SHA256 integrity records, and archive history. CC BY 4.0 authorization must not
be asserted without supporting rights evidence.

## Requirements

- Node.js 24
- npm

## Local development

1. Install dependencies with npm ci.
2. Start the development server with npm run dev.
3. Open http://localhost:3000.

## Quality and testing

Run npm run verify for formatting, lint, type-check, unit tests, browser E2E tests,
production build, and dependency audit. Playwright Chromium must be installed in
the environment before browser tests can run.

## Safety boundaries

The owner retains final authority. Do not connect hosted services, deploy, publish,
delete assets, change sensitive permissions, or incur unapproved paid spend without
explicit owner approval. Keep credentials server-side and never commit real secrets.
